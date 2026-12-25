---
title: Spring：SpringMVC
date: 2026-10-04
lang: zh-cn
parent: Interview/Java/
---

> 原文来源：[小林coding — Spring 面试题（SpringMVC）](https://www.xiaolincoding.com/interview/spring.html)

## MVC分层介绍一下

MVC全名是Model View Controller，是模型(model)－视图(view)－控制器(controller)的缩写，一种软件设计典范，用一种业务逻辑、数据、界面显示分离的方法组织代码，将业务逻辑聚集到一个部件里面，在改进和个性化定制界面及用户交互的同时，不需要重新编写业务逻辑。

- **视图(view)： 为用户提供使用界面，与用户直接进行交互。**
- **模型(model)： 代表一个存取数据的对象或 JAVA POJO（Plain Old Java Object，简单java对象）。它也可以带有逻辑，主要用于承载数据，并对用户提交请求进行计算的模块。模型分为两类，一类称为数据承载 Bean，一类称为业务处理Bean。所谓数据承载 Bean 是指实体类（如：User类），专门为用户承载业务数据的；而业务处理 Bean 则是指Service 或 Dao 对象， 专门用于处理用户提交请求的。**
- **控制器(controller)： 用于将用户请求转发给相应的 Model 进行处理，并根据 Model 的计算结果向用户提供相应响应。它使视图与模型分离。**

![](https://cdn.xiaolincoding.com/picgo/1713944902120-e35c2b4f-e290-4973-aa1a-3193af3bb371.png)

流程步骤：

1. **用户通过View 页面向服务端提出请求，可以是表单请求、超链接请求、AJAX 请求等；**
2. **服务端 Controller 控制器接收到请求后对请求进行解析，找到相应的Model，对用户请求进行处理Model 处理；**
3. **将处理结果再交给 Controller（控制器其实只是起到了承上启下的作用）；**
4. **根据处理结果找到要作为向客户端发回的响应View 页面，页面经渲染后发送给客户端。**

## 了解SpringMVC的处理流程吗？

![](https://cdn.xiaolincoding.com/picgo/1716791047520-ac0d9673-be0a-4005-8732-30bdedc8f1af.webp)

Spring MVC 的核心是 **DispatcherServlet 统一接收请求，再把请求交给合适的处理器执行**。

以一个普通的同步请求为例，流程大致如下：

1. **请求进入 DispatcherServlet**：如果配置了 Filter，请求会先经过相应的过滤器链。
2. **查找处理器**：DispatcherServlet 调用 HandlerMapping，根据 URL、请求方法等找到 Handler，并得到包含拦截器的 HandlerExecutionChain。注解式 Controller 中，Handler 通常是一个 HandlerMethod。
3. **选择适配器**：找到能执行这个 Handler 的 HandlerAdapter，比如执行注解式 Controller 的 RequestMappingHandlerAdapter。
4. **执行前置拦截**：按顺序调用拦截器的 `preHandle()`，如果返回 false，后续处理会中止。
5. **处理参数并调用方法**：HandlerAdapter 借助参数解析器、类型转换器、消息转换器等准备参数，按配置完成校验，再调用 Controller 方法。
6. **处理返回值**：如果返回逻辑视图名或 ModelAndView，就准备模型和视图；如果使用 `@ResponseBody`、`@RestController` 或返回 ResponseEntity，则通过消息转换器把结果写入响应体。
7. **完成响应**：正常完成 HandlerAdapter 调用后执行 `postHandle()`，有视图时再解析和渲染视图，最后执行相应拦截器的 `afterCompletion()`。

如果执行中抛出了异常，DispatcherServlet 会交给 HandlerExceptionResolver 体系处理，`@ExceptionHandler` 和 `@ControllerAdvice` 就在这套机制中发挥作用。

现在项目里经常是前后端分离，所以还要补一句：**返回 JSON 的请求通常不会再走视图解析和页面渲染**。而且响应体可能在 HandlerAdapter 执行期间就已经写出，不能指望在 `postHandle()` 里统一修改 JSON，适合的扩展点是 `ResponseBodyAdvice`。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/spring/9439d420_mvc-view-json-branches.png)

## @Controller 和 @RestController 有什么区别？

**`@RestController` 相当于 `@Controller` 加上类级别的 `@ResponseBody`**，主要区别是返回值怎么处理。

普通 `@Controller` 方法如果返回 String，通常会把它当成逻辑视图名，例如返回 `"index"`，再由视图解析器找到页面。如果给这个方法加上 `@ResponseBody`，就会把返回值交给消息转换器写入响应体。

`@RestController` 则默认对类里的请求处理方法应用响应体语义，返回对象时常见的是由 Jackson 序列化成 JSON。但**它不意味着所有返回值一定都是 JSON**，返回字符串、字节数组等会由适用的消息转换器处理，还要结合媒体类型配置。

所以返回页面一般用 `@Controller`，前后端分离的接口一般用 `@RestController`。需要同时控制响应状态码、响应头和响应体时，可以返回 `ResponseEntity`。

## @RequestParam、@PathVariable 和 @RequestBody 有什么区别？

它们主要区别是**参数从哪里来**。

- **`@RequestParam`**：读取查询参数或表单参数，比如 `/users?page=1` 中的 page，可以指定默认值和是否必填。
- **`@PathVariable`**：读取 URL 路径中的变量，比如 `/users/{id}` 中的 id。
- **`@RequestBody`**：读取 HTTP 请求体，由 HttpMessageConverter 根据 Content-Type 转换成 Java 对象，常用来接收 JSON。

比如修改用户信息：

```java
@PutMapping("/users/{id}")
public void updateUser(@PathVariable("id") Long id,
                       @Valid @RequestBody UpdateUserRequest request) {
    // id 来自路径，request 来自 JSON 请求体
}
```

需要注意，`@RequestBody` 不是专门对应 POST，关键是请求体和消息转换规则。另外，**绑定成功不等于校验通过**，还需要结合 `@Valid` 或 `@Validated` 和字段上的约束注解；Spring Boot 项目使用 Bean Validation 时通常还需要引入 validation starter。

## SpringMVC怎么统一处理异常？

一般通过 **`@RestControllerAdvice` 配合 `@ExceptionHandler`**，把 Controller 请求处理链路中的异常转换成统一响应。

```java
@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<String> handleInvalidArgument(
            IllegalArgumentException exception) {
        return ResponseEntity.badRequest().body("请求参数不合法");
    }
}
```

单个 Controller 也可以定义自己的 `@ExceptionHandler`，只处理它自己的请求；需要统一处理多个 Controller 时，再使用 Advice。

底层是 HandlerExceptionResolver 体系在处理异常，不是一定要给每个 Controller 加一个 AOP 切面。实际项目通常还会区分参数校验异常、业务异常和未知异常，返回统一的错误码，并记录必要的排查信息。

还要注意边界：**普通 Filter 中在进入 DispatcherServlet 前抛出的异常，不会直接被 ControllerAdvice 捕获**；独立线程里的异常也不会自动进入当前请求的异常处理链，需要在对应位置处理。

## Handlermapping 和 handleradapter有了解吗？

可以把它们理解成两个分工：**HandlerMapping 负责找谁来处理，HandlerAdapter 负责怎么调用它**。

- **HandlerMapping**：根据请求信息匹配 Handler，并返回带有拦截器的执行链。比如 RequestMappingHandlerMapping 会解析 `@RequestMapping`、`@GetMapping` 等映射，把请求匹配到具体的 Controller 方法。
- **HandlerAdapter**：判断自己是否支持当前 Handler，支持就按相应方式执行。比如 RequestMappingHandlerAdapter 负责调用注解式 Controller 方法，并处理参数解析、数据绑定和返回值。

为什么要分成两个组件？因为 Spring MVC 的 Handler 不一定都是同一种类型。除了注解方法，还可以是实现了 Controller、HttpRequestHandler 等接口的对象，适配器把不同的调用方式统一起来，DispatcherServlet 就不用写一大堆类型判断。

大致链路是：**DispatcherServlet → HandlerMapping 找到 Handler → 选择支持它的 HandlerAdapter → 执行 Handler → 处理返回值**。

注意，HandlerAdapter 不负责根据 URL 找 Controller，也不是所有 Handler 执行后都会返回 ModelAndView，响应体也可以在执行过程中直接写出。
