---
title: Java 基础：Java 新特性
date: 2026-10-04
lang: zh-cn
parent: Interview/Java/
---

> 原文来源：[小林coding — Java 基础面试题（Java 新特性）](https://www.xiaolincoding.com/interview/java.html)

## Java 8 你知道有什么新特性？

下面是 Java 8 主要新特性的整理表格，包含关键改进和示例说明：

| **特性名称** | **描述** | **示例或说明** |
| --- | --- | --- |
| **Lambda 表达式** | 简化匿名内部类，支持函数式编程 | `(a, b) -> a + b` 代替匿名类实现接口 |
| **函数式接口** | 仅含一个抽象方法的接口，可用 `@FunctionalInterface` 注解标记 | `Runnable`, `Comparator`, 或自定义接口 `@FunctionalInterface interface MyFunc { void run(); }` |
| **Stream API** | 提供链式操作处理集合数据，支持并行处理 | `list.stream().filter(x -> x > 0).collect(Collectors.toList())` |
| **Optional 类** | 封装可能为 `null` 的对象，减少空指针异常 | `Optional.ofNullable(value).orElse("default")` |
| **方法引用** | 简化 Lambda 表达式，直接引用现有方法 | `System.out::println` 等价于 `x -> System.out.println(x)` |
| **接口的默认方法与静态方法** | 接口可定义默认实现和静态方法，增强扩展性 | `interface A { default void print() { System.out.println("默认方法"); } }` |
| **并行数组排序** | 使用多线程加速数组排序 | `Arrays.parallelSort(array)` |
| **重复注解** | 允许同一位置多次使用相同注解 | `@Repeatable` 注解配合容器注解使用 |
| **类型注解** | 注解可应用于更多位置（如泛型、异常等） | `List<@NonNull String> list` |
| **CompletableFuture** | 增强异步编程能力，支持链式调用和组合操作 | `CompletableFuture.supplyAsync(() -> "result").thenAccept(System.out::println)` |

## Lambda 表达式了解吗？

Lambda 表达式它是一种简洁的语法，用于创建匿名函数，主要用于简化函数式接口（只有一个抽象方法的接口）的使用。其基本语法有以下两种形式：

- `(parameters) -> expression`：当 Lambda 体只有一个表达式时使用，表达式的结果会作为返回值。
- `(parameters) -> { statements; }`：当 Lambda 体包含多条语句时，需要使用大括号将语句括起来，若有返回值则需要使用 `return` 语句。

传统的匿名内部类实现方式代码较为冗长，而 Lambda 表达式可以用更简洁的语法实现相同的功能。比如，使用匿名内部类实现 `Runnable` 接口

```java
public class AnonymousClassExample {
    public static void main(String[] args) {
        Thread t1 = new Thread(new Runnable() {
            @Override
            public void run() {
                System.out.println("Running using anonymous class");
            }
        });
        t1.start();
    }
}
```

使用 Lambda 表达式实现相同功能：

```java
public class LambdaExample {
    public static void main(String[] args) {
        Thread t1 = new Thread(() -> System.out.println("Running using lambda expression"));
        t1.start();
    }
}
```

可以看到，Lambda 表达式的代码更加简洁明了。

还有，Lambda 表达式能够更清晰地表达代码的意图，尤其是在处理集合操作时，如过滤、映射等。比如，过滤出列表中所有偶数

```java
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

public class ReadabilityExample {
    public static void main(String[] args) {
        List<Integer> numbers = Arrays.asList(1, 2, 3, 4, 5, 6);
        // 使用 Lambda 表达式结合 Stream API 过滤偶数
        List<Integer> evenNumbers = numbers.stream()
                                           .filter(n -> n % 2 == 0)
                                           .collect(Collectors.toList());
        System.out.println(evenNumbers);
    }
}
```

通过 Lambda 表达式，代码的逻辑更加直观，易于理解。

还有，Lambda 表达式使得 Java 支持函数式编程范式，允许将函数作为参数传递，从而可以编写更灵活、可复用的代码。比如定义一个通用的计算函数。

```java
interface Calculator {
    int calculate(int a, int b);
}

public class FunctionalProgrammingExample {
    public static int operate(int a, int b, Calculator calculator) {
        return calculator.calculate(a, b);
    }

    public static void main(String[] args) {
        // 使用 Lambda 表达式传递加法函数
        int sum = operate(3, 5, (x, y) -> x + y);
        System.out.println("Sum: " + sum);

        // 使用 Lambda 表达式传递乘法函数
        int product = operate(3, 5, (x, y) -> x * y);
        System.out.println("Product: " + product);
    }
}
```

虽然 Lambda 表达式优点蛮多的，不过也有一些缺点，比如会增加调试困难，因为 Lambda 表达式是匿名的，在调试时很难定位具体是哪个 Lambda 表达式出现了问题。尤其是当 Lambda 表达式嵌套使用或者比较复杂时，调试难度会进一步增加。

## Java中stream的API介绍一下

Java 8引入了Stream API，它提供了一种高效且易于使用的数据处理方式，特别适合集合对象的操作，如过滤、映射、排序等。Stream API不仅可以提高代码的可读性和简洁性，还能利用多核处理器的优势进行并行处理。让我们通过两个具体的例子来感受下Java Stream API带来的便利，对比在Stream API引入之前的传统做法。

> 案例1：过滤并收集满足条件的元素

**问题场景**：从一个列表中筛选出所有长度大于3的字符串，并收集到一个新的列表中。

**没有Stream API的做法**：

```java
List<String> originalList = Arrays.asList("apple", "fig", "banana", "kiwi");
List<String> filteredList = new ArrayList<>();

for (String item : originalList) {
    if (item.length() > 3) {
        filteredList.add(item);
    }
}
```

这段代码需要显式地创建一个新的ArrayList，并通过循环遍历原列表，手动检查每个元素是否满足条件，然后添加到新列表中。

**使用Stream API的做法**：

```java
List<String> originalList = Arrays.asList("apple", "fig", "banana", "kiwi");
List<String> filteredList = originalList.stream()
                                        .filter(s -> s.length() > 3)
                                        .collect(Collectors.toList());
```

这里，我们直接在原始列表上调用`.stream()`方法创建了一个流，使用`.filter()`中间操作筛选出长度大于3的字符串，最后使用`.collect(Collectors.toList())`终端操作将结果收集到一个新的列表中。代码更加简洁明了，逻辑一目了然。

> 案例2：计算列表中所有数字的总和

**问题场景**：计算一个数字列表中所有元素的总和。

**没有Stream API的做法**：

```java
List<Integer> numbers = Arrays.asList(1, 2, 3, 4, 5);
int sum = 0;
for (Integer number : numbers) {
    sum += number;
}
```

这个传统的for-each循环遍历列表中的每一个元素，累加它们的值来计算总和。

**使用Stream API的做法**：

```java
List<Integer> numbers = Arrays.asList(1, 2, 3, 4, 5);
int sum = numbers.stream()
                 .mapToInt(Integer::intValue)
                 .sum();
```

通过Stream API，我们可以先使用`.mapToInt()`将Integer流转换为IntStream（这是为了高效处理基本类型），然后直接调用`.sum()`方法来计算总和，极大地简化了代码。

## Stream流的并行API是什么？

是 ParallelStream。

并行流（ParallelStream）就是将源数据分为多个子流对象进行多线程操作，然后将处理的结果再汇总为一个流对象，底层是使用通用的 fork/join 池来实现，即将一个任务拆分成多个“小任务”并行计算，再把多个“小任务”的结果合并成总的计算结果

Stream串行流与并行流的主要区别：

![](https://cdn.xiaolincoding.com/picgo/1716365522454-4b56a07e-9b54-4cbb-9832-26b099fc35cd.png)

对CPU密集型的任务来说，并行流使用ForkJoinPool线程池，为每个CPU分配一个任务，这是非常有效率的，但是如果任务不是CPU密集的，而是I/O密集的，并且任务数相对线程数比较大，那么直接用ParallelStream并不是很好的选择。

## completableFuture怎么用的？

CompletableFuture是Java 8引入的异步编程工具，实现了Future和CompletionStage接口。**它不仅能表示一个异步任务的结果，还能把多个异步任务按依赖关系组合起来。**

普通Future通常需要通过get等待结果，再继续处理；CompletableFuture可以直接注册后续操作，任务完成后再触发下一步，减少手动等待和嵌套回调。

> 创建异步任务

- `runAsync`：执行没有返回值的任务。
- `supplyAsync`：执行有返回值的任务。

两者都可以传入自定义Executor。实际项目里，可以根据任务类型配置线程池，避免所有任务都挤到默认的公共线程池中。

> 处理和组合结果

常用方法主要有这些：

| 方法 | 作用 |
| --- | --- |
| thenApply | 根据上一步结果进行转换，返回新结果 |
| thenAccept | 消费上一步结果，不返回业务结果 |
| thenRun | 执行后续操作，不使用上一步的结果 |
| thenCompose | 上一步完成后启动一个依赖它的异步任务，把结果展平 |
| thenCombine | 两个任务都正常完成后，合并它们的结果 |
| allOf | 等待所有任务完成，返回`CompletableFuture<Void>`，不直接收集结果 |

比如，查询用户信息和查询订单数量互不依赖，可以同时执行，等两者完成后再拼成一个结果：

```java
ExecutorService executor = Executors.newFixedThreadPool(4);
try {
    CompletableFuture<String> userFuture = CompletableFuture.supplyAsync(() -> {
        // 模拟查询用户信息
        return "小林";
    }, executor);

    CompletableFuture<Integer> orderFuture = CompletableFuture.supplyAsync(() -> {
        // 模拟查询订单数量
        return 3;
    }, executor);

    CompletableFuture<String> resultFuture = userFuture
        .thenCombine(orderFuture, (user, count) -> user + "有" + count + "笔订单")
        .exceptionally(ex -> "查询失败，请稍后重试");

    System.out.println(resultFuture.join()); // 小林有3笔订单
} finally {
    executor.shutdown();
}
```

这里两个查询没有依赖关系，所以用thenCombine。如果需要先查询用户ID，再根据ID异步查询订单，就更适合用thenCompose。

thenApply和thenCompose的区别，主要看后续操作返回什么：返回普通值，使用thenApply；返回另一个CompletableFuture，通常使用thenCompose，避免结果变成`CompletableFuture<CompletableFuture<T>>`。

![thenCombine 并行合并，thenCompose 依次衔接](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/java/ec76ce28_future-task-composition.png)

> 异常怎么处理？

- `exceptionally`：上游异常时提供一个替代结果。
- `handle`：不管成功还是异常，都会处理，并返回一个新结果。
- `whenComplete`：观察结果或异常，常用于日志和清理；通常保留原来的结果或异常，不用于返回替代值，回调自身抛出异常也可能影响后续阶段。

上面的exceptionally是简化的降级示例，实际项目里还要记录异常，并区分哪些异常可以降级，不能把所有错误都静默转换成默认值。

> 后续操作在哪个线程执行？

不带Async的方法，比如thenApply，可能由完成上游任务的线程执行；如果注册时上游已经完成，也可能由注册回调的线程执行。**注册回调不代表一定会切换线程。**

![CompletableFuture 回调在哪个线程执行？](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/java/04bb3406_future-callback-threads.png)

带Async的方法可以通过Executor指定执行线程池。对于直接创建的CompletableFuture，不指定Executor时，默认通常使用ForkJoinPool.commonPool；公共池并行度不足时还有其他执行策略。因此，耗时的阻塞IO任务一般使用单独配置的线程池，并明确传给相应的异步阶段。

最后，get和join都会在结果没有完成时等待。get需要处理InterruptedException、ExecutionException等受检异常，join主要通过CompletionException传播任务异常。异步编排时应尽量先组合任务，在确实需要结果的边界再等待，避免每启动一个任务就立刻get，变成串行执行。

![](https://cdn.xiaolincoding.com/picgo/1713777049912-2268a5fc-c7f1-477d-8c9c-310aae18f51a.png)

## Java 21 新特性知道哪些？

**新语言特性：**

- **Switch 语句的模式匹配（JEP 441）**：它允许在`switch`的`case`标签中使用模式匹配，使操作更加灵活和类型安全，减少了样板代码和潜在错误。例如，对于不同类型的账户类，可以在`switch`语句中直接根据账户类型的模式来获取相应的余额，如`case SavingsAccount sa -> result = sa.getSavings();`
- **记录模式（Record Patterns，JEP 440）**：将模式匹配扩展到记录类（record），允许在 `instanceof` 或 `switch` 中直接对 record 进行解构。例如：`if (obj instanceof Point(int x, int y)) { ... }`，可以直接把 `Point` 记录的组件解构到 `x`、`y` 变量中。
- **字符串模板（预览版，JEP 430）**：提供了一种更可读、更易维护的方式来构建复杂字符串，支持在字符串字面量中直接嵌入表达式。需要通过模板处理器（如 `STR`）调用，嵌入表达式使用 `\{...}` 语法。例如，以前可能需要使用 `"hello " + name + ", welcome!"` 这样的方式拼接字符串，Java 21 中可以写成 `STR."hello \{name}, welcome!"`。注意：该特性在 JDK 23 中已被撤回以待重新设计。

**新并发特性方面：**

- **虚拟线程**：这是 Java 21 引入的一种轻量级并发的新选择。它的栈在堆上动态分配，运行时挂载到平台载体线程（carrier thread）上执行，挂起时栈被卸载到堆中，因此可以创建大量虚拟线程而不消耗大量内存，显著提升了 I/O 密集型应用的吞吐量和响应速度。可以使用静态构建方法、构建器或 `ExecutorService` 来创建和使用虚拟线程。
- **Scoped Values（范围值）**：提供了一种在线程间共享不可变数据的新方式，避免使用传统的线程局部存储，促进了更好的封装性和线程安全，可用于在不通过方法参数传递的情况下，传递上下文信息，如用户会话或配置设置。
