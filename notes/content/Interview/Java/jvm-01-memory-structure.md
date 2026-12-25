---
title: Java 虚拟机：内存结构
date: 2026-10-04
lang: zh-cn
parent: Interview/Java/
---

> 原文来源：[小林coding — Java 虚拟机面试题（内存结构）](https://www.xiaolincoding.com/interview/jvm.html)

## JVM的内存模型介绍一下

面试里问到这个问题，通常是想让我们介绍 **JVM 运行时数据区**，也就是堆、方法区、虚拟机栈、本地方法栈和程序计数器这五个部分。这里先按虚拟机规范来讲，再结合我们常用的 HotSpot 实现理解。

![](https://cdn.xiaolincoding.com/picgo/1713516291293-ce6ee4e7-c5a6-4395-9ee7-4ec1c014b206.webp)

JVM 的内存结构主要分为以下几个部分：

- **程序计数器**：可以看作当前线程执行字节码的位置记录，存储当前 Java 方法正在执行的 JVM 指令地址。线程切换回来时，就知道应该从哪里继续执行。如果执行的是 Native 方法，计数器的值为 undefined（未定义）。它是虚拟机规范中唯一没有规定 OutOfMemoryError 情况的区域。
- **Java 虚拟机栈**：每个线程都有自己的栈，生命周期与线程相同。每调用一个方法，就会创建一个栈帧，里面保存局部变量表、操作数栈、动态链接和方法出口等信息。调用深度超过栈容量时会抛出 StackOverflowError；创建线程的栈或扩展栈时无法申请到内存，则可能抛出 OutOfMemoryError。
- **本地方法栈**：主要为 Native 方法服务，与虚拟机栈类似。在 HotSpot 中，本地方法栈和 Java 虚拟机栈合在一起实现。
- **Java 堆**：所有线程共享，主要存放对象实例和数组，也是垃圾回收的主要区域。堆可以设置初始大小和最大大小，无法为对象分配足够内存时，会抛出 OutOfMemoryError。新生代、老年代怎么划分，要看具体的垃圾回收器。
- **方法区**：所有线程共享，保存类信息、运行时常量池、方法字节码等数据。**方法区是规范里的概念，元空间是 JDK 8 及以后 HotSpot 存储类元数据的实现，不能说方法区这个概念被取消了。** 元空间使用本地内存，也可能发生 OutOfMemoryError。

另外还有两块经常被问到的内容：

- **运行时常量池**：是方法区的一部分，每个类或接口都有自己的运行时常量池，保存从 class 文件常量池加载进来的字面量信息、类和方法的符号引用等。它和字符串常量池不是同一个东西。
- **直接内存**：不属于虚拟机规范定义的运行时数据区，但 NIO 的 `ByteBuffer.allocateDirect()` 等操作会使用它。它在堆外分配，受到直接内存限制和本机可用内存的约束，也可能出现 OOM。

记忆时可以抓住一个区别：**堆和方法区是线程共享的，程序计数器、虚拟机栈和本地方法栈是线程私有的。**

## JVM 内存结构和 Java 内存模型有什么区别？

这两个名字很像，但回答的方向不一样。

**JVM 内存结构讲的是“数据放在哪里”**，比如对象放在堆里，方法调用需要栈帧，类元数据保存在元空间。

**Java 内存模型（JMM）讲的是“多线程怎么正确地读写共享数据”**，重点是可见性、原子性、有序性，以及 happens-before 规则。比如一个线程修改了变量，另一个线程什么时候能看到，就属于 JMM 要解决的问题，`volatile`、`synchronized` 都和它有关。

JMM 里的“主内存”和“工作内存”是抽象概念，不能直接把主内存等同于堆、工作内存等同于栈。面试时先把这两个概念分开，后面就不容易答偏。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/jvm/d73dfc14_jvm-versus-jmm.png)

## JVM内存模型里的堆和栈有什么区别？

主要可以从用途、生命周期和线程之间的关系这几个角度来回答：

- **用途**：栈主要保存方法调用产生的栈帧，里面有局部变量、操作数栈等。局部变量可以是基本类型的值，也可以是对象引用。堆主要保存对象实例和数组，比如 `new User()` 创建的对象。
- **生命周期**：方法执行结束，对应的栈帧就会出栈。堆里的对象是否回收，要看它是否还从 GC Roots 可达，不是方法一结束就一定回收，也不是执行 `obj = null` 就立即释放。
- **线程关系**：每个线程都有自己的栈，其他线程不能直接访问这个栈帧。但栈里的引用可以指向同一个堆对象，所以“引用在线程自己的栈里”并不意味着“这个对象就是线程安全的”。
- **空间与异常**：单个线程的栈大小可以通过 `-Xss` 配置，方法调用过深容易出现 StackOverflowError。堆的初始大小和最大大小可以通过 `-Xms`、`-Xmx` 配置，对象分配失败时可能出现 OutOfMemoryError。
- **分配方式**：栈帧按方法调用顺序入栈、出栈，管理比较简单。堆需要分配对象并配合 GC 回收，但有 TLAB、指针碰撞等优化，不能简单认为“堆上的操作一定比栈慢”。

比如方法里写了 `byte[] data = new byte[1024 * 1024];`，栈里主要保存的是 `data` 这个引用，1MB 的数组内容在堆里，不会因为数组很大就直接把当前线程的栈撑满。

## 栈中存的到底是指针还是对象？

一般来说，栈帧的局部变量表里保存的是**基本类型的值和对象的引用**，对象实例和数组保存在堆中。

比如方法中有下面这段代码：

```java
int count = 10;
MyObject obj = new MyObject();
```

`count` 保存的是整数值，`obj` 保存的是引用，通过这个引用才能访问堆中的 `MyObject` 实例。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/jvm/1ef0a6aa_stack-reference-shared-object.png)

不过，“引用”不一定就是一个普通的内存地址，它的具体表示由虚拟机实现决定，也不能直接说“64 位系统的对象引用一定占 8 字节”。比如 64 位 HotSpot 开启压缩对象指针后，堆中对象字段里的引用通常可以用 4 字节表示；栈帧里的引用表示还要看解释器或编译器的实现。

另外，JIT 编译器可能通过逃逸分析和标量替换，把某些对象拆成几个值，让对象根本不用实际分配。这个属于运行时优化，不能据此把所有局部对象都说成“放在栈上”。

## 堆分为哪几部分呢？

通常可以先按传统分代收集器来回答：**Java 堆分为新生代和老年代，新生代又分为 Eden 区和两个 Survivor 区。**

![](https://cdn.xiaolincoding.com/picgo/1719974471041-14f6ed7f-358b-426a-b614-2501ceae0035.png)

- **新生代（Young Generation）**：大多数新对象先在 Eden 分配，Eden 空间不足时通常触发 Young GC。存活对象会被复制到另一个 Survivor 区，或者晋升到老年代。两个 Survivor 区轮流使用，一次回收完成后通常有一个为空。常见的初始空间比例是 Eden:S0:S1 = 8:1:1，但收集器的自适应策略可能调整它，不能当成所有 JVM 都固定使用的比例。
- **老年代（Old Generation）**：主要保存存活时间较长的对象，也可能接收直接分配的大对象。老年代回收的方式和时机由收集器决定，不能把老年代 GC 都叫作 Full GC。

如果面试官继续问 G1，就要补充它的不同：**G1 把堆划分成多个大小相等的 Region，但仍然保留新生代和老年代的逻辑划分。** Eden、Survivor、Old 都由若干 Region 组成，不需要各自占据一整块连续空间。Humongous Region 用来保存超过一个 Region 一半大小的大对象，逻辑上属于老年代。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/jvm/182df402_generational-and-g1-layout.png)

还有一个容易答错的地方：**元空间不属于 Java 堆**，它使用的是本地内存。不要因为它也由 JVM 管理，就把它算进堆的组成部分。

## 如果有个大对象一般是在哪个区域？

**要看具体的垃圾回收器，不能一概说“大对象一定直接进入老年代”。**

在传统分代收集器中，为了减少大对象在 Eden 和 Survivor 之间反复复制的开销，有些收集器会让大对象直接进入老年代。比如 JDK 8 中，`-XX:PretenureSizeThreshold` 可以影响 Serial、ParNew 的大对象分配，但不能把这个参数套用到 Parallel Scavenge 或 G1 上。

在 G1 中，**对象大小超过单个 Region 的一半，就会被当作 Humongous 对象**，直接分配到老年代的一组连续 Humongous Region 中。比如 Region 大小为 4MB，一个实际占用超过 2MB 的对象就符合这个条件，判断时还要把对象头等开销算进去。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/jvm/0b78b874_g1-humongous-allocation.png)

大对象带来的问题也不只是“占用内存多”。G1 为它寻找连续 Region 时，可能出现堆里还有空闲空间，却凑不出足够连续 Region 的情况；最后一个 Region 的剩余空间也可能被浪费。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/jvm/a8431dd1_g1-contiguous-region-fragmentation.png)

所以遇到大对象分配频繁的场景，比如一次读取整个文件、生成超大的字节数组，通常优先考虑分块处理、流式读取，再结合 GC 日志决定是否调整堆或 Region 大小。

## 程序计数器的作用，为什么是私有的？

程序计数器可以看作当前线程执行字节码的位置记录。Java 支持多线程，一个 CPU 核心会在不同线程之间切换，比如线程 1 执行了一段代码后，切换到线程 2，再过一会儿又切回线程 1。

我们考虑一下，切回线程 1 时，总要知道它之前执行到哪里，接下来应该继续执行哪条指令吧？每个线程执行的代码和当前位置都可能不一样，如果共用一个程序计数器，位置就会互相覆盖，所以它必须是线程私有的，生命周期也与线程相同。

这里说的是 JVM 执行字节码时的逻辑位置，不能把它当成操作系统线程切换时保存的全部 CPU 状态。执行 Native 方法时，它的值是未定义的；它也是虚拟机规范中唯一没有规定 OutOfMemoryError 情况的运行时数据区。

## 方法区中的方法的执行过程？

先区分一下：**方法区保存的是方法的字节码等信息，方法执行时产生的数据主要放在当前线程的栈帧里。**

当程序调用一个方法时，可以按下面几个步骤来理解：

- **找到调用目标**：先根据方法的符号引用完成必要的解析。静态方法、构造方法等调用目标比较明确；重写后的实例方法，还需要结合对象的实际类型进行动态分派。
- **创建栈帧**：在当前线程的 Java 虚拟机栈中创建新的栈帧，保存参数、局部变量、操作数栈、动态链接和方法出口等信息。
- **执行方法**：解释器可以逐条执行字节码。如果方法被频繁调用，JIT 编译器可能把它编译成机器码，后续直接执行机器码；符合条件的方法还可能被内联，实际运行时不再单独创建它的调用栈帧。
- **返回调用者**：方法正常返回或因异常退出时，恢复调用者的执行环境。返回值交给调用者，未被当前方法处理的异常继续向上查找处理逻辑。

所以不能理解成“方法在方法区里执行”，更准确的说法是：方法信息在那里保存，执行过程由线程来完成。

## 方法区中还有哪些东西？

从虚拟机规范的角度看，方法区主要保存**类信息、字段和方法信息、方法字节码、运行时常量池等类级别的数据**。

- **类信息**：包括类的名称、访问修饰符、父类、接口，以及字段、方法的描述信息。
- **方法字节码**：保存方法的字节码指令和相关信息，解释器执行时会用到。
- **运行时常量池**：保存类加载后使用的常量信息和符号引用，比如一个方法调用的是哪个类中的哪个方法。解析后，相关引用可以定位到实际的运行时目标。

但说到具体位置时，需要结合 HotSpot 的版本来回答。在 JDK 8 及以后的 HotSpot 中：

- 类元数据、方法字节码和运行时常量池等主要保存在**元空间**。
- 类的**静态字段**保存在堆中的 `java.lang.Class` 镜像对象里。如果静态字段是对象引用，它指向的对象也在堆中。
- **字符串常量池中的 String 对象**自 JDK 7 起保存在堆中，不能说它们还在元空间里。
- **JIT 编译后的机器码**放在单独的 Code Cache 中，也不能直接把它算进元空间。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/jvm/74ec0fcf_hotspot-memory-locations.png)

面试里常见的“方法区存类信息、常量、静态变量”是概念层面的概括，如果被追问 JDK 8 的实际内存位置，就要把这些实现细节分清楚。

## 为什么用元空间替代永久代？元空间还会溢出吗？

永久代是 JDK 7 及以前 HotSpot 保存类元数据的一种实现，它的容量受到永久代参数限制。应用加载的类比较多，或者框架大量生成动态代理类时，就容易遇到 `OutOfMemoryError: PermGen space`。

JDK 8 把类元数据放到使用本地内存的元空间中，减少了对固定永久代大小的依赖，也让类元数据的内存管理更灵活。

但这不意味着元空间可以无限使用内存。**配置了 `-XX:MaxMetaspaceSize` 时，它受这个上限约束；没有显式配置，也仍然受进程可用的本地内存约束。** 所以它一样可能出现 `OutOfMemoryError: Metaspace`。

还要区分两个参数：

- `-XX:MetaspaceSize`：主要控制首次因元空间占用触发 GC 的阈值，后续阈值会动态调整，并不是元空间固定预分配的大小。
- `-XX:MaxMetaspaceSize`：控制元空间的最大容量。

排查时重点看是不是不断生成新类，或者旧的类加载器仍被线程、缓存等对象引用，导致类无法卸载。单纯调大上限只能缓解症状，解决不了类加载器泄漏。

## String保存在哪里呢？

在 JDK 7 及以后的 HotSpot 中，**String 对象保存在堆中，字符串常量池中驻留的 String 对象也在堆中**。更早的 JDK 6 则把驻留字符串放在永久代中。

这里要分清“字符串对象”和“指向它的变量”：如果 `String s` 是方法里的局部变量，`s` 这个引用保存在栈帧中；如果它是对象的成员字段，引用就跟着对象保存在堆中。

字符串常量池的作用是让相同内容的字符串复用同一个实例。比如 `String a = "abc"; String b = "abc";`，两个变量都指向常量池中同一个 String 对象。通过 `new String("abc")` 创建的实例则不会因为内容相同，就自动变成同一个对象。

## String s = new String("abc") 执行过程中分别对应哪些内存区域？

假设这行代码写在方法里面，可以分成三个部分来看：

- **局部变量 `s`**：保存在当前方法的栈帧中，保存的是对象引用。
- **字符串字面量 `"abc"`**：class 文件里有对应的常量信息，类加载后通过运行时常量池解析它，得到字符串常量池中驻留的 String 对象。在 JDK 7 及以后，这个 String 对象位于堆中。
- **`new String("abc")`**：在堆中再创建一个新的 String 实例，`s` 指向这个新实例，而不是常量池中的实例。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/jvm/ce35c788_string-new-reference-map.png)

所以常见的回答是：**如果 `"abc"` 对应的驻留字符串原本不存在，涉及两个 String 对象；如果它已经存在，则只新增一个 String 对象。** 这里数的是 String 实例，不包括底层字符数组或字节数组等对象，也没有考虑 JIT 消除分配的优化。

字面量也不一定到执行这行代码时才首次创建，虚拟机可能提前解析相关常量。因此不能仅凭这行代码，就断言这一刻一定创建了两个对象。

## String.intern() 的作用是什么？

`intern()` 的作用是**获取当前字符串内容在字符串常量池中的规范引用**。

如果池里已经有相同内容的字符串，就返回池中的引用；如果没有，在现代 HotSpot 中可以把当前字符串实例驻留到池里，再返回对应引用。

举个例子：

```java
String a = new String("abc");
String b = a.intern();
String c = "abc";

System.out.println(a == c); // false
System.out.println(b == c); // true
System.out.println(a.equals(c)); // true
```

`==` 比较的是是否为同一个对象，`equals()` 比较的是字符串内容。`intern()` 不会把变量 `a` 自动改成常量池中的引用，要使用它的返回值。

它可以用来复用重复字符串，但不适合把大量内容各不相同的字符串都放进常量池。那样复用收益不大，还会增加查找和内存管理的开销。

## 引用类型有哪些？有什么区别？

Java 中主要有强引用、软引用、弱引用和虚引用四种，区别在于**它们能在多大程度上阻止对象被 GC 回收**。

- **强引用**：最常见的引用，比如 `User user = new User()`。只要对象还能通过 GC Roots 的强引用链到达，GC 就不会回收它。要注意，两个对象互相强引用，但整体已经从 GC Roots 不可达，仍然可以回收。
- **软引用**：用 `SoftReference` 表示。对象只有软引用可达时，JVM 可以在内存紧张时清理它，且会在抛出堆内存 OOM 前清除软可达对象的软引用。可以用于允许丢失的数据，但回收时机不稳定，不能代替有容量和过期策略的缓存。
- **弱引用**：用 `WeakReference` 表示。GC 发现对象只有弱引用可达时，就会清除弱引用，不需要等内存紧张。因此 `get()` 随时可能返回 `null`，不能保证对象保留到下一次业务访问。
- **虚引用**：用 `PhantomReference` 表示，需要配合 `ReferenceQueue` 使用，`get()` 始终返回 `null`。对象达到相应的回收状态后，引用会入队，程序可以据此安排清理相关资源，比如释放堆外内存。

另外，软引用、弱引用也可以配合引用队列来清理失效条目。**引用入队只是通知，不会自动执行我们自己的资源清理代码**，还需要程序处理队列，或者使用 Cleaner 等机制。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/jvm/045e49d5_four-reference-types.png)

## 弱引用了解吗?举例说明在哪里可以用?

弱引用不会阻止对象被垃圾回收。**只要对象没有更强的引用保持可达，GC 发现它弱可达时就可以清除弱引用，即使当前内存还很充足。**

比较常见的场景是：维护对象的附加信息，又不希望这份信息反过来延长对象的生命周期，比如 `WeakHashMap` 用弱引用保存 key。还有 ThreadLocalMap，也用弱引用保存 ThreadLocal 这个 key。

如果用弱引用保存可以重新加载的数据，要处理好 `get()` 返回 `null` 的情况。比如下面这个简单缓存：

```java
import java.lang.ref.WeakReference;
import java.util.HashMap;
import java.util.Map;

public class CacheExample {

    private final Map<String, WeakReference<MyHeavyObject>> cache = new HashMap<>();

    public MyHeavyObject get(String key) {
        WeakReference<MyHeavyObject> ref = cache.get(key);
        MyHeavyObject obj = ref == null ? null : ref.get();
        if (obj == null) {
            obj = new MyHeavyObject();
            cache.put(key, new WeakReference<>(obj));
        }
        return obj;
    }

    private static class MyHeavyObject {
        private final byte[] largeData = new byte[10 * 1024 * 1024];
    }
}
```

这里不能只判断 `ref` 是不是 `null`，因为 **WeakReference 对象还在，里面引用的业务对象却可能已经被回收了**。先把 `ref.get()` 的结果放到局部变量里，再判断是否需要重建。

这个例子只演示单线程下的弱引用访问。Map 中的 key 和 WeakReference 本身不会因为业务对象被回收就自动删除，如果 key 不断增加，Map 仍然可能越积越大，需要结合引用队列或定期清理来移除失效条目。实际业务缓存通常还需要容量、过期时间和并发控制，不能只靠弱引用。

## 直接内存是什么？为什么 NIO 会用它？

直接内存是堆外分配的本地内存。比如调用 `ByteBuffer.allocateDirect()`，ByteBuffer 这个 Java 对象还在堆中，但它管理的缓冲区数据放在堆外。

使用直接缓冲区时，JVM 可以在一些原生 I/O 操作中直接访问这块内存，减少把堆内缓冲区内容复制到临时本地缓冲区的开销。所以它适合某些高频、大数据量的 I/O 场景。

不过，**使用直接内存不等于实现了完整的零拷贝**。内核和用户空间之间的数据传输是否还需要复制，取决于具体 I/O 方式；直接缓冲区主要减少其中一部分中间复制。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/jvm/7f18ab3b_nio-direct-buffer-copy.png)

它也有代价：分配和释放通常比普通堆缓冲区更贵，生命周期不容易从普通堆占用里直接看出来，因此不适合为每个小请求频繁创建。

`-XX:MaxDirectMemorySize` 可以限制标准 NIO 直接缓冲区的总容量，但不是所有本地内存分配都受它控制。线程栈、元空间、JNI 或某些框架直接申请的本地内存，还需要分别观察。

## 内存泄漏和内存溢出的理解？

**内存泄漏**：内存泄漏是指程序在运行过程中不再使用的对象仍然被引用，而无法被垃圾收集器回收，从而导致可用内存逐渐减少。虽然在Java中，垃圾回收机制会自动回收不再使用的对象，但如果有对象仍被不再使用的引用持有，垃圾收集器无法回收这些内存，最终可能导致程序的内存使用不断增加。

内存泄漏常见原因：

- **静态集合**：使用静态数据结构（如`HashMap`或`ArrayList`）存储对象，且未清理。
- **事件监听**：未取消对事件源的监听，导致对象持续被引用。
- **线程**：未停止的线程可能持有对象引用，无法被回收。

**内存溢出**：内存溢出是指Java虚拟机（JVM）在申请内存时，无法找到足够的内存，最终引发`OutOfMemoryError`。这通常发生在堆内存不足以存放新创建的对象时。

内存溢出常见原因：

- **大量对象创建**：程序中不断创建大量对象，超出JVM堆的限制。
- **持久引用**：大型数据结构（如缓存、集合等）长时间持有对象引用，导致内存累积。
- **线程过多**：每个线程都需要独立的栈空间，线程数过多时申请栈内存失败可能抛出 `OutOfMemoryError: unable to create new native thread`（注意：深度递归触发的是 `StackOverflowError`，并不属于 OOM，二者是不同的 Error）。

**内存泄漏可能最终导致内存溢出，但内存溢出不一定是内存泄漏。** 比如一次性读取一个超过堆容量的大文件，就算没有任何对象泄漏，也可能直接 OOM。

区分时可以看回收后的内存趋势：业务量稳定时，如果多次老年代回收后的占用仍持续上涨，优先怀疑对象被长期持有；如果回收后的占用比较稳定，只在突发流量或大任务时失败，则更可能是容量或分配方式的问题。最终还要结合堆快照确认。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/jvm/4dba1f25_leak-versus-capacity-trend.png)

## jvm 内存结构有哪几种内存溢出的情况？

常见的情况可以根据错误信息来区分：

- **堆内存溢出**：`OutOfMemoryError: Java heap space`。对象占用超过堆容量，或者没有足够空间完成当前分配。可能是内存泄漏，也可能是大对象、突发流量、一次性加载太多数据。
- **GC 开销过大**：`OutOfMemoryError: GC overhead limit exceeded`。在启用相应开销限制的收集器中，JVM 发现长时间忙于 GC，却只能回收很少的内存，就可能抛出这个错误。关闭检查通常解决不了对象占用过高的问题。
- **元空间溢出**：`OutOfMemoryError: Metaspace`。常见原因是动态生成的类过多、类加载器泄漏，或者元空间上限设置过小。
- **直接内存溢出**：`OutOfMemoryError: Direct buffer memory`。通过 `ByteBuffer.allocateDirect()` 等方式申请直接内存时，超过容量限制或无法完成分配，可能出现这个错误。
- **无法创建本地线程**：`OutOfMemoryError: unable to create new native thread`。线程过多导致本地内存不足，或者达到操作系统、容器的线程数限制。此时即使 Java 堆还有空闲，也可能失败。

还有一种经常一起被问到的是 **StackOverflowError**，通常来自递归过深或方法调用链过长。它是栈溢出，但不属于 OutOfMemoryError，需要和“无法创建线程”的问题区分开。

## 遇到过堆溢出的情况吗？如何解决？

堆溢出（`java.lang.OutOfMemoryError: Java heap space`）通常发生在程序持续创建对象且无法被 GC 及时回收的场景下。

遇到堆溢出时，首先需要定位原因，一般分两步：

1. **捕获内存快照**：通过 JVM 参数`-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=./heapdump.hprof`，让程序在发生 OOM 时自动生成堆快照文件。
2. **分析快照文件**：使用 MAT（Memory Analyzer Tool）或 JProfiler 等工具分析快照，重点看哪些对象占用了大量内存、是否存在内存泄漏（如对象长期被无用引用持有，无法回收）。

常见的解决思路根据原因不同而不同：

- **如果是内存泄漏**：比如静态集合无意识地缓存了大量对象、长生命周期对象持有短生命周期对象的引用（如单例类持有业务对象）等。这时候需要梳理对象引用链，找到未释放的根源，比如清理静态集合中不再使用的元素、解除不必要的对象关联。
- **如果是内存不足**：即程序确实需要大量内存（如处理大文件、加载大量数据到内存），但当前堆配置太小。这种情况下可以通过调整 JVM 参数扩大堆内存，比如`-Xms2g -Xmx4g`（初始堆 2G，最大堆 4G），但要给线程栈、元空间、直接内存等堆外开销留空间，并结合容器内存限制，避免频繁 swap 或进程被系统杀掉。

另外，从代码层面优化也很重要：比如避免一次性加载全部数据（改用分批处理）、使用缓存时设置合理的过期策略、及时释放资源（如 IO 流、数据库连接）等，从源头减少内存占用。

举个例子：一个批量处理任务，代码中把所有处理结果都存到了一个静态 List 里，导致对象越积越多，最终堆溢出。通过分析快照发现这个 List 及其持有的对象占用了大部分堆内存，修改为处理完一批就写入数据库并清空 List 后，问题解决。

## 栈溢出的情况呢？

栈溢出（`java.lang.StackOverflowError`）是 JVM 中另一种常见的内存错误，和堆溢出的原理与场景截然不同。栈溢出主要发生在 Java 虚拟机栈（或本地方法栈）的内存空间被耗尽时，通常与方法调用的深度直接相关。

从触发原因来看，最常见的场景是**无限递归调用**。因为 Java 方法调用时会在栈中创建栈帧（存储局部变量、操作数栈、方法返回地址等），每递归一次就会新增一个栈帧。如果递归没有正确的终止条件，栈帧会不断累积，最终超过虚拟机栈的最大容量，导致栈溢出。比如一个简单的无终止条件的递归方法：

```java
public void recursiveMethod() {
    recursiveMethod(); // 无限递归，没有终止条件
}
```

调用这个方法很快就会抛出`StackOverflowError`。

另一种情况是**单个方法的栈帧较大**，比如局部变量槽和操作数栈需求较多，会使相同栈容量下能容纳的调用层数减少。这里不要把“大数组”当成大栈帧的例子：数组内容在堆里，局部变量表保存的是数组引用。

解决栈溢出的思路主要有：

1. **排查递归逻辑**：检查是否存在无限递归或递归层级过深的问题，添加正确的终止条件，或减少递归深度。必要时可将递归改写为迭代（如用循环替代），因为迭代不会持续创建新栈帧。
2. **调整栈内存大小**：先确认当前配置，再通过 JVM 参数 `-Xss` 调大栈容量，比如从 `-Xss512k` 调整到 `-Xss1m`。但这种方式要谨慎，栈内存过大会导致线程可创建数量减少（总内存固定时，单个线程栈越大，能创建的线程数越少）。
3. **优化方法栈帧**：在确实存在大栈帧时，简化方法逻辑，减少不必要的局部变量和临时计算；但不要指望把大数组“移到堆里”解决栈溢出，因为普通 Java 数组本来就在堆里。

举个例子：一个树形结构遍历的方法，因节点层级很深且用递归实现，导致栈溢出。解决方式是将递归遍历改为基于栈的迭代遍历，手动维护节点访问顺序，避免了栈帧的无限累积，问题得以解决。

总的来说，栈溢出的核心原因是方法调用栈深度超过了栈内存限制，解决时应优先从代码逻辑（尤其是递归）入手，而非单纯调大栈内存。

## 有具体的内存泄漏和内存溢出的例子么请举例及解决方案?

> 1、静态属性导致内存泄漏

会导致内存泄漏的一种情况就是用 static 集合持续保留已经不再需要的数据。在Java中，静态属性的生命周期通常伴随着应用整个生命周期（除非ClassLoader符合垃圾回收的条件）。下面来看一个具体的会导致内存泄漏的实例：

```java
import java.util.ArrayList;
import java.util.List;

public class StaticTest {
    public static List<Double> list = new ArrayList<>();
    public void populateList() {
        for (int i = 0; i < 10000000; i++) {
            list.add(Math.random());
        }
        System.out.println("Debug Point 2");
    }
    public static void main(String[] args) {
        System.out.println("Debug Point 1");
        new StaticTest().populateList();
        System.out.println("Debug Point 3");
    }
}
```

这个例子重点看的是引用关系：从 Point1 到 Point2 创建了大量 Double 对象，堆占用会上升。但 populateList 方法结束后，静态字段 list 仍然持有集合及其中的对象，因此 GC 不能回收这部分数据。实际观察监控图时，还需要让进程保持运行并留出采样时间。

![](https://cdn.xiaolincoding.com/picgo/image-20240820112907539.png)

但针对上述程序，如果将定义list的变量前的static关键字去掉，再次执行程序，会发现内存发生了具体的变化。VisualVM监控信息如下图：

![](https://cdn.xiaolincoding.com/picgo/image-20240820112851893.png)

去掉 static 后，集合成为 StaticTest 实例的成员。这个例子中，调用完成后没有其他引用继续持有该实例，集合及其元素就可以变得不可达，并在后续 GC 中回收，但不是方法结束的一瞬间立即释放。两张监控图可以帮助理解这个变化，实际曲线还取决于 GC 和采样时机。反过来，如果这个实例仍被其他长生命周期对象持有，去掉 static 也解决不了问题。

那么如何优化呢？重点不是看到 static 就去掉，而是明确数据还需不需要保留。使用完的数据及时移除，缓存设置容量和过期时间，批量任务分批处理。单例改成懒加载只改变创建时机，并不能解决已经创建的集合不断积累数据的问题。

> 2、 未关闭的资源

无论什么时候当我们创建一个连接或打开一个流，JVM都会分配内存给这些资源。比如，数据库链接、输入流和session对象。

忘记关闭资源，可能导致文件句柄、连接池连接、堆外内存等资源迟迟不释放。GC 主要管理 Java 对象，不能保证在业务需要的时间内帮我们关闭外部资源。因此问题不一定先表现为堆 OOM，也可能是连接池耗尽、文件句柄超限或本地内存不足。

如何处理呢？实现了 AutoCloseable 的资源，优先使用 Java 7 引入的 try-with-resources；其他资源在 finally 中释放，并正确处理关闭异常，避免一个资源关闭失败后，后面的资源就不再关闭。

> 3、 使用ThreadLocal

ThreadLocal 提供了线程本地变量，同一个 ThreadLocal 可以让不同线程保存各自的值，访问时从当前线程的存储中取出。它不会自动复制对象，如果不同线程存进去的仍是同一个可变对象，这个对象本身并不会因此变得线程安全。

![](https://cdn.xiaolincoding.com/picgo/image-20240820112835783.png)

ThreadLocal的实现中，每个Thread维护一个ThreadLocalMap映射表，key是ThreadLocal实例本身，value是真正需要存储的Object。

ThreadLocalMap 的 Entry 用弱引用保存 ThreadLocal 这个 key，用强引用保存 value。当 ThreadLocal 没有其他强引用保持可达，GC 就可能清除这个弱引用，Entry 中的 key 变成 null；但 Entry 和 value 不会因此立即消失。

如果当前线程迟迟不结束，比如线程池中的工作线程一直复用，这些 Entry 的 value 仍可能存在强引用链：`Thread → ThreadLocalMap → Entry → value`，导致业务数据无法及时回收。ThreadLocalMap 会在部分 get、set、remove 操作中清理失效 Entry，但并不是 key 一被 GC 回收，value 就立即清理。如果后续没有触发相应清理，这些值就可能长时间滞留；即使 key 还在，任务结束后没有移除旧值，也可能把数据留在池化线程里。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/jvm/3550c900_threadlocal-stale-entry.png)

如何解决此问题？

- 第一，使用ThreadLocal提供的remove方法，可对当前线程中的value值进行移除；
- 第二，`set(null)` 会把当前 Entry 的 value 设为 null，可以断开对原 value 的引用，但 Entry 仍然存在；`remove()` 则会移除当前 ThreadLocal 对应的 Entry，更适合在任务结束时清理。
- 第三，把 `remove()` 放在 finally 中，保证任务正常结束和抛出异常时都能清理，也避免线程复用时读到上一次任务留下的数据。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/jvm/6370bac1_threadlocal-cleanup-comparison.png)

```java
try {
    threadLocal.set(System.nanoTime());
    //... further processing
} finally {
    threadLocal.remove();
}
```
