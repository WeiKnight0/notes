---
title: Spring：SpringBoot
date: 2026-10-04
lang: zh-cn
parent: Interview/Java/
---

> 原文来源：[小林coding — Spring 面试题（SpringBoot）](https://www.xiaolincoding.com/interview/spring.html)

## 为什么使用springboot

- 简化开发：Spring Boot通过提供一系列的开箱即用的组件和自动配置，简化了项目的配置和开发过程，开发人员可以更专注于业务逻辑的实现，而不需要花费过多时间在繁琐的配置上。
- 快速启动：Spring Boot提供了快速的应用程序启动方式，可通过内嵌的Tomcat、Jetty或Undertow等容器快速启动应用程序，无需额外的部署步骤，方便快捷。
- 自动化配置：Spring Boot通过自动配置功能，根据项目中的依赖关系和约定俗成的规则来配置应用程序，减少了配置的复杂性，使开发者更容易实现应用的最佳实践。

## SpringBoot比Spring好在哪里

- Spring Boot 提供了自动化配置，大大简化了项目的配置过程。通过约定优于配置的原则，很多常用的配置可以自动完成，开发者可以专注于业务逻辑的实现。
- Spring Boot 提供了快速的项目启动器，通过引入不同的 Starter，可以快速集成常用的框架和库（如数据库、消息队列、Web 开发等），极大地提高了开发效率。
- Spring Boot 支持内嵌 Web 服务器，常见的 Servlet Web starter 默认使用 Tomcat，也可以按版本和依赖选择其他实现。应用可以打包成可执行 JAR，直接运行。

## SpringBoot用到哪些设计模式？

Spring Boot 本身建立在 Spring 之上，所以 IoC 的工厂、AOP 的代理、容器事件的观察者等模式也会出现。如果问 Boot 的特点，我会重点举启动和扩展相关的例子：

- **工厂模式**：ServletWebServerFactory 根据实现创建对应的内嵌 Web 服务器，应用不需要直接负责服务器的完整创建过程。
- **策略模式**：Tomcat、Jetty 等服务器工厂提供不同实现，上层通过统一接口使用，具体支持哪些实现取决于 Boot 版本和依赖。
- **观察者模式**：启动过程中会发布准备环境、上下文刷新完成、应用就绪等事件，监听器可以在不同阶段执行逻辑。
- **模板方法模式**：底层 ApplicationContext 的 `refresh()` 固定了容器刷新的主流程，Web 上下文通过扩展相应步骤接入服务器创建等功能。

另外，starter 和条件化自动配置是 Boot 的重要机制，但不能因为它们很常用，就直接把它们当成某一种经典设计模式。面试里把具体类、调用关系和解决的问题连起来，回答会更清楚。

## 怎么理解SpringBoot中的约定大于配置

约定大于配置是Spring Boot的核心设计理念，它通过**预设合理的默认行为和项目规范**，大幅减少开发者需要手动配置的步骤，从而提升开发效率和项目标准化程度。

理解 Spring Boot 中的“约定大于配置”原则，可以从以下几个方面来解释：

- **自动化配置**：Spring Boot 提供了大量的自动化配置，通过分析项目的依赖和环境，自动配置应用程序的行为。开发者无需显式地配置每个细节，大部分常用的配置都已经预设好了。例如，引入`spring-boot-starter-web`后，Spring Boot会自动配置内嵌Tomcat和Spring MVC，无需手动编写XML。
- **默认配置**：Spring Boot 为诸多方面提供大量默认配置，如连接数据库、设置 Web 服务器、处理日志等。开发人员无需手动配置这些常见内容，框架已做好决策。例如，默认的日志配置可让应用程序快速输出日志信息，无需开发者额外繁琐配置日志级别、输出格式与位置等。
- **约定的项目结构**：Spring Boot 提倡特定项目结构，通常主应用程序类（含 main 方法）置于根包，控制器类、服务类、数据访问类等分别放在相应子包，如`com.example.demo.controller`放控制器类，`com.example.demo.service`放服务类等。此约定使团队成员更易理解项目结构与组织，新成员加入项目时能快速定位各功能代码位置，提升协作效率。

## SpringBoot的项目结构是怎么样的？

一个正常的企业项目里一种通用的项目结构和代码层级划分的指导意见。按这《阿里巴巴Java开发手册》时本书上说的，一般分为如下几层：

![](https://cdn.xiaolincoding.com/picgo/1721712085278-f25ffdd1-26bc-4a7c-928a-42e48501b285.png)

- 开放接口层：可直接封装 Service 接口暴露成 RPC 接口；通过 Web 封装成 http 接口；网关控制层等。
- 终端显示层：各个端的模板渲染并执行显示的层。当前主要是 velocity 渲染，JS 渲染，JSP 渲染，移动端展示等。
- Web 层：主要是对访问控制进行转发，各类基本参数校验，或者不复用的业务简单处理等。
- Service 层：相对具体的业务逻辑服务层。
- Manager 层：通用业务处理层，它有如下特征：
  - 1）对第三方平台封装的层，预处理返回结果及转化异常信息，适配上层接口。
  - 2）对 Service 层通用能力的下沉，如缓存方案、中间件通用处理。
  - 3）与 DAO 层交互，对多个 DAO 的组合复用。
- DAO 层：数据访问层，与底层 MySQL、Oracle、Hbase、OceanBase 等进行数据交互。
- 第三方服务：包括其它部门 RPC 服务接口，基础平台，其它公司的 HTTP 接口，如淘宝开放平台、支付宝付款服务、高德地图服务等。
- 外部接口：外部（应用）数据存储服务提供的接口，多见于数据迁移场景中。

如果从一个用户访问一个网站的情况来看，对应着上面的项目代码结构来分析，可以贯穿整个代码分层：

![](https://cdn.xiaolincoding.com/picgo/1721712159282-79195670-9acf-4bfb-93b1-47d089a4bc1c.png)

对应代码目录的流转逻辑就是：

![](https://cdn.xiaolincoding.com/picgo/1721712166152-4774fdac-cb1e-4fb1-929e-3ae130145aa8.png)

所以，以后每当我们拿到一个新的项目到手时，只要按照这个思路去看别人项目的代码，应该基本都是能理得顺的。

## SpringBoot自动装配原理是什么？

> 什么是自动装配？

Spring Boot 的自动装配，可以理解为：**根据项目引入的依赖、配置属性和已经存在的 Bean，自动补齐一套常用的配置**。

比如项目引入 JDBC 相关依赖，配置了数据源连接信息，又没有自己定义 DataSource，Spring Boot 就可以通过数据源自动配置创建对应的 Bean。它不是把依赖包里的所有类都扫进容器，而是按约定发现自动配置类，再通过条件判断决定是否生效。

> SpringBoot自动装配原理

首先看 `@SpringBootApplication`，其中最关键的是三个注解：

![](https://cdn.xiaolincoding.com/picgo/1719493065090-4ce24f82-8f39-4aa6-b399-671e68e9c18f.png)

- **`@SpringBootConfiguration`**：标识 Spring Boot 配置类，底层建立在 `@Configuration` 之上。
- **`@ComponentScan`**：扫描应用组件，默认从启动类所在包及其子包开始找 `@Component`、`@Service` 等。
- **`@EnableAutoConfiguration`**：开启自动配置，是这个问题的重点。

继续看 `@EnableAutoConfiguration`：

![](https://cdn.xiaolincoding.com/picgo/1719495511568-bc5f9e21-9e2c-4888-91a8-4048058ff408.png)

这里有两个关键部分：

- **`@AutoConfigurationPackage`**：记录自动配置默认使用的基础包，供 JPA 实体扫描等功能参考。它本身不负责扫描所有 `@Component`，也不是直接开启 `@MapperScan`。
- **`@Import(AutoConfigurationImportSelector.class)`**：通过自动配置导入选择器获取候选配置类，并参与筛选和导入。

`AutoConfigurationImportSelector` 实现了 `DeferredImportSelector`，让自动配置的导入延后处理，便于结合用户配置进行判断。整个过程可以按下面几步记：

1. **读取候选配置**：从类路径中的自动配置元数据文件获取配置类的全限定类名。
2. **去重和排除**：去掉重复项，处理 `exclude`、`excludeName`、`spring.autoconfigure.exclude` 等排除配置。
3. **筛选和排序**：通过导入过滤器做部分条件筛选，再根据自动配置之间的 before、after 等关系确定处理顺序。
4. **解析配置并注册 Bean**：Spring 继续解析这些配置类，评估类和 `@Bean` 方法上的条件，满足条件才注册相应的 Bean 定义，之后由容器按生命周期创建对象。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/spring/13c297fa_boot-autoconfiguration-pipeline.png)

这里要区分版本：

| **版本** | **自动配置类的注册方式** |
| --- | --- |
| **Spring Boot 2.6及以前** | `META-INF/spring.factories` 中的 `org.springframework.boot.autoconfigure.EnableAutoConfiguration` 条目 |
| **Spring Boot 2.7** | 新增并推荐 `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`，同时兼容旧方式 |
| **Spring Boot 3.x起** | 使用 `AutoConfiguration.imports`，不再通过上述 spring.factories 条目注册自动配置类 |

`AutoConfiguration.imports` 每行写一个自动配置类名，不需要再写 `EnableAutoConfiguration` 这个键。**它里面列的是自动配置类，比如 DataSourceAutoConfiguration，不是 RedisTemplate 这样的普通业务或基础设施 Bean 类**。`spring.factories` 仍然可以用于其他扩展点，不能说这个文件被整个废弃了。

> 为什么自定义Bean之后，自动配置通常会退让？

因为自动配置中大量使用了条件注解：

- **`@ConditionalOnClass`**：类路径中存在指定类时才生效。
- **`@ConditionalOnMissingBean`**：容器里没有符合条件的 Bean 时才生效。
- **`@ConditionalOnProperty`**：配置属性满足要求时才生效。
- **`@ConditionalOnWebApplication`**：当前应用是指定类型的 Web 应用时才生效。

比如数据源自动配置发现用户已经提供了 DataSource，就可以跳过默认创建逻辑。这里通常是**按类型等条件决定是否退让，不是简单地“同名 Bean 后注册的覆盖前面的”**。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/spring/f8e0261f_autoconfiguration-backoff.png)

面试时可以顺着这条链路回答：**启动注解开启自动配置 → 导入选择器读取候选类 → 排除、筛选和排序 → 条件注解控制配置及 Bean 注册 → 容器创建 Bean**。

## 说几个启动器（starter)？

- **spring-boot-starter-web**：这是最常用的起步依赖之一，它包含了Spring MVC和Tomcat嵌入式服务器，用于快速构建Web应用程序。
- **spring-boot-starter-security**：提供了Spring Security的基本配置，帮助开发者快速实现应用的安全性，包括认证和授权功能。
- **mybatis-spring-boot-starter**：这个Starter是由MyBatis团队提供的，用于简化在Spring Boot应用中集成MyBatis的过程。它自动配置了MyBatis的相关组件，包括SqlSessionFactory、MapperScannerConfigurer等，使得开发者能够快速地开始使用MyBatis进行数据库操作。
- **spring-boot-starter-data-jpa** 或 **spring-boot-starter-jdbc**：如果使用的是 Java Persistence API (JPA) 进行数据库操作，那么应该使用 `spring-boot-starter-data-jpa`。这个 Starter 包含了 Hibernate（JPA 实现）、Spring Data JPA、HikariCP 连接池等必要的库。**注意：该 Starter 不包含具体数据库的 JDBC 驱动，如要连接 MySQL 还需另外引入 `mysql-connector-j` 依赖**，并在 application.properties 或 application.yml 中配置 MySQL 的连接信息。如果倾向于直接使用 JDBC 而不通过 JPA，那么可以使用 `spring-boot-starter-jdbc`，它提供了基本的 JDBC 支持。
- **spring-boot-starter-data-redis**：用于集成 Redis 缓存和数据存储服务。这个 Starter 包含了与 Redis 交互所需的客户端（**自 Spring Boot 2.0 起默认是 Lettuce 客户端**，它基于 Netty 实现，线程安全且支持响应式；如需使用 Jedis，需要在依赖中排除 lettuce-core 并手动引入 jedis），以及 Spring Data Redis 的支持，使得在 Spring Boot 应用中使用 Redis 变得非常便捷。同样地，需要在配置文件中设置 Redis 服务器的连接详情。
- **spring-boot-starter-test**：包含了单元测试和集成测试所需的库，如JUnit, Spring Test, AssertJ等，便于进行测试驱动开发(TDD)。

## 写过SpringBoot starter吗?

自定义 starter 的核心是**把依赖、配置属性和自动配置封装好，让使用方引入依赖后就能按约定使用**。

我一般会把它拆成两部分：`autoconfigure` 模块放自动配置和配置属性，`starter` 模块负责聚合依赖。功能比较小的时候，也可以合并成一个模块。下面以 Spring Boot 2.7 及之后支持的写法为例。

> 步骤1：定义功能类

假设我们要封装一个简单的消息服务，下面这些类都放在 `com.example.starter` 包下：

```java
public class MyService {
    private final String name;

    public MyService(String name) {
        this.name = name;
    }

    public String getName() {
        return name;
    }
}
```

这个类不需要加 `@Service`，后面通过自动配置的 `@Bean` 方法创建，避免依赖使用方的包扫描。

> 步骤2：定义配置属性

```java
@ConfigurationProperties(prefix = "my")
public class MyProperties {
    private String name = "default";
    private boolean enabled = true;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public boolean isEnabled() { return enabled; }
    public void setEnabled(boolean enabled) { this.enabled = enabled; }
}
```

> 步骤3：编写自动配置类

```java
@AutoConfiguration
@EnableConfigurationProperties(MyProperties.class)
@ConditionalOnProperty(prefix = "my", name = "enabled",
        havingValue = "true", matchIfMissing = true)
public class MyAutoConfiguration {
    @Bean
    @ConditionalOnMissingBean(MyService.class)
    public MyService myService(MyProperties properties) {
        return new MyService(properties.getName());
    }
}
```

`@EnableConfigurationProperties` 负责注册配置属性 Bean 并启用绑定，`@ConditionalOnProperty` 让使用方可以关闭这个功能，`@ConditionalOnMissingBean` 则让使用方能够提供自己的实现。封装可选的第三方库时，还可以通过 `@ConditionalOnClass` 检查依赖是否存在。

> 步骤4：注册自动配置

在 `src/main/resources/META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` 中写入：

```text
com.example.starter.MyAutoConfiguration
```

如果还需要兼容 Spring Boot 2.6 及以前，则要结合对应版本使用 `@Configuration` 和 `spring.factories` 注册方式，不能直接照搬 `@AutoConfiguration`。

> 步骤5：聚合依赖并使用

starter 引入 autoconfigure 模块和功能所需的依赖，发布到 Maven 仓库后，使用方只需要引入 starter，并配置属性：

```yaml
my:
  name: Hello World
  enabled: true
```

之后就可以在业务组件里注入 `MyService`。starter 本身不需要提供主启动类，也不一定要引入 `spring-boot-starter-web`，除非它的功能确实依赖 Web。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/spring/a781055e_starter-wiring.png)

实际开发还要验证三个关键场景：**默认配置能创建 Bean、关闭功能时不创建 Bean、使用方提供自定义 Bean 时自动配置能够退让**，这几个场景可以用 `ApplicationContextRunner` 来验证。

## SpringBoot启动流程大致是什么？

Spring Boot 启动入口通常是 `SpringApplication.run()`，但核心还是**准备环境、创建并刷新 Spring 容器，最后执行启动后的任务**。

大致可以分成下面几步：

1. **准备 SpringApplication**：确定应用类型，准备初始化器和监听器等基础组件。
2. **准备 Environment**：处理命令行参数，读取配置数据，确定激活的 Profile，形成应用的配置环境。
3. **创建 ApplicationContext**：根据应用类型创建对应的上下文，例如 Servlet Web 应用使用支持 Web 服务器的上下文。
4. **准备并刷新容器**：注册启动类等 Bean 定义，执行后置处理器，解析组件扫描和自动配置，实例化非懒加载单例 Bean。
5. **启动 Web 服务器**：Web 应用在上下文刷新过程中创建和启动内嵌服务器，这不是等所有启动后回调结束才开始的。
6. **执行启动任务**：上下文刷新完成后发布相关事件，调用 ApplicationRunner、CommandLineRunner，最后发布应用就绪事件。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/spring/379d6f1b_boot-startup-timeline.png)

`ApplicationRunner` 接收解析后的 ApplicationArguments，`CommandLineRunner` 接收原始字符串参数，多个 Runner 可以通过 `@Order` 等方式安排执行顺序。

如果启动失败，我会结合异常所在阶段排查：配置没读到、Bean 创建失败、自动配置条件没满足、端口占用，还是 Runner 执行失败。

## 自动配置没有生效，怎么排查？

我会先确认**自动配置类有没有被发现，再确认哪个条件没满足**。

- **看依赖和版本**：starter 是否真的在类路径里，相关第三方类是否存在，Spring Boot 与 starter 的版本是否兼容。
- **看注册方式**：自定义自动配置是否写进对应版本支持的元数据文件，文件路径、包名是否正确。
- **看条件**：配置属性是否满足要求，是否已经有同类型 Bean 导致 `@ConditionalOnMissingBean` 退让，当前应用类型是否符合要求。
- **看排除配置**：是否在启动注解或 `spring.autoconfigure.exclude` 中排除了这个自动配置。
- **看条件评估报告**：启动时添加 `--debug`，查看哪些配置匹配、哪些没有匹配，以及原因。项目启用了相关 Actuator 端点时，也可以通过 conditions 端点查看。

比如引入了数据源 starter 但 Bean 没有按预期创建，可能是缺少驱动或连接信息，也可能是用户定义的 DataSource 让默认配置退让。要根据报告定位原因，不要只看到“自动”两个字就认为任何依赖都会立即生效。

## @Value 和 @ConfigurationProperties 有什么区别？

**`@Value` 更适合注入零散的配置值，`@ConfigurationProperties` 更适合把一组配置绑定到对象里**。

比如只取一个开关，可以用 `@Value("${feature.enabled:false}")`；如果一个组件有地址、超时、重试次数等多项配置，我通常会定义一个配置属性类，按同一个前缀统一绑定。

- **`@Value`**：使用简单，支持占位符和 SpEL 表达式，但大量字段散落在不同类里时不方便管理。
- **`@ConfigurationProperties`**：支持结构化绑定、嵌套对象、集合和宽松绑定，可以结合 `@Validated` 进行配置校验，也方便生成 IDE 配置提示。它不会像 `@Value` 那样对属性值求值 SpEL。

配置属性类也需要被注册到容器中，可以用 `@EnableConfigurationProperties` 或 `@ConfigurationPropertiesScan`，不是只写一个注解就一定会被加载。

## SpringBoot配置文件的优先级是怎样的？

Spring Boot 可以从多个来源读取配置，**同一个属性同时出现在多个来源时，由优先级更高的来源覆盖**。

以 Spring Boot 2.4 之后常见的默认配置为例，下面这些来源从高到低可以这样记：

**命令行参数 → Java 系统属性 → 操作系统环境变量 → 应用配置文件中的值**。

配置文件这一层，在默认加载规则下，通常是：**包外的 Profile 配置 → 包外的普通配置 → 包内的 Profile 配置 → 包内的普通配置**。Profile 配置指 `application-prod.yml` 这类文件，只有对应 Profile 激活时才参与加载。

比如包内 `application.yml` 把端口设置为 8080，环境变量设置了 `SERVER_PORT=8081`，启动参数又写了 `--server.port=8082`，最终通常用 8082。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/spring/52b22eee_configuration-priority.png)

上面只列了常见来源，测试属性、`SPRING_APPLICATION_JSON`、配置导入等还有各自的优先级。配置了自定义 location 或 import 时，也要按实际加载顺序判断，不能把这条简化顺序当成所有场景的完整规则。

## SpringBoot里面有哪些重要的注解？还有一个配置相关的注解是哪个？

Spring Boot 中一些常用的注解包括：

- **@SpringBootApplication**：用于标注主应用程序类，标识一个Spring Boot应用程序的入口点，同时启用自动配置和组件扫描。
- **@Controller**：标识控制器类，处理HTTP请求。
- **@RestController**：结合@Controller和@ResponseBody，返回RESTful风格的数据。
- **@Service**：标识服务类，通常用于标记业务逻辑层。
- **@Repository**：标识数据访问组件，通常用于标记数据访问层。
- **@Component**：通用的Spring组件注解，表示一个受Spring管理的组件。
- **@Autowired**：用于自动装配Spring Bean。
- **@Value**：用于注入配置属性值。
- **@RequestMapping**：用于映射HTTP请求路径到Controller的处理方法。
- **@GetMapping**、@PostMapping、@PutMapping、@DeleteMapping：简化@RequestMapping的GET、POST、PUT和DELETE请求。

另外，几个与配置相关的重要注解是：

- **@Configuration**：用于指定配置类，通常与 `@Bean` 配合定义由容器管理的 Bean。
- **@ConfigurationProperties**：将指定前缀的一组配置绑定到 Java 对象中。
- **@EnableConfigurationProperties**：注册指定的配置属性类并启用绑定。
- **@ConfigurationPropertiesScan**：扫描并注册配置属性类。

## springboot怎么开启事务？

在 Spring Boot 中，如果已经配置好受支持的数据源和对应事务管理器，通常在由 Spring 管理的服务方法上添加 `@Transactional` 就可以使用声明式事务。调用时还需要经过代理对象。

例如，假设我们有一个 UserService 接口，其中有一个保存用户的方法 saveUser()：

```java
public interface UserService {
    void saveUser(User user);
}
```

我们希望在这个方法中开启事务，只需在该方法上添加 `@Transactional` 注解，如下所示：

```java
@Service
public class UserServiceImpl implements UserService {

    @Autowired
    private UserRepository userRepository;

    @Override
    @Transactional
    public void saveUser(User user) {
        userRepository.save(user);
    }
}
```

这样，当调用 saveUser() 方法时，Spring 就会自动为该方法开启一个事务。如果方法执行成功，事务会自动提交；如果方法抛出 **RuntimeException 或 Error**，事务会自动回滚。**注意：`@Transactional` 默认只对 RuntimeException 和 Error 触发回滚，受检异常（checked Exception，如 IOException）默认不会回滚，如果希望受检异常也回滚，需要配置 `@Transactional(rollbackFor = Exception.class)`**。在有合适的事务管理器，且相关自动配置条件满足时，Spring Boot 通常会自动启用事务管理，无需再手动添加 `@EnableTransactionManagement`。仅引入 JDBC 依赖而没有可用的数据源配置，并不能保证事务可以使用。

事务相关的依赖通常通过 `spring-boot-starter-jdbc` 或 `spring-boot-starter-data-jpa` 引入（它们会带入 `PlatformTransactionManager`）：

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-jdbc</artifactId>
</dependency>
```

## Springboot怎么做到导入就可以直接使用的？

这个主要依赖于自动配置、起步依赖和条件注解等特性。

> 起步依赖

起步依赖是一种特殊的 Maven 或 Gradle 依赖，它将项目所需的一系列依赖打包在一起。例如，`spring-boot-starter-web` 这个起步依赖就包含了 Spring Web MVC、Tomcat 等构建 Web 应用所需的核心依赖。

开发者只需在项目中添加一个起步依赖，Maven 或 Gradle 就会自动下载并管理与之关联的所有依赖，避免了手动添加大量依赖的繁琐过程。

比如，在 `pom.xml` 中添加 `spring-boot-starter-web` 依赖：

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-web</artifactId>
</dependency>
```

> 自动配置

Spring Boot 的自动配置机制会根据类路径下的依赖和开发者的配置，自动创建和配置应用所需的 Bean。它通过 `@EnableAutoConfiguration` 注解启用，该注解会触发 Spring Boot 去查找对应的自动配置元数据文件（2.7 以前是 `META-INF/spring.factories`，2.7 及以后是 `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`，Spring Boot 3.0 已彻底移除对 `spring.factories` 自动配置条目的支持）。

元数据文件中定义了一系列自动配置类，Spring Boot 会根据当前项目的依赖情况，选择合适的自动配置类进行加载。例如，如果项目中包含 `spring-boot-starter-web` 依赖，Spring Boot 会加载 `WebMvcAutoConfiguration` 类，该类会自动配置 Spring MVC 的相关组件，如 DispatcherServlet、视图解析器等。

开发者可以通过自定义配置来覆盖自动配置的默认行为。如果开发者在 `application.properties` 或 `application.yml` 中定义了特定的配置，或者提供了自动配置所检查类型的 Bean，相关自动配置通常会通过条件判断退让。它并不是靠同名 Bean 自动覆盖来保证这一点。

> 条件注解

条件注解用于控制 Bean 的创建和加载，只有在满足特定条件时，才会创建相应的 Bean。Spring Boot 的自动配置类中广泛使用了条件注解，如 `@ConditionalOnClass`、`@ConditionalOnMissingBean` 等。

比如，`@ConditionalOnClass` 表示只有当类路径中存在指定的类时，才会创建该 Bean。例如，在 `WebMvcAutoConfiguration` 类中，可能会有如下代码：

```java
@Configuration
@ConditionalOnClass({ Servlet.class, DispatcherServlet.class, WebMvcConfigurer.class })
public class WebMvcAutoConfiguration {
    // 配置相关的 Bean
}
```

这段代码表示只有当类路径中存在 `Servlet`、`DispatcherServlet` 和 `WebMvcConfigurer` 类时，才满足示例中的类路径条件；实际是否生效还要继续检查 Web 应用类型、是否存在 WebMvcConfigurationSupport 等其他条件。

## SpringBoot 过滤器和拦截器说一下？

过滤器和拦截器都可以在请求前后执行逻辑，区别主要是**所在层次和能拿到的信息不同**。

| **特性** | **过滤器（Filter）** | **拦截器（HandlerInterceptor）** |
| --- | --- | --- |
| **所属体系** | Servlet 规范，由 Servlet 容器调度 | Spring MVC，由 MVC 执行链调度 |
| **作用位置** | 在目标 Servlet 前后 | 在匹配 Handler 后，围绕处理器执行 |
| **作用范围** | 取决于 URL、Servlet 和 dispatcher type 等映射配置 | 取决于 HandlerMapping 和拦截器路径配置 |
| **核心方法** | `doFilter()` | `preHandle()`、`postHandle()`、`afterCompletion()` |
| **常见能力** | 处理编码、包装请求响应、通用日志、安全过滤链 | 获取 HandlerMethod 信息，处理方法相关的检查和统计 |
| **依赖注入** | 在 Boot 中作为 Spring Bean 注册时可以注入依赖 | 注册为 Spring 管理的 Bean 时可以注入依赖 |

Filter 在 `doFilter()` 中通过 `chain.doFilter()` 把请求交给后面的过滤器或 Servlet，可以在它前后执行逻辑。如果不继续调用，请求也可以直接在 Filter 中结束。

拦截器的几个方法分别是：

- **`preHandle()`**：Handler 执行前调用，返回 false 可以中止后续处理。
- **`postHandle()`**：HandlerAdapter 正常完成后调用，传统视图场景下处于视图渲染之前；如果处理器抛出异常，通常不会执行它。
- **`afterCompletion()`**：在请求处理完成后做清理，通常会对 `preHandle()` 已返回 true 的拦截器执行。

普通同步请求可以记成：**Filter 前置 → DispatcherServlet → Interceptor 前置 → Controller → 返回值处理 → Interceptor 后置 → 视图渲染（如果有）→ Interceptor 完成回调 → Filter 后置**。多个 Filter 或拦截器的后置逻辑通常按进入顺序的反方向执行，异步请求还有额外的分派流程。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/spring/4671cf63_filter-interceptor-nesting.png)

有两个误区要注意：第一，**Filter 不是一定无法注入 Spring Bean**，关键看它是怎么创建和注册的；第二，拦截器也不只作用于 Controller，Spring MVC 管理的静态资源 Handler 如果匹配规则，也可能被拦截。

安全认证和授权通常优先使用 Spring Security 的过滤器链，因为它能覆盖更完整的请求处理边界；拦截器更适合依赖 MVC Handler 信息的逻辑。
