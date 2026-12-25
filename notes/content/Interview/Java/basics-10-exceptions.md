---
title: Java 基础：异常
date: 2026-10-04
lang: zh-cn
parent: Interview/Java/
---

> 原文来源：[小林coding — Java 基础面试题（异常）](https://www.xiaolincoding.com/interview/java.html)

## 介绍一下Java异常

Java异常类层次结构图：

![](https://cdn.xiaolincoding.com/picgo/1720683900898-1d0ce69d-4b5d-41a6-a5df-022e42f8f4c5.webp)

Java 的异常体系主要基于 `Throwable` 及其子类。`Throwable` 有两个重要的子类：`Error` 和 `Exception`，它们分别代表了不同类型的异常情况。

1. **`Error` (错误)**： 表示运行环境的错误，错误是程序无法处理的严重问题，如虚拟机错误、动态链接库失效等。程序不应该尝试捕获这类错误。例如，`OutOfMemoryError`、`StackOverflowError` 等。
2. **`Exception` (异常)**： 表示程序本身可以处理的异常情况。异常分为两大类：
  - **非运行时异常（受检异常，Checked Exception）**： 这类异常在编译时就必须被捕获或者声明抛出。它们通常是外部错误，如文件不存在 (`FileNotFoundException`)、类未找到 (`ClassNotFoundException`) 等。非运行时异常强制程序员处理这些可能出现的问题，增强了程序的健壮性。
  - **运行时异常（非受检异常，Unchecked Exception 或 RuntimeException）**： 这类异常特指 `RuntimeException` 及其子类。它与 `Error` 一起构成了 Java 中的**非受检异常**家族。运行时异常由程序逻辑错误导致，如空指针访问 (`NullPointerException`)、数组越界 (`ArrayIndexOutOfBoundsException`) 等。运行时异常是不需要在编译时强制捕获或声明的。

## Java异常处理有哪些？

Java异常处理主要涉及**try-catch、throw、throws、finally，以及try-with-resources**。它们分别负责捕获异常、主动抛出异常、声明异常和释放资源。

> try-catch：捕获并处理异常

try中放可能抛出异常的代码，catch匹配对应的异常类型。发生异常后，try中异常位置后面的代码不会继续执行，而是跳到匹配的catch。

```java
try {
    int num = Integer.parseInt("abc");
    System.out.println(num); // 前面抛出异常，这里不会执行
} catch (NumberFormatException e) {
    System.out.println("输入的内容不是有效整数");
}
```

如果有多个catch，应该把具体的异常类型放在前面，范围大的放在后面，避免父类异常把子类异常提前接住。没有匹配的catch，异常就继续向调用方传播。

> throw和throws：抛出与声明

throw用在方法体里，主动抛出一个异常对象；throws用在方法声明上，说明这个方法可能把哪些异常交给调用方。

```java
public static void checkAge(int age) {
    if (age < 0) {
        throw new IllegalArgumentException("年龄不能为负数");
    }
}

public static String readFirstLine(String path) throws IOException {
    try (BufferedReader reader = new BufferedReader(new FileReader(path))) {
        return reader.readLine();
    }
}
```

像IOException这样的受检异常，要么在方法内部捕获，要么通过throws声明。RuntimeException和Error属于非受检异常，编译器不强制要求捕获或者声明。

> finally：执行清理逻辑

正常进入try之后，不管是正常结束、抛出异常，还是执行return，通常都会执行finally。但不能说它在所有情况下都一定执行，比如JVM直接退出、进程被强制终止，或者代码一直没有离开try，finally就可能无法执行。

还要注意，**不要在finally里写return**，因为它可能覆盖try、catch中的返回值，甚至把原本应该传播的异常吞掉。

> try-with-resources：自动关闭资源

对于文件流、数据库连接等实现了AutoCloseable接口的资源，可以使用try-with-resources。离开try时会自动调用close，比自己在finally里写关闭逻辑更方便。

```java
try (BufferedReader reader = new BufferedReader(new FileReader("data.txt"))) {
    System.out.println(reader.readLine());
} catch (IOException e) {
    throw new IllegalStateException("读取文件失败", e);
}
```

如果声明了多个资源，会按声明的相反顺序关闭。如果try中的业务代码和close都抛出异常，业务异常会保留为主异常，关闭异常作为suppressed异常附加上去，可以通过getSuppressed查看。

实际开发中，异常处理还要避免空catch。能够处理就给出明确的恢复逻辑，不能处理就向上抛出，包装异常时保留原始cause，方便定位问题。

## 抛出异常为什么不用throws？

如果异常是未检查异常或者在方法内部被捕获和处理了，那么就不需要使用throws。

- **Unchecked Exceptions**：未检查异常（unchecked exceptions）是继承自RuntimeException类或Error类的异常，编译器不强制要求进行异常处理。因此，对于这些异常，不需要在方法签名中使用throws来声明。示例包括NullPointerException、ArrayIndexOutOfBoundsException等。
- **捕获和处理异常**：另一种常见情况是，在方法内部捕获了可能抛出的异常，并在方法内部处理它们，而不是通过throws子句将它们传递到调用者。这种情况下，方法可以处理异常而无需在方法签名中使用throws。

## try catch中的语句运行情况

try块中的代码将按顺序执行，如果抛出异常，将在catch块中进行匹配和处理，然后程序将继续执行catch块之后的代码。如果没有匹配的catch块，异常将被传递给上一层调用的方法。

## try{return “a”} finally{return “b”}这条语句返回啥

finally块中的return语句会覆盖try块中的return返回，因此，该语句将返回"b"。
