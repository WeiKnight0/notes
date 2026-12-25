---
title: Java 基础：注解
date: 2026-10-04
lang: zh-cn
parent: Interview/Java/
---

> 原文来源：[小林coding — Java 基础面试题（注解）](https://www.xiaolincoding.com/interview/java.html)

## 能讲一讲Java注解的原理吗？

注解本质是一个继承了Annotation的特殊接口，其具体实现类是Java运行时生成的动态代理类。

我们通过反射获取注解时，返回的是Java运行时生成的动态代理对象。通过代理对象调用自定义注解的方法，会最终调用AnnotationInvocationHandler的invoke方法。该方法会从memberValues这个Map中索引出对应的值。而memberValues的来源是Java常量池。

## 对注解解析的底层实现了解吗？

注解本质上是一种特殊的接口，它继承自 `java.lang.annotation.Annotation` 接口，**所以注解也叫声明式接口**，例如，定义一个简单的注解：

```java
public @interface MyAnnotation {
    String value();
}
```

编译后，Java 编译器会将其转换为一个继承自 `Annotation` 的接口，并生成相应的字节码文件。

根据注解的作用范围，Java 注解可以分为以下几种类型：

- **源码级别注解** ：仅存在于源码中，编译后不会保留（`@Retention(RetentionPolicy.SOURCE)`）。
- **类文件级别注解** ：保留在 `.class` 文件中，但运行时不可见（`@Retention(RetentionPolicy.CLASS)`）。
- **运行时注解** ：保留在 `.class` 文件中，并且可以通过反射在运行时访问（`@Retention(RetentionPolicy.RUNTIME)`）。

只有运行时注解可以通过反射机制进行解析。

![注解保留到哪一步？](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/java/dfb9774d_annotation-retention.png)

当注解被标记为 `RUNTIME` 时，Java 编译器会在生成的 `.class` 文件中保存注解信息。这些信息存储在字节码的属性表（Attribute Table）中，具体包括以下内容：

- **RuntimeVisibleAnnotations** ：存储运行时可见的注解信息。
- **RuntimeInvisibleAnnotations** ：存储运行时不可见的注解信息。
- **RuntimeVisibleParameterAnnotations** 和 **RuntimeInvisibleParameterAnnotations** ：存储方法参数上的注解信息。

通过工具（如 `javap -v`）可以查看 `.class` 文件中的注解信息。

注解的解析主要依赖于 Java 的反射机制。以下是解析注解的基本流程：

1、获取注册信息：通过反射 API 可以获取类、方法、字段等元素上的注解。例如：

```java
Class<?> clazz = MyClass.class;
MyAnnotation annotation = clazz.getAnnotation(MyAnnotation.class);
if (annotation != null) {
    System.out.println(annotation.value());
}
```

2、底层原理：反射机制的核心类是 `java.lang.reflect.AnnotatedElement`，它是所有可以被注解修饰的元素（如 `Class`、`Method`、`Field` 等）的父接口。该接口提供了以下方法：

- `getAnnotation(Class<T> annotationClass)`：获取指定类型的注解。
- `getAnnotations()`：获取所有注解。
- `isAnnotationPresent(Class<? extends Annotation> annotationClass)`：判断是否包含指定注解。

这些方法本身由纯 Java 实现，并不是 native 方法。以 `Class.getAnnotation(...)` 为例，其内部会先触发注解数据的延迟解析：通过 `AnnotationParser.parseAnnotations(...)` 读取 JVM 在类加载阶段从 class 文件属性表（`RuntimeVisibleAnnotations` 等）中抽取并传回的原始字节，反序列化成 `Map<Class<? extends Annotation>, Annotation>`，最终以动态代理对象（`AnnotationInvocationHandler`）的形式返回给调用方。

JVM 在类加载阶段确实会解析 `.class` 文件中的注解信息，但这部分工作对应的 native 接口位于底层的常量池与属性表读取，而不是 `getAnnotation` 这一层 API。

![反射读取注解：从字节码到代理对象](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/java/d033e77a_annotation-proxy-parsing.png)

因此，注解解析的底层实现主要依赖于 Java 的反射机制和字节码文件的存储。通过 `@Retention` 元注解可以控制注解的保留策略，当使用 `RetentionPolicy.RUNTIME` 时，可以在运行时通过反射 API 来解析注解信息。在 JVM 层面，会从字节码文件中读取注解信息，并创建注解的代理对象来获取注解的属性值。

## Java注解的作用域呢？

注解的作用域（Scope）指的是注解可以应用在哪些程序元素上，由元注解 `@Target` 配合 `ElementType` 枚举来指定。在 Java 21 中，`ElementType` 共有 12 种取值：

1. `TYPE`：类、接口、枚举、注解类型
2. `FIELD`：字段（包括枚举常量）
3. `METHOD`：方法
4. `PARAMETER`：方法或构造器的参数
5. `CONSTRUCTOR`：构造方法
6. `LOCAL_VARIABLE`：局部变量
7. `ANNOTATION_TYPE`：注解类型本身（即元注解）
8. `PACKAGE`：包（写在 `package-info.java` 中）
9. `TYPE_PARAMETER`：类型参数声明（Java 8 新增，用于泛型形参上）
10. `TYPE_USE`：任何使用类型的地方（Java 8 新增，常用于配合 Checker Framework 做类型检查）
11. `MODULE`：模块（Java 9 模块系统引入）
12. `RECORD_COMPONENT`：记录类组件（Java 16 引入 record 时新增）

其中最常用的是 `TYPE`、`FIELD`、`METHOD`、`PARAMETER` 这几种。如果定义注解时不显式指定 `@Target`，那么该注解默认可以用于上述除 `TYPE_PARAMETER` 和 `TYPE_USE` 之外的所有位置。
