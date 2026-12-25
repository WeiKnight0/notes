---
title: Spring：Spring
date: 2026-10-04
lang: zh-cn
parent: Interview/Java/
---

> 原文来源：[小林coding — Spring 面试题（Spring）](https://www.xiaolincoding.com/interview/spring.html)

## 说一下你对 Spring 的理解

![](https://cdn.xiaolincoding.com/picgo/1712650311366-b499469c-5afd-4be9-bad3-d787de86bf98.png)

Spring框架核心特性包括：

- **IoC容器**：Spring通过控制反转实现了对象的创建和对象间的依赖关系管理。开发者只需要定义好Bean及其依赖关系，Spring容器负责创建和组装这些对象。
- **AOP**：面向切面编程，允许开发者定义横切关注点，例如事务管理、安全控制等，独立于业务逻辑的代码。通过AOP，可以将这些关注点模块化，提高代码的可维护性和可重用性。
- **事务管理**：Spring提供了一致的事务管理接口，支持声明式和编程式事务。开发者可以轻松地进行事务管理，而无需关心具体的事务API。
- **MVC框架**：Spring MVC是一个基于Servlet API构建的Web框架，采用了模型-视图-控制器（MVC）架构。它支持灵活的URL到页面控制器的映射，以及多种视图技术。

## spring的核心思想说说你的理解？

| **核心思想** | **解决的问题** | **实现手段** | **典型应用场景** |
| --- | --- | --- | --- |
| **IOC** | 对象创建与依赖管理的高耦合 | 容器管理Bean生命周期 | 动态替换数据库实现、服务组装 |
| **DI** | 依赖关系的硬编码问题 | 构造器/Setter/字段注入 | 注入数据源、服务层依赖DAO层 |
| **AOP** | 横切逻辑分散在业务代码中 | 动态代理与切面配置 | 日志、事务、权限校验统一处理 |

Spring通过这IOC、DI、AOP三大核心思想，实现了轻量级、高内聚低耦合的企业级应用开发框架，成为Java生态中不可或缺的基石。

## Spring IoC和AOP 介绍一下

Spring IoC和AOP 区别：

- **IoC**：即控制反转的意思，它是一种创建和获取对象的技术思想，依赖注入(DI)是实现这种技术的一种方式。传统开发过程中，我们需要通过new关键字来创建对象。使用IoC思想开发方式的话，我们不通过new关键字创建对象，而是通过IoC容器来帮我们实例化对象。 通过IoC的方式，可以大大降低对象之间的耦合度。
- **AOP**：是面向切面编程，能够将那些与业务无关，却为业务模块所共同调用的逻辑封装起来，以减少系统的重复代码，降低模块间的耦合度。Spring AOP 基于动态代理：如果被代理对象实现了接口，Spring AOP 默认会使用 JDK Proxy 创建代理对象；如果没有实现接口，则会使用 CGLIB 生成被代理对象的子类作为代理。**注意：自 Spring Boot 2.0 起，默认配置 `spring.aop.proxy-target-class=true`，即无论是否实现接口都优先使用 CGLIB，如需切回 JDK 动态代理需手动设为 false**。

在 Spring 框架中，IOC 和 AOP 结合使用，可以更好地实现代码的模块化和分层管理。例如：

- 通过 IOC 容器管理对象的依赖关系，然后通过 AOP 将横切关注点统一切入到需要的业务逻辑中。
- 使用 IOC 容器管理 Service 层和 DAO 层的依赖关系，然后通过 AOP 在 Service 层实现事务管理、日志记录等横切功能，使得业务逻辑更加清晰和可维护。

## Spring的aop介绍一下

Spring AOP是Spring框架中的一个重要模块，用于实现面向切面编程。

我们知道，Java 就是一门面向对象编程的语言，在 OOP 中最小的单元就是“Class 对象”，但是在 AOP 中最小的单元是“切面”。一个“切面”可以包含很多种类型和对象，对它们进行模块化管理，例如事务管理。

在面向切面编程的思想里面，把功能分为两种

- **核心业务**：登陆、注册、增、删、改、查、都叫核心业务
- **周边功能**：日志、事务管理这些次要的为周边业务

在面向切面编程中，核心业务功能和周边功能是分别独立进行开发，两者不是耦合的，然后把切面功能和核心业务功能 "编织" 在一起，这就叫AOP。

AOP能够将那些与业务无关，**却为业务模块所共同调用的逻辑或责任（例如事务处理、日志管理、权限控制等）封装起来**，便于**减少系统的重复代码**，**降低模块间的耦合度**，并**有利于未来的可拓展性和可维护性**。

在 AOP 中有以下几个概念：

- **Aspect**：切面，把切点和通知组织在一起，描述在哪里执行什么横切逻辑。使用注解方式时，通常对应一个带有 `@Aspect` 的类。AspectJ 是独立的 AOP 框架，Spring AOP 可以使用它的注解和切点表达式，但底层仍然是代理机制。
- **Join point**：连接点，指程序执行过程中的一个点，例如方法调用、异常处理等。在 Spring AOP 中，仅支持方法级别的连接点。
- **Advice**：通知，即我们定义的一个切面中的横切逻辑，包含 `before`、`after`、`after-returning`、`after-throwing`、`around` 五种类型。在很多的 AOP 实现框架中，Advice 通常作为一个拦截器，也可以包含许多个拦截器作为一条链路围绕着 Join point 进行处理。
- **Pointcut**：切点，用于匹配连接点，决定通知要作用在哪些方法上，比如匹配某个包下的方法，或者带有指定注解的方法。
- **Introduction**：引介，为代理对象增加目标类原本没有实现的接口，并提供相应的实现，比如让代理对象额外具备某种状态查询能力。
- **Weaving**：织入，在有了连接点、切点、通知以及切面，如何将它们应用到程序中呢？没错，就是织入，在切点的引导下，将通知逻辑插入到目标方法上，使得我们的通知逻辑在方法调用时得以执行。
- **AOP proxy**：AOP 代理，指在 AOP 实现框架中实现切面协议的对象。在 Spring AOP 中有两种代理，分别是 JDK 动态代理和 CGLIB 动态代理。
- **Target object**：目标对象，就是被代理的对象。

Spring AOP 是基于 JDK 动态代理和 CGLIB 字节码增强实现的，两种代理方式都属于**运行期织入**，不需要专用编译器（与 AspectJ 的编译期 / 类加载期织入相对），因此 Spring AOP 完全可以在普通 Java 项目中使用。

## IOC和AOP是通过什么机制来实现的?

> Spring IOC 实现机制

- **反射**：Spring IOC容器利用Java的反射机制动态地加载类、创建对象实例及调用对象方法，反射允许在运行时检查类、方法、属性等信息，从而实现灵活的对象实例化和管理。
- **依赖注入**：依赖注入是实现 IOC 的主要方式，即容器负责管理应用程序组件之间的依赖关系。Spring通过构造函数注入、属性注入或方法注入，将组件之间的依赖关系描述在配置文件中或使用注解。
- **设计模式 - 工厂模式**：Spring IOC容器通常采用工厂模式来管理对象的创建和生命周期。容器作为工厂负责实例化Bean并管理它们的生命周期，将Bean的实例化过程交给容器来管理。
- **容器实现**：Spring IOC容器是实现IOC的核心，通常使用BeanFactory或ApplicationContext来管理Bean。BeanFactory是IOC容器的基本形式，提供基本的IOC功能；ApplicationContext是BeanFactory的扩展，并提供更多企业级功能。

> Spring AOP 实现机制

Spring AOP的实现依赖于**动态代理技术**。动态代理是在运行时动态生成代理对象，而不是在编译时。它允许开发者在运行时指定要代理的接口和行为，从而实现在不修改源码的情况下增强方法的功能。

Spring AOP支持两种动态代理：

- **基于JDK的动态代理**：使用java.lang.reflect.Proxy类和java.lang.reflect.InvocationHandler接口实现。这种方式需要代理的类实现一个或多个接口。
- **基于CGLIB的动态代理**：当被代理的类没有实现接口时，Spring会使用CGLIB库生成一个被代理类的子类作为代理。CGLIB（Code Generation Library）是一个第三方代码生成库，通过继承方式实现代理。

## 怎么理解SpringIoc？

**IOC**：Inversion Of Control，即控制反转，是一种设计思想。在传统的 Java SE 程序设计中，我们直接在对象内部通过 new 的方式来创建对象，是程序主动创建依赖对象；

![](https://cdn.xiaolincoding.com/picgo/1716790809843-e520e960-fb95-4511-aa30-73966361320a.webp)

而在Spring程序设计中，IOC 是有专门的容器去控制对象。

![](https://cdn.xiaolincoding.com/picgo/1716790809860-74256f8b-3a96-485c-8aa1-11fa5dfb7640.webp)

**所谓控制**就是对象的创建、初始化、销毁。

- 创建对象：原来是 new 一个，现在是由 Spring 容器创建。
- 初始化对象：原来是对象自己通过构造器或者 setter 方法给依赖的对象赋值，现在是由 Spring 容器自动注入。
- 销毁对象：容器关闭时，Spring 会调用它所管理的 Bean 的销毁回调，比如关闭连接、释放资源。这里的“销毁”指资源清理，对象内存最终还是由 JVM 的垃圾回收器回收。

总结：IOC 解决了繁琐的对象生命周期的操作，解耦了我们的代码。**所谓反转**：其实是反转的控制权，前面提到是由 Spring 来控制对象的生命周期，那么对象的控制就完全脱离了我们的控制，控制权交给了 Spring 。这里反转的是对象创建和依赖组装的控制权：业务代码从“自己创建依赖”，变成“声明依赖并接收容器提供的对象”。

## 依赖倒置，依赖注入，控制反转分别是什么？

这三个概念经常一起出现，但它们说的是不同层面的事情。

- **控制反转（IoC）**：是一种设计思想。原来由业务对象自己创建和管理依赖，现在把这部分控制权交给外部容器。在 Spring 里，就是由 IoC 容器负责创建 Bean、组装依赖和管理生命周期。
- **依赖注入（DI）**：是实现控制反转的一种方式。对象只声明自己需要什么，外部通过构造器、Setter 方法或者字段把依赖传进来。**DI 和 IoC 不是相反的关系，而是实现方式和设计思想的关系**，而且依赖注入并不一定要用 Spring，手动通过构造器传入对象也是 DI。
- **依赖倒置（DIP）**：是一条设计原则。高层模块和低层模块都应该依赖抽象，抽象不应该依赖具体实现，具体实现应该依赖抽象。

举个例子，订单服务需要发通知。如果它直接 `new SmsSender()`，就和短信实现绑死了。我们可以让它依赖 `MessageSender` 接口，再通过构造器注入具体实现：**依赖接口体现依赖倒置，构造器传参体现依赖注入，把创建和组装交给 Spring 则体现控制反转**。

## 依赖注入了解吗？怎么实现依赖注入的？

在传统编程中，当一个类需要使用另一个类的对象时，通常会在该类内部通过`new`关键字来创建依赖对象，这使得类与类之间的耦合度较高。

而依赖注入则是将对象的创建和依赖关系的管理交给 Spring 容器来完成，类只需要声明自己所依赖的对象，容器会在运行时将这些依赖对象注入到类中，从而降低了类与类之间的耦合度，提高了代码的可维护性和可测试性。

具体到Spring中，常见的依赖注入的实现方式，比如构造器注入、Setter方法注入，还有字段注入。

- **构造器注入：**通过构造函数传递依赖对象，保证对象初始化时依赖已就绪。

```java
@Service
public class UserService {
    private final UserRepository userRepository;
    
    // 构造器注入（Spring 4.3+ 自动识别单构造器，无需显式@Autowired）
    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }
}
```

- **Setter 方法注入：**通过 Setter 方法设置依赖，灵活性高，但依赖可能未完全初始化。

```java
public class PaymentService {
    private PaymentGateway gateway;
    
    @Autowired
    public void setGateway(PaymentGateway gateway) {
        this.gateway = gateway;
    }
}
```

- **字段注入：**直接通过 `@Autowired` 注解字段，代码简洁但隐藏依赖关系，不推荐生产代码。

```java
@Service
public class OrderService {
    @Autowired
    private OrderRepository orderRepository;
}
```

## 为什么更推荐构造器注入？

我一般会把**必需的依赖放在构造器里，可选的依赖再考虑 Setter 注入**。

构造器注入主要有这么几个好处：

- **依赖明确**：看构造方法就知道这个类要用哪些组件，依赖太多也能直接暴露出来，方便判断是不是该拆分类了。
- **对象创建后就能使用**：必需的依赖在构造时就传进来了，不容易出现对象已经创建、依赖却还是 `null` 的情况。
- **方便测试**：单元测试里直接 `new UserService(mockRepository)` 就可以，不用启动 Spring 容器，也不用反射给字段赋值。
- **支持 `final` 字段**：依赖引用可以固定下来，避免后续被随意替换。不过 `final` 只是保证引用不变，不代表依赖对象本身就线程安全。

还有一点，构造器注入遇到循环依赖会在启动时暴露问题，这反而能提醒我们检查设计。如果两个 Service 必须互相依赖，通常可以抽出公共逻辑，或者加一个上层服务来协调。

## @Autowired 和 @Resource 有什么区别？

它们都可以用来注入依赖，主要区别在于**来源和依赖匹配方式**。

- **`@Autowired`**：是 Spring 提供的注解，主要按类型匹配。存在多个同类型 Bean 时，可以通过 `@Qualifier` 指定候选，或者用 `@Primary` 标记默认候选；没有这些明确选择时，在满足条件的情况下还可能根据字段名、参数名匹配 Bean 名。仍然无法确定唯一候选，就会报错。
- **`@Resource`**：是 Java 的标准注解，常用于字段和 Setter 方法。显式写了 `name` 时，按指定名称查找；没写 `name` 时，先尝试字段名或属性名，找不到对应名称再按类型匹配。显式指定名称却找不到时，不会再随便选一个同类型 Bean。

比如有支付宝和微信两个支付实现，写 `@Autowired PaymentService paymentService` 就可能存在歧义，可以用 `@Qualifier("wechatPaymentService")` 明确选择；也可以写 `@Resource(name = "wechatPaymentService")`。

版本上也要注意：Spring Boot 2.x 常见的是 `javax.annotation.Resource`，Spring Boot 3.x 起使用 `jakarta.annotation.Resource`。

## 如果让你设计一个SpringIoc，你觉得会从哪些方面考虑这个设计？

我会先把它拆成 **读取定义、创建对象、注入依赖、管理生命周期** 四个主要过程，再补作用域和扩展能力。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/spring/b06d5faa_ioc-container-pipeline.png)

- **Bean定义管理**：设计类似 BeanDefinition 的结构，记录类型、作用域、构造参数、属性和初始化方法。XML、注解、Java 配置都先转换成统一的定义，后面的创建逻辑就不用关心配置来源了。
- **对象创建与依赖解析**：根据定义选择构造器或工厂方法，递归查找依赖，再通过构造器、Setter 等方式完成注入。同类型有多个候选时，需要支持按名称、限定符等选择，并在无法确定时给出清晰的异常。
- **作用域和缓存**：单例按 Bean 名缓存并复用，prototype 每次获取时创建，其他作用域由对应的策略管理。还要保证并发创建单例时不会产生多个对外实例。
- **生命周期**：把实例化和初始化分开，提供初始化、销毁回调，并根据作用域决定容器管理到哪一步。
- **循环依赖**：记录正在创建的 Bean，能提前暴露实例的单例循环可以按规则处理；构造器循环等无法解决的情况要及时报错，不能无限递归。
- **扩展点和代理**：定义类似 BeanFactoryPostProcessor、BeanPostProcessor 的扩展接口，让外部能修改定义、处理实例或者替换成代理对象。

如果只是实现一个最小版本，我会先做“定义注册 + 单例创建 + 构造器注入”，把依赖解析和错误处理跑通，再逐步加入生命周期、其他作用域和 AOP。这样设计的关键是**把对象怎么描述、怎么创建、怎么扩展分开**。

## SpringAOP主要想解决什么问题

Spring AOP 主要解决的是**横切逻辑重复、分散在各个业务类中的问题**。

举个例子，订单、支付、用户这些 Service 都要记录调用日志。如果每个方法都手动写日志代码，业务代码就会被通用逻辑打断；以后调整日志格式或增加耗时统计，还要到很多地方逐个修改。

这些 Service 的主要业务职责不同，不能为了共享日志就强行放进同一条继承关系里。我们可以通过组合封装日志组件，但每个业务方法仍然需要主动调用它。

AOP 则把这部分逻辑放到切面里，通过切点指定哪些方法需要增强，再由代理在方法执行时统一调用。业务方法主要关注下单、支付等核心流程，日志、事务等逻辑可以独立维护。

![](https://cdn.xiaolincoding.com/picgo/1716791217083-132fe2ba-706a-4d8d-aef3-1617a2046585.png)

所以它是对面向对象设计的一种补充，重点在于**把跨多个模块的共性行为抽出来**，而不是专门弥补 Java 不支持多继承。

## AOP在spring中的应用，你知道哪些？

在 Spring 中，AOP（面向切面编程）是核心特性之一，它通过分离横切关注点（如日志、事务、安全等）与业务逻辑，让代码更清晰、可维护。实际应用中，Spring AOP 的典型场景有这么几个：

- 最常见的是**事务管理**，Spring 的声明式事务就是基于 AOP 实现的。我们只需要在方法上标注`@Transactional`，Spring 就会通过 AOP 在方法执行前开启事务，执行后根据是否有异常决定提交或回滚，不用手动写事务控制代码，大大简化了事务管理。
- 然后是**日志记录**，比如对接口的调用参数、返回结果、执行时间做日志，用 AOP 可以把这些逻辑抽离出来，定义一个切面，通过`@Before`获取入参，`@AfterReturning`获取返回值，`@Around`统计执行时间，这样业务方法里就不用掺杂日志代码，既干净又方便统一修改。
- 还有**权限校验**，比如某些接口需要登录后才能访问，或者需要特定角色权限。可以定义一个切面，在方法执行前（`@Before`）检查用户的登录状态或权限，如果不满足就直接抛出异常阻止方法执行，避免在每个接口方法里重复写权限判断。

Spring AOP 的这些应用，本质上都是通过 “切面” 封装横切逻辑，通过 “切入点” 指定要作用的方法，然后在方法执行的不同阶段（前、后、异常时等）插入这些逻辑，实现了 “无侵入” 地增强业务功能，这也是 AOP 在 Spring 中如此重要的原因。

## 谈谈你对 Spring AOP 的了解程度？

我对 Spring AOP 的理解，核心就是它是一种**不侵入业务代码的横切逻辑解决方案**。比如日志、事务、权限校验这些，如果全写在业务方法里会非常乱，AOP 的作用就是把这些和业务无关、但又必须要做的事情抽出来，统一处理。

在 Spring 里，AOP 主要是通过**代理机制**来实现的。在没有强制使用类代理的情况下，有接口通常用 JDK 动态代理，没有接口用 CGLIB；Spring Boot 2.x、3.x 的 AOP 自动配置默认倾向于 CGLIB，所以还要结合项目的代理配置判断。本质上，调用的并不是原始对象，而是代理对象，方法执行前后会被织入额外逻辑。

![](https://cdn.xiaolincoding.com/picgo/1766813478098-9f0e495e-025c-4c6a-a1aa-7fbb133dbb8a.png)

从使用角度来看，Spring AOP 是**基于运行时代理的 AOP**，不是像 AspectJ 那种编译期或类加载期织入。我们平时写 `@Aspect`、`@Before`、`@After`、`@Around` 这些注解，其实就是在定义切面、切点和通知，Spring 在容器启动的时候会解析这些配置，最后帮我们把代理对象准备好。

真正执行的时候，方法调用会走一条拦截器链。以 `@Around` 为例，本质上就是在方法执行前后包一层逻辑，是否放行、是否执行原方法，都是通过 `proceed()` 来控制的。事务、日志这些底层实现，其实就是一组 MethodInterceptor 在按顺序执行。

在实际项目里，我主要用 AOP 来做几类事情，比如声明式事务、接口日志、统一异常处理、参数校验或者一些轻量级的权限控制。这些场景的共同点是，它们都不属于核心业务逻辑，但又需要在很多地方重复出现，用 AOP 抽出来会非常干净。

当然 Spring AOP 也有它的边界。第一是它**只能作用在 Spring 容器管理的 Bean 上**，自己 new 出来的对象是不会生效的。第二是**同类内部方法调用不会触发 AOP**，因为走的是 `this`，绕过了代理。第三是它只能拦截方法级别的调用，做不到字段级别或者构造方法级别的增强。

整体来说，我会把 Spring AOP 当成一种**工程层面的工具**，用来解决通用、可复用的横切问题，而不是拿它去写复杂业务逻辑，超过这个边界我一般会考虑别的设计方式。

## SpringAOP的原理了解吗

Spring AOP 的核心是**在目标对象外面包一层代理，把匹配到的通知组织成拦截器链**。

可以从创建代理和执行代理这两个过程来看：

1. **解析切面**：Spring 解析 `@Aspect` 类中的切点和通知，把它们转换成 Advisor。Advisor 可以理解为“在哪些方法上执行什么增强逻辑”。
2. **创建代理**：自动代理创建器作为 Bean 后置处理器，检查当前 Bean 是否匹配这些 Advisor。匹配就创建代理，一般在初始化后完成；遇到循环依赖时，可能提前暴露代理引用。
3. **执行增强**：外部通过代理调用方法时，代理找到适用的拦截器，按顺序执行。拦截器可以在目标方法前后加逻辑，也可以决定是否继续调用。

比如事务增强，调用链大致是：**调用方 → 代理对象 → 事务拦截器 → 目标方法 → 提交或回滚**。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/spring/3ba7a4ed_aop-interceptor-chain.png)

代理有两种主要实现：

- **JDK 动态代理**：生成实现目标接口的代理类，通过 `InvocationHandler` 处理调用，主要代理接口中暴露的方法。
- **CGLIB 代理**：生成目标类的子类，通过方法拦截完成增强，不要求目标类实现接口。因为依赖继承，`final` 类不能用它创建子类代理，`final` 方法和 `private` 方法也不能被它增强。

如果没有强制使用类代理，Spring 通常有接口就用 JDK 动态代理，没有接口就用 CGLIB；Spring Boot 2.x、3.x 的 AOP 自动配置默认使用 CGLIB，可以通过 `spring.aop.proxy-target-class=false` 调整。

最后要注意，**代理生效的前提是调用经过代理对象**。同类内部的 `this` 调用直接进入目标对象，不会重新经过拦截器链，这也是事务、缓存等注解经常失效的原因。

## 动态代理是什么？

Java的动态代理是一种在运行时动态创建代理对象的机制，主要用于在不修改原始类的情况下对方法调用进行拦截和增强。

Java动态代理主要分为两种类型：

- **基于接口的代理**（JDK动态代理）： 这种类型的代理要求目标对象必须实现至少一个接口。Java动态代理会创建一个实现了相同接口的代理类，然后在运行时动态生成该类的实例。这种代理的实现核心是`java.lang.reflect.Proxy`类和`java.lang.reflect.InvocationHandler`接口。代理类本身实现的是业务接口，增强逻辑由实现了 `InvocationHandler` 的处理器负责，每个代理对象都关联到一个 `handler`。当通过代理对象调用一个方法时，这个方法的调用会被转发为由`InvocationHandler`接口的`invoke()`方法来进行调用。
- **基于类的代理**（CGLIB动态代理）： CGLIB（Code Generation Library）是一个强大的高性能的代码生成库，它可以在运行时动态生成一个目标类的子类。CGLIB代理不需要目标类实现接口，而是通过继承的方式创建代理类。因此，如果目标对象没有实现任何接口，可以使用CGLIB来创建动态代理。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/spring/90e3fbce_jdk-cglib-proxy.png)

## 动态代理和静态代理的区别

代理是一种常用的设计模式，目的是：为其他对象提供一个代理以控制对某个对象的访问，将两个类的关系解耦。代理类和委托类都要实现相同的接口，因为代理真正调用的是委托类的方法。

区别：

- 静态代理：由程序员创建或者是由特定工具创建，在代码编译时就确定了被代理的类是一个静态代理。静态代理通常只代理一个类；
- 动态代理：在代码运行期间，由 JVM 根据目标对象自动生成代理类，不需要为每个被代理类手写代理类。JDK 动态代理基于接口（要求目标对象实现接口），CGLIB 动态代理基于继承（通过生成目标类的子类作为代理，不要求目标对象实现接口）。

## 能使用静态代理的方式实现AOP吗？

可以，**静态代理也能实现方法增强，只是通用性和维护成本不同**。

比如手写一个 `OrderServiceProxy`，在调用真正的 `OrderService` 前后记录日志、统计耗时，就实现了最基本的横切逻辑。

但业务接口和方法一多，静态代理就比较麻烦：

- **代理代码多**：每个接口的方法都要写转发逻辑，很多方法前后做的事情其实一样。
- **维护成本高**：接口新增方法或调整签名时，对应的代理类也要同步修改。动态代理可以减少手写转发代码，但业务调用方仍然要适配接口变化。
- **统一配置不方便**：如果想通过切点表达式批量匹配方法，还得自己实现匹配和分发机制。

所以 Spring AOP 采用运行时动态代理，把代理对象的生成、方法匹配和通知执行统一交给框架处理。面试里可以回答：**静态代理能做 AOP 的基本增强，动态代理更适合框架层面的大规模复用**。

## AOP实现有哪些注解？

常用的注解包括：

- @Aspect：用于定义切面，标注在切面类上。
- @Pointcut：定义切点，标注在方法上，用于指定连接点。
- @Before：在方法执行之前执行通知。
- @After：在方法执行之后执行通知（无论方法正常返回还是抛出异常）。
- @Around：在方法执行前后都执行通知，是功能最强的一种。
- @AfterReturning：在方法正常返回结果后执行通知。
- @AfterThrowing：在方法抛出异常后执行通知。

## 什么是反射？有哪些使用场景？

反射机制是指程序在运行状态下，对于任意一个类，都能够获取这个类的所有属性和方法；对于任意一个对象，都能够调用它的任意属性和方法。也就是说，Java 反射允许在运行时获取类的信息并动态操作对象，即使在编译时不知道具体的类也能实现。

反射具有以下特性：

1. **运行时类信息访问**：反射机制允许程序在运行时获取类的完整结构信息，包括类名、包名、父类、实现的接口、构造函数、方法和字段等。
2. **动态对象创建**：可以使用反射API动态地创建对象实例，即使在编译时不知道具体的类名。这通常通过 `Constructor.newInstance()` 方法实现（`Class.newInstance()` 自 Java 9 起已被标记为 `@Deprecated`，推荐使用 `clazz.getDeclaredConstructor().newInstance()`）。
3. **动态方法调用**：可以在运行时动态地调用对象的方法，包括私有方法。这通过Method类的invoke()方法实现，允许你传入对象实例和参数值来执行方法。
4. **访问和修改字段值**：反射还允许程序在运行时访问和修改对象的字段值，即使是私有的。这是通过Field类的get()和set()方法完成的。

![](https://cdn.xiaolincoding.com/picgo/1718957173277-863d2ec6-a754-423b-9066-9f28610d1a31-20240725232406027.png)

Java反射机制在spring框架中，很多地方都用到了反射，让我们来看看Spring的IoC和AOP是如何使用反射技术的。

> 1、Spring框架的依赖注入（DI）和控制反转（IoC）

Spring 使用反射来实现其核心特性：依赖注入。

在Spring中，开发者可以通过XML配置文件或者基于注解的方式声明组件之间的依赖关系。当应用程序启动时，Spring容器会扫描这些配置或注解，然后利用反射来实例化Bean（即Java对象），并根据配置自动装配它们的依赖。

例如，当一个Service类需要依赖另一个DAO类时，开发者可以在Service类中使用@Autowired注解，而无需自己编写创建DAO实例的代码。Spring容器会在运行时解析这个注解，通过反射找到对应的DAO类，实例化它，并将其注入到Service类中。这样不仅降低了组件之间的耦合度，也极大地增强了代码的可维护性和可测试性。

> 2、动态代理的实现

在需要对现有类的方法调用进行拦截、记录日志、权限控制或是事务管理等场景中，反射结合动态代理技术被广泛应用。

一个典型的例子是Spring AOP（面向切面编程）的实现。Spring AOP允许开发者定义切面（Aspect），这些切面可以横切关注点（如日志记录、事务管理），并将其插入到业务逻辑中，而不需要修改业务逻辑代码。

例如，为了给所有的服务层方法添加日志记录功能，可以定义一个切面，在这个切面中，Spring会使用JDK动态代理或CGLIB（如果目标类没有实现接口）来创建目标类的代理对象。这个代理对象在调用任何方法前或后，都会执行切面中定义的代码逻辑（如记录日志），而这一切都是在运行时通过反射来动态构建和执行的，无需硬编码到每个方法调用中。

这两个例子展示了反射机制如何在实际工程中促进**松耦合、高内聚**的设计，以及如何提供动态、灵活的编程能力，特别是在框架层面和解决跨切面问题时。

## **spring是如何解决循环依赖的？**

循环依赖指的是两个类中的属性相互依赖对方：例如 A 类中有 B 属性，B 类中有 A属性，从而形成了一个依赖闭环，如下图。

![](https://cdn.xiaolincoding.com/picgo/1720684589425-d06727ba-bf03-484a-b656-c225554b5b49.png)

循环依赖问题在Spring中主要有三种情况：

- 第一种：通过构造方法进行依赖注入时产生的循环依赖问题。
- 第二种：通过setter方法进行依赖注入且是在多例（原型）模式下产生的循环依赖问题。
- 第三种：通过 setter 方法或字段（Field）进行依赖注入且是在单例模式下产生的循环依赖问题。

这三种典型情况里，Spring 的早期引用机制主要解决【第三种方式】，前提是容器允许循环依赖，并且相关 Bean 能正确暴露早期引用。双方都通过构造器直接依赖对方、或者双方都是 prototype 的循环依赖，不能靠这套机制解决。

Spring 在 `DefaultSingletonBeanRegistry` 类中维护了三个重要的缓存 (Map)，称为“三级缓存”：

- `singletonObjects` (一级缓存)：存放的是完全初始化好的、可用的 Bean 实例，`getBean()` 方法最终返回的就是这里面的 Bean。此时 Bean 已实例化、属性已填充、初始化方法已执行、AOP 代理（如果需要）也已生成。
- `earlySingletonObjects` (二级缓存)：存放的是提前暴露的 Bean 的原始对象引用 或 早期代理对象引用，专门用来处理循环依赖。当一个 Bean 还在创建过程中（尚未完成属性填充和初始化），但它的引用需要被注入到另一个 Bean 时，就暂时放在这里。此时 Bean 已实例化，但属性可能还没填充完，初始化方法也可能尚未执行，它可能是一个原始对象，也可能是一个为了解决 AOP 代理问题而提前生成的代理对象。
- `singletonFactories` (三级缓存)：存放的是 Bean 的 `ObjectFactory` 工厂对象，这是解决循环依赖和 AOP 代理协同工作的关键。当 Bean 被实例化后（刚调完构造函数），Spring 会创建一个 `ObjectFactory` 并将其放入三级缓存。这个工厂的 `getObject()` 方法负责返回该 Bean 的早期引用（可能是原始对象，也可能是提前生成的代理对象），当检测到循环依赖需要注入一个尚未完全初始化的 Bean 时，就会调用这个工厂来获取早期引用。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/spring/bf86bbfe_singleton-cache-contents.png)

Spring 通过 三级缓存 和 提前暴露未完全初始化的对象引用 的机制来解决单例作用域 Bean 的 setter 注入方式的循环依赖问题。

假设存在两个相互依赖的单例Bean：`BeanA` 依赖 `BeanB`，同时 `BeanB` 也依赖 `BeanA`。当Spring容器启动时，它会按照以下流程处理：

- 第一步：创建`BeanA`的实例并提前暴露工厂。

Spring首先调用`BeanA`的构造函数进行实例化，此时得到一个原始对象（尚未填充属性）。紧接着，Spring会将一个特殊的`ObjectFactory`工厂对象存入第三级缓存（`singletonFactories`）。这个工厂的使命是：当其他Bean需要引用`BeanA`时，它能动态返回当前这个半成品的`BeanA`（可能是原始对象，也可能是为应对AOP而提前生成的代理对象）。此时`BeanA`的状态是"已实例化但未初始化"，像一座刚搭好钢筋骨架的大楼。

- 第二步：填充`BeanA`的属性时触发`BeanB`的创建。

Spring开始为`BeanA`注入属性，发现它依赖`BeanB`。于是容器转向创建`BeanB`，同样先调用其构造函数实例化，并将`BeanB`对应的`ObjectFactory`工厂存入三级缓存。至此，三级缓存中同时存在`BeanA`和`BeanB`的工厂，它们都代表未完成初始化的半成品。

- 第三步：`BeanB`属性注入时发现循环依赖。

当Spring试图填充`BeanB`的属性时，检测到它需要注入`BeanA`。此时容器启动依赖查找：

1. 在一级缓存（存放完整Bean）中未找到`BeanA`；
2. 在二级缓存（存放已暴露的早期引用）中同样未命中；
3. 最终在三级缓存中定位到`BeanA`的工厂。

Spring立即调用该工厂的`getObject()`方法。这个方法会执行关键决策：若`BeanA`需要AOP代理，则动态生成代理对象（即使`BeanA`还未初始化）；若无需代理，则直接返回原始对象。得到的这个早期引用（可能是代理）被放入二级缓存（`earlySingletonObjects`），同时从三级缓存清理工厂条目。最后，Spring将这个早期引用注入到`BeanB`的属性中。至此，`BeanB`成功持有`BeanA`的引用——尽管`BeanA`此时仍是个半成品。

- 第四步：完成`BeanB`的生命周期。

`BeanB`获得所有依赖后，Spring执行其初始化方法（如`@PostConstruct`），将其转化为完整可用的Bean。随后，`BeanB`被提升至一级缓存（`singletonObjects`），二级和三级缓存中关于`BeanB`的临时条目均被清除。此时`BeanB`已准备就绪，可被其他对象使用。

- 第五步：回溯完成`BeanA`的构建。

随着`BeanB`创建完毕，流程回溯到最初中断的`BeanA`属性注入环节。Spring将已完备的`BeanB`实例注入`BeanA`，接着执行`BeanA`的初始化方法。这里有个精妙细节：若之前为`BeanA`生成过早期代理，Spring会直接复用二级缓存中的代理对象作为最终Bean，而非重复创建。最终，完全初始化的`BeanA`（可能是原始对象或代理）入驻一级缓存，其早期引用从二级缓存移除。至此循环闭环完成，两个Bean皆可用。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/spring/f4bd54ea_circular-dependency-five-steps.png)

三级缓存的设计的精髓：

- **三级缓存工厂**（`singletonFactories`）负责在实例化后立刻暴露对象生成能力，兼顾AOP代理的提前生成；
- **二级缓存**（`earlySingletonObjects`）临时存储已确定的早期引用，避免重复生成代理；
- **一级缓存**（`singletonObjects`）最终交付完整Bean。

整个机制通过**中断初始化流程、逆向注入半成品、延迟代理生成**三大策略，将循环依赖的死结转化为有序的接力协作。

值得注意的是，这里讲的是基于早期引用解决单例 Bean 的 Setter/字段循环依赖。双方都通过构造器直接依赖对方时，连第一个实例都创建不出来，容器通常会抛出 `BeanCurrentlyInCreationException`，并不是线程意义上的死锁。

另外，**Spring Boot 从 2.6 起默认禁止循环依赖**。设置 `spring.main.allow-circular-references=true` 只是允许容器尝试解决支持的循环依赖，不代表任何循环都能解决。实际项目里优先拆分职责、抽出公共组件，必要时再通过 `@Lazy` 或 `ObjectProvider` 延迟获取依赖；也不要在初始化方法里急着调用尚未初始化完成的依赖。

## Spring为什么用3级缓存解决循环依赖问题？用2级缓存不行吗？

先说结论：**如果只是解决普通对象的循环依赖，两个缓存也能做到；Spring 使用三级缓存，主要是为了按需提供早期引用，并和 AOP 代理的创建流程配合**。

假设 A 依赖 B，B 又依赖 A，而且 A 需要事务代理。如果实例化 A 后直接把原始对象放进二级缓存，B 注入的就是原始 A。等 A 初始化后再创建代理，容器对外提供的是代理 A，B 却还拿着原始 A，通过 B 调用 A 时就会绕过事务增强。

这里的问题是**对外引用不一致**，不是目标对象和代理对象不能同时存在。正常的代理机制本来就会同时有目标对象和代理对象。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/spring/682b299a_early-proxy-reference-consistency.png)

三级缓存里的 `ObjectFactory` 不直接保存最终引用，而是保留一个获取早期引用的入口：

1. A 实例化后，先把工厂放进三级缓存，不急着创建早期代理。
2. 如果 B 在创建时确实需要 A，就调用工厂，通过 `getEarlyBeanReference()` 获取原始引用或早期代理。
3. 把得到的引用放进二级缓存，后续直接复用，不重复生成。
4. A 初始化完成后，再把一致的对外引用放进一级缓存，并清理二、三级缓存。

那能不能实例化后就提前生成代理，直接放进二级缓存？**理论上可以重新设计这样的两级方案**，只是这会让没发生循环依赖的 Bean 也提前执行代理相关处理，改变 Spring 通常在初始化后包装 Bean 的流程。

所以面试里不要简单说“没有三级缓存就一定无法解决循环依赖”。更准确的回答是：**三级缓存让早期引用按需生成，二级缓存让生成后的引用可以复用，一级缓存保存最终可用的 Bean**。这套配合能处理常见的自动代理场景，但自定义后置处理器如果只在初始化后包装对象、又不支持早期引用，仍然可能出问题。

## spring三级缓存的数据结构是什么？

三者都是 Map 类型的缓存，但 value 的类型不同：

1. **一级缓存（Singleton Objects）**：`Map<String, Object>`，存储的是已经完全初始化好的 bean，即完全准备好可以使用的 bean 实例。键是 bean 的名称，值是 bean 的实例。对应 `DefaultSingletonBeanRegistry` 类中的 `singletonObjects` 属性。
2. **二级缓存（Early Singleton Objects）**：`Map<String, Object>`，存储的是早期的 bean 引用，即已经实例化但还未完全初始化的 bean（可能是原始对象，也可能是为解决 AOP 循环依赖而提前生成的代理对象）。这些 bean 已经被实例化，但可能还没有完成属性注入等操作。对应 `DefaultSingletonBeanRegistry` 类中的 `earlySingletonObjects` 属性。
3. **三级缓存（Singleton Factories）**：`Map<String, ObjectFactory<?>>`，注意 value 不是 bean 实例本身，而是一个 `ObjectFactory` 工厂函数。当一个 bean 正在创建过程中被其他 bean 依赖时，就会调用这个工厂的 `getObject()` 方法生成早期引用（必要时会提前生成代理），从而解决循环依赖与 AOP 协同的问题。对应 `DefaultSingletonBeanRegistry` 类中的 `singletonFactories` 属性。

## spring框架中都用到了哪些设计模式

Spring 里设计模式很多，我会结合具体组件来举例，而不是只背模式名字。

- **工厂模式**：BeanFactory 把对象的创建和获取统一起来，调用方只需要描述依赖，不必自己处理复杂的组装过程。
- **代理模式**：Spring AOP 用代理对象在目标方法前后加入事务、日志等增强。
- **单例管理**：默认 singleton 作用域通过容器缓存复用实例，范围是每个容器中的每个 Bean 定义。
- **模板方法模式**：AbstractApplicationContext 的 `refresh()` 定义容器刷新的主要步骤，把部分具体工作交给子类和扩展点。JdbcTemplate 则体现了模板与回调结合的思路，统一处理连接、异常和资源清理，把具体 SQL 操作交给回调。
- **策略模式**：比如不同的 Resource 实现负责读取不同来源的资源；动态数据源也可以通过路由策略选择目标数据源。
- **装饰器模式**：TransactionAwareCacheDecorator 在普通缓存外面增加事务相关的处理能力，而不要求重写底层缓存实现。
- **观察者模式**：通过 ApplicationEventPublisher 发布事件，由监听器接收并处理。
- **适配器模式**：Spring MVC 用 HandlerAdapter 适配不同类型的 Handler，让 DispatcherServlet 能统一调度。

重点是能说明这个模式解决了什么问题，比如 MVC 的适配器解决调用方式不统一，AOP 的代理解决通用逻辑增强。

## spring **常用注解有什么？**

> @Autowired 注解

@Autowired：主要用于自动装配bean。当Spring容器中存在与要注入的属性类型匹配的bean时，它会自动将bean注入到属性中。就跟我们new 对象一样。

用法很简单，如下示例代码：

```java
@Component
public class MyService {
}

@Component
public class MyController {

    @Autowired
    private MyService myService;

}
```

在上面的示例代码中，MyController类中的myService属性被@Autowired注解标记，Spring会自动将MyService类型的bean注入到myService属性中。

> @Component

这个注解用于标记一个类作为Spring的bean。当一个类被@Component注解标记时，Spring会将其实例化为一个bean，并将其添加到Spring容器中。在上面讲解@Autowired的时候也看到了，示例代码：

```java
@Component
public class MyComponent {
}
```

在上面的示例代码中，MyComponent类被@Component注解标记，Spring会将其实例化为一个bean，并将其添加到Spring容器中。

> @Configuration

@Configuration，注解用于标记一个类作为Spring的配置类。配置类可以包含@Bean注解的方法，用于定义和配置bean，作为全局配置。示例代码：

```java
@Configuration
public class MyConfiguration {

    @Bean
    public MyBean myBean() {
        return new MyBean();
    }

}
```

> @Bean

@Bean注解用于标记一个方法作为Spring的bean工厂方法。当一个方法被@Bean注解标记时，Spring会将该方法的返回值作为一个bean，并将其添加到Spring容器中，如果自定义配置，经常用到这个注解。

```java
@Configuration
public class MyConfiguration {

    @Bean
    public MyBean myBean() {
        return new MyBean();

    }

}
```

> @Service

@Service，这个注解用于标记一个类作为服务层的组件。它是@Component注解的特例，用于标记服务层的bean，一般标记在业务service的实现类。

```java
@Service
public class MyServiceImpl {

}
```

> @Repository

@Repository注解用于标记一个类作为数据访问层的组件。它也是@Component注解的特例，用于标记数据访问层的bean。加上这个注解后，Spring 会通过 `PersistenceExceptionTranslationPostProcessor` 对持久层抛出的异常进行统一翻译（转换为 Spring 的 `DataAccessException` 体系），忽略它会丢失这层异常转换能力。

```java
@Repository
public class MyRepository {

}
```

在上面的示例代码中，MyRepository类被@Repository注解标记，Spring会将其实例化为一个bean，并将其添加到Spring容器中。

> @Controller

@Controller注解用于标记一个类作为控制层的组件。它也是@Component注解的特例，用于标记控制层的bean。这是MVC结构的另一个部分，加在控制层

```java
@Controller
public class MyController {

}
```

在上面的示例代码中，MyController类被@Controller注解标记，Spring会将其实例化为一个bean，并将其添加到Spring容器中。

## Spring的事务什么情况下会失效？

我会先从三个方向看：**调用有没有经过代理、方法能不能被代理、事务和回滚规则有没有配置正确**。下面这些情况都比较常见，这里讨论的是默认的代理模式。

1. **对象没有交给 Spring 管理**：自己 `new` 出来的 Service 没有事务代理，即使方法上写了 `@Transactional` 也不会自动开启事务。
2. **同类内部调用**：`this.xxx()` 绕过代理，被调用方法上的事务配置不会被应用。尤其是想通过内部方法的 `REQUIRES_NEW` 开启新事务时，很容易踩坑。
3. **方法无法被代理**：`private` 方法不能通过代理增强；CGLIB 不能增强 `final` 方法，也不能代理 `final` 类。JDK 代理主要拦截接口暴露的 public 方法。**不能一概说非 public 方法都失效**，Spring 6.0 起，类代理默认还支持可代理的 protected 和包可见方法。为了减少差异，业务事务方法通常仍然写成 public。
4. **异常不符合回滚规则**：默认只对 `RuntimeException` 和 `Error` 回滚，受检异常默认不回滚。需要时配置 `rollbackFor = Exception.class`；如果项目调整了全局默认回滚规则，还要结合实际配置判断。
5. **异常被当前方法吞掉**：如果异常没有传到事务拦截器，也没有其他地方把事务标记成 rollback-only，代理会按正常返回提交。可以重新抛出异常，或者在确实需要时显式标记回滚。
6. **跨线程执行**：常见的 JDBC 本地事务资源绑定在当前线程，方法里新建线程或提交异步任务，不会自动继承外层事务。异步方法可以通过自己的事务代理开启事务，但这是另一个事务。
7. **事务管理器或底层资源不匹配**：例如多数据源场景选错了事务管理器，SQL 用的连接不归当前事务管理器管理，或者数据库存储引擎不支持事务。
8. **传播行为不符合预期**：比如 `NOT_SUPPORTED` 会以非事务方式执行，`REQUIRES_NEW` 会独立提交，外层回滚也不会把它已提交的数据撤销。这些通常是配置语义和预期不同，不是 Spring 没有工作。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/spring/595913ef_transaction-thread-boundary.png)

还有一个容易漏掉的点：在 `@PostConstruct` 中依赖当前 Bean 的事务代理通常不可靠，因为此时代理可能还没有准备好。需要启动时执行业务事务，可以在容器准备好后，通过另一个 Bean 的代理调用。

## Spring的事务，使用this调用是否生效？

准确地说，**被调用方法上的 `@Transactional` 不会因为 `this` 调用而生效，但它里面的数据库操作可能仍然处在外层已有的事务中**。

比如下面这个例子：

```java
@Service
public class OrderService {
    @Transactional
    public void createOrder() {
        this.saveLog();
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void saveLog() {
        // 保存日志
    }
}
```

如果外部通过代理调用 `createOrder()`，外层事务已经开启。接着 `this.saveLog()` 直接调用目标对象，**不会应用 `saveLog()` 上的 `REQUIRES_NEW`**。如果日志操作使用同一事务管理器管理的数据源，它仍然参与外层事务，不会独立提交。

如果 `createOrder()` 本身也没有事务，那么这次内部调用就不会因为 `saveLog()` 上的注解自动开启事务。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/spring/7b2ac59d_transaction-self-invocation.png)

原因是 Spring 声明式事务默认通过 AOP 代理实现，只有经过代理的调用才会进入事务拦截器。常见的处理方式是**把需要独立事务的方法拆到另一个 Service，通过注入的 Bean 调用**；如果需要在一个方法里明确控制事务边界，也可以使用 `TransactionTemplate`。

## Spring声明式事务的实现原理是什么？

Spring 声明式事务的核心是 **AOP 代理 + 事务拦截器 + 事务管理器**。`@Transactional` 负责描述事务规则，真正控制提交和回滚的是事务管理器。

以常见的 JDBC 本地事务为例，执行过程大致是：

1. 调用方通过代理对象调用事务方法，进入 `TransactionInterceptor`。
2. 拦截器读取传播行为、隔离级别、超时时间、回滚规则等配置，交给 `PlatformTransactionManager` 获取事务。
3. 事务管理器根据传播行为，决定新建事务、加入已有事务，还是挂起事务。新建 JDBC 事务时，会获取连接、关闭自动提交，并把相关资源绑定到当前线程。
4. 执行业务方法。`JdbcTemplate`、MyBatis-Spring 等组件可以获取当前事务绑定的连接，让相关 SQL 处在同一个事务里。
5. 方法正常返回时尝试提交；抛出异常时根据回滚规则决定回滚还是提交。最后清理线程绑定的资源，并按需要恢复被挂起的事务。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/spring/64402cdc_declarative-transaction-sequence.png)

所以，**Spring 负责协调事务，数据库负责执行底层的提交和回滚**。一个普通的本地事务也不会自动把 HTTP 调用、Redis 写入和另一个数据库的操作都变成原子操作。

## Spring事务的传播行为有哪些？

传播行为解决的是：**一个事务方法调用另一个事务方法时，后者怎么处理当前已经存在的事务**。它和数据库的隔离级别不是一回事。

Spring 一共有七种传播行为：

| **传播行为** | **当前有事务** | **当前没有事务** |
| --- | --- | --- |
| **REQUIRED** | 加入当前事务 | 新建事务，默认选项 |
| **REQUIRES_NEW** | 挂起当前事务，新建独立事务 | 新建事务 |
| **NESTED** | 在当前事务中建立保存点，形成嵌套事务 | 像 REQUIRED 一样新建事务 |
| **SUPPORTS** | 加入当前事务 | 以非事务方式执行 |
| **NOT_SUPPORTED** | 挂起当前事务，以非事务方式执行 | 以非事务方式执行 |
| **MANDATORY** | 加入当前事务 | 抛出异常 |
| **NEVER** | 抛出异常 | 以非事务方式执行 |

重点一般是前三种。比如下单和扣库存要一起成功或失败，通常用 `REQUIRED`；希望业务回滚后失败日志还能保存，可以通过另一个 Bean 的 `REQUIRES_NEW` 方法写日志。

不过传播行为生效仍然要经过事务代理，直接 `this` 调用不会切换事务。另外，是否支持事务挂起、保存点，也要看具体事务管理器。

## REQUIRES_NEW 和 NESTED 有什么区别？

它们都可以让内部操作在一定条件下单独回滚，但**一个是独立的物理事务，一个是同一物理事务里的保存点**。

- **`REQUIRES_NEW`**：挂起外层事务，开启一个新事务。内层一旦提交，外层之后回滚，也不会撤销内层已经提交的数据。JDBC 场景通常还需要额外获取一条连接，要考虑连接池容量。
- **`NESTED`**：在外层事务里创建保存点。内层失败时可以回滚到保存点，外层如果捕获并处理异常，还可以继续执行；但外层最终回滚时，内层的修改也会一起回滚，内层成功不等于已经独立提交。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/spring/ccb71dbe_requires-new-nested-boundaries.png)

比如一个批量导入任务，某条记录失败后希望跳过它、继续处理其他记录，可以在支持保存点的事务管理器下考虑 `NESTED`。如果外层任务最终失败，整个批次仍然可以一起回滚。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/spring/0cd5df74_nested-savepoint-timeline.png)

需要注意，**不是所有事务管理器都支持 NESTED**。它常见于支持 JDBC 保存点的场景，不能直接认为 JPA 或 JTA 也有完全相同的行为。

## 为什么捕获了异常，事务还是回滚了？

这通常和 **rollback-only 标记**有关。捕获异常不一定能把事务恢复成可提交状态。

比如 A 的事务方法通过 B 的代理调用 B 的事务方法，两者都用默认的 `REQUIRED`，实际上共享同一个物理事务：

1. B 抛出运行时异常，异常经过 B 的事务拦截器，当前事务被标记为 rollback-only。
2. A 捕获了这个异常，继续执行后面的代码。
3. A 正常返回后尝试提交，但事务已经被标记为只能回滚，于是最终回滚，并可能抛出 `UnexpectedRollbackException`。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/spring/e2cf32d2_rollback-only-exception.png)

这和“在同一个事务方法内部捕获异常，异常从来没有经过事务拦截器”的情况不同。

实际处理要看业务语义：如果内外操作必须一起成功，就应该让错误向外传播；如果内层操作允许独立失败，可以考虑通过另一个 Bean 使用独立事务，或者在支持的场景下使用保存点，不能只靠加一个 `try-catch`。

## @Transactional里的隔离级别和readOnly有什么作用？

**隔离级别控制并发事务之间能看到什么数据，`readOnly` 表达这个事务主要用于读取**。

Spring 支持 `DEFAULT`、`READ_UNCOMMITTED`、`READ_COMMITTED`、`REPEATABLE_READ` 和 `SERIALIZABLE`。默认是 `DEFAULT`，也就是使用底层数据库的默认隔离级别，Spring 不会统一把所有数据库改成某一种级别。具体能避免哪些并发问题，还要结合数据库的实现来看。

`readOnly = true` 通常是给事务管理器、JDBC 驱动或 ORM 的提示，用于可能的优化。**它不等于所有情况下都会禁止写入**，是否强制只读取决于事务管理器和数据库的配置，因此不能拿它当权限控制。

还有一点，隔离级别等配置主要在新建事务时生效。如果一个 `REQUIRED` 方法加入已有事务，通常沿用外层事务的配置，不会因为内层写了另一个隔离级别就重新创建事务。

## Bean的生命周期说一下？

![](https://cdn.xiaolincoding.com/picgo/1719570477922-ad595a67-be98-4272-9e13-8ad73dd75c13.png)

我一般按 **实例化 → 属性填充 → 初始化 → 使用 → 销毁** 这条主线来回答，再把扩展点放进去。

以容器正常创建一个普通 Bean 为例：

1. **实例化**：根据 BeanDefinition，通过构造器或工厂方法创建对象。这里只是对象有了，不代表依赖已经注入。
2. **属性填充**：解析依赖、设置属性，`@Autowired` 等注入也在相关后置处理器的参与下完成。
3. **Aware 回调**：如果实现了 `BeanNameAware`、`BeanFactoryAware` 等接口，容器把 Bean 名、BeanFactory 等信息传进来。`ApplicationContextAware` 则由相应的后置处理器处理。
4. **初始化前处理**：容器调用已注册的 BeanPostProcessor 的 `postProcessBeforeInitialization()`。`@PostConstruct` 方法通常也由这一阶段的相关处理器调用。
5. **初始化方法**：先执行 `InitializingBean.afterPropertiesSet()`，再执行配置的 `init-method` 或 `@Bean(initMethod = "...")` 方法。
6. **初始化后处理**：调用 BeanPostProcessor 的 `postProcessAfterInitialization()`。常见的 AOP 代理就是在这里创建，最终交给调用方的对象可能已经是代理对象。
7. **使用 Bean**：单例 Bean 通常会进入单例缓存，后续获取时复用。
8. **销毁**：容器正常关闭时，执行单例 Bean 的销毁回调，一般依次是 `@PreDestroy`、`DisposableBean.destroy()`、自定义 `destroy-method`。

这里有个容易说错的地方：**不是当前 Bean 必须实现 BeanPostProcessor，才会执行前后处理**。BeanPostProcessor 是容器里单独注册的一组处理器，它们负责处理其他符合条件的 Bean。

如果同一个 Bean 配置了不同的初始化回调方法，顺序通常是：**`@PostConstruct` → `afterPropertiesSet()` → 自定义初始化方法**。另外，prototype Bean 创建时也会执行初始化流程，但容器不会自动管理它后续的销毁。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/spring/c97eaa9e_bean-lifecycle-callbacks.png)

上面说的是常规流程。循环依赖可能提前暴露引用，实例化前的某些后置处理器也可能直接返回代理对象，所以看源码时还会遇到提前返回的分支。

## Bean是否单例？

Spring Bean **默认是单例，但这个单例的范围是“同一个容器中的同一个 Bean 定义”**，不是整个 JVM 只有一个实例。

比如同一个类注册成两个不同的 Bean 定义，容器可以创建两个实例；不同 ApplicationContext 里也可以各有自己的实例。这和把构造方法私有化、用静态字段保存唯一对象的单例写法不同。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/spring/023a79b3_singleton-container-scope.png)

如果把作用域设置为 `prototype`，每次向容器请求这个 Bean 时，通常都会创建一个新对象。这里的“请求”是获取 Bean，不是指每个 HTTP 请求都会自动创建一个。

还要区分单例和线程安全：**单例只保证实例复用，不保证并发访问安全**。Service、DAO 通常可以用单例，是因为它们一般不把每个请求的可变数据保存在成员变量中；不可变对象也通常适合共享，而需要独立状态的对象才要考虑其他作用域。

## Bean的单例和非单例，生命周期是否一样

创建和初始化的主流程相同，主要区别是创建时机和销毁管理。对于单例 Bean，Spring 通常管理完整生命周期；对于 `prototype` Bean，Spring 创建并初始化后交给调用方，就不再自动跟踪它的销毁。这里的“非单例”特指 prototype，request、session 等作用域有各自的清理机制。

具体区别如下：

| **阶段** | **单例（Singleton）** | **非单例（如Prototype）** |
| --- | --- | --- |
| **创建时机** | 容器启动时创建（或首次请求时，取决于配置）。 | 每次请求时创建新实例。 |
| **初始化流程** | 完整执行生命周期流程（属性注入、Aware接口、初始化方法等）。 | 每次创建新实例时都会完整执行生命周期流程（仅到初始化完成）。 |
| **销毁时机** | 容器关闭时销毁，触发`DisposableBean`或`destroy-method`。 | **容器不管理销毁**，需由调用者自行释放资源（Spring不跟踪实例）。 |
| **内存占用** | 单实例常驻内存，高效但需注意线程安全。 | 每次请求生成新实例，内存开销较大，需手动管理资源释放。 |
| **适用场景** | 无状态服务（如Service、DAO层）。 | 每次获取时需要独立状态的临时对象。 |

## Spring bean的作用域有哪些？

Spring框架中的Bean作用域（Scope）定义了Bean的生命周期和可见性。不同的作用域影响着Spring容器如何管理这些Bean的实例，包括它们如何被创建、如何被销毁以及它们是否可以被多个用户共享。

Spring支持几种不同的作用域，以满足不同的应用场景需求。以下是一些主要的Bean作用域：

- **Singleton（单例）**：默认作用域，同一个容器中的同一个 Bean 定义只创建一个共享实例。
- **Prototype（原型）**：每次向容器请求该 Bean 时创建新实例，适用于需要独立状态的临时对象。它不等同于每个 HTTP 请求一个实例。
- **Request（请求）**：每个 HTTP 请求都会创建一个新的 Bean 实例。仅在 Spring Web 应用程序中有效，每个 HTTP 请求都会创建一个新的 Bean 实例，适用于 Web 应用中需求局部性的 Bean。
- **Session（会话）**：Session 范围内只会创建一个 Bean 实例。该 Bean 实例在用户会话范围内共享，仅在 Spring Web 应用程序中有效，适用于与用户会话相关的 Bean。
- **Application**：当前 ServletContext 中只存在一个 Bean 实例。仅在 Spring Web 应用程序中有效，该 Bean 实例在整个 ServletContext 范围内共享，适用于应用程序范围内共享的 Bean。
- **WebSocket（Web套接字）**：在 WebSocket 范围内只存在一个 Bean 实例。仅在支持 WebSocket 的应用程序中有效，该 Bean 实例在 WebSocket 会话范围内共享，适用于 WebSocket 会话范围内共享的 Bean。
- **Custom scopes（自定义作用域）**：Spring 允许开发者定义自定义的作用域，通过实现 Scope 接口来创建新的 Bean 作用域。

在Spring配置文件中，可以通过`<bean>`标签的scope属性来指定Bean的作用域。例如：

```xml
<bean id="myBean" class="com.example.MyBeanClass" scope="singleton"/>
```

在Spring Boot或基于Java的配置中，可以通过@Scope注解来指定Bean的作用域。例如：

```java
@Bean  
@Scope("prototype")  
public MyBeanClass myBean() {  
    return new MyBeanClass();  
}
```

## Spring单例Bean是线程安全的吗？

**不一定，Spring 不会因为 Bean 是单例，就自动给它的方法加锁**。

比如下面这种写法就有问题：

```java
@Service
public class UserService {
    private Long currentUserId;

    public void handle(Long userId) {
        this.currentUserId = userId;
        // 后续业务使用 currentUserId
    }
}
```

多个请求共享同一个 `UserService`，线程 A 刚写入用户 1，线程 B 就可能改成用户 2，后面的业务就会读到错误的用户信息。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/spring/f7a1ac5b_singleton-shared-state-race.png)

一般的处理思路是：

- **请求数据放在方法参数或局部变量里**，避免存在单例 Bean 的可变成员变量中。
- 确实需要共享状态时，使用合适的锁、原子类或并发容器，而且要考虑整个操作是否需要原子性，不能只看某一个字段。
- 状态属于一次请求或一个会话时，可以考虑 request、session 作用域。但同一个 session 也可能被多个请求并发访问，不等于天然线程安全。

`ThreadLocal` 可以隔离线程数据，但线程池会复用线程，使用后要清理，也不能把它当成所有并发问题的通用解法。

## 单例Bean里注入prototype Bean，每次使用都会创建新对象吗？

**直接注入不会。单例 Bean 通常只创建一次，依赖也在创建时解析一次，所以它会一直持有当时注入的那个 prototype 对象**。

如果希望每次使用都获取新实例，可以注入 `ObjectProvider`，需要时再向容器获取：

```java
@Component
@Scope("prototype")
public class TaskContext {
    // 每个任务独立使用的状态
}

@Service
public class TaskService {
    private final ObjectProvider<TaskContext> contexts;

    public TaskService(ObjectProvider<TaskContext> contexts) {
        this.contexts = contexts;
    }

    public void execute() {
        TaskContext context = contexts.getObject();
        // 本次任务使用新获取的 context
    }
}
```

每次 `getObject()` 都重新解析这个 prototype Bean。也可以考虑 `@Lookup` 或作用域代理，但要理解它们具体的获取时机；如果对象占用了外部资源，使用完仍然需要自己做好清理。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/spring/dbfd2cef_prototype-provider-lookup.png)

## Spring容器里存的是什么？

不只是 Bean 对象，还包括**Bean 的定义信息，以及创建和管理 Bean 所需的基础设施**。

- **BeanDefinition**：描述 Bean 怎么创建，比如类型、作用域、构造参数、属性值、初始化方法等，可以理解为对象的“生产说明书”。
- **Bean 实例**：已经创建的单例对象保存在单例缓存中，对外提供的可能是原始对象，也可能是 AOP 代理。prototype Bean 则不会像单例一样长期缓存在这里。
- **相关元数据和扩展组件**：比如 Bean 名与别名、后置处理器、依赖关系，以及 ApplicationContext 提供的事件、环境配置等能力。

所以容器启动时不是先把所有对象都放进一个 Map 就完了，而是**先整理 BeanDefinition，再根据作用域、依赖关系和加载时机创建对象**。

## BeanFactory 和 ApplicationContext 有什么区别？

**BeanFactory 是 IoC 容器的基础接口，ApplicationContext 在它的基础上提供了更完整的应用上下文能力**。

BeanFactory 主要解决 Bean 的创建、获取和依赖管理。ApplicationContext 除了这些，还提供事件发布、国际化、资源访问、环境配置等功能，并在刷新上下文时自动发现、注册和执行相关后置处理器。

创建时机上也经常被问到：普通 BeanFactory 的 Bean 通常按需创建；ApplicationContext 刷新时，通常会提前实例化非懒加载的单例 Bean，让依赖或配置错误尽早暴露。**这不代表 ApplicationContext 会启动时创建所有 Bean**，懒加载单例和 prototype 仍然有不同的创建时机。

实际业务开发里我们通常使用 ApplicationContext，Spring Boot 启动时也会创建对应类型的 ApplicationContext。

## BeanFactory 和 FactoryBean 有什么区别？

名字很像，但职责完全不同：**BeanFactory 是管理 Bean 的容器接口，FactoryBean 是让某个 Bean 负责生产另一个对象的扩展接口**。

`FactoryBean<T>` 主要有三个方法：

- `getObject()`：返回它生产的对象。
- `getObjectType()`：告诉容器生产对象的类型。
- `isSingleton()`：描述生产对象是否按单例方式处理。

比如 MyBatis 和 Spring 整合时，`MapperFactoryBean` 就可以负责生产 Mapper 接口的代理对象，调用方拿到的是 Mapper 代理。

如果容器中有一个名为 `userMapper` 的 FactoryBean，调用 `getBean("userMapper")` 默认拿到它生产的对象；调用 `getBean("&userMapper")`，才是拿到 FactoryBean 本身。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/spring/89b68a07_factorybean-product-lookup.png)

这里还要注意，**FactoryBean 自身的作用域和它生产对象的单例语义是两个层面的事情**，不能看到 FactoryBean 是单例，就直接认为它每次生产的对象也一定是单例。

## 在Spring中，在bean加载/销毁前后，如果想实现某些逻辑，可以怎么做

在Spring框架中，如果你希望在Bean加载（即实例化、属性赋值、初始化等过程完成后）或销毁前后执行某些逻辑，你可以使用Spring的生命周期回调接口或注解。这些接口和注解允许你定义在Bean生命周期的关键点执行的代码。

> 使用init-method和destroy-method

在XML配置中，你可以通过init-method和destroy-method属性来指定Bean初始化后和销毁前需要调用的方法。

```xml
<bean id="myBean" class="com.example.MyBeanClass"  
      init-method="init" destroy-method="destroy"/>
```

然后，在你的Bean类中实现这些方法：

```java
public class MyBeanClass {  
  
    public void init() {  
        // 初始化逻辑  
    }  
  
    public void destroy() {  
        // 销毁逻辑  
    }  
}
```

> 实现InitializingBean和DisposableBean接口

你的Bean类可以实现org.springframework.beans.factory.InitializingBean和org.springframework.beans.factory.DisposableBean接口，并分别实现afterPropertiesSet和destroy方法。

```java
import org.springframework.beans.factory.DisposableBean;  
import org.springframework.beans.factory.InitializingBean;  
  
public class MyBeanClass implements InitializingBean, DisposableBean {  
  
    @Override  
    public void afterPropertiesSet() throws Exception {  
        // 初始化逻辑  
    }  
  
    @Override  
    public void destroy() throws Exception {  
        // 销毁逻辑  
    }  
}
```

> 使用@PostConstruct和@PreDestroy注解

下面以 Spring Boot 3.x 起使用的 `jakarta.annotation` 为例；Spring Boot 2.x 常用的是 `javax.annotation`。

```java
import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
  
public class MyBeanClass {  
  
    @PostConstruct  
    public void init() {  
        // 初始化逻辑  
    }  
  
    @PreDestroy  
    public void destroy() {  
        // 销毁逻辑  
    }  
}
```

> 使用@Bean注解的initMethod和destroyMethod属性

在基于Java的配置中，你还可以在@Bean注解中指定initMethod和destroyMethod属性。

```java
@Configuration  
public class AppConfig {  
  
    @Bean(initMethod = "init", destroyMethod = "destroy")  
    public MyBeanClass myBean() {  
        return new MyBeanClass();  
    }  
}
```

## BeanFactoryPostProcessor 和 BeanPostProcessor 有什么区别？

区别主要是**处理对象不同、介入时机不同**。

- **BeanFactoryPostProcessor**：处理的是 Bean 的定义信息，在普通业务 Bean 实例化前介入，可以修改 BeanDefinition 中的属性、作用域等配置。如果还需要新增 Bean 定义，可以使用它的子接口 `BeanDefinitionRegistryPostProcessor`。
- **BeanPostProcessor**：处理的是已经创建出来的 Bean 实例，在初始化前后执行，可以检查、调整甚至替换对象。AOP 自动代理创建器就是这类扩展的典型应用。

比如想把某个 Bean 的作用域改成 prototype，应该修改 BeanDefinition；想在创建后的对象外面加代理，则适合用 BeanPostProcessor。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/spring/c0e249e2_bean-postprocessor-extension-points.png)

另外，`@Autowired` 的字段注入需要更早在属性填充阶段介入，使用的是 `InstantiationAwareBeanPostProcessor` 等扩展能力，不能把所有后置处理都理解成只发生在初始化之后。

面试里可以记住：**前者修改“怎么创建对象”，后者处理“已经创建的对象”**。

## Spring给我们提供了很多扩展点，这些有了解吗？

Spring框架提供了许多扩展点，使得开发者可以根据需求定制和扩展Spring的功能。以下是一些常用的扩展点：

1. BeanFactoryPostProcessor：允许在Spring容器实例化bean之前修改bean的定义。常用于修改bean属性或改变bean的作用域。
2. BeanPostProcessor：可以在bean实例化、配置以及初始化之后对其进行额外处理。常用于代理bean、修改bean属性等。
3. PropertySource：用于定义不同的属性源，如文件、数据库等，以便在Spring应用中使用。
4. ImportSelector和ImportBeanDefinitionRegistrar：用于根据条件动态注册bean定义，实现配置类的模块化。
5. Spring MVC中的HandlerInterceptor：用于拦截处理请求，可以在请求处理前、处理中和处理后执行特定逻辑。
6. Spring MVC中的ControllerAdvice：用于全局处理控制器的异常、数据绑定和数据校验。
7. Spring Boot的自动配置：通过创建自定义的自动配置类，可以实现对框架和第三方库的自动配置。
8. 自定义注解：创建自定义注解，用于实现特定功能或约定，如权限控制、日志记录等。
