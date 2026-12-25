---
title: Java 并发编程：并发安全
date: 2026-10-04
lang: zh-cn
parent: Interview/Java/
---

> 原文来源：[小林coding — Java 并发编程面试题（并发安全）](https://www.xiaolincoding.com/interview/juc.html)

## juc包下你常用的类？

线程池相关：

- `ThreadPoolExecutor`：最核心的线程池类，用于创建和管理线程池。通过它可以灵活地配置线程池的参数，如核心线程数、最大线程数、任务队列等，以满足不同的并发处理需求。
- `Executors`：线程池工厂类，提供了一系列静态方法来创建不同类型的线程池，如`newFixedThreadPool`（创建固定线程数的线程池）、`newCachedThreadPool`（创建可缓存线程池）、`newSingleThreadExecutor`（创建单线程线程池）等，方便开发者快速创建线程池。

并发集合类：

- `ConcurrentHashMap`：线程安全的哈希映射表，用于在多线程环境下高效地存储和访问键值对。JDK 1.7 采用分段锁（Segment）实现；**JDK 1.8 起已废弃分段锁**，改为基于 `CAS + synchronized` 锁桶头节点的方式，锁粒度更细，并发度更高，在高并发场景下比传统的 `Hashtable` 性能更好。
- `CopyOnWriteArrayList`：线程安全的列表，在对列表进行修改操作时，会创建一个新的底层数组，将修改操作应用到新数组上，而读操作仍然可以在旧数组上进行，从而实现了读写分离，提高了并发读的性能，适用于读多写少的场景。

同步工具类：

- `CountDownLatch`：允许一个或多个线程等待其他一组线程完成操作后再继续执行。它通过一个计数器来实现，计数器初始化为线程的数量，每个线程完成任务后调用`countDown`方法将计数器减一，当计数器为零时，等待的线程可以继续执行。常用于多个线程完成各自任务后，再进行汇总或下一步操作的场景。
- `CyclicBarrier`：让一组线程互相等待，直到所有线程都到达某个屏障点后，再一起继续执行。与`CountDownLatch`不同的是，`CyclicBarrier`可以重复使用，当所有线程都通过屏障后，计数器会重置，可以再次用于下一轮的等待。适用于多个线程需要协同工作，在某个阶段完成后再一起进入下一个阶段的场景。
- `Semaphore`：信号量，用于控制同时访问某个资源的线程数量。它维护了一个许可计数器，线程在访问资源前需要获取许可，如果有可用许可，则获取成功并将许可计数器减一，否则线程需要等待，直到有其他线程释放许可。常用于控制对有限资源的访问，如数据库连接池、线程池中的线程数量等。

原子类：

- `AtomicInteger`：原子整数类，提供了对整数类型的原子操作，如自增、自减、比较并交换等。通过硬件级别的原子指令来保证操作的原子性和线程安全性，避免了使用锁带来的性能开销，在多线程环境下对整数进行计数、状态标记等操作非常方便。
- `AtomicReference`：原子引用类，用于对对象引用进行原子操作。保证的是引用更新的原子性，不会自动保护对象内部字段的修改。多个字段需要一起更新时，可以把它们放进不可变对象，再原子替换整个引用。常用于实现无锁数据结构或需要对对象进行原子更新的场景。

## ConcurrentHashMap 是怎么保证线程安全的？

这道题一般以 JDK 8 的实现为例回答：**底层使用数组、链表和红黑树，通过 CAS 和局部加锁来协调更新，普通 get() 通常不需要加锁**。

先说写入。一个桶还没有节点时，可以通过 CAS 放入第一个节点；桶已经有节点时，对这个桶的更新通常需要对桶头等进行同步，再处理链表或树中的节点。

这样不同桶上的写入，在没有其他冲突时可以并行进行，不用每次修改都锁住整个 Map。树结构的内部协调还有自己的机制，不能把所有更新都简化为同一个 CAS。

再说读取。相关节点字段通过 volatile 等机制保证可见性，`get()` 可以读取对应桶和节点。扩容时还会利用转发节点，使访问转向新表，并允许多个线程协作迁移数据。

面试里可以补充：JDK 7 使用的是 Segment 分段锁，JDK 8 的主要更新机制已经不再依赖 Segment。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/juc/d927264c_concurrent-hashmap-buckets.png)

但**单个方法线程安全，不代表多个方法组合起来也原子**。比如下面的写法仍然存在竞争：

```java
if (!map.containsKey(key)) {
    map.put(key, value);
}
```

如果要实现“没有才放入”，应该使用 `putIfAbsent()`；需要针对同一个键更新值，可以考虑 `compute()`、`merge()` 等原子方法。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/juc/3653ce53_map-compound-race.png)

回调里的计算尽量短，不要在里面做长时间的远程调用。它们也不代表可以对多个不同键执行一个整体事务。

还有两点：它不允许 null 键和 null 值；遍历是弱一致的，不提供整个 Map 某一时刻的固定快照。Map 里存的是可变对象时，对对象内部字段的并发修改，也不会自动被 Map 保护。

## 怎么保证多线程安全？

- **synchronized关键字**:可以使用`synchronized`关键字来同步代码块或方法，确保同一时刻只有一个线程可以访问这些代码。对象锁是通过`synchronized`关键字锁定对象的监视器（monitor）来实现的。

```java
public synchronized void someMethod() { /* ... */ }

public void anotherMethod() {
    synchronized (someObject) {
        /* ... */
    }
}
```

- **volatile关键字**:`volatile`关键字用于变量，确保所有线程看到的是该变量的最新值，而不是可能存储在本地寄存器中的副本。

```java
public volatile int sharedVariable;
```

- **Lock接口和ReentrantLock类**:`java.util.concurrent.locks.Lock`接口提供了比`synchronized`更强大的锁定机制，`ReentrantLock`是一个实现该接口的例子，提供了更灵活的锁管理能力，性能则需要结合竞争情况评估。

```java
private final ReentrantLock lock = new ReentrantLock();

public void someMethod() {
    lock.lock();
    try {
        /* ... */
    } finally {
        lock.unlock();
    }
}
```

- **原子类**：Java并发库（`java.util.concurrent.atomic`）提供了原子类，如`AtomicInteger`、`AtomicLong`等，这些类提供了原子操作，可以用于更新基本类型的变量而无需额外的同步。

示例：

```java
AtomicInteger counter = new AtomicInteger(0);

int newValue = counter.incrementAndGet();
```

- **线程局部变量**:`ThreadLocal` 可以让每个线程分别存储自己的值，减少共享。它不会自动复制对象，如果各线程存入同一个可变对象，仍然存在竞争；使用完要及时 `remove()`。

```java
ThreadLocal<Integer> threadLocalVar = new ThreadLocal<>();

threadLocalVar.set(10);
int value = threadLocalVar.get();
```

- **并发集合**:使用`java.util.concurrent`包中的线程安全集合，如`ConcurrentHashMap`、`ConcurrentLinkedQueue`等，这些集合内部已经实现了线程安全的逻辑。
- **JUC工具类**: 使用`java.util.concurrent`包中的一些工具类可以用于控制线程间的同步和协作。例如：`Semaphore`和`CyclicBarrier`等。

还要注意，线程安全是针对完整业务操作来说的。比如 ConcurrentHashMap 的 containsKey() 和 put() 各自线程安全，但组合起来不一定原子，需要使用 putIfAbsent() 等原子方法。多字段有约束关系时，也要放在同一套同步规则下保护，不能只给每个字段单独加一个原子类。

## Java中有哪些常用的锁，在什么场景下使用？

选锁主要看两个问题：**哪些操作需要互斥，以及是否需要超时、中断、多个等待条件等能力**。

- **synchronized**：Java 的内置锁，适合简单的互斥场景，比如保护一个计数器或一组共享字段。进入同步块时加锁，退出时自动释放，抛异常也会释放，使用起来比较直接。
- **ReentrantLock**：也是可重入的互斥锁，适合需要可中断等待、超时获取锁、公平性配置、多个 `Condition` 的场景。要用 `try-finally` 确保释放锁。
- **ReentrantReadWriteLock**：把读锁和写锁分开，多个线程可以同时持有读锁，写锁则是独占的。适合读多写少、读操作确实有一定耗时的场景。读操作很短时，读写锁的管理开销也可能抵消收益。
- **StampedLock**：支持读锁、写锁和乐观读。乐观读先读取数据，再通过 `validate()` 检查期间是否发生写入，失败后退回读锁重新读取。适合能正确处理乐观读的场景，但它不支持可重入，使用时要更小心。

另外，面试里经常说的悲观锁、乐观锁、自旋锁，是对并发处理方式的分类，不全是某一个具体的 Java 类。

比如 `synchronized`、`ReentrantLock` 属于悲观锁；使用 CAS 更新共享状态，属于乐观并发控制；自旋则是在获取失败后继续尝试，用 CPU 时间换取减少阻塞的机会。

实际使用时，我会先用简单的同步方案把正确性保证好，再结合锁竞争和耗时决定是否调整。不能只看“读多写少”就认定读写锁一定更快，也不能认为 CAS 一定比锁性能好。

## 怎么在实践中用锁的？

Java提供了多种锁的实现，包括`synchronized`关键字、`java.util.concurrent.locks`包下的`Lock`接口及其具体实现如`ReentrantLock`、`ReadWriteLock`等。下面我们来看看这些锁的使用方式。

> 1. `synchronized`

`synchronized`关键字可以用于方法或代码块，它是Java中最早的锁实现，使用起来非常简单。

**示例：synchronized方法**

```java
public class Counter {
    private int count = 0;

    public synchronized void increment() {
        count++;
    }

    public synchronized int getCount() {
        return count;
    }
}
```

**示例：synchronized代码块**

```java
public class Counter {
    private Object lock = new Object();
    private int count = 0;

    public void increment() {
        synchronized (lock) {
            count++;
        }
    }
}
```

> 1. 使用`Lock`接口

`Lock`接口提供了比`synchronized`更灵活的锁操作，包括尝试锁、可中断锁、定时锁等。`ReentrantLock`是`Lock`接口的一个实现。

**示例：使用ReentrantLock**

```java
import java.util.concurrent.locks.Lock;
import java.util.concurrent.locks.ReentrantLock;

public class Counter {
    private Lock lock = new ReentrantLock();
    private int count = 0;

    public void increment() {
        lock.lock();
        try {
            count++;
        } finally {
            lock.unlock();
        }
    }
}
```

> 1. 使用`ReadWriteLock`

`ReadWriteLock`接口提供了一种读写锁的实现，允许多个读操作同时进行，但写操作是独占的。

**示例：使用ReadWriteLock**

```java
import java.util.concurrent.locks.Lock;
import java.util.concurrent.locks.ReadWriteLock;
import java.util.concurrent.locks.ReentrantReadWriteLock;

public class Cache {
    private ReadWriteLock lock = new ReentrantReadWriteLock();
    private Lock readLock = lock.readLock();
    private Lock writeLock = lock.writeLock();
    private Object data;

    public Object readData() {
        readLock.lock();
        try {
            return data;
        } finally {
            readLock.unlock();
        }
    }

    public void writeData(Object newData) {
        writeLock.lock();
        try {
            data = newData;
        } finally {
            writeLock.unlock();
        }
    }
}
```

## Java 并发工具你知道哪些？

Java 中一些常用的并发工具，它们位于 `java.util.concurrent` 包中，常见的有：

- **CountDownLatch**：CountDownLatch 是一个同步辅助类，它允许一个或多个线程等待其他线程完成操作。它使用一个计数器进行初始化，调用 `countDown()` 方法会使计数器减一，当计数器的值减为 0 时，等待的线程会被唤醒。可以把它想象成一个倒计时器，当倒计时结束（计数器为 0）时，等待的事件就会发生。示例代码：

```java
import java.util.concurrent.CountDownLatch;

public class CountDownLatchExample {
    public static void main(String[] args) throws InterruptedException {
        int numberOfThreads = 3;
        CountDownLatch latch = new CountDownLatch(numberOfThreads);

        // 创建并启动三个工作线程
        for (int i = 0; i < numberOfThreads; i++) {
            new Thread(() -> {
                System.out.println(Thread.currentThread().getName() + " 正在工作");
                try {
                    Thread.sleep(1000);  // 模拟工作时间
                    System.out.println(Thread.currentThread().getName() + " 完成工作");
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                } finally {
                    latch.countDown(); // 成功或失败都通知等待方，结果需另行检查
                }
            }).start();
        }

        System.out.println("主线程等待工作线程完成");
        latch.await();  // 主线程等待, 直到计数器为 0
        System.out.println("所有工作线程已完成, 主线程继续执行");
    }
}
```

- **CyclicBarrier**：CyclicBarrier 允许一组线程互相等待，直到到达一个公共的屏障点。当所有线程都到达这个屏障点后，它们可以继续执行后续操作，并且这个屏障可以被重置循环使用。与 `CountDownLatch` 不同，`CyclicBarrier` 侧重于线程间的相互等待，而不是等待某些操作完成。示例代码：

```java
import java.util.concurrent.CyclicBarrier;

public class CyclicBarrierExample {
    public static void main(String[] args) {
        int numberOfThreads = 3;
        CyclicBarrier barrier = new CyclicBarrier(numberOfThreads, () -> {
            System.out.println("所有线程都到达了屏障, 继续执行后续操作");
        });

        for (int i = 0; i < numberOfThreads; i++) {
            new Thread(() -> {
                try {
                    System.out.println(Thread.currentThread().getName() + " 正在运行");
                    Thread.sleep(1000);  // 模拟运行时间
                    barrier.await();  // 等待其他线程
                    System.out.println(Thread.currentThread().getName() + " 已经通过屏障");
                } catch (Exception e) {
                    e.printStackTrace();
                }
            }).start();
        }
    }
}
```

- **Semaphore**：Semaphore 是一个计数信号量，用于控制同时访问某个共享资源的线程数量。通过 `acquire()` 方法获取许可，使用 `release()` 方法释放许可。如果没有许可可用，线程将被阻塞，直到有许可被释放。可以用来限制对某些资源（如数据库连接池、文件操作等）的并发访问量。代码如下：

```java
import java.util.concurrent.Semaphore;

public class SemaphoreExample {
    public static void main(String[] args) {
        Semaphore semaphore = new Semaphore(2);  // 允许 2 个线程同时访问

        for (int i = 0; i < 5; i++) {
            new Thread(() -> {
                boolean acquired = false;
                try {
                    semaphore.acquire();
                    acquired = true;
                    System.out.println(Thread.currentThread().getName() + " 获得了许可");
                    Thread.sleep(2000);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                } finally {
                    if (acquired) {
                        semaphore.release();
                    }
                }
            }).start();
        }
    }
}
```

- **Future 和 Callable**：Callable 是一个类似于 `Runnable` 的接口，但它可以返回结果，并且可以抛出异常。Future 用于表示一个异步计算的结果，可以通过它来获取 `Callable` 任务的执行结果或取消任务。代码如下：

```java
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

public class FutureCallableExample {
    public static void main(String[] args) throws Exception {
        ExecutorService executorService = Executors.newSingleThreadExecutor();

        Callable<Integer> callable = () -> {
            System.out.println(Thread.currentThread().getName() + " 开始执行 Callable 任务");
            Thread.sleep(2000);  // 模拟耗时操作
            return 42;  // 返回结果
        };

        Future<Integer> future = executorService.submit(callable);
        System.out.println("主线程继续执行其他任务");

        try {
            Integer result = future.get();  // 等待 Callable 任务完成并获取结果
            System.out.println("Callable 任务的结果: " + result);
        } catch (Exception e) {
            e.printStackTrace();
        }

        executorService.shutdown();
    }
}
```

- **ConcurrentHashMap**：ConcurrentHashMap 是一个线程安全的哈希表，它允许多个线程同时进行读操作，在一定程度上支持并发的修改操作，避免了 `HashMap` 在多线程环境下需要使用 `synchronized` 或 `Collections.synchronizedMap()` 进行同步的性能问题。代码如下：

```java
import java.util.concurrent.ConcurrentHashMap;

public class ConcurrentHashMapExample {
    public static void main(String[] args) {
        ConcurrentHashMap<String, Integer> map = new ConcurrentHashMap<>();
        map.put("key1", 1);
        map.put("key2", 2);

        // 并发读操作
        map.forEach((key, value) -> System.out.println(key + ": " + value));

        // 并发写操作
        map.computeIfAbsent("key3", k -> 3);
    }
}
```

## CountDownLatch 是做什么的讲一讲？

`CountDownLatch` 是一个倒计时式的同步工具，**让一个或多个线程等待指定数量的操作完成，然后再继续执行**。

比如查询商品详情时，分别查询商品信息、库存和促销，汇总线程可以等这三个任务都结束，再组装结果。

它的使用过程很直接：

- 创建时指定计数，比如 3。
- 工作任务结束时调用 `countDown()`，计数减 1。
- 汇总线程调用 `await()`，计数不为 0 就等待，为 0 就继续执行。

```java
import java.util.concurrent.CountDownLatch;

class MainThreadWaitExample {
    public static void main(String[] args) throws InterruptedException {
        CountDownLatch latch = new CountDownLatch(3);
        for (int i = 0; i < 3; i++) {
            new Thread(() -> {
                try {
                    Thread.sleep(100);
                    System.out.println("任务处理完成");
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                } finally {
                    latch.countDown();
                }
            }, "worker-" + i).start();
        }
        latch.await();
        System.out.println("三个任务都已结束，可以检查结果");
    }
}
```

这里把 `countDown()` 放在 `finally` 中，是因为即使某个任务抛异常，等待方也应该知道这个任务已经结束，否则计数可能一直无法归零。

但要注意，**计数归零只表示约定的操作已经结束，不代表所有任务都成功**。异常和结果需要另外记录，或者通过 `Future`、`CompletableFuture` 传递。

底层上，它基于 AQS 的共享模式，`state` 表示剩余计数。`countDown()` 通过 CAS 减少计数，减到 0 时使等待线程可以通过。

它还提供可见性保证：任务在 `countDown()` 前完成的写入，对成功通过对应 `await()` 的线程可见。不过这不会替代多个任务之间对共享集合进行写入时所需的同步。

最后，**CountDownLatch 是一次性的，计数不能重置**；计数表示需要倒数的次数，也不一定等于线程数。如果不希望无限等待，可以使用带超时的 `await()`，根据返回值判断是否按时完成。

## CountDownLatch 和 CyclicBarrier 有什么区别？

两者都能协调多个线程，但**CountDownLatch 更像“等几件事结束”，CyclicBarrier 更像“大家在同一个集合点会合”**。

| 对比项 | CountDownLatch | CyclicBarrier |
| --- | --- | --- |
| 主要用途 | 一个或多个线程等待若干操作完成 | 一组线程相互等待，一起通过屏障 |
| 计数变化 | 调用 `countDown()` 减少计数 | 参与线程调用 `await()` 到达屏障 |
| 是否重复使用 | 一次性，不能重置计数 | 正常通过后可以继续下一轮 |
| 调用方是否等待 | `countDown()` 本身不等待 | `await()` 通常等待其他参与者到齐 |
| 完成动作 | 等待方通过 `await()` 后执行后续逻辑 | 可以配置屏障动作，由最后到达的线程执行 |

比如同时查三份数据，汇总线程等结果，用 `CountDownLatch`；三个线程分阶段计算，每一轮都需要等大家完成后再进入下一轮，可以用 `CyclicBarrier`。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/juc/28b3669a_latch-barrier-comparison.png)

还有一个区别：某个线程在屏障等待期间被中断或等待超时，`CyclicBarrier` 的这一轮可能被打破，其他等待者会收到 `BrokenBarrierException`，需要整体处理这一轮的失败。

而 `CountDownLatch` 的某个等待线程被中断，不会自动把计数归零，也不会替其他任务调用 `countDown()`。

使用屏障还要保证参与者能全部运行起来。如果屏障需要 3 个任务到达，线程池却只有 2 个线程，前两个任务都阻塞在屏障上，第三个任务还在队列里，就可能永远到不了集合点。

## synchronized和reentrantlock及其应用场景？

两者都可以实现**可重入的互斥访问**，并提供相应的内存可见性保证。主要区别在于实现方式和提供的功能。

> synchronized 工作原理

`synchronized` 使用对象关联的监视器锁。同步代码块通常对应 `monitorenter`、`monitorexit` 字节码指令；同步方法则通过方法上的 `ACC_SYNCHRONIZED` 标志，由 JVM 在调用和退出时处理加锁、解锁。

同一时刻只有一个线程能持有同一把锁，持有者可以再次进入使用这把锁的同步代码。退出一次同步范围，就释放一次重入，完全释放后其他线程才有机会获取锁。

如果调用 `wait()`，线程会释放调用对象的监视器锁，进入等待集合；收到通知后，还要重新获取锁。即使之前重入了多次，`wait()` 也会释放这个监视器的全部持有，并在返回前恢复原来的持有状态。

![](https://cdn.xiaolincoding.com/picgo/1719918642412-181e3769-49d8-4c78-8f33-a866367a4693.png)

从内存语义来说，**对一把锁的解锁，happens-before 后续对同一把锁的加锁**。也就是说，线程 A 释放锁之前的修改，线程 B 后续拿到同一把锁之后能看到。

JVM 会针对不同的竞争情况优化 `synchronized`，不能认为每次加锁都要调用操作系统互斥量，或者每次都要发生线程阻塞。

> ReentrantLock 工作原理

`ReentrantLock` 基于 AQS 实现，主要依靠同步状态 `state`、持有锁的线程信息，以及等待队列。

- **首次获取**：锁空闲时，通过 CAS 等方式尝试修改 `state`，成功后记录持有线程。
- **再次获取**：如果当前线程已经持有锁，就增加 `state`，记录重入次数。
- **获取失败**：根据调用的 API，选择排队等待、响应中断、等待超时，或者直接返回失败。
- **释放锁**：减少重入次数，完全释放后唤醒等待线程，使其重新尝试获取。

它默认是非公平锁，可以通过 `new ReentrantLock(true)` 创建公平锁。`lockInterruptibly()` 支持可中断等待，`tryLock(timeout, unit)` 支持超时等待，多个 `Condition` 可以区分不同的等待条件。

> 应用场景的区别

**简单的共享数据保护，可以优先使用 synchronized**。比如对一组字段进行更新，代码块比较短，也没有特殊的等待要求，自动释放锁能减少使用错误。

**需要控制获取锁的过程，可以使用 ReentrantLock**。比如等待锁超过 100 毫秒就放弃、任务取消后结束锁等待，或者生产者和消费者分别等待 `notFull`、`notEmpty` 两个条件。

性能要结合实际的 JDK 版本、竞争程度和临界区耗时来判断，不能直接说 `ReentrantLock` 一定比 `synchronized` 快。

## 除了用synchronized，还有什么方法可以实现线程同步？

- **使用`ReentrantLock`类**：`ReentrantLock`是一个可重入的互斥锁，相比`synchronized`提供了更灵活的锁定和解锁操作。它还支持公平锁和非公平锁，以及可以响应中断的锁获取操作。
- **使用`volatile`关键字**：虽然 `volatile` 不是锁，但它能用于标志位或状态的安全发布，提供可见性和顺序保证。它不能代替对 `i++` 等复合操作的互斥保护。
- **使用`Atomic`类**：Java提供了一系列的原子类，例如`AtomicInteger`、`AtomicLong`、`AtomicReference`等，用于实现对单个变量的原子操作，这些类在实现细节上利用了CAS（Compare-And-Swap）算法，可以用来实现无锁的线程安全。

## synchronized锁静态方法和普通方法区别？

主要区别是**锁的对象不同**：

- **普通同步方法**：锁的是当前对象实例，也就是 `this`。多个线程调用同一个实例的同步方法，会相互排斥；调用不同实例的同步方法，则不会因为这两把实例锁相互阻塞。
- **静态同步方法**：锁的是声明这个方法的类所对应的 `Class` 对象，比如 `Service.class`。访问同一个类的静态同步方法，使用的是同一把锁。

这里最常见的追问是：**同一个类的静态同步方法和普通同步方法，能不能同时执行？**

可以，因为一个锁的是 `Service.class`，另一个锁的是某个 `Service` 实例，是两把不同的锁。除非代码里另外获取了同一把锁，否则不会相互排斥。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/juc/48ea65f0_static-instance-locks.png)

```java
class Service {
    public synchronized void instanceMethod() {
        // 等价于对 this 加锁
    }

    public static synchronized void staticMethod() {
        // 等价于对 Service.class 加锁
    }
}
```

所以，如果静态方法和普通方法都会修改同一份共享数据，不能以为两个方法都加了 `synchronized` 就安全了。**相关操作必须使用同一把锁，才能建立互斥和可见性保证**。

另外，`Class` 对象的唯一性要放在类加载器的上下文里理解，同名类由不同类加载器加载，可以对应不同的 `Class` 对象。

## synchronized和reentrantlock区别？

`synchronized` 和 `ReentrantLock` 都是可重入的互斥锁，都能用于保护共享数据，区别主要有以下几个：

- **使用方式**：`synchronized` 是关键字，进入同步范围时自动加锁，退出时自动释放；`ReentrantLock` 是类，需要显式加锁，并在 `finally` 中解锁。
- **公平性**：`synchronized` 不保证公平；`ReentrantLock` 默认非公平，也可以配置为公平锁。
- **中断和超时**：等待进入 `synchronized` 不能通过中断直接取消；`ReentrantLock` 的 `lockInterruptibly()` 支持中断，`tryLock(timeout, unit)` 支持超时。注意，普通的 `lock()` 不会因为中断就放弃等待。
- **等待通知**：`synchronized` 配合对象的 `wait()`、`notify()`、`notifyAll()`；`ReentrantLock` 可以创建多个 `Condition`，分别管理不同的等待条件。
- **底层实现**：`synchronized` 由 JVM 实现，涉及对象的锁状态和监视器；`ReentrantLock` 基于 AQS，利用同步状态、CAS 和等待队列协调线程。

还有一个细节：**公平 ReentrantLock 的无参 `tryLock()` 仍然可以插队**；带超时的 `tryLock()` 则遵守公平性设置。

选择上，简单互斥可以用 `synchronized`，需要超时、中断或多个条件队列时用 `ReentrantLock`。可中断的锁等待有助于取消任务，但不会自动解决所有死锁，仍然要正确处理中断和锁的释放。

## 怎么理解可重入锁？

可重入锁是指同一个线程在获取了锁之后，可以再次重复获取该锁而不会造成死锁或其他问题。当一个线程持有锁时，如果再次尝试获取该锁，就会成功获取而不会被阻塞。

ReentrantLock实现可重入锁的机制是基于线程持有锁的计数器。

- 当一个线程第一次获取锁时，计数器会加1，表示该线程持有了锁。在此之后，如果同一个线程再次获取锁，计数器会再次加1。每次线程成功获取锁时，都会将计数器加1。
- 当线程释放锁时，计数器会相应地减1。只有当计数器减到0时，锁才会完全释放，其他线程才有机会获取锁。

这种计数器的设计使得同一个线程可以多次获取同一个锁，而不会造成死锁或其他问题。每次获取锁时，计数器加1；每次释放锁时，计数器减1。只有当计数器减到0时，锁才会完全释放。

ReentrantLock通过这种计数器的方式，实现了可重入锁的机制。它允许同一个线程多次获取同一个锁，并且能够正确地处理锁的获取和释放，避免了死锁和其他并发问题。

## synchronized 支持重入吗？如何实现的?

支持。**同一个线程已经持有某个对象的监视器锁，再次进入使用同一把锁的同步代码时，可以直接重入**。

比如下面两个同步方法，锁的都是当前对象 `this`：

```java
class Service {
    public synchronized void outer() {
        inner();
    }

    public synchronized void inner() {
        // 处理业务
    }
}
```

线程执行 `outer()` 时已经拿到 `this` 的锁，调用 `inner()` 时可以继续进入，不会因为自己占着锁就把自己阻塞住。

从语义上，可以理解为 JVM 要记录锁的持有者和重入层数：同一个线程再次进入，就增加重入层数；退出一次，就减少一层；全部退出后，才真正释放锁。

不过，**不同锁实现阶段的底层表示不完全一样**。在 HotSpot 的重量级监视器实现里，可以通过持有者和重入计数来管理；轻量级锁则有自己的重入记录方式，不能说所有阶段都靠 `ObjectMonitor` 的同一个计数器实现。

另外，可重入只解决同一个线程重复获取同一把锁的问题。如果线程 A 持有锁 1 等锁 2，线程 B 持有锁 2 等锁 1，仍然会死锁。

## synchronized锁升级的过程讲一下

这道题要先说明 JDK 版本。**面试里常说的“无锁 → 偏向锁 → 轻量级锁 → 重量级锁”，主要是针对开启偏向锁的早期 HotSpot 实现，比如常见的 JDK 8 场景**。

JDK 15 起，偏向锁默认禁用。较新的 JDK 对轻量级锁也有实现调整，所以不能把这条路径当成所有版本都完全一样的固定流程。

![](https://cdn.xiaolincoding.com/picgo/124556c6bb4e70fe7028b59802b06664.png)

这些优化的主要思路是：**竞争不激烈时，尽量在用户态完成加锁；竞争激烈或者等待时间较长时，再通过监视器管理等待线程**。

> 以传统 HotSpot 实现为例

对象头里的 Mark Word 会保存对象的部分状态信息。在不同锁状态下，它的内容可能不同，比如偏向线程信息、锁记录指针或者监视器指针。

![](https://cdn.xiaolincoding.com/picgo/c57cfd5514e7e6f9fe6dc4c706a9b016.png)

- **无锁状态**：对象还没有被线程锁定。锁是否需要获取、采用哪种方式，要看对象状态、JVM 配置和竞争情况。
- **偏向锁**：针对同一线程反复进入同步块的场景，把偏向线程的信息记录下来，后续这个线程进入时可以减少同步开销。其他线程访问时，可能需要撤销偏向或重新偏向，再根据是否存在竞争采用其他方式。
- **轻量级锁**：传统实现会在线程栈中建立锁记录，通过 CAS 等操作尝试更新对象头。没有竞争时，可以避免线程阻塞；获取失败时，根据具体实现和竞争情况，可能重试或使锁膨胀。
- **重量级锁**：对象关联一个 `ObjectMonitor`，由监视器管理锁的持有者和等待线程。竞争线程可能先自旋尝试，仍无法获得锁时再阻塞，等待后续唤醒。

自旋的目的，是希望持锁线程很快释放锁，从而避免一次阻塞和唤醒。它会占用 CPU，所以并不是自旋越久越好，具体策略由 JVM 实现决定。

![](https://cdn.xiaolincoding.com/picgo/image-20260330225828478.png)

这里有两个容易答错的地方：

第一，**锁不是每次都要按所有阶段走一遍**。比如偏向锁关闭了，就不会经过偏向锁；调用 `wait()` 等操作，也可能触发监视器膨胀。

第二，**“锁只能升级，永远不能降级”说得太绝对**。竞争期间不会为了降低开销随意切换锁状态，但 HotSpot 可以在合适的条件下，对已经空闲的监视器进行 deflation，也就是解除对象与监视器的关联。这个过程不能理解为持锁期间随意降级。

面试时可以先讲传统实现的优化思路，再补充自己使用的 JDK 版本，重点解释为什么要减少无竞争时的开销，以及为什么竞争激烈时需要阻塞等待。

## JVM对Synchornized的优化？

JVM 对 `synchronized` 的优化，主要是减少不必要的加锁，以及降低锁竞争的开销。常见的有下面几种：

- **针对不同竞争情况采用不同加锁方式**：在无竞争或竞争较少时，尽量通过轻量级的操作完成加锁；必要时再膨胀为监视器锁。传统 HotSpot 还使用过偏向锁，但它从 JDK 15 起默认禁用，不能把偏向锁当作所有版本都有的默认优化。
- **锁消除**：JIT 编译器通过逃逸分析等手段，判断某个对象不会被其他线程访问时，可以消除不必要的同步。比如方法内部创建、没有逃逸出去的 `StringBuffer`，相关同步就可能被消除。不过不是所有局部变量都能消除锁，还要看它引用的对象是否逃逸。
- **锁粗化**：对同一把锁连续进行多次加锁、解锁时，JIT 可能把同步范围扩大，减少反复获取和释放的成本。是否进行粗化取决于编译器分析，不能认为代码里出现循环就一定会把锁移到循环外。
- **自适应自旋**：获取锁失败后，先尝试一段时间，避免持锁线程马上释放锁时，等待线程却已经阻塞。JVM 会结合竞争情况调整策略，长时间自旋反而会浪费 CPU。

比如锁消除和锁粗化，看起来一个是“去掉锁”，一个是“扩大锁”，但它们都要在保证程序同步语义的前提下进行。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/juc/7b6de86d_lock-elimination-coarsening.png)

实际开发时，还是应该先减少锁内的耗时操作、避免不必要的共享，再通过性能分析看是否存在锁竞争。不能把性能问题全部寄希望于 JVM 自动优化。

## 介绍一下AQS

AQS 全称是 `AbstractQueuedSynchronizer`，是 Java 用来构建锁和同步器的基础框架。像 `ReentrantLock`、`Semaphore`、`CountDownLatch`，都使用了 AQS。

简单说，**AQS 负责同步状态的管理，以及获取失败后的排队、阻塞和唤醒；具体“怎样才算获取成功”，由它的子类决定**。

![image.png](https://cdn.xiaolincoding.com/picgo/1721809581196-7c09ce04-1429-4810-ade4-bb3098a9303d.png)

它的核心可以分成三部分：

> 同步状态 state

AQS 使用一个 `volatile int` 类型的 `state` 表示同步状态，不同工具里，它的含义不同：

- `ReentrantLock`：表示锁的持有次数，0 表示未被持有，正数表示已经持有及其重入次数。
- `Semaphore`：表示可用许可数量。
- `CountDownLatch`：表示还需要完成多少次倒数。

子类可以通过 `getState()`、`setState()`、`compareAndSetState()` 访问状态。这里要注意，**volatile 保证可见性，但涉及并发竞争的“读取后修改”，仍然需要 CAS 等措施**；`setState()` 本身不是比较并交换。

> 等待队列

获取资源失败后，AQS 会把等待线程组织到一个双向队列里。这个队列借鉴了 CLH 队列的思路，但不是让所有线程一直自旋，而是配合 `LockSupport.park()`、`unpark()` 进行等待和唤醒。

比如线程 A 持有锁，线程 B 获取失败，B 就可能进入队列并等待。A 完全释放锁后，会唤醒后继等待线程，让它重新尝试获取。

**被唤醒不代表直接拿到了锁**，等待线程仍然要再次判断同步状态，并尝试获取资源。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/juc/aac53b86_aqs-wait-wakeup.png)

> 子类实现获取和释放规则

AQS 把通用的排队流程封装起来，子类按需实现以下方法：

- **独占模式**：`tryAcquire()`、`tryRelease()`，比如 `ReentrantLock`。
- **共享模式**：`tryAcquireShared()`、`tryReleaseShared()`，比如 `Semaphore`、`CountDownLatch`。
- **独占持有判断**：`isHeldExclusively()`，用于判断当前线程是否独占同步器，配合条件等待等功能。

独占模式下，通常同一时刻只有一个线程能获取资源；共享模式下，可以根据状态允许多个线程通过。比如信号量有多个许可时，多个线程都能获取成功。

![](https://cdn.xiaolincoding.com/picgo/1720958362111-45aa351b-c338-4eb8-8dad-da5e6f95a3c3.png)

具体类通常在内部定义一个继承 AQS 的 `Sync`，把自己的同步规则写进去，外部再提供 `lock()`、`acquire()`、`await()` 等 API。

![](https://cdn.xiaolincoding.com/picgo/1720958362187-35b5e5ef-04e0-44a6-b5f8-205f43df8847.png)

最后补充一个常见追问：**AQS 有 FIFO 队列，不代表基于 AQS 的锁一定公平**。新来的线程是否需要先检查队列、能不能直接尝试获取资源，取决于子类的实现。`ReentrantLock` 的公平锁和非公平锁，就使用了不同的获取规则。

## CAS 和 AQS 有什么关系？

CAS 和 AQS 不是同一个层次的东西：**CAS 是一种原子更新操作，AQS 是构建锁和同步器的框架**。

CAS 可以理解成“先比较，再更新”：给出预期值和新值，如果当前值等于预期值，就把它更新成新值，否则更新失败。比较和更新作为一个原子操作完成，底层通常由硬件原子指令支持。

AQS 则解决更多问题：同步状态如何管理、获取失败的线程如何排队、什么时候阻塞、释放资源后如何唤醒。CAS 是它实现这些机制时会用到的基础操作。

以 `ReentrantLock` 为例：

1. 锁空闲时，线程尝试通过 CAS 把 `state` 从 0 改为 1，竞争成功后成为锁的持有者。
2. 获取失败时，由 AQS 管理后续的排队和等待，不会让线程无限制地循环 CAS。
3. 持有者释放锁时，减少重入次数，完全释放后再唤醒等待线程。

这里要注意，**AQS 并不是每次修改 state 都必须使用 CAS**。比如独占锁的持有者在重入或释放时，只有自己能修改持有次数，可以使用 `setState()`；而信号量等共享同步器的并发状态更新，则通常需要 CAS。

所以，CAS 负责某一步更新的原子性，AQS 在此基础上组织完整的同步流程。

## 如何用 AQS 实现一个可重入的公平锁？

AQS 实现一个可重入的公平锁的详细步骤：

1. **继承 AbstractQueuedSynchronizer**：创建一个内部类继承自 `AbstractQueuedSynchronizer`，重写 `tryAcquire`、`tryRelease`、`isHeldExclusively` 等方法，这些方法将用于实现锁的获取、释放和判断锁是否被当前线程持有。
2. **实现可重入逻辑**：在 `tryAcquire` 方法中，检查当前线程是否已经持有锁，如果是，则增加锁的持有次数（通过 `state` 变量）；如果不是，尝试使用 CAS操作来获取锁。
3. **实现公平性**：在 `tryAcquire` 方法中，在首次获取锁时，通过 `hasQueuedPredecessors()` 判断当前线程前面是否有排队的等待者，有前驱就不能直接获取；当前持有者重入时则不受这个检查限制。
4. **创建锁的外部类**：创建一个外部类，内部持有 `AbstractQueuedSynchronizer` 的子类对象，并提供 `lock` 和 `unlock` 方法，这些方法将调用 `AbstractQueuedSynchronizer` 子类中的方法。

```java
import java.util.concurrent.locks.AbstractQueuedSynchronizer;
import java.util.concurrent.locks.Condition;

public class FairReentrantLock {

    private static class Sync extends AbstractQueuedSynchronizer {

        // 判断锁是否被当前线程持有
        protected boolean isHeldExclusively() {
            return getExclusiveOwnerThread() == Thread.currentThread();
        }

        // 尝试获取锁
        protected boolean tryAcquire(int acquires) {
            final Thread current = Thread.currentThread();
            int c = getState();
            if (c == 0) {
                // 公平性检查：检查队列中是否有前驱节点, 如果有, 则当前线程不能获取锁
                if (!hasQueuedPredecessors() && compareAndSetState(0, acquires)) {
                    setExclusiveOwnerThread(current);
                    return true;
                }
            } else if (current == getExclusiveOwnerThread()) {
                // 可重入逻辑：如果是当前线程持有锁, 则增加持有次数
                int nextc = c + acquires;
                if (nextc < 0) {
                    throw new Error("Maximum lock count exceeded");
                }
                setState(nextc);
                return true;
            }
            return false;
        }

        // 尝试释放锁
        protected boolean tryRelease(int releases) {
            int c = getState() - releases;
            if (Thread.currentThread()!= getExclusiveOwnerThread()) {
                throw new IllegalMonitorStateException();
            }
            boolean free = false;
            if (c == 0) {
                free = true;
                setExclusiveOwnerThread(null);
            }
            setState(c);
            return free;
        }

        // 提供一个条件变量, 用于实现更复杂的同步需求, 这里只是简单实现
        ConditionObject newCondition() {
            return new ConditionObject();
        }
    }

    private final Sync sync = new Sync();

    // 加锁方法
    public void lock() {
        sync.acquire(1);
    }

    // 解锁方法
    public void unlock() {
        sync.release(1);
    }

    // 判断当前线程是否持有锁
    public boolean isHeldByCurrentThread() {
        return sync.isHeldExclusively();
    }

    // 提供一个条件变量, 用于实现更复杂的同步需求, 这里只是简单实现
    public Condition newCondition() {
        return sync.newCondition();
    }
}
```

代码解释：

**内部类 Sync**：

- `isHeldExclusively`：使用 `getExclusiveOwnerThread` 方法检查当前锁是否被当前线程持有。
- `tryAcquire`：
  - 首先获取当前锁的状态 `c`。
  - 如果 `c` 为 0，表示锁未被持有，此时进行公平性检查，通过 `hasQueuedPredecessors` 检查是否有前驱节点在等待队列中。如果没有，使用 `compareAndSetState` 尝试将状态设置为 `acquires`（通常为 1），并设置当前线程为锁的持有线程。
  - 如果 `c` 不为 0，说明锁已被持有，检查是否为当前线程持有。如果是，增加锁的持有次数（可重入），但要防止溢出。
- `tryRelease`：
  - 先将状态减 `releases`（通常为 1）。
  - 检查当前线程是否为锁的持有线程，如果不是，抛出异常。
  - 如果状态减为 0，说明锁被完全释放，将持有线程设为 `null`。
- `newCondition`：创建一个 `ConditionObject` 用于更复杂的同步操作，如等待 / 通知机制。

**外部类 FairReentrantLock**：

- `lock` 方法：调用 `sync.acquire(1)` 尝试获取锁。
- `unlock` 方法：调用 `sync.release(1)` 释放锁。
- `isHeldByCurrentThread` 方法：调用 `sync.isHeldExclusively` 判断锁是否被当前线程持有。
- `newCondition` 方法：调用 `sync.newCondition` 提供条件变量。

## Threadlocal作用，原理，具体里面存的key value是啥，会有什么问题，如何解决?

`ThreadLocal` 是 Java 提供的线程局部变量工具。简单说，就是**同一个 ThreadLocal，在不同线程里可以存不同的值，各个线程访问的是自己的那一份**。

比如处理用户请求时，可以把当前用户信息放进 `ThreadLocal`，这样同一个线程里的业务方法就能直接获取，不用每层方法都传一遍参数。

![](https://cdn.xiaolincoding.com/picgo/1719982991053-c983c4b8-7c5f-4e2d-a90d-5b42ebd533d5.png)

> ThreadLocal 的原理

它的底层依赖 `ThreadLocalMap`，但这里有个容易搞反的地方：**不是 ThreadLocal 对象里存着所有线程的数据，而是每个 Thread 对象里有自己的 ThreadLocalMap**。

这个 Map 内部维护了一个 Entry 数组，每个 Entry 存一组 key、value：

- **key**：对 `ThreadLocal` 对象的弱引用。
- **value**：当前线程存进去的值，是强引用。

所以，两个线程即使使用同一个 `ThreadLocal` 对象，访问的也是各自线程里的 Map，数据就隔离开了。

调用 `set()` 时，会找到当前线程的 `ThreadLocalMap`，把这个 `ThreadLocal` 和对应的值存进去。

调用 `get()` 时，也是在当前线程的 Map 里查找。如果还没有对应的条目，就调用 `initialValue()` 获取初始值并保存；默认初始值是 `null`，也可以通过 `withInitial()` 指定。

调用 `remove()` 时，则会移除当前线程里对应的条目。

不过要注意，**ThreadLocal 隔离的是变量的存储，不会自动复制对象**。如果两个线程都把同一个可变对象放进去，它们操作的还是同一个对象，仍然可能出现线程安全问题。

> 可能存在的问题

首先是**内存泄漏**。

前面说了，key 是弱引用，value 是强引用。如果外部不再持有这个 `ThreadLocal` 的强引用，它就可能被 GC 回收，Entry 的 key 变成 `null`。

但 key 被回收，不代表 value 也会一起被回收。只要线程还活着，就可能存在下面这条引用链：

```text
Thread → ThreadLocalMap → Entry → value
```

这样，已经不再使用的 value 仍然占着内存。在线程池里尤其要注意，因为工作线程通常会存活很长时间。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/juc/e87ebd11_threadlocal-stale-entry.png)

`ThreadLocalMap` 会在部分 `get()`、`set()`、`remove()` 操作中清理失效条目，但**不能保证下一次操作就把所有 key 为 null 的条目清理干净**，所以不能依赖它自动兜底。

而且，即使 key 没有被回收，比如 `ThreadLocal` 定义成了静态变量，忘记清理也可能让已经用完的数据长期留在线程里。

其次是**线程复用导致的数据串用**。

比如线程池里的线程处理完用户 A 的请求，没有清理用户信息。随后这个线程处理用户 B 的请求，如果新请求没有正确设置上下文，就可能读到用户 A 的数据。

所以使用时，应该把清理放在 `finally` 里：

```java
private static final ThreadLocal<String> USER_CONTEXT =
        new ThreadLocal<>();

public void handleRequest(String userId) {
    try {
        USER_CONTEXT.set(userId);
        // 处理业务，同一个线程内可以获取用户信息
    } finally {
        USER_CONTEXT.remove();
    }
}
```

这样无论业务成功还是抛出异常，都会执行清理。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/juc/a9fe3501_threadlocal-thread-reuse.png)

另外，**普通 ThreadLocal 不会自动把数据传给异步任务**。如果把任务提交到线程池，任务执行在线程池的工作线程里，不能直接拿到提交任务的线程中的值。需要在提交前取出数据，再通过参数等方式显式传过去。

## 悲观锁和乐观锁的区别？

- 乐观锁： 就像它的名字一样，对于并发间操作产生的线程安全问题持乐观状态，乐观锁认为竞争不总 是会发生，因此它不需要持有锁，将比较-替换这两个动作作为一个原子操作尝试去修改内存中的变量，如果失败则表示发生冲突，那么就应该有相应的重试逻辑。
- 悲观锁： 还是像它的名字一样，对于并发间操作产生的线程安全问题持悲观状态，悲观锁认为竞争总 是会发生，因此每次对某资源进行操作时，都会持有一个独占的锁，就像 synchronized，不管三七二十一，直接上了锁就操作资源了。

## Java中想实现一个乐观锁，都有哪些方式？

1. **CAS（Compare and Swap）操作：** CAS 是乐观锁的基础。Java 提供了 java.util.concurrent.atomic 包，包含各种原子变量类（如 AtomicInteger、AtomicLong），这些类使用 CAS 操作实现了线程安全的原子操作，可以用来实现乐观锁。
2. **版本号控制**：增加一个版本号字段记录数据更新时候的版本，每次更新时递增版本号。在更新数据时，同时比较版本号，若当前版本号和更新前获取的版本号一致，则更新成功，否则失败。
3. **时间戳**：把读取数据时的更新时间作为预期值，更新时原子地检查当前时间戳是否仍与预期值相同，相同才执行更新并修改时间戳。时间戳精度不足或发生重复时，可能漏掉变化，因此需要可靠的更新标识，很多场景直接使用递增版本号更合适。

## CAS 有什么缺点？

CAS 常见的问题主要有三个：

- **ABA 问题**：线程读到 A，准备更新时发现还是 A，但中间可能已经被改成 B，再改回 A。CAS 只比较当前值，发现不了这段变化。如果业务关心状态是否经历过修改，可以把版本号一起比较，比如使用 `AtomicStampedReference`。并不是所有场景都会受到 ABA 影响，要看中间的变化是否会破坏业务判断。
- **竞争激烈时重试成本高**：CAS 本身只是一次尝试，是很多基于 CAS 的算法在失败后循环重试。大量线程同时更新一个变量时，可能反复失败，消耗 CPU，并产生缓存一致性开销。可以根据场景使用锁，或者像 `LongAdder` 一样分散计数竞争。
- **不能直接保护多个独立变量的整体操作**：比如同时扣减余额、增加积分，分别对两个变量做 CAS，不能保证这两个步骤整体原子。如果要一起更新，可以使用同一把锁，或者把多个字段放进不可变对象，通过 `AtomicReference` 原子替换整个对象引用。

这里要注意，**AtomicReference 保证的是引用更新的原子性，不是对象内部所有字段修改的原子性**。如果还在原地修改它引用的可变对象，仍然需要考虑并发安全。

## 为什么不能所有的锁都用CAS？

因为 CAS 只能完成一次原子比较和更新，**它不会自动提供阻塞等待、超时、中断响应，也不会自动保证多个操作组成的业务逻辑是原子的**。

比如一个临界区要调用远程接口，可能执行几百毫秒。如果其他线程一直循环 CAS 等它完成，就会白白占用 CPU。这时候把等待线程阻塞起来，通常更合适。

再比如，要同时修改多个共享字段，还要保证它们之间的约束，只对某一个字段做 CAS 并不能完成这个保护。

所以 CAS 和锁往往是配合使用的。像 `ReentrantLock`，获取锁时会用 CAS，竞争失败后再由 AQS 排队等待；不是必须在“只用 CAS”和“只用阻塞”之间二选一。

实际选择时，短小的单变量更新可以用原子类，复杂的互斥逻辑可以用锁。竞争程度和临界区耗时，也会影响最终性能。

## CAS 有什么问题，Java是怎么解决的？

面试里最常追问的是 **ABA 问题**：线程读取到的值是 A，准备更新时发现仍然是 A，但中间已经发生过 A → B → A 的变化。

比如无锁链表的节点引用回到了原来的节点，但节点之间的关系已经改变，仅比较引用就可能做出错误判断。

Java 可以使用 `AtomicStampedReference`，把对象引用和版本号作为一组状态一起比较、一起更新。只要每次相关修改都同步更新版本号，即使引用回到了 A，也能发现版本已经变化。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/juc/bedf098f_aba-stamped-reference.png)

```java
import java.util.concurrent.atomic.AtomicStampedReference;

class AbaExample {
    public static void main(String[] args) {
        Object a = new Object();
        Object b = new Object();
        Object c = new Object();
        AtomicStampedReference<Object> ref =
                new AtomicStampedReference<>(a, 0);

        int[] stamp = new int[1];
        Object expected = ref.get(stamp);
        int expectedStamp = stamp[0];

        // 模拟其他线程把 A 改成 B，再改回 A
        ref.compareAndSet(a, b, 0, 1);
        ref.compareAndSet(b, a, 1, 2);

        // 引用相同，但版本号不匹配，更新失败
        boolean success = ref.compareAndSet(
                expected, c, expectedStamp, expectedStamp + 1);
        System.out.println(success); // false
    }
}
```

这里有两个细节：首先，最好通过 `get(int[])` 一起取得引用和版本号，避免分两次读取到不对应的状态；其次，**它比较的是对象引用是否相同，而不是调用 equals() 比较内容**。

`AtomicMarkableReference` 则配合一个布尔标记，适合表示“是否删除”等状态，但布尔标记不能像版本号一样记录多次变化，不能直接等同于通用的 ABA 解决方案。

## AtomicLong 和 LongAdder 有什么区别？

两者都能用于并发计数，但**AtomicLong 维护一个原子值，LongAdder 则通过分散更新来减少高竞争下的冲突**。

`AtomicLong` 的自增等操作集中更新同一个值，多个线程同时修改时，需要竞争同一个更新位置。它提供 `incrementAndGet()`、`compareAndSet()` 等方法，可以获得一次原子操作对应的结果。

`LongAdder` 则在竞争发生时，把更新分散到多个 Cell 上，最后读取时再把基础值和各个 Cell 加起来。这样可以减少大家反复争抢同一个位置的情况，适合访问次数、调用次数等统计场景。

```java
LongAdder requestCount = new LongAdder();
requestCount.increment();
long count = requestCount.sum();
```

不过，**sum() 不是并发更新期间的原子快照**。它汇总不同位置时，其他线程还可能继续增加计数，所以不能拿这个结果来完成严格的“检查额度后再扣减”。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/juc/1895d59d_atomiclong-longadder.png)

选择上，统计高并发事件次数，可以考虑 `LongAdder`；如果要生成递增序号、执行 CAS 状态转换，或者要求一次操作返回精确的原子更新结果，就使用 `AtomicLong`。

`LongAdder` 也会占用更多空间，低竞争时不一定有明显收益。

## voliatle关键字有什么作用？

`volatile` 主要有两个作用：**保证可见性，以及提供特定的顺序保证**，但它不提供互斥，不能把复合操作变成原子操作。

> 保证可见性

一个线程对 volatile 变量的写，happens-before 后续对这个变量的读。读线程不只是能看到这个标志本身的变化，还能看到写线程在这次 volatile 写之前完成的相关修改。

比如下面的代码，假设 `publish()` 由一个线程执行，`read()` 由另一个线程执行，发布后不再修改 `value`：

```java
private int value = 0;
private volatile boolean ready = false;

public void publish() {
    value = 42;
    ready = true;
}

public void read() {
    if (ready) {
        System.out.println(value); // 读到 ready 为 true 时，value 是 42
    }
}
```

虽然 `value` 没有加 volatile，但它的写入发生在 `ready = true` 之前。读线程观察到这次 `ready` 的写入后，也能看到前面的 `value` 修改。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/juc/332f6c3a_volatile-safe-publication.png)

> 限制重排序

编译器和处理器不能进行破坏 volatile 内存语义的重排序。比如上面的数据写入，不能以让读线程看到 `ready` 已经是 `true`、`value` 却仍然是 0 的方式被观察到。

底层通常通过编译器约束、内存屏障和处理器的缓存一致性机制来实现。面试里提到 `StoreStore`、`StoreLoad`、`LoadLoad`、`LoadStore` 时，可以把它们理解为限制不同读写操作排序的屏障类型，但具体指令和屏障组合取决于处理器架构、JVM 实现及优化。

**不能简单理解成 volatile 读写完全绕过 CPU 缓存，也不能说它禁止所有指令重排序**。

它适合停止标志、状态发布，以及双重检查单例中的安全发布。对于 `count++` 这种“读取、计算、写回”的操作，仍然需要原子类或锁。

## 指令重排序的原理是什么？

在执行程序时，为了提高性能，处理器和编译器常常会对指令进行重排序，但是重排序要满足下面 2 个条件才能进行：

- 在单线程环境下不能改变程序运行的结果
- 存在数据依赖关系的不允许重排序。

所以重排序不会对单线程有影响，只会破坏多线程的执行语义。

我们看这个例子，A和C之间存在数据依赖关系，同时B和C之间也存在数据依赖关系。因此在最终执行的指令序列中，C不能被重排序到A和B的前面，如果C排到A和B的前面，那么程序的结果将会被改变。但A和B之间没有数据依赖关系，编译器和处理器可以重排序A和B之间的执行顺序。

![](https://cdn.xiaolincoding.com/picgo/1713773281425-83a5fe56-d964-4be5-8e55-9d81efee9285.png)

## volatile可以保证线程安全吗？

要看具体的操作。**volatile 能保证可见性和特定的顺序关系，但不提供互斥，所以不能保证任意使用方式都线程安全**。

比如一个线程设置 `volatile boolean stopped`，其他线程只读取这个标志来判断是否退出，这种场景可以使用 volatile。

但如果多个线程同时对 `volatile int count` 执行 `count++`，就不安全。因为它仍然要经历读取、加 1、写回，两个线程可能读到同一个值，最后丢失一次更新。

```java
private volatile int count = 0;

public void increment() {
    count++; // volatile 不能保证这整个操作的原子性
}
```

这个场景可以改用 `AtomicInteger.incrementAndGet()`，或者把整个操作放在同一把锁的保护下。

还有一种容易忽略的情况：**volatile 修饰对象引用，不代表对象内部所有字段都自动变成线程安全的**。比如 `volatile List<String>` 可以用于发布一个新的列表引用，但多个线程同时对同一个 `ArrayList` 调用 `add()`，仍然不安全。

所以要判断的不是“有没有加 volatile”，而是业务是否需要原子更新、是否存在多个字段之间的约束，以及发布后的对象是否还会被并发修改。

## volatile和sychronized比较？

两者都能用于线程之间的可见性和顺序控制，但**synchronized 还提供互斥，volatile 不提供**。

| 对比项 | volatile | synchronized |
| --- | --- | --- |
| 使用范围 | 修饰字段 | 修饰方法或代码块 |
| 可见性 | volatile 写与后续读建立 happens-before | 同一把锁的解锁与后续加锁建立 happens-before |
| 复合操作 | 不能保证 `i++` 等操作整体原子 | 可以保护整个临界区，相关访问要使用同一把锁 |
| 是否阻塞 | 不会像互斥锁一样排队等待锁 | 存在竞争时，可能自旋或阻塞 |
| 常见用途 | 标志位、状态发布 | 多个步骤或多个字段的互斥更新 |

比如只是通知线程“任务该停止了”，可以使用 volatile 标志；如果要判断余额够不够，再扣减余额，就需要把判断和修改作为一个整体保护，不能只给余额加 volatile。

开销上，volatile 通常比获取互斥锁更轻，但它提供的能力也更少。选择时先看正确性要求，不能为了减少开销，把需要互斥的操作直接换成 volatile。

## 什么是公平锁和非公平锁？

公平锁和非公平锁，主要区别在于**新来的线程是否需要尊重已经排队等待的线程**。

- **公平锁**：获取锁时，通常会检查前面是否还有等待者，优先让等待时间更长的线程获取，减少插队和长期等待。比如 `new ReentrantLock(true)`。
- **非公平锁**：允许新来的线程先尝试获取锁，获取失败后再排队。这样可能出现后来的线程先拿到锁，但通常能减少交接期间的空闲，提高吞吐量。`ReentrantLock` 默认就是非公平锁。

举个例子，线程 A 刚释放锁，队列里的线程 B 正准备被唤醒，这时新来的线程 C 也想获取锁。公平锁通常会让 C 尊重 B 的排队位置；非公平锁则允许 C 先尝试获取。

不过，**公平不代表所有线程严格按调用方法的时间执行，也不代表操作系统的线程调度公平**。持有锁的线程可以重入，无参 `tryLock()` 也可以绕过公平性设置。

实际选择上，优先考虑吞吐量时通常使用非公平锁；如果更关心等待时间的稳定性，可以考虑公平锁，并结合业务压测评估代价。

## 非公平锁吞吐量为什么比公平锁大？

非公平锁通常吞吐量更高，主要是因为**允许正在运行的线程直接尝试获取锁，减少等待线程交接期间的空档**。

比如线程 A 刚释放锁，公平锁需要让排队靠前的线程 B 获得机会。但 B 可能还没有被操作系统调度起来，这段时间锁虽然空闲，其他线程也不能随意插队。

非公平锁则允许这时正在运行的线程 C 直接尝试获取。如果 C 成功，就能立刻开始工作，减少一次等待和调度带来的延迟；某些场景下，还能更好地利用当前线程相关的缓存。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/juc/4705de6f_fair-nonfair-handoff.png)

不过，这不是说公平锁每次都要阻塞，也不是非公平锁没有阻塞。**两者获取失败时都可能排队等待，主要区别在于是否允许插队**。

而且“非公平一定更快”也不成立，最终要看临界区长度、竞争程度和线程调度。它的代价是等待时间可能更不稳定，个别线程可能长时间拿不到锁。

## Synchronized是公平锁吗？

`synchronized` **不保证公平性**。已经等待很久的线程，不一定比新来的线程先获得锁，程序不能依赖它按照申请顺序执行。

`ReentrantLock` 也不是默认公平，它有两种模式：

```java
ReentrantLock nonfairLock = new ReentrantLock(); // 默认非公平
ReentrantLock fairLock = new ReentrantLock(true); // 公平
```

如果面试里被追问到公平性，还可以补充：即使配置了公平 `ReentrantLock`，无参 `tryLock()` 仍然可以直接尝试获取锁，不遵守排队顺序。

## ReentrantLock是怎么实现公平锁的？

核心是在首次获取锁时，检查当前线程前面是否存在排队的等待者。下面以 JDK 8 的相关获取逻辑为例，较新版本的具体源码组织可能不同：

```java
protected final boolean tryAcquire(int acquires) {

    final Thread current = Thread.currentThread();
    int c = getState();

    if (c == 0) {

        if (!hasQueuedPredecessors() && //这里判断了 hasQueuedPredecessors()
                compareAndSetState(0, acquires)) {
            
            setExclusiveOwnerThread(current);
            
            return true;
        }

    } else if (current == getExclusiveOwnerThread()) {

        int nextc = c + acquires;

        if (nextc < 0) {
            throw new Error("Maximum lock count exceeded");
        }
        setState(nextc);
        return true;

    }
    return false;
}
```

非公平锁的锁获取源码如下：

```java
final boolean nonfairTryAcquire(int acquires) {

    final Thread current = Thread.currentThread();
    int c = getState();

    if (c == 0) {

        if (compareAndSetState(0, acquires)) { //这里没有判断      hasQueuedPredecessors()

            setExclusiveOwnerThread(current);

            return true;

        }

    }

    else if (current == getExclusiveOwnerThread()) {

        int nextc = c + acquires;

        if (nextc < 0) // overflow

        throw new Error("Maximum lock count exceeded");

        setState(nextc);

        return true;

    }

    return false;

}
```

从这两段获取逻辑可以看出，公平锁在锁空闲时多了 `hasQueuedPredecessors()` 检查：当前线程前面没有排队的等待者，才尝试 CAS 获取。这里不是判断整个队列是否为空，当前线程自己可能已经位于队列的最前面。

这也就是公平锁和非公平锁的核心区别：公平锁尊重当前线程之前的等待者；对于非公平锁而言，无论是否已经有线程在排队，都会尝试获取一下锁，获取不到的话，再去排队。这里有一个特例需要我们注意，针对 tryLock() 方法，它不遵守设定的公平原则。

例如，当有线程执行 tryLock() 方法的时候，一旦有线程释放了锁，那么这个正在 tryLock 的线程就能获取到锁，即使设置的是公平锁模式，即使在它之前已经有其他正在等待队列中等待的线程，简单地说就是 tryLock 可以插队。

看它的源码就会发现：

```java
public boolean tryLock() {

    return sync.nonfairTryAcquire(1);

}
```

这里调用的就是 nonfairTryAcquire()，表明了是不公平的，和锁本身是否是公平锁无关。带超时的 `tryLock(timeout, unit)` 则遵守公平性设置。公平锁减少插队，但不保证所有线程严格按照调用方法的时间执行。

非公平锁加锁时不考虑排队等待情况，直接尝试获取锁，所以存在后申请却先获得锁的情况，但由此也提高了整体的效率。

## 什么情况会产生死锁问题？如何解决？

死锁只有**同时满足**以下四个条件才会发生：

- 互斥条件：互斥条件是指**多个线程不能同时使用同一个资源**。
- 持有并等待条件：持有并等待条件是指，当线程 A 已经持有了资源 1，又想申请资源 2，而资源 2 已经被线程 C 持有了，所以线程 A 就会处于等待状态，但是**线程 A 在等待资源 2 的同时并不会释放自己已经持有的资源 1**。
- 不可剥夺条件：不可剥夺条件是指，当线程已经持有了资源 ，**在自己使用完之前不能被其他线程获取**，线程 B 如果也想使用此资源，则只能在线程 A 使用完并释放后才能获取。
- 环路等待条件：环路等待条件指的是，在死锁发生的时候，**多个线程之间的资源等待关系构成了环形链**。

例如，线程 A 持有资源 R1 并试图获取资源 R2，而线程 B 持有资源 R2 并试图获取资源 R1，此时两个线程相互等待对方释放资源，从而导致死锁。

```java
public class DeadlockExample {
    private static final Object resource1 = new Object();
    private static final Object resource2 = new Object();

    public static void main(String[] args) {
        Thread threadA = new Thread(() -> {
            synchronized (resource1) {
                System.out.println("Thread A acquired resource1");
                try {
                    Thread.sleep(100);
                } catch (InterruptedException e) {
                    e.printStackTrace();
                }
                synchronized (resource2) {
                    System.out.println("Thread A acquired resource2");
                }
            }
        });

        Thread threadB = new Thread(() -> {
            synchronized (resource2) {
                System.out.println("Thread B acquired resource2");
                try {
                    Thread.sleep(100);
                } catch (InterruptedException e) {
                    e.printStackTrace();
                }
                synchronized (resource1) {
                    System.out.println("Thread B acquired resource1");
                }
            }
        });

        threadA.start();
        threadB.start();
    }
}
```

避免死锁问题就只需要破环其中一个条件就可以，最常见的并且可行的就是**使用资源有序分配法，来破环环路等待条件**。

那什么是资源有序分配法呢？线程 A 和 线程 B 获取资源的顺序要一样，当线程 A 是先尝试获取资源 A，然后尝试获取资源 B 的时候，线程 B 同样也是先尝试获取资源 A，然后尝试获取资源 B。也就是说，线程 A 和 线程 B 总是以相同的顺序申请自己想要的资源。

![null](https://cdn.xiaolincoding.com/picgo/1737006711792-cd31cdf7-f5e3-4091-8fb7-bde2d5f117bc.webp)

如果线上已经出现线程一直等待，可以先用 jcmd  Thread.print -l 或 jstack -l  查看线程栈，检查哪些线程持有锁、又在等待哪一把锁。工具能识别不少监视器或可拥有同步器的锁死锁，但不能保证识别所有业务层面的互相等待。

除了统一加锁顺序，也可以用带超时的 tryLock()，在获取失败时释放已经持有的锁并结束或有限重试。不要在持锁期间做长时间的远程调用，也不要认为给线程发送 interrupt 就一定能解除 synchronized 的锁等待。
