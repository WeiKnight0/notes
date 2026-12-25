---
title: Spring：MyBatis
date: 2026-10-04
lang: zh-cn
parent: Interview/Java/
---

> 原文来源：[小林coding — Spring 面试题（Mybatis）](https://www.xiaolincoding.com/interview/spring.html)

## 与传统的JDBC相比，MyBatis的优点？

- 基于 SQL 语句编程，相当灵活，不会对应用程序或者数据库的现有设计造成任 何影响，SQL 写在 XML 里，解除 sql 与程序代码的耦合，便于统一管理；提供 XML 标签，支持编写动态 SQL 语句，并可重用。
- 与直接使用 JDBC 相比，封装了参数设置、结果集映射和资源管理等重复代码；独立使用时仍要正确关闭 SqlSession，与 Spring 整合后通常由相关组件管理会话和连接；
- 很好的与各种数据库兼容，因为 MyBatis 使用 JDBC 来连接数据库，所以只要 JDBC 支持的数据库 MyBatis 都支持。
- 能够与 Spring 很好的集成，开发效率高
- 提供映射标签，支持对象与数据库的 ORM 字段关系映射；提供对象关系映射 标签，支持对象关系组件维护。

## MyBatis觉得在哪方面做的比较好？

MyBatis 在 **SQL 灵活性**、**动态 SQL 支持**、**结果集映射**和**与 Spring 整合**这几个方面比较实用，尤其适合重视 SQL 可控性的项目。

- SQL 与代码解耦，灵活可控：MyBatis 允许开发者直接编写和优化 SQL，相比全自动 ORM（如 Hibernate），MyBatis 让开发者明确知道每条 SQL 的执行逻辑，便于性能调优。

```xml
<!-- 示例：XML 中定义 SQL -->
<select id="findUserWithRole" resultMap="userRoleMap">
    SELECT u.id AS user_id, u.name AS user_name,
           r.id AS role_id, r.role_name
    FROM user u 
    LEFT JOIN user_role ur ON u.id = ur.user_id
    LEFT JOIN role r ON ur.role_id = r.id 
    WHERE u.id = #{userId}
</select>
```

- 动态 SQL 的强大支持：比如可以动态拼接SQL，通过 `<if>`, `<choose>`, `<foreach>` 等标签动态生成 SQL，避免 Java 代码中繁琐的字符串拼接。

```xml
<select id="searchUsers" resultType="User">
    SELECT * FROM user
    <where>
        <if test="name != null">AND name LIKE #{name}</if>
        <if test="status != null">AND status = #{status}</if>
    </where>
</select>
```

- 自动映射与自定义映射结合：自动将查询结果字段名与对象属性名匹配（如驼峰转换）。

```xml
<resultMap id="userRoleMap" type="User">
    <id property="id" column="user_id"/>
    <result property="name" column="user_name"/>
    <collection property="roles" ofType="Role" notNullColumn="role_id">
        <id property="id" column="role_id"/>
        <result property="roleName" column="role_name"/>
    </collection>
</resultMap>
```

- 插件扩展机制：可编写插件拦截 SQL 执行过程，实现分页、性能监控、SQL 改写等通用逻辑。

```java
@Intercepts({
    @Signature(type = Executor.class, method = "query",
        args = {MappedStatement.class, Object.class, RowBounds.class, ResultHandler.class})
})
public class SqlMonitorPlugin implements Interceptor {
    @Override
    public Object intercept(Invocation invocation) throws Throwable {
        // 在这里添加 SQL 监控等逻辑
        return invocation.proceed();
    }
}
```

- 与 Spring 生态无缝集成：通过 `@MapperScan` 快速扫描 Mapper 接口，结合 Spring 事务管理，配置简洁高效。

```java
@Configuration
@MapperScan("com.example.mapper")
public class MyBatisConfig {
    // 数据源和 SqlSessionFactory 配置
}
```

## 还记得JDBC连接数据库的步骤吗？

主要是 **获取连接 → 创建语句 → 设置参数 → 执行 SQL → 处理结果 → 释放资源**。

1. **准备驱动**：引入数据库 JDBC 驱动。JDBC 4.0 起，驱动通常可以通过 SPI 自动加载，一般不需要再手动 `Class.forName()`。
2. **获取连接**：示例可以用 DriverManager，实际项目一般通过 DataSource 和连接池获取。
3. **创建语句并设置参数**：带有外部参数时优先使用 PreparedStatement，通过占位符传递数据，不要把用户输入直接拼接进 SQL。
4. **执行 SQL**：查询使用 `executeQuery()`，更新通常使用 `executeUpdate()`。
5. **处理结果**：通过 ResultSet 遍历结果并读取字段。
6. **释放资源**：使用 try-with-resources，异常时也能关闭 ResultSet、Statement 和 Connection。

例如：

```java
import java.sql.*;

public class Main {
    public static void main(String[] args) {
        String sql = "SELECT id, username FROM users WHERE id = ?";
        try (Connection connection = DriverManager.getConnection(
                    "jdbc:mysql://localhost:3306/mydatabase", "username", "password");
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setLong(1, 1L);
            try (ResultSet resultSet = statement.executeQuery()) {
                while (resultSet.next()) {
                    System.out.println(resultSet.getString("username"));
                }
            }
        } catch (SQLException exception) {
            exception.printStackTrace();
        }
    }
}
```

如果需要手动管理事务，还要关闭自动提交，成功时 commit，失败时 rollback。通过连接池获取的连接调用 `close()`，通常是归还连接池；在 Spring 管理的事务中，则应通过相应的数据访问组件配合管理连接。

## 如果项目中要用到原生的mybatis去查询，该怎样写？

这里要先区分：**在 Spring Boot 里使用 MyBatis，和脱离 Spring 独立使用 MyBatis，获取 Mapper 和管理 SqlSession 的方式不同**。

以 Spring Boot 项目为例，主要有下面几步：

1. 引入与项目版本兼容的 `mybatis-spring-boot-starter`、数据库驱动，并配置数据源。
2. 创建实体类和 Mapper 接口，用 `@Mapper` 或启动配置中的 `@MapperScan` 注册 Mapper。
3. 编写 XML 映射，namespace 对应 Mapper 接口全限定名，SQL 的 id 对应接口方法名。
4. 配置 Mapper XML 的位置，在 Service 中注入 Mapper 并调用。

比如 Mapper 接口放在 `com.example.dao` 包下：

```java
@Mapper
public interface UserMapper {
    User selectUserById(@Param("id") Long id);
}
```

在 `resources/mapper/UserMapper.xml` 中定义 SQL，假设实体类是 `com.example.model.User`，具有对应属性及访问方法：

```xml
<mapper namespace="com.example.dao.UserMapper">
    <select id="selectUserById" resultType="com.example.model.User">
        SELECT id, username, email FROM users WHERE id = #{id}
    </select>
</mapper>
```

配置 XML 扫描路径：

```yaml
mybatis:
  mapper-locations: classpath*:mapper/*.xml
```

然后在服务层调用：

```java
@Service
public class UserService {
    private final UserMapper userMapper;

    public UserService(UserMapper userMapper) {
        this.userMapper = userMapper;
    }

    public User getUser(Long id) {
        return userMapper.selectUserById(id);
    }
}
```

如果完全不用 Spring，就要根据 `mybatis-config.xml` 创建 SqlSessionFactory，在配置中注册数据源和 Mapper，再自己打开和关闭 SqlSession：

```java
try (InputStream input = Resources.getResourceAsStream("mybatis-config.xml")) {
    SqlSessionFactory factory = new SqlSessionFactoryBuilder().build(input);
    try (SqlSession session = factory.openSession()) {
        UserMapper mapper = session.getMapper(UserMapper.class);
        User user = mapper.selectUserById(1L);
    }
}
```

SqlSessionFactory 通常创建一次并复用，**SqlSession 本身不能被多个线程共享**。独立使用时执行写操作还需要按配置提交或回滚；Spring 整合场景通常通过 Mapper 代理和 SqlSessionTemplate 管理会话，并配合 Spring 事务。

## Mybatis里的 # 和 $ 的区别？

核心区别是：**`#{}` 是参数绑定，`${}` 是文本替换**。

- **`#{}`**：在默认的 PreparedStatement 执行方式下，会转换成 `?` 占位符，再通过 JDBC 设置参数。用户输入作为数据传递，不会因为其中包含 SQL 关键字就变成 SQL 结构，适合用户名、id、日期等参数值。
- **`${}`**：直接把内容拼进 SQL 文本中，输入内容可能改变 SQL 结构，存在 SQL 注入风险。即使最终仍然使用 PreparedStatement 执行，也不能消除这部分文本拼接的风险。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/spring/e627a2ae_mybatis-parameter-text-substitution.png)

比如：

```xml
<select id="selectByName" resultType="com.example.model.User">
    SELECT id, username FROM users WHERE username = #{name}
</select>
```

这里生成的 SQL 类似 `WHERE username = ?`，不需要手动给 `#{name}` 再加引号。

那为什么还需要 `${}`？因为表名、列名、排序方向这些属于 SQL 结构，不能直接用 `?` 当成标识符。确实需要动态选择时，应该使用**服务端白名单或 `<choose>` 等方式限定允许的选项**，不能直接把用户传入的字符串拼进去。

面试时还可以补一句：`#{}` 不代表所有 SQL 都一定更快，性能还和数据库、驱动和执行计划有关；它最关键的价值是正确进行参数绑定，降低参数值导致 SQL 注入的风险。

## MyBatis的执行流程是什么？

MyBatis 的核心是**把 Mapper 方法调用转换成 SQL 执行，再把结果映射成 Java 对象**。

大致流程可以分成两部分：

- **启动时**：读取配置和 Mapper 映射，把每条 SQL 的信息封装成 MappedStatement，统一放在 Configuration 中，再创建 SqlSessionFactory。
- **执行时**：获取 SqlSession 和 Mapper 代理，调用接口方法时，由 MapperProxy 找到对应的 SQL 定义，交给执行器执行。

一次普通查询的主要链路是：

**Mapper 代理 → SqlSession → Executor → StatementHandler → JDBC → ResultSetHandler**。

其中：

- **Executor**：负责执行调度，并处理一级缓存；开启二级缓存时还会有 CachingExecutor 包装。
- **StatementHandler**：准备和执行 JDBC Statement。
- **ParameterHandler**：设置 SQL 参数，结合 TypeHandler 完成 Java 类型和 JDBC 类型的转换。
- **ResultSetHandler**：按 resultType 或 resultMap 把结果映射成对象。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/spring/cf65c580_mybatis-query-execution.png)

所以 Mapper 接口没有实现类也能调用，是因为运行时拿到的是代理对象，而不是 MyBatis 替我们生成了一份手写风格的 DAO 源码。

## MyBatis的一级缓存和二级缓存有什么区别？

**一级缓存属于 SqlSession，二级缓存通常属于 Mapper 的 namespace**。

- **一级缓存**：默认启用，默认作用范围是 SESSION。同一个 SqlSession 内重复执行相同查询，如果缓存键一致，期间没有触发清理，通常可以复用结果。缓存键不只是 SQL，还包括语句标识、参数、分页信息等。更新、提交、回滚、关闭会话或显式清理等操作会清理本地缓存，也可以配置 `localCacheScope=STATEMENT` 缩小复用范围。
- **二级缓存**：需要满足全局缓存开关以及 Mapper 的 `<cache/>`、`@CacheNamespace` 等配置，才会参与查询。它可以跨 SqlSession 共享结果，常见情况下会在会话提交后发布缓存结果；具体关闭行为还取决于会话是否需要提交或回滚。回滚事务的修改不能当成已提交结果发布。

开启二级缓存后，典型查询路径是：**二级缓存 → 一级缓存 → 数据库**，但前提是这条语句允许使用对应缓存。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/spring/d87d1a60_mybatis-cache-scopes.png)

和 Spring 整合时还要注意：Mapper 多次调用不一定使用同一个底层 SqlSession。在同一个 Spring 事务内，通常会复用事务绑定的会话；没有事务时，会话可能在每次调用后关闭，所以不能只看 Mapper 对象相同就认定一级缓存会命中。

二级缓存也有一致性边界：一个 namespace 下的更新通常只清理关联的缓存，其他 Mapper 或外部程序修改同一张表，不一定会让这里的缓存失效。所以对更新频繁、跨表关联复杂的数据，不能随意开启二级缓存，更不能把它直接当成 Redis 那样的跨进程共享缓存。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/spring/e72e318a_mybatis-cache-stale-read.png)

## resultType 和 resultMap 有什么区别？

**resultType 用于指定结果对象类型，resultMap 用于显式定义字段与对象属性之间的映射关系**。

如果字段名和属性名一致，或者通过 SQL 别名、开启下划线转驼峰就能对应，使用 resultType 比较方便。MyBatis 会根据自动映射规则填充属性，并不是不需要任何映射过程。

如果字段与属性差异较大，或者涉及一对一、一对多等复杂结果，就适合用 resultMap：

- `id`、`result`：定义普通字段映射，id 还可以帮助识别结果对象。
- `association`：映射一个关联对象。
- `collection`：映射关联集合，比如用户的多个角色。

同一个查询通常选择 resultType 或 resultMap 其中一个，不同时配置。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/spring/a01546d9_resultmap-one-to-many.png)

还要留意一对多查询的 **N+1 问题**：先查询 N 个用户，再给每个用户单独查一次角色，就可能执行 N+1 次查询。可以根据场景用关联查询映射结果，或者批量查询后组装；开启延迟加载只会推迟查询时间，不一定减少最终的查询次数。

## MybatisPlus和Mybatis的区别？

MybatisPlus是一个基于MyBatis的增强工具库，旨在简化开发并提高效率。以下是MybatisPlus和MyBatis之间的一些主要区别：

- **CRUD操作**：MybatisPlus通过继承BaseMapper接口，提供了一系列内置的快捷方法，使得CRUD操作更加简单，无需编写重复的SQL语句。
- **代码生成器**：MybatisPlus提供了代码生成器功能，可以根据数据库表结构自动生成实体类、Mapper接口以及XML映射文件，减少了手动编写的工作量。
- **通用方法封装**：MybatisPlus封装了许多常用的方法，如条件构造器、排序、分页查询等，简化了开发过程，提高了开发效率。
- **分页插件**：MybatisPlus内置了分页插件，支持各种数据库的分页查询，开发者可以轻松实现分页功能，而在传统的MyBatis中，需要开发者自己手动实现分页逻辑。
- **多租户支持**：MybatisPlus提供了多租户的支持，可以轻松实现多租户数据隔离的功能。
- **注解支持**：MybatisPlus引入了更多的注解支持，使得开发者可以通过注解来配置实体与数据库表之间的映射关系，减少了XML配置文件的编写。

## MyBatis运用了哪些常见的设计模式？

比较典型的有下面这些：

- **建造者模式**：SqlSessionFactoryBuilder、XMLConfigBuilder 等，负责解析配置并逐步构建所需对象。
- **工厂模式**：SqlSessionFactory 负责创建 SqlSession，MapperProxyFactory 负责创建 Mapper 代理。
- **代理模式**：MapperProxy 用 JDK 动态代理把 Mapper 接口方法转换成 SQL 执行；延迟加载也会使用代理，具体实现要结合配置和版本。
- **组合模式**：动态 SQL 里的 SqlNode 可以组合成树状结构，统一处理 `<if>`、`<choose>` 等节点。
- **模板方法模式**：BaseExecutor 定义部分执行流程，由 SimpleExecutor、ReuseExecutor、BatchExecutor 提供具体行为。
- **适配器模式**：Log 接口把不同日志框架适配成统一的调用方式。
- **装饰器模式**：缓存中的 LruCache 等装饰器，在基础缓存外面增加淘汰等能力；CachingExecutor 则在执行器外面增加二级缓存处理。

还可以提一下 ErrorContext：它通过 ThreadLocal 管理当前线程的错误上下文，**不是整个 JVM 共享同一个可变上下文对象**。面试时举两三个自己理解的例子，比罗列一长串模式更容易回答追问。
