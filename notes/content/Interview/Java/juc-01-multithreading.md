---
title: Java 并发编程：多线程
date: 2026-10-04
lang: zh-cn
parent: Interview/Java/
---

> 原文来源：[小林coding — Java 并发编程面试题（多线程）](https://www.xiaolincoding.com/interview/juc.html)

## Java 的内存模型（JMM）介绍一下

JMM，也就是 Java 内存模型，是 Java 定义的一套多线程访问共享变量的规则。简单说，就是规定了**一个线程修改共享变量后，其他线程什么时候能看到，以及哪些操作的先后顺序是有保证的**。

![](https://cdn.xiaolincoding.com/picgo/1760764124382-89be4386-d68a-4a4b-8d13-40a976203c30.png)

理解 JMM，主要看三个问题：可见性、原子性和有序性。

先说**可见性**。比如两个线程共享一个停止标志，线程 A 把标志改成了 `true`，希望线程 B 看到后结束循环。但如果没有同步措施，线程 B 就可能一直看不到这个变化。

为啥会这样？因为处理器有缓存，编译器也会做优化，线程读取共享变量时，不一定每次都能观察到其他线程的最新修改。

JMM 用主内存和工作内存来描述这种交互：共享变量存放在主内存中，线程通过自己的工作内存来操作变量。不过，**这是一种抽象模型，不能把工作内存直接等同于 CPU 缓存，也不能把主内存直接等同于 JVM 堆**。

对于停止标志这种场景，可以使用 `volatile`：

```java
private volatile boolean stopped = false;

public void run() {
    while (!stopped) {
        // 执行任务
    }
}

public void stop() {
    stopped = true;
}
```

一个线程修改了 `stopped`，另一个线程后续读取这个变量时，就能观察到这次修改。

再说**原子性**。比如 `i++`，看着是一行代码，其实包含“读取 i、加 1、写回 i”三个步骤。如果两个线程都读到了 10，然后都把 11 写回去，就丢失了一次更新。

这时候只加 `volatile` 没用，因为它不能把这三个步骤变成一个不可分割的操作。可以使用 `AtomicInteger`，或者用 `synchronized`、`ReentrantLock` 把整个操作保护起来。使用锁时，相关线程必须遵守同一套加锁规则。

最后是**有序性**。编译器和处理器为了提高效率，可能调整指令的执行顺序，只要不改变单线程程序的执行结果就行。但在多线程环境下，这种调整可能让另一个线程看到不符合预期的状态，比如拿到了对象引用，对象却还没初始化完成。

JMM 通过 **happens-before 规则**来规定哪些操作之间具有可见性和顺序保证。面试里可以重点说几个：

- **volatile 规则**：对一个 volatile 变量的写，happens-before 后续对这个变量的读。
- **锁规则**：对一把锁的解锁，happens-before 后续对同一把锁的加锁。
- **线程启动规则**：调用线程的 `start()`，happens-before 被启动线程中的操作。
- **线程结束规则**：线程中的操作，happens-before 另一个线程通过 `join()` 成功等待它结束之后的操作。
- **传递性**：如果 A happens-before B，B happens-before C，那么 A happens-before C。

这里要注意，**happens-before 不代表底层指令一定按这个顺序执行，而是要求最终观察到的结果符合这些规则**。所以也不能把 `volatile` 理解成禁止所有重排序，它限制的是会破坏这些保证的重排序。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/juc/dd199e82_happens-before-lock.png)

理解了这几个规则，就能明白为什么线程 A 在释放锁之前修改的数据，线程 B 拿到同一把锁之后能看到，也能明白为什么等待子线程 `join()` 返回后，可以读取它计算出来的结果。

## java多线程是什么？需要注意什么？

Java 多线程是指在一个 Java 程序中同时运行多个线程，这些线程共享程序的内存空间（如全局变量、方法区等），但有各自的栈和程序计数器，能同时执行不同的任务，比如一个线程处理用户输入，另一个线程后台下载文件，提升程序效率。

![](https://cdn.xiaolincoding.com/picgo/1760279156405-b897d95b-cff2-4240-8e86-bc54eb6e20b1.png)

使用 Java 多线程需要注意以下几点：

- 首先是线程安全问题。多个线程同时操作共享数据时，可能出现错误。比如两个线程同时给一个变量加 1，原本该加 2，结果可能只加了 1，这是因为线程切换时没做好数据保护。需要用`synchronized`关键字、`Lock`锁等方式，保证同一时间只有一个线程操作共享数据。
- 其次是线程间通信。线程需要协作时，比如一个线程生产数据，另一个线程消费数据，要通过`wait()`、`notify()`等方法控制，避免出现一方没准备好，另一方就操作的情况，否则可能导致数据错误或线程无限等待。
- 然后是线程的创建和销毁成本。频繁创建和销毁线程会消耗系统资源，影响性能。可以用线程池管理线程，提前创建好一定数量的线程，重复使用，减少资源消耗。

## java里面的线程和操作系统的线程一样吗？

要分两种情况回答：**平台线程（Platform Thread）** 和 **虚拟线程（Virtual Thread）**。

- **平台线程**：这是 Java 长期以来默认的线程实现。JVM 在 Linux 上通过 `pthread_create` 创建线程，一个 Java 平台线程对应一个操作系统线程，是严格的 **1:1 线程模型**，线程的调度、上下文切换都由操作系统内核负责，开销较大，每个线程需要栈和系统资源，栈大小受平台及 JVM 配置影响，不能无限创建。
- **虚拟线程**：Java 21 正式发布（JEP 444），是 JVM 在用户态自行调度的轻量级线程，采用 **M:N 模型**——大量虚拟线程会被映射到少量载体平台线程（Carrier Thread）上执行。虚拟线程由 JVM 的 `ForkJoinPool` 调度，创建和管理的开销较小，栈空间按需增长，适合有大量阻塞等待的 IO 密集型任务。实际能承载多少线程仍然取决于任务和内存消耗。

所以"Java 线程等于操作系统线程"这种说法只适用于 JDK 21 之前或只使用平台线程的场景；用了虚拟线程后，Java 的并发模型已经很接近 Go 协程的 M:N 调度了。

![](https://cdn.xiaolincoding.com/picgo/image-20240725230425385.png)

## 使用多线程要注意哪些问题？

要保证多线程的程序是安全，不要出现数据竞争造成的数据混乱的问题。

Java的线程安全在三个方面体现：

- **原子性**：一个操作或一组需要整体保护的操作，不能被其他线程观察到中间状态，可以通过原子操作或互斥保护实现，在Java中使用了atomic包（这个包提供了一些支持原子操作的类，这些类可以在多线程环境下保证操作的原子性）和synchronized关键字来确保原子性；
- **可见性**：一个线程对主内存的修改可以及时地被其他线程看到，在Java中使用了synchronized和volatile这两个关键字确保可见性；
- **有序性**：一个线程观察其他线程中的指令执行顺序，由于指令重排序，该观察结果一般杂乱无序，在Java中使用了happens-before原则来确保有序性。

## 保证数据的一致性有哪些方案呢？

- **事务管理**：使用数据库事务来确保一组数据库操作要么全部成功提交，要么全部失败回滚。通过ACID（原子性、一致性、隔离性、持久性）属性，数据库事务可以保证数据的一致性。
- **锁机制**：使用锁来实现对共享资源的互斥访问。在 Java 中，可以使用 synchronized 关键字、ReentrantLock 或其他锁机制来控制并发访问，从而避免并发操作导致数据不一致。
- **版本控制**：通过乐观锁的方式，在更新数据时记录数据的版本信息，从而避免同时对同一数据进行修改，进而保证数据的一致性。

## 线程的创建方式有哪些?

> 1.继承Thread类

这是最直接的一种方式，用户自定义类继承java.lang.Thread类，重写其run()方法，run()方法中定义了线程执行的具体任务。创建该类的实例后，通过调用start()方法启动线程。

```java
class MyThread extends Thread {
    @Override
    public void run() {
        // 线程执行的代码
    }
}

public static void main(String[] args) {
    MyThread t = new MyThread();
    t.start();
}
```

采用继承Thread类方式

- 优点: 编写简单，如果需要访问当前线程，无需使用Thread.currentThread ()方法，直接使用this，即可获得当前线程
- 缺点:因为线程类已经继承了Thread类，所以不能再继承其他的父类

> 2.实现Runnable接口

如果一个类已经继承了其他类，就不能再继承Thread类，此时可以实现java.lang.Runnable接口。实现Runnable接口需要重写run()方法，然后将此Runnable对象作为参数传递给Thread类的构造器，创建Thread对象后调用其start()方法启动线程。

```java
class MyRunnable implements Runnable {
    @Override
    public void run() {
        // 线程执行的代码
    }
}

public static void main(String[] args) {
    Thread t = new Thread(new MyRunnable());
    t.start();
}
```

采用实现Runnable接口方式：

- 优点：线程类只是实现了Runable接口，还可以继承其他的类。在这种方式下，可以多个线程共享同一个目标对象，所以非常适合多个相同线程来处理同一份资源的情况，从而可以将CPU代码和数据分开，形成清晰的模型，较好地体现了面向对象的思想。
- 缺点：编程稍微复杂，如果需要访问当前线程，必须使用Thread.currentThread()方法。

> 1. 实现Callable接口与FutureTask

java.util.concurrent.Callable接口类似于Runnable，但Callable的call()方法可以有返回值并且可以抛出异常。要执行Callable任务，需将它包装进一个FutureTask，因为Thread类的构造器只接受Runnable参数，而FutureTask实现了Runnable接口。

```java
class MyCallable implements Callable<Integer> {
    @Override
    public Integer call() throws Exception {
        // 线程执行的代码, 这里返回一个整型结果
        return 1;
    }
}

public static void main(String[] args) {
    MyCallable task = new MyCallable();
    FutureTask<Integer> futureTask = new FutureTask<>(task);
    Thread t = new Thread(futureTask);
    t.start();

    try {
        Integer result = futureTask.get();  // 获取线程执行结果
        System.out.println("Result: " + result);
    } catch (InterruptedException | ExecutionException e) {
        e.printStackTrace();
    }
}
```

采用实现Callable接口方式：

- 缺点：编程稍微复杂，如果需要访问当前线程，必须调用Thread.currentThread()方法。
- 优点：线程类只实现 Callable 接口，仍然可以继承其他类；且 `call()` 方法可以有返回值，也可以抛出异常，配合 `FutureTask` 能方便地获取异步执行结果。

> 1. 使用线程池（Executor框架）

从Java 5开始引入的java.util.concurrent.ExecutorService和相关类提供了线程池的支持，这是一种更高效的线程管理方式，避免了频繁创建和销毁线程的开销。可以通过Executors类的静态方法创建不同类型的线程池。

```java
class Task implements Runnable {
    @Override
    public void run() {
        // 线程执行的代码
    }
}

public static void main(String[] args) {
    ExecutorService executor = Executors.newFixedThreadPool(10);  // 创建固定大小的线程池
    for (int i = 0; i < 100; i++) {
        executor.submit(new Task());  // 提交任务到线程池执行
    }
    executor.shutdown();  // 关闭线程池
}
```

采用线程池方式：

- 缺点：程池增加了程序的复杂度，特别是当涉及线程池参数调整和故障排查时。错误的配置可能导致死锁、资源耗尽等问题，这些问题的诊断和修复可能较为复杂。
- 优点：线程池可以重用预先创建的线程，避免了线程创建和销毁的开销，显著提高了程序的性能。对于需要快速响应的并发请求，线程池可以迅速提供线程来处理任务，减少等待时间。并且，线程池能够有效控制运行的线程数量，防止因创建过多线程导致的系统资源耗尽（如内存溢出）。通过合理配置线程池大小，可以最大化CPU利用率和系统吞吐量。

## 怎么启动线程 ？

启动线程要调用 `Thread` 对象的 **`start()` 方法**，它会启动一个新线程，由新线程执行 `run()` 中的任务。

```java
Thread thread = new Thread(() -> {
    System.out.println(Thread.currentThread().getName());
}, "worker");
thread.start();
```

这里面试经常会追问：**直接调用 `run()` 可以吗？**

可以调用，但那只是当前线程里的一次普通方法调用，不会启动新线程。比如主线程调用 `thread.run()`，任务还是在主线程里执行。

另外，**同一个 Thread 对象只能调用一次 `start()`**。即使线程已经执行结束，也不能再次启动，否则会抛出 `IllegalThreadStateException`。如果想再次执行任务，需要创建新的线程，或者把任务交给线程池。

## 如何停止一个线程的运行?

停止线程要靠**协作式取消**，也就是外部发出停止请求，线程在合适的位置检查请求、清理资源，然后自己退出。

常用的方式有三种：

- **共享标志位**：用 `volatile boolean` 表示是否继续运行，线程在循环中检查。适合没有长时间阻塞的任务，但只修改标志位，不能把正在 `sleep()` 或等待队列的线程立即唤醒。
- **中断机制**：调用线程的 `interrupt()`，任务通过 `isInterrupted()` 检查中断状态，或者通过 `sleep()`、`wait()` 等可中断操作响应请求。
- **取消线程池任务**：通过 `submit()` 返回的 `Future` 调用 `cancel(true)`，尝试中断执行任务的线程。任务仍然需要配合处理中断。

比如，一个既有循环又会休眠的任务，可以这样写：

```java
Thread worker = new Thread(() -> {
    try {
        while (!Thread.currentThread().isInterrupted()) {
            // 执行一轮任务
            Thread.sleep(1000);
        }
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    } finally {
        // 清理资源
    }
});
worker.start();
// 需要停止时，由其他线程调用
worker.interrupt();
```

要注意，**`interrupt()` 不会强行终止线程，也不会自动释放线程持有的锁**。如果任务忽略中断，就可能继续运行。

不要使用已废弃的 `Thread.stop()` 来强制停止，它可能让线程在共享数据更新到一半时退出，导致其他线程看到不一致的数据。

## 调用 interrupt 是如何让线程抛出异常的?

`interrupt()` 本身是发出一个中断请求，**是否抛异常，要看目标线程正在做什么**。

- **正在正常运行**：通常只是设置中断标志，线程需要主动调用 `isInterrupted()` 检查，不会在任意一行代码上突然抛异常。
- **正在执行 `sleep()`、`wait()`、`join()` 等可中断等待**：这些方法会响应中断，结束等待，并在目标线程中抛出 `InterruptedException`，同时清除中断标志。调用这些方法前已经有中断标志，也可能直接抛异常。
- **正在执行 `LockSupport.park()`**：中断可以使它返回，但不会抛出 `InterruptedException`，也不会清除中断标志。
- **正在等待进入 `synchronized`，或者调用 `ReentrantLock.lock()` 等待锁**：不能靠中断直接取消这次锁等待。需要可中断的锁等待时，应使用 `lockInterruptibly()`。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/juc/9bbd3e3b_interrupt-response.png)

所以，中断标志更像是一个“请停止”的信号，而不是线程的强制退出开关。

处理 `InterruptedException` 时，如果当前方法不能继续完成任务，可以向上抛出；如果不能向上抛出，通常需要恢复中断标志，并结束当前任务。不要只打印异常，然后继续原来的循环。

另外，`isInterrupted()` 只检查状态，`Thread.interrupted()` 检查的是当前线程，并且会清除中断标志，两者不要混用。

## Java线程的状态有哪些？

![](https://cdn.xiaolincoding.com/picgo/1712648206670-824228d1-be28-449d-8509-fd4df4ff63d3.webp)

源自《Java并发编程艺术》 java.lang.Thread.State枚举类中定义了六种线程的状态，可以调用线程Thread中的getState()方法**获取当前线程的状态**。

| 线程状态 | 解释 |
| --- | --- |
| NEW | 尚未启动的线程状态，即线程创建，**还未调用start方法** |
| RUNNABLE | **就绪状态**（调用start，等待调度）+**正在运行** |
| BLOCKED | **等待监视器锁**时，陷入阻塞状态 |
| WAITING | 等待状态的线程正在**等待**另一线程执行特定的操作（如notify） |
| TIMED_WAITING | 具有**指定等待时间**的等待状态 |
| TERMINATED | 线程完成执行，**终止状态** |

## sleep 和 wait的区别是什么？

`sleep()` 和 `wait()` 都可以让线程暂停执行，但用途不一样：**sleep 主要是让当前线程休眠，wait 主要是配合锁进行线程间协作**。

| 对比项 | `Thread.sleep()` | `Object.wait()` |
| --- | --- | --- |
| 所属类 | `Thread`，静态方法 | `Object`，实例方法 |
| 调用前提 | 不需要持有锁 | 必须持有调用对象的监视器锁 |
| 是否释放锁 | 不释放已经持有的锁 | 释放调用对象的监视器锁 |
| 线程状态 | 通常是 `TIMED_WAITING` | 无超时是 `WAITING`，有超时是 `TIMED_WAITING` |
| 结束等待的原因 | 时间到，或者被中断 | 通知、超时、中断，也可能虚假唤醒 |

比如线程在 `synchronized (lock)` 里面调用 `Thread.sleep()`，虽然暂停了执行，但仍然占着 `lock`，其他线程进不来。

如果调用的是 `lock.wait()`，就会释放 `lock`，让其他线程有机会进入同步块，修改条件并发出通知。不过，**wait 只释放调用对象的监视器锁，不会释放当前线程持有的其他锁**。

还有一个关键点：**被 notify 唤醒，不代表 wait 立刻返回**。等待的线程必须重新拿到同一把锁，才能继续执行。通知线程调用 `notify()` 后，也不会马上释放锁。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/juc/80d9d81c_sleep-wait-lock.png)

使用 `wait()` 时，要在 `while` 循环里检查条件：

```java
synchronized (lock) {
    while (!ready) {
        lock.wait();
    }
    // 条件满足后再继续处理
}
```

这是因为可能发生虚假唤醒，也可能线程被唤醒后，条件又被其他线程改变了。`sleep()` 则不能用来保证多个线程的执行顺序，休眠时间到了也只是有资格继续运行，具体什么时候执行还要看调度。

## sleep会释放cpu吗？

是的，调用 `Thread.sleep()` 时，线程会释放 CPU，但不会释放持有的锁。

**当线程调用** `sleep()` **后，会主动让出 CPU 时间片**，进入 `TIMED_WAITING` 状态。此时操作系统会触发调度，将 CPU 分配给其他处于就绪状态的线程。这样其他线程（无论是需要同一锁的线程还是不相关线程）便有机会执行。

`sleep()` 不会释放线程已持有的任何锁（如 `synchronized` 同步代码块或方法中获取的锁）。因此，如果有其他线程试图获取同一把锁，它们仍会被阻塞，直到原线程退出同步代码块。

## blocked和waiting有啥区别

这两个状态都表示线程暂时不能继续执行，但**等待的原因不一样**。

- **BLOCKED**：专门表示线程在等待进入或重新进入 `synchronized` 所使用的监视器。比如线程 A 占着 `lock`，线程 B 也想进入 `synchronized (lock)`，B 就会进入 BLOCKED。
- **WAITING**：表示线程在进行没有超时时间的等待，比如 `Object.wait()`、`Thread.join()`、`LockSupport.park()`。它需要等待通知、目标线程结束、许可或中断等事件，具体取决于调用的方法。

![](https://cdn.xiaolincoding.com/picgo/93a0d1531ea1271770686b9e91664a9c.png)

这里容易混淆的是：**不是所有“等待锁”的线程都处于 BLOCKED**。`ReentrantLock` 获取失败后，通常通过 AQS 和 `LockSupport.park()` 等待，所以在线程转储里常见的是 WAITING；如果带超时，可能是 TIMED_WAITING。

再看 `wait()`：线程调用 `lock.wait()` 后，会释放 `lock`，进入 WAITING。收到通知后，还要重新竞争 `lock`，如果锁被其他线程持有，就可能先进入 BLOCKED，拿到锁后才继续运行。

所以排查线程状态时，要结合线程栈里的方法一起看。BLOCKED 重点看谁持有监视器，WAITING 则要看线程是在等条件、等任务结果，还是通过 AQS 等待锁。

## wait 状态下的线程如何恢复到 RUNNABLE 状态?

如果这里说的是调用 `Object.wait()` 后进入等待状态的线程，常见的结束等待方式有：

- 其他线程对同一个对象调用 `notify()` 或 `notifyAll()`。
- 等待线程被中断，随后抛出 `InterruptedException`。
- 调用了带超时时间的 `wait()`，等待时间到达。
- 发生虚假唤醒，所以程序不能只依赖“有没有收到通知”来判断条件是否满足。

不过，**结束等待不等于马上恢复执行**。线程还需要重新获取调用 `wait()` 时释放的监视器锁，如果锁还被占用，就可能先处于 BLOCKED。

比如等待一个准备完成的标志，可以这样写，以下代码位于可以抛出 `InterruptedException` 的方法中：

```java
synchronized (lock) {
    while (!ready) {
        lock.wait();
    }
    // 已重新获得 lock，且条件满足
}

// 其他线程修改条件，并通知等待线程
synchronized (lock) {
    ready = true;
    lock.notifyAll();
}
```

`ready` 的检查和修改都放在同一把锁的保护下。这样即使通知先于等待发生，等待线程也会看到 `ready` 已经是 `true`，不再调用 `wait()`。

如果说的是更广泛的 WAITING 状态，还要区分具体方法：`join()` 等待的是目标线程结束，`park()` 可以由 `unpark()` 或中断等方式使其返回，不能都用 `notify()` 来唤醒。

## notify 和 notifyAll 的区别?

两者都是对某个对象的等待线程发出通知，**调用时必须持有这个对象的监视器锁，而且调用后不会立即释放锁**。

- **notify()**：从这个对象的等待集合里选择一个线程通知，选择顺序没有 Java API 层面的保证。
- **notifyAll()**：通知这个对象等待集合里的所有线程，让它们有机会重新竞争锁。

这里要区分“被通知”和“获得锁”：即使调用 `notifyAll()`，同一时刻也只有一个线程能拿到这把监视器锁。线程拿到锁之后，还要重新检查自己的等待条件，条件不满足就继续 `wait()`。

比如，同一个对象上既有等待“队列非空”的消费者，也有等待“队列未满”的生产者。如果只调用 `notify()`，可能通知了一个条件仍不满足的线程，而真正能继续工作的线程还在等待，程序就可能无法继续推进。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/juc/2bbaa001_notify-conditions.png)

所以，**同一把锁对应多个等待条件，或者不好判断应该通知谁时，通常用 notifyAll 更稳妥**。它的代价是可能唤醒一些暂时不能继续工作的线程，增加锁竞争。

如果希望分别通知不同条件的线程，可以使用 `ReentrantLock` 配合多个 `Condition`，比如 `notEmpty` 和 `notFull`。无论使用哪种方式，等待条件都应该放在 `while` 中检查。

## notify 选择哪个线程?

从 Java API 的约定来看，**notify() 选择哪个等待线程没有顺序保证**，不能认为一定是最先等待的线程，也不能把它当作公平调度。

![](https://cdn.xiaolincoding.com/picgo/image-20240725230457096.png)

具体 JVM 的某个版本可能采用某种等待队列处理顺序，但这是实现细节，写程序时不能依赖它。

而且，被选择的线程只是有机会重新竞争监视器锁，并不是直接获得锁。它还要和其他竞争这把锁的线程一起等待，拿到锁后才能从 `wait()` 继续执行。

如果业务要求线程按指定顺序执行，比如先 A、再 B、再 C，就应该使用明确的状态变量、独立的 `Condition` 或 `Semaphore` 来控制，不能靠 `notify()` 恰好选中某个线程。

## 不同的线程之间如何通信？

共享变量是最基本的线程间通信方式。多个线程可以访问和修改同一个共享变量，从而实现信息的传递。为了保证线程安全，通常需要使用 `synchronized` 关键字或 `volatile` 关键字。

```java
class SharedVariableExample {
    // 使用 volatile 关键字保证变量的可见性
    private static volatile boolean flag = false;

    public static void main(String[] args) {
        // 生产者线程
        Thread producer = new Thread(() -> {
            try {
                Thread.sleep(2000);
            } catch (InterruptedException e) {
                e.printStackTrace();
            }
            // 修改共享变量
            flag = true;
            System.out.println("Producer: Flag is set to true.");
        });

        // 消费者线程
        Thread consumer = new Thread(() -> {
            while (!flag) {
                // 等待共享变量被修改
            }
            System.out.println("Consumer: Flag is now true.");
        });

        producer.start();
        consumer.start();
    }
}
```

代码解释

- `volatile` 关键字确保了 `flag` 变量在多个线程之间的可见性，即一个线程修改了 `flag` 的值，其他线程能立即看到。
- 生产者线程在睡眠 2 秒后将 `flag` 设置为 `true`，消费者线程在 `flag` 为 `false` 时一直等待，直到 `flag` 变为 `true` 才继续执行。

`Object` 类中的 `wait()`、`notify()` 和 `notifyAll()` 方法可以用于线程间的协作。`wait()` 方法使当前线程进入等待状态，`notify()` 方法唤醒在此对象监视器上等待的单个线程，`notifyAll()` 方法唤醒在此对象监视器上等待的所有线程。

```java
class WaitNotifyExample {
    private static final Object lock = new Object();
    private static boolean ready = false;

    public static void main(String[] args) {
        // 生产者线程
        Thread producer = new Thread(() -> {
            synchronized (lock) {
                System.out.println("Producer: Producing...");
                ready = true;
                System.out.println("Producer: Production finished. Notifying consumer.");
                lock.notifyAll();
            }
        });

        // 消费者线程
        Thread consumer = new Thread(() -> {
            synchronized (lock) {
                try {
                    System.out.println("Consumer: Waiting for production to finish.");
                    // 进入等待状态
                    while (!ready) {
                        lock.wait();
                    }
                    System.out.println("Consumer: Production finished. Consuming...");
                } catch (InterruptedException e) {
                    e.printStackTrace();
                }
            }
        });

        consumer.start();
        producer.start();
    }
}
```

代码解释：

- `lock` 是一个用于同步的对象，生产者和消费者线程都需要获取该对象的锁才能执行相应的操作。
- 消费者线程调用 `lock.wait()` 方法进入等待状态，释放锁；生产者线程修改 `ready` 后调用 `lock.notifyAll()`，等待方重新获得锁、检查条件后继续执行。

`java.util.concurrent.locks` 包中的 `Lock` 和 `Condition` 接口提供了比 `synchronized` 更灵活的线程间通信方式。`Condition` 接口的 `await()` 方法类似于 `wait()` 方法，`signal()` 方法类似于 `notify()` 方法，`signalAll()` 方法类似于 `notifyAll()` 方法。

```java
import java.util.concurrent.locks.Condition;
import java.util.concurrent.locks.Lock;
import java.util.concurrent.locks.ReentrantLock;

class LockConditionExample {
    private static final Lock lock = new ReentrantLock();
    private static final Condition condition = lock.newCondition();
    private static boolean ready = false;

    public static void main(String[] args) {
        // 生产者线程
        Thread producer = new Thread(() -> {
            lock.lock();
            try {
                System.out.println("Producer: Producing...");
                ready = true;
                System.out.println("Producer: Production finished. Notifying consumer.");
                condition.signalAll();
            } finally {
                lock.unlock();
            }
        });

        // 消费者线程
        Thread consumer = new Thread(() -> {
            lock.lock();
            try {
                System.out.println("Consumer: Waiting for production to finish.");
                // 进入等待状态
                while (!ready) {
                    condition.await();
                }
                System.out.println("Consumer: Production finished. Consuming...");
            } catch (InterruptedException e) {
                e.printStackTrace();
            } finally {
                lock.unlock();
            }
        });

        consumer.start();
        producer.start();
    }
}
```

代码解释：

- `ReentrantLock` 是 `Lock` 接口的一个实现类，`condition` 是通过 `lock.newCondition()` 方法创建的。
- 消费者线程调用 `condition.await()` 方法进入等待状态，生产者线程修改 `ready` 后调用 `condition.signalAll()`，消费者重新获得锁、检查条件后继续执行。

`java.util.concurrent` 包中的 `BlockingQueue` 接口提供了线程安全的队列操作，当队列满时，插入元素的线程会被阻塞；当队列为空时，获取元素的线程会被阻塞。

```java
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.LinkedBlockingQueue;

class BlockingQueueExample {
    private static final BlockingQueue<Integer> queue = new LinkedBlockingQueue<>(1);

    public static void main(String[] args) {
        // 生产者线程
        Thread producer = new Thread(() -> {
            try {
                System.out.println("Producer: Producing...");
                queue.put(1);
                System.out.println("Producer: Production finished.");
            } catch (InterruptedException e) {
                e.printStackTrace();
            }
        });

        // 消费者线程
        Thread consumer = new Thread(() -> {
            try {
                System.out.println("Consumer: Waiting for production to finish.");
                int item = queue.take();
                System.out.println("Consumer: Consumed item: " + item);
            } catch (InterruptedException e) {
                e.printStackTrace();
            }
        });

        consumer.start();
        producer.start();
    }
}
```

代码解释：

- `LinkedBlockingQueue` 是 `BlockingQueue` 接口的一个实现类，容量为 1。
- 生产者线程调用 `queue.put(1)` 方法将元素插入队列，如果队列已满，线程会被阻塞；消费者线程调用 `queue.take()` 方法从队列中取出元素，如果队列为空，线程会被阻塞。

这里的 ready 检查、修改和等待，必须使用同一把锁保护。线程启动的先后顺序不能保证它们实际执行的先后顺序，所以不能只依赖先启动消费者。wait() 和 await() 都要在 while 中检查条件，通知本身不能代替条件状态。

## 线程间通信方式有哪些？

1、Object 类的 wait()、notify() 和 notifyAll() 方法。这是 Java 中最基础的线程间通信方式，基于对象的监视器（锁）机制。

- `wait()`：使当前线程进入等待状态，直到其他线程调用该对象的 `notify()` 或 `notifyAll()` 方法。
- `notify()`：唤醒在此对象监视器上等待的单个线程。
- `notifyAll()`：唤醒在此对象监视器上等待的所有线程。

```java
class SharedObject {
    private boolean ready = false;

    public synchronized void consumerMethod() throws InterruptedException {
        while (!ready) {
            wait();
        }
        // 执行相应操作
    }

    public synchronized void producerMethod() {
        ready = true;
        notifyAll();
    }
}
```

2、`Lock` 和 `Condition` 接口。`Lock` 接口提供了比 `synchronized` 更灵活的锁机制，`Condition` 接口则配合 `Lock` 实现线程间的等待 / 通知机制。

- `await()`：使当前线程进入等待状态，直到被其他线程唤醒。
- `signal()`：唤醒一个等待在该 `Condition` 上的线程。
- `signalAll()`：唤醒所有等待在该 `Condition` 上的线程。

```java
import java.util.concurrent.locks.Condition;
import java.util.concurrent.locks.Lock;
import java.util.concurrent.locks.ReentrantLock;

class SharedResource {
    private final Lock lock = new ReentrantLock();
    private final Condition condition = lock.newCondition();
    private boolean ready = false;

    public void consumer() throws InterruptedException {
        lock.lock();
        try {
            while (!ready) {
                condition.await();
            }
            // 执行相应操作
        } finally {
            lock.unlock();
        }
    }

    public void producer() {
        lock.lock();
        try {
            ready = true;
            condition.signalAll();
        } finally {
            lock.unlock();
        }
    }
}
```

3、`volatile` 关键字。可以用于发布简单的状态变化，通过 volatile 写和后续读建立可见性及顺序保证。不过它不能保证复合操作原子，也不应该理解成完全绕过 CPU 缓存。下面的空循环仅演示状态传递，会消耗 CPU，长时间等待应考虑阻塞式协作。

```java
class VolatileExample {
    private volatile boolean flag = false;

    public void writer() {
        flag = true;
    }

    public void reader() {
        while (!flag) {
            // 等待
        }
        // 执行相应操作
    }
}
```

4、CountDownLatch。`CountDownLatch` 是一个同步辅助类，它允许一个或多个线程等待其他线程完成操作。

- `CountDownLatch(int count)`：构造函数，指定需要等待的线程数量。
- `countDown()`：减少计数器的值。
- `await()`：使当前线程等待，直到计数器的值为 0。

```java
import java.util.concurrent.CountDownLatch;

public class CountDownLatchExample {
    public static void main(String[] args) throws InterruptedException {
        int threadCount = 3;
        CountDownLatch latch = new CountDownLatch(threadCount);

        for (int i = 0; i < threadCount; i++) {
            new Thread(() -> {
                try {
                    // 执行任务
                    System.out.println(Thread.currentThread().getName() + " 完成任务");
                } finally {
                    latch.countDown();
                }
            }).start();
        }

        latch.await();
        System.out.println("所有线程任务完成");
    }
}
```

5、CyclicBarrier。`CyclicBarrier` 是一个同步辅助类，它允许一组线程相互等待，直到所有线程都到达某个公共屏障点。

- `CyclicBarrier(int parties, Runnable barrierAction)`：构造函数，指定参与的线程数量和所有线程到达屏障点后要执行的操作。
- `await()`：使当前线程等待，直到所有线程都到达屏障点。

```java
import java.util.concurrent.CyclicBarrier;

public class CyclicBarrierExample {
    public static void main(String[] args) {
        int threadCount = 3;
        CyclicBarrier barrier = new CyclicBarrier(threadCount, () -> {
            System.out.println("所有线程都到达屏障点");
        });

        for (int i = 0; i < threadCount; i++) {
            new Thread(() -> {
                try {
                    // 执行任务
                    System.out.println(Thread.currentThread().getName() + " 到达屏障点");
                    barrier.await();
                    // 继续执行后续任务
                } catch (Exception e) {
                    e.printStackTrace();
                }
            }).start();
        }
    }
}
```

6、Semaphore。`Semaphore` 是一个计数信号量，它可以控制同时访问特定资源的线程数量。

- `Semaphore(int permits)`：构造函数，指定信号量的初始许可数量。
- `acquire()`：获取一个许可，如果没有可用许可则阻塞。
- `release()`：释放一个许可。

```java
import java.util.concurrent.Semaphore;

public class SemaphoreExample {
    public static void main(String[] args) {
        int permitCount = 2;
        Semaphore semaphore = new Semaphore(permitCount);

        for (int i = 0; i < 5; i++) {
            new Thread(() -> {
                boolean acquired = false;
                try {
                    semaphore.acquire();
                    acquired = true;
                    System.out.println(Thread.currentThread().getName() + " 获得许可");
                    Thread.sleep(1000);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                } finally {
                    if (acquired) {
                        semaphore.release();
                        System.out.println(Thread.currentThread().getName() + " 释放许可");
                    }
                }
            }).start();
        }
    }
}
```

Semaphore 不记录许可的线程归属，release() 会增加许可数量。因此只有成功 acquire() 后才应该在 finally 中归还，不能在获取许可被中断时仍然 release()，否则可能让并发数超过设定值。

## 如何停止一个线程？

在 Java 中，停止线程的正确方式是 **通过协作式的逻辑控制线程终止**，而非强制暴力终止（如已废弃的 `Thread.stop()`）。以下是实现安全停止线程的多种方法：

**第一种方式：通过共享标志位主动终止**。定义一个 可见的 状态变量，由主线程控制其值，工作线程循环检测该变量以决定是否退出。

```java
public class SafeStopWithFlag implements Runnable {
    // 使用 volatile 保证可见性
    private volatile boolean running = true;

    @Override
    public void run() {
        while (running) {
            try {
                // 处理任务逻辑
                System.out.println("Thread is running...");
                Thread.sleep(1000);
            } catch (InterruptedException e) {
                // 捕获中断异常后设置 running=false
                running = false;
                Thread.currentThread().interrupt(); // 重新设置中断标志
            }
        }
        System.out.println("Thread terminated safely.");
    }

    // 停止线程的方法（由外部调用）
    public void stop() {
        running = false;
    }
}
```

调用方式：

```java
SafeStopWithFlag task = new SafeStopWithFlag();
Thread thread = new Thread(task);
thread.start();
// 某个时刻调用停止
Thread.sleep(3000);
task.stop();
```

**第二种方式使用线程中断机制**。通过 `Thread.interrupt()` 触发线程中断状态，结合中断检测逻辑实现安全停止。

```java
public class InterruptExample implements Runnable {
    @Override
    public void run() {
        while (!Thread.currentThread().isInterrupted()) {
            try {
                System.out.println("Working...");
                Thread.sleep(1000);
            } catch (InterruptedException e) {
                // 当阻塞时被中断, 抛出异常并清除中断状态
                System.out.println("Interrupted during sleep!");
                Thread.currentThread().interrupt(); // 重新设置中断标志
            }
        }
        System.out.println("Thread terminated by interrupt.");
    }
}
```

调用方式：

```text
Thread thread = new Thread(new InterruptExample());
thread.start();
// 中断线程
Thread.sleep(3000);
thread.interrupt();
```

- `interrupt()` 发出中断请求，不会强制终止线程，实际响应取决于线程当前执行的操作。
- 线程需手动检查中断状态（`isInterrupted()`）或触发可中断操作（如`sleep()`，`wait()`，`join()`)响应中断。
- `sleep()`、`wait()`、`join()` 等可中断等待会抛出 `InterruptedException` 并清除中断状态，不能把这个结论套用到所有阻塞操作上。

**第三种方式通过 `Future` 取消任务**。使用线程池提交任务，并通过 `Future.cancel(true)` 尝试取消任务，任务执行中的退出依赖它是否响应中断。

```java
public class FutureCancelDemo {
    public static void main(String[] args) {
        ExecutorService executor = Executors.newSingleThreadExecutor();
        Future<?> future = executor.submit(() -> {
            while (!Thread.currentThread().isInterrupted()) {
                System.out.println("Task running...");
                try {
                    Thread.sleep(1000);
                } catch (InterruptedException e) {
                    System.out.println("Task interrupted.");
                    Thread.currentThread().interrupt();
                }
            }
        });

        try {
            Thread.sleep(3000);
            future.cancel(true); // true表示尝试中断任务线程
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } finally {
            executor.shutdown();
        }
    }
}
```

**第四种方式处理不可中断的阻塞操作**。并不是所有等待都响应中断。比如普通 `ReentrantLock.lock()` 不会因中断取消等待，需要改用 `lockInterruptibly()`；部分传统 IO 等待，则需要关闭资源来解除阻塞，具体行为取决于 API、线程类型和实现。下面用平台线程中的传统 `ServerSocket` 等待说明资源关闭的思路。

```java
import java.io.IOException;
import java.net.ServerSocket;
import java.net.Socket;

public class SocketHandler implements Runnable {
    private final ServerSocket serverSocket;
    private volatile boolean stopped = false;

    public SocketHandler(ServerSocket serverSocket) {
        this.serverSocket = serverSocket;
    }

    @Override
    public void run() {
        try {
            while (!stopped) {
                try (Socket socket = serverSocket.accept()) {
                    // 处理连接...
                }
            }
        } catch (IOException e) {
            if (!stopped) {
                throw new java.io.UncheckedIOException(e);
            }
        }
    }

    // 特殊关闭方法（销毁资源）
    public void stop() {
        stopped = true;
        try {
            serverSocket.close(); // 关闭资源使accept()抛出异常
        } catch (IOException e) {
            System.out.println("Error closing socket: " + e);
        }
    }
}
```

调用方式：调用 `stop()` 方法关闭资源以解除阻塞。

线程停止的正确实践，如下表格：

| **方法** | **适用场景** | **注意事项** |
| --- | --- | --- |
| **循环检测标志位** | 简单无阻塞的逻辑 | 确保标志位使用 `volatile` 或通过锁保证可见性 |
| **中断机制** | 可中断的阻塞操作 | 正确处理 `InterruptedException` 并恢复中断标志 |
| **Future.cancel()** | 线程池管理任务 | 需要线程池任务支持中断处理机制 |
| **资源关闭** | 不可中断的阻塞操作（如Sockets） | 显式关闭资源触发异常，结合中断状态判断回滚 |

避免使用以下已废弃方法：

- `Thread.stop()`：暴力终止，可能导致状态不一致。
- `Thread.suspend()`/`resume()`：易导致死锁。

上面的标志位方案里，stop() 只修改 running，不能主动唤醒 sleep()，因此停止响应可能延迟。资源关闭示例只演示解除 accept() 等待，已经建立的连接如果还有阻塞读写，也需要单独设置超时或管理关闭。

## Go 的协程和 Java 的线程有啥区别？

Go的协程和Java的线程确实有很大区别，我从几个方面来说一下。

**首先最核心的区别是它们的调度模型不一样**。Java 的**平台线程（Platform Thread）**是操作系统级别的线程，一个 Java 平台线程对应一个操作系统线程，创建、销毁、调度都由操作系统内核管理。不过从 **Java 21 开始，JEP 444 正式引入了虚拟线程（Virtual Thread）**，这是 JVM 层面的 M:N 轻量级线程，和 Go 协程的思路已经比较接近了。下面的对比主要针对传统平台线程，虚拟线程的部分会在最后补充说明。

![](https://cdn.xiaolincoding.com/picgo/1766932610576-b26bdcce-3c97-43b0-b34f-457ab691b4f1.png)

而Go的协程，也就是goroutine，它是用户态的轻量级线程，是由Go运行时自己调度的，不需要经过操作系统内核。这就导致了很多后续的差异。

![](https://cdn.xiaolincoding.com/picgo/1766932617409-b0bf476e-829a-49af-bdbd-aa18b6d120d2.png)

**从资源消耗上来说，差别非常明显**。Java创建一个线程的开销是比较大的，默认情况下一个线程的栈空间大概是1MB左右，而且线程的创建和销毁都需要系统调用，开销不小。所以在Java里你不能无限制地创建线程，创建几千个线程系统可能就扛不住了，这也是为什么Java里要用线程池来复用线程。

但Go的协程就轻量多了，一个goroutine初始栈空间只有2KB，而且栈空间是可以动态伸缩的。Go里创建几万甚至几十万个协程都是很正常的事情，我之前做过一个项目，同时跑了十几万个goroutine，系统压力也不大。

**调度方式上也不太一样**。Java线程的调度是抢占式的，由操作系统的调度器决定什么时候切换线程，线程切换需要保存和恢复上下文，涉及到用户态和内核态的切换，这个开销相对比较大。

Go的协程调度是在用户态完成的，Go运行时有个GMP模型，G就是goroutine，M是操作系统线程，P是逻辑处理器。Go会把多个协程映射到少量的操作系统线程上执行，协程的切换完全在用户态，不需要陷入内核，所以切换成本非常低。而且Go的调度器会在协程发生阻塞的时候，比如IO操作或者channel操作时，自动把这个协程挂起，让其他协程继续执行，现代 Go 运行时也支持抢占机制，不能把 goroutine 完全理解为必须主动让出的协作式调度。

**从使用方式上来讲，Go的协程用起来要简单太多了**。在Go里创建一个协程只需要在函数调用前加个go关键字就行了，比如go doSomething()，就这么简单，如下代码：

```go
package main

import (
    "fmt"
    "time"
)

func doSomething(name string) {
    for i := 0; i < 3; i++ {
        fmt.Printf("%s: %d\n", name, i)
        time.Sleep(100 * time.Millisecond)
    }
}

func main() {
    // 创建协程就这么简单, 加个go关键字
    go doSomething("协程1")
    go doSomething("协程2")
    go doSomething("协程3")
    
    // 等待协程执行完
    time.Sleep(time.Second)
    fmt.Println("主程序结束")
}
```

而在Java里创建线程，你要么new一个Thread对象，要么实现Runnable接口，或者用线程池，总之代码量要多一些。Go这种简洁的语法让并发编程的心智负担降低了很多。

```java
public class RunnableExample {
    public static void main(String[] args) {
        // 实现Runnable接口
        Runnable task = new Runnable() {
            @Override
            public void run() {
                for (int i = 0; i < 3; i++) {
                    System.out.println(Thread.currentThread().getName() + ": " + i);
                    try {
                        Thread.sleep(100);
                    } catch (InterruptedException e) {
                        e.printStackTrace();
                    }
                }
            }
        };
        
        // 创建Thread对象并传入Runnable
        Thread thread1 = new Thread(task, "线程1");
        Thread thread2 = new Thread(task, "线程2");
        Thread thread3 = new Thread(task, "线程3");
        
        thread1.start();
        thread2.start();
        thread3.start();
    }
}
```

**通信机制也有很大差异**。Java线程之间通信主要靠共享内存，需要用synchronized、Lock这些同步机制来保证线程安全，还要小心处理死锁、竞态条件这些问题，写起来比较容易出错。Go虽然也支持共享内存和锁，但它更提倡用channel来通信，有句话叫"不要通过共享内存来通信，而要通过通信来共享内存"。用channel的话，代码会更清晰，也更不容易出现并发问题。

**性能上不能只根据协程和线程模型就断定哪个语言更快，需要结合任务、框架和运行时版本测试**。比如说要处理几万个并发请求，Java可能需要用复杂的异步框架或者线程池来优化，而Go直接为每个请求开一个协程就行了，代码简单性能还好。当然这不是说Java不行，Java在企业级应用、生态完善性这些方面还是有很大优势的，在并发模型上也要区分 Java 平台线程和虚拟线程。

从我实际使用的感受来说，如果是写IO密集型的高并发服务，比如API网关、聊天服务器这种，Go的协程模型开发效率高，性能也好。但如果是传统的企业级应用，需要用到大量的中间件和框架，Java的生态会更成熟一些。两者各有优势，选择哪个还是要看具体场景。

**最后再补充一下 Java 21 的虚拟线程**。JEP 444 正式发布的虚拟线程，让 Java 终于也有了类似协程的 M:N 调度模型——虚拟线程由 JVM 的 `ForkJoinPool` 在用户态调度，大量虚拟线程会被映射到少量载体平台线程上执行，创建和管理开销较小，栈空间按需增长，能够用较少的平台线程承载大量处于等待中的任务。创建方式也很简洁：

```java
// 方式一：直接启动虚拟线程
Thread.startVirtualThread(() -> System.out.println("Hello from virtual thread"));

// 方式二：通过 Executors 创建每任务一个虚拟线程的线程池
try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
    executor.submit(() -> { /* 任务 */ });
}
```

虚拟线程执行支持卸载的阻塞操作时，JVM 可以把它从载体线程上卸载，让载体执行其他虚拟线程。但不能认为所有 IO、所有本地方法都不会占住载体线程。比如 JDK 21 中，部分 synchronized 范围内的阻塞会产生 pinning；JDK 24 通过 JEP 491 改进了这类情况，本地代码等仍然需要具体分析。

虚拟线程主要提高大量 IO 等待任务的并发承载能力，不会让 CPU 密集型计算凭空增加算力。Java 和 Go 的最终吞吐量，要结合具体程序、运行时版本和资源配置来比较。
