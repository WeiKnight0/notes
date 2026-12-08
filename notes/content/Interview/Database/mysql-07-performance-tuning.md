---
title: MySQL：性能调优
date: 2026-10-04
lang: zh-cn
parent: Interview/Database/
---

> 原文来源：[小林coding — MySQL 面试题（性能调优）](https://www.xiaolincoding.com/interview/mysql.html)

## mysql的explain有什么作用？

explain 是查看 sql 的执行计划，主要用来分析 sql 语句的执行过程，比如有没有走索引，有没有额外排序，有没有索引覆盖等等。

如下图，就是一个没有使用索引，并且是一个全表扫描的查询语句。

![](https://cdn.xiaolincoding.com/picgo/1720420604941-9fafd933-6a90-4f02-a23c-0e577790f040.webp)

对于执行计划，参数有：

- possible_keys 字段表示可能用到的索引；
- key 字段表示实际用的索引，如果这一项为 NULL，说明没有使用索引；
- key_len 表示本次访问使用的索引键长度，单位是字节，可以辅助判断用了联合索引的哪些前缀列，但也受字符集、NULL 标记等影响；
- rows 表示优化器估算需要扫描的行数，不是实际扫描行数；
- filtered 表示估算经过条件过滤后保留的百分比，rows × filtered / 100 可以辅助估算传递给下一步的行数。
- type 表示数据扫描类型，我们需要重点看这个。

type 字段就是描述了找到所需数据时使用的扫描方式是什么，常见扫描类型按定位范围从大到小，可以大致这样理解，但**不能仅根据 type 就断言整条 SQL 谁快谁慢**：

- ALL（全表扫描）：扫描整张表。对于少量记录的点查，大表全扫描通常成本很高；不过小表，或者需要读取大部分数据的查询，全表扫描也可能是合理选择。
- index（全索引扫描）：扫描整棵选中的索引。它仍可能扫描很多记录，不过索引通常比完整表窄，如果能够覆盖查询或提供所需顺序，也可能比全表扫描更划算，不能一概认为应该避免。
- range（索引范围扫描）：通过索引访问一个或多个范围，常见于 <、>、IN、BETWEEN 等条件。它比扫描整个索引更有针对性，不过范围过大时仍然可能读取很多记录。
- ref（非唯一索引查找）：通过非唯一索引，或者唯一索引的非唯一前缀做等值查找，可能匹配多条记录。匹配数量取决于数据分布，重复值很多时也可能扫描大量记录。
- eq_ref（唯一索引扫描）：eq_ref 类型是使用主键或唯一索引时产生的访问方式，通常使用在多表联查中。比如，对两张表进行联查，关联条件是两张表的 user_id 相等，且 user_id 是唯一索引，那么使用 EXPLAIN 进行执行计划查看的时候，type 就会显示 eq_ref。
- const（常量表访问）：通过完整主键或非空唯一键与常量比较，最多匹配一行，比如 `SELECT name FROM product WHERE id = 1`。eq_ref 则通常是在关联查询中，针对前面每一行组合做一次唯一键查找。

extra 显示的结果，这里说几个重要的参考指标：

- Using filesort：需要额外排序，没能直接利用索引取得目标顺序，常见于 ORDER BY。名字里虽然有 file，但排序可能完全在内存里完成，不代表一定发生磁盘排序；结果集较小时，额外排序也不一定是瓶颈。
- Using temporary：需要临时表保存中间结果，常见于部分 GROUP BY、DISTINCT 等操作。临时表可能在内存中，也可能落到磁盘，要结合数据量和实际耗时判断。
- Using index：索引可以提供查询所需的列，也就是覆盖索引。它和 Using index condition 不同，后者表示索引下推，查询仍可能需要回表。

**普通 EXPLAIN 主要展示估算计划，不会真正执行查询来统计耗时**。MySQL 8.0.18 及之后可以用 EXPLAIN ANALYZE 查看实际执行时间、行数和循环次数，但它会真的执行被分析的查询，使用时要考虑查询本身的开销。

## **怎么查看是否有走索引？**

在 SQL 语句前加 EXPLAIN 关键字，执行后会返回一张执行计划表，重点看几个关键字段就能判断是否走索引。比如要查询用户表中 id 为 100 的用户，先写 EXPLAIN + 目标 SQL：

```
EXPLAIN SELECT * FROM user WHERE id = 100;
```

执行后看 type、key 和 Extra：key 显示实际选择的索引名，比如 PRIMARY；type 为 const、eq_ref、ref、range，通常说明通过索引定位或范围扫描，type 为 index 则是全索引扫描，虽然读了索引，也可能扫描很多记录。

如果 type 为 ALL，且 key 为 NULL，通常是全表扫描。不过 key 为 NULL 本身不能直接推出一定扫描了整张表，还可能是优化器判断无需访问表。分析性能时还要看 rows、filtered，不能只看是否「走索引」。

再比如如果查询条件是 name 字段，且 name 建了普通索引，执行：

```
EXPLAIN SELECT * FROM user WHERE name = '张三';
```

如果 key 字段显示 name 对应的索引名，type 是 ref，就说明走了索引；如果 key 是 NULL，可能是因为 name 字段的索引选择性太差（比如大部分值都相同），或者查询条件导致索引失效（比如用了函数操作 name 字段，像 `WHERE SUBSTR (name,1,1) = ' 张 '`）。

## **怎么查看表的索引？**

最直接的是`SHOW INDEX`命令，语法简单，能清晰列出表的所有索引信息，包括索引名、索引类型、对应字段、是否主键等。比如查看 user 表的索引，执行：

```
SHOW INDEX FROM user;
```

执行后会返回多列结果，关键信息很直观：Key_name 是索引名称（主键索引默认叫 PRIMARY），Column_name 是索引对应的字段，Index_type 是索引类型（比如 BTREE、HASH），Non_unique 字段为 0 表示唯一索引（主键索引也是唯一索引），为 1 表示普通非唯一索引。

如果想更简洁地查看索引名称和对应字段，也可以用`SHOW KEYS`，它和`SHOW INDEX`功能完全一致，只是写法不同：

```
SHOW KEYS FROM user;
```

另外，MySQL 的信息_schema 数据库中存储了所有表的元数据，通过查询`STATISTICS`表能获取更详细的索引信息，适合需要筛选或批量查询的场景。比如查询 user 表的索引，执行：

```
SELECT INDEX_NAME, COLUMN_NAME, INDEX_TYPE, NON_UNIQUE 
FROM information_schema.STATISTICS 
WHERE TABLE_SCHEMA = '你的数据库名' AND TABLE_NAME = 'user';
```

这里需要替换成实际的数据库名，结果会和`SHOW INDEX`一致，但支持更灵活的条件查询，比如只查唯一索引（加`AND NON_UNIQUE = 0`）。

## 给你张表，发现查询速度很慢，你有那些解决方案

我会先定位耗时在哪，再决定优化方式，不会一上来就加索引或者分库分表。

> 先确认慢在哪里

- 通过慢查询日志、Performance Schema 等找到具体 SQL，记录实际参数、执行频率、耗时和扫描行数，避免只拿一个命中数据很少的参数做判断。
- 看是不是锁等待，结合进程状态、事务和锁等待信息排查。SQL 等锁很久，和执行计划扫描很慢，需要不同的处理方式。
- 检查数据库当时的 CPU、I/O、连接数和 Buffer Pool 等情况，判断是个别 SQL 问题，还是整体资源已经接近瓶颈。

> 再分析执行计划和 SQL

- 用 EXPLAIN 看扫描方式、实际索引、估算行数、回表、排序和临时表；必要时用 EXPLAIN ANALYZE 对比实际行数与估算，注意它会真正执行查询。
- 根据 WHERE、JOIN、ORDER BY 设计合适的联合索引，尽量使用覆盖索引，避免对普通索引列做不必要的函数和类型转换。
- 只查询需要的列和行，避免无条件 SELECT *。联表查询要关注过滤后的数据量、连接算法和关联字段索引，不能只根据表的总行数背「小表驱动大表」。
- 深分页可以使用游标分页，或者先通过覆盖索引定位少量主键再回表；大批量更新可以在业务允许时分批处理。
- 如果估算明显失真，可以评估更新统计信息，再对比计划和实际效果。

> 最后考虑结构和架构

- 高频热点查询可以考虑缓存或汇总表，同时设计缓存一致性、失效和热点保护方案。
- 大字段和低频字段可以结合访问模式拆分，减少常用查询读取的数据量。
- 明确单机资源或写入吞吐已经成为瓶颈后，再评估读写分离、数据归档、分库分表。不能仅因为「超过千万行」就认为必须拆表。

优化后要用接近真实的数据和参数验证耗时、扫描量以及写入影响，防止一个查询变快，却把其他高频查询或更新拖慢。

## 深分页为什么慢？怎么优化？

比如这条 SQL：

```sql
SELECT * FROM orders ORDER BY id LIMIT 1000000, 20;
```

即使按主键扫描，MySQL 也通常要读过前面的 100 万条候选记录，再丢弃它们，最后返回 20 条。偏移量越大，白做的扫描越多；如果还涉及回表和排序，成本可能更高。

> 方式一：游标分页

把上一页最后一条记录的 ID 传回来，从这个位置继续查：

```sql
SELECT * FROM orders
WHERE id > 1000000
ORDER BY id
LIMIT 20;
```

这里的 1000000 是上一页末尾的实际 ID，**不能把第 100 万条记录直接当成 id = 1000000**，因为自增 ID 可能不连续。游标分页适合顺序翻页，不适合直接跳到任意页。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/mysql/ecc12db6_offset-vs-cursor-pagination.png)

如果按创建时间倒序，要加唯一字段处理同一时间的多条记录，比如建 `(created_at, id)` 索引，游标同时带上这两个值：

```sql
SELECT * FROM orders
WHERE created_at < '2024-08-01 12:00:00'
   OR (created_at = '2024-08-01 12:00:00' AND id < 1000000)
ORDER BY created_at DESC, id DESC
LIMIT 20;
```

> 方式二：先查主键，再回表

如果必须按页码跳页，可以先用较窄的索引扫描得到目标主键，再关联获取完整记录：

```sql
SELECT o.*
FROM orders o
JOIN (
    SELECT id FROM orders
    ORDER BY created_at DESC, id DESC
    LIMIT 1000000, 20
) page ON o.id = page.id
ORDER BY o.created_at DESC, o.id DESC;
```

这个方案仍然要扫描前面的偏移量，只是可以通过 `(created_at, id)` 的覆盖扫描减少中间过程读取完整行的成本，不能把它当成完全消除了深分页开销。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/mysql/59455854_deferred-join-pagination.png)

## ORDER BY 怎么利用索引避免排序？

关键是**索引中的顺序能不能直接提供查询要求的顺序**。

比如联合索引 `(user_id, status, created_at)`：

```sql
SELECT id, created_at FROM orders
WHERE user_id = 100 AND status = 0
ORDER BY created_at DESC
LIMIT 20;
```

user_id 和 status 都固定后，这一段索引就按 created_at 有序，可以反向扫描取得最近的记录，避免额外排序。

如果只固定 user_id，却直接按 created_at 排序，索引中还隔着一个没有固定的 status，各个状态内部虽然按时间有序，但合起来并不是全局时间有序，通常就不能直接提供这个排序。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/mysql/d4ff7bea_composite-index-ordering.png)

多个排序字段的方向也要和索引顺序配合，全正序或全倒序通常可以正向、反向扫描；混合 ASC、DESC 时，要结合 MySQL 8.0 的降序索引等方案判断。即使索引能够提供顺序，优化器也会比较扫描、过滤、回表和排序的总成本，不一定总选它。

## 如果Explain用到的索引不正确的话，有什么办法干预吗？

先确认优化器是不是估算错了。比如数据分布变化后，可以评估执行 `ANALYZE TABLE` 更新统计信息，再比较计划和实际耗时；也可以结合查询重写、索引设计解决问题。

如果仍需要干预，可以使用 USE INDEX、IGNORE INDEX 或 FORCE INDEX。FORCE INDEX 会把全表扫描视为成本很高，并限制候选索引，但指定索引不可用时也不是绝对不会全表扫描。

比如：

```sql
EXPLAIN SELECT 
    productName, buyPrice
FROM
    products 
FORCE INDEX (idx_buyprice)
WHERE
    buyPrice BETWEEN 10 AND 80
ORDER BY buyPrice; 
```

输出：

![](https://cdn.xiaolincoding.com/picgo/1715425169012-fcd6a89d-c073-4f3c-a395-c70d8045eec7.png)

提示指定的是索引名称，不是列名。使用前后要对比不同参数下的实际效果，数据量和分布变化后，强制使用的索引也可能变差。
