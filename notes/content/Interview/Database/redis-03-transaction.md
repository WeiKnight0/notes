---
title: Redis：事务
date: 2026-10-04
lang: zh-cn
parent: Interview/Database/
---

> 原文来源：[小林coding — Redis 面试题（事务）](https://www.xiaolincoding.com/interview/redis.html)

## 如何实现redis 原子性？

Redis 普通命令由主线程串行执行，所以**单条命令执行时，不会被其他客户端的命令插进来**。比如 INCR，一个命令就能完成读取、加一、写回，多个客户端同时调用，也不会发生“都读到 10，最后都写成 11”的问题。

但如果应用先 GET，再在代码里加一，最后 SET，这就是两个命令了，中间可能被其他客户端修改，不能因为 Redis 是单线程就认为这一组操作也安全。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/redis/fa65a0ca_atomic-increment.png)

如果要保证多个相关操作不被其他命令打断，可以考虑用 **Lua 脚本**，把判断和修改放在 Redis 服务端一起执行。

比如分布式锁解锁，需要先判断锁是不是自己的，是自己的才能删除锁。用 Lua 可以避免“刚判断完，锁就过期并被别人拿走，接着又删掉别人的锁”的问题。

```lua
-- 释放锁时，先比较 unique_value 是否相等，避免锁的误释放
if redis.call("get", KEYS[1]) == ARGV[1] then
    return redis.call("del", KEYS[1])
else
    return 0
end
```

不过，**Lua 的原子执行不等于出错后自动回滚**。如果脚本先成功修改了一个 key，后面的命令报错，前面的修改不会撤销。因此，脚本应尽量先检查参数、数据类型和业务条件，再执行写操作。

另外，Lua 执行期间会占用主线程，不适合在脚本里做长时间循环或者扫描大量数据。在 Redis Cluster 中，脚本访问的多个 key 也需要位于同一个哈希槽。

## 除了lua有没有什么也能保证redis的原子性？

可以使用 Redis 事务，也就是 **MULTI 和 EXEC**，把多个命令放在一起执行。不过，回答这个问题时，要区分“执行过程不被打断”和“失败时全部回滚”。

MULTI 开启事务后，后面的命令先进入队列，直到收到 EXEC 才按顺序执行。**事务执行期间，其他客户端的命令不会插到事务中间**，但 Redis 不提供数据库事务那样的回滚机制。

发生错误时，要分两种情况：

- **入队时出错**：比如命令不存在、参数数量不正确，Redis 会标记事务有错误，执行 EXEC 时拒绝执行整个事务。
- **执行时出错**：比如对 String 使用 LPOP，只有这条命令失败，其他已入队的命令仍然会执行，已经成功的修改也不会回滚。

举个例子，先把 a:stock 设置为字符串，把 b:stock 设置为 9：

```shell
127.0.0.1:6379> SET a:stock 10
OK
127.0.0.1:6379> SET b:stock 9
OK
127.0.0.1:6379> MULTI
OK
127.0.0.1:6379> LPOP a:stock
QUEUED
127.0.0.1:6379> DECR b:stock
QUEUED
127.0.0.1:6379> EXEC
1) (error) WRONGTYPE Operation against a key holding the wrong kind of value
2) (integer) 8
```

可以看到，LPOP 执行失败了，但 DECR 还是执行成功了。因此，**Redis 事务可以保证命令连续执行，但不保证出错时“要么全成功，要么全失败”**。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/redis/4efe8071_transaction-errors.png)

如果业务还需要根据读到的值决定是否更新，可以配合 WATCH 实现乐观锁。

## WATCH 是怎么实现乐观锁的？

WATCH 会监视指定的 key。如果这些 key 在 WATCH 之后、EXEC 之前发生变化，EXEC 就会放弃执行整个事务，返回空结果，由客户端决定是否重新读取并重试。

比如读取库存后，再根据读到的值扣减库存，可以按下面的顺序处理：

```text
WATCH stock
读取当前库存
如果库存不足，UNWATCH 并返回失败
如果库存足够，计算扣减后的库存
MULTI
SET stock 新库存
EXEC
如果 EXEC 返回空结果，说明期间有变化，限次重试
```

这里的读取和业务判断发生在 MULTI 之前，WATCH 不会锁住这个 key，也不会阻止其他客户端修改它，所以叫**乐观锁**。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/redis/95eecee7_watch-retry.png)

需要注意，**WATCH 和事务命令要使用同一条连接**。EXEC 结束后会取消监视，重试时要重新 WATCH；竞争激烈时可能频繁失败，因此要有重试上限和退避，不能无限重试。

对于简单扣减，如果能用一段 Lua 一次完成判断和修改，通常比客户端 WATCH、读取、再提交更直接。

## Pipeline 是什么？它能保证原子性吗？

Pipeline，也就是流水线，主要用来**减少网络往返和网络读写的开销**。

如果应用依次执行 100 条命令，每条都发出去等结果，再发下一条，就会产生很多次网络往返。Pipeline 可以先批量发送命令，再批量读取结果，特别适合互相独立的批量查询、写入。

不过，**Pipeline 不是事务，也不是让 Redis 同时并行执行这些命令**。同一连接上的命令仍然按顺序处理，但整批命令不保证不被其他客户端的请求穿插，也不提供失败回滚。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/redis/f4368848_pipeline-roundtrip.png)

可以这样区分：

| 方式 | 主要解决什么问题 | 是否允许根据前面的结果做服务端判断 |
| --- | --- | --- |
| Pipeline | 减少网络往返和系统调用开销 | 不能靠普通 Pipeline 在服务端完成这种判断 |
| MULTI / EXEC | 多条命令连续执行，避免其他命令插入 | 命令先排队，不能直接拿前面的结果决定后面的入队命令 |
| Lua | 把判断和修改放在服务端一起执行 | 可以 |

另外，Pipeline 的批次不能无限增大，Redis 需要缓存响应，客户端也要接收和处理结果，批次太大可能增加内存和延迟。请求超时后，还可能无法确认哪些命令已经执行，因此重试时也要考虑幂等。
