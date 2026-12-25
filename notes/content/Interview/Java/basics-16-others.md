---
title: Java 基础：其他
date: 2026-10-04
lang: zh-cn
parent: Interview/Java/
---

> 原文来源：[小林coding — Java 基础面试题（其他）](https://www.xiaolincoding.com/interview/java.html)

## 有一个学生类，想按照分数排序，再按学号排序，应该怎么做？

可以使用Comparable接口来实现按照分数排序，再按照学号排序。首先在学生类中实现Comparable接口，并重写compareTo方法，然后在compareTo方法中实现按照分数排序和按照学号排序的逻辑。

```java
public class Student implements Comparable<Student> {
    private int id;
    private int score;

    // 构造方法和其他属性、方法省略

    @Override
    public int compareTo(Student other) {
        if (this.score != other.score) {
            return Integer.compare(other.score, this.score); // 按照分数降序排序
        } else {
            return Integer.compare(this.id, other.id); // 如果分数相同，则按照学号升序排序
        }
    }
}
```

然后在需要对学生列表进行排序的地方，使用Collections.sort()方法对学生列表进行排序即可：

```text
List<Student> students = new ArrayList<>();
// 添加学生对象到列表中
Collections.sort(students);
```

## Native方法解释一下

在Java中，native方法是一种特殊类型的方法，它允许Java代码调用外部的本地代码，即用C、C++或其他语言编写的代码。native关键字是Java语言中的一种声明，用于标记一个方法的实现将在外部定义。

在Java类中，native方法看起来与其他方法相似，只是其方法体由native关键字代替，没有实际的实现代码。例如：

```java
public class NativeExample {
    public native void nativeMethod();
}
```

要实现native方法，你需要完成以下步骤：

1. **生成 JNI 头文件**：使用 `javac -h <dir>` 选项从你的 Java 类生成 C/C++ 的头文件，这个头文件包含了所有 native 方法的原型（注意：旧的独立工具 `javah` 自 Java 9 起被废弃，Java 10 已正式移除，应改用 `javac -h`）。
2. **编写本地代码**：使用C/C++编写本地方法的实现，并确保方法签名与生成的头文件中的原型匹配。
3. **编译本地代码**：将C/C++代码编译成动态链接库（DLL，在Windows上），共享库（SO，在Linux上）
4. **加载本地库**：在Java程序中，使用System.loadLibrary()方法来加载你编译好的本地库，这样JVM就能找到并调用native方法的实现了。

## Java 进程是怎么跟操作系统交互的？

Java程序虽然是运行在JVM上的，但JVM本身就是一个操作系统进程，所以Java跟操作系统的交互，本质上是通过JVM这个中间层来完成的。

最基础的交互就是内存管理。JVM启动时会通过系统调用向操作系统申请内存，比如在Linux上用mmap、brk这些系统调用来分配堆内存、栈内存。虽然我们在Java代码里写new对象，但底层还是要跟操作系统打交道获取真实的物理内存。

线程管理也是重要的交互点。Java 中传统的平台线程（platform thread）与操作系统的原生线程是一对一的关系，在 Linux 上会调用 `pthread_create` 来创建线程；线程的调度、同步机制（比如 `synchronized` 底层用的互斥锁）最终都是由操作系统来管理的。注意：Java 21 引入的虚拟线程（virtual thread）属于用户态，不直接对应 OS 线程，而是由 JVM 调度并复用到少量平台载体线程上执行。

IO操作是最频繁的交互场景。文件读写会调用read、write这些系统调用，网络编程底层也是调用socket、bind、listen这些系统调用。Java的NIO用的是操作系统提供的高性能IO机制，Linux上是epoll，Windows上是IOCP。

JNI是另一个重要通道。有些操作Java做不了或者性能不够，就通过JNI调用C/C++代码，这些本地代码可以直接调用操作系统API。JVM本身也大量使用JNI来实现底层功能。

![](https://cdn.xiaolincoding.com/picgo/1766932722511-525ecd38-9480-41b4-9a9e-3d131c7bb1c4.png)

还有信号处理，比如你用kill命令给Java进程发SIGTERM信号，JVM会捕获这个信号然后执行关闭钩子。进程间通信、获取系统资源信息这些，底层也都是通过系统调用完成的。

从用户态和内核态的角度说，Java代码运行在用户态，但IO、网络这些操作需要切换到内核态，这个切换是有开销的。JVM会做很多优化，比如用缓冲区减少系统调用次数。虽然JVM屏蔽了底层差异让Java代码跨平台，但在每个平台上JVM都要适配该平台的系统调用和API。
