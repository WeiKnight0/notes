---
title: Java 并发编程：线程池
date: 2026-10-04
lang: zh-cn
parent: Interview/Java/
---

> 原文来源：[小林coding — Java 并发编程面试题（线程池）](https://www.xiaolincoding.com/interview/juc.html)

## **线程池怎么使用？**

线程池的核心作用是复用线程、控制并发数，避免频繁创建销毁线程带来的性能开销。

首先最常用的是通过 Executors 工具类快速创建线程池，适合简单场景，不用手动配置复杂参数。比如需要一个固定线程数的线程池，处理一批异步任务：

```java
// 创建固定3个线程的线程池
ExecutorService fixedThreadPool = Executors.newFixedThreadPool(3);

// 提交Runnable任务 无返回值
for (int i = 0; i < 5; i++) {
    int taskNum = i;
    fixedThreadPool.submit(() -> {
        System.out.println("当前线程 " + Thread.currentThread().getName() + " 处理任务 " + taskNum);
        try {
            Thread.sleep(1000); // 模拟任务执行耗时
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    });
}

// 提交Callable任务 有返回值
Future<Integer> future = fixedThreadPool.submit(() -> {
    Thread.sleep(500);
    return 100 + 200; // 任务返回结果
});

// 获取Callable任务的返回值 会阻塞直到任务完成
try {
    Integer result = future.get();
    System.out.println("任务返回结果: " + result);
} catch (Exception e) {
    e.printStackTrace();
}

// 任务执行完后关闭线程池 避免资源泄露
fixedThreadPool.shutdown();
```

不过 Executors 创建的线程池有潜在问题，比如 newCachedThreadPool 可能创建大量线程导致 OOM，newScheduledThreadPool 的 `maximumPoolSize` 为 `Integer.MAX_VALUE` 且内部使用无界的 `DelayedWorkQueue`，任务堆积时可能导致 OOM，所以复杂业务场景更推荐用 ThreadPoolExecutor 手动配置，能精准控制线程池行为。

手动创建 ThreadPoolExecutor 需要指定 7 个核心参数，理解这些参数才能用好。比如创建一个适合处理 IO 密集型任务的线程池（这里以 CPU 核心数的 2 倍作为示例起点，实际要结合等待时间、下游容量和压测调整）：

```java
// 获取CPU核心数 用于合理设置线程数
int corePoolSize = Runtime.getRuntime().availableProcessors() * 2;

// 手动配置线程池
ThreadPoolExecutor threadPool = new ThreadPoolExecutor(
    corePoolSize, // 核心线程数 默认按需创建，空闲时通常保留
    corePoolSize * 2, // 最大线程数 线程池能容纳的最多线程数
    60L, // 空闲线程存活时间 超过核心线程数的空闲线程 多久后销毁
    TimeUnit.SECONDS, // 存活时间单位
    new ArrayBlockingQueue<>(100), // 任务阻塞队列 核心线程忙时 新任务存这里
    Executors.defaultThreadFactory(), // 线程创建工厂 用于设置线程名 优先级等
    new ThreadPoolExecutor.AbortPolicy() // 拒绝策略 队列满且线程数达最大时 如何处理新任务
);

// 提交任务的两种方式和之前一致 这里用 execute 提交 Runnable（无 Future 返回值，执行异常需要在任务中或异常处理器中记录）
threadPool.execute(() -> {
    System.out.println("IO任务执行中 " + Thread.currentThread().getName());
    // 模拟IO操作 比如数据库查询 网络请求
});

// 发起有序关闭 shutdown 本身不等待任务完成
threadPool.shutdown();
// 若需尝试尽快停止，可调用 shutdownNow 请求中断，并返回队列中的未执行任务
// List<Runnable> unExecutedTasks = threadPool.shutdownNow();
```

这里要注意几个关键细节：比如拒绝策略有四种，除了默认的 AbortPolicy（直接抛异常），还有 CallerRunsPolicy（让提交任务的线程自己执行，减慢提交速度）、DiscardPolicy（直接丢弃新任务）、DiscardOldestPolicy（丢弃队列里最旧的任务，再提交新任务），要根据业务选择，比如核心业务不能丢任务，就别用 Discard 相关策略。

另外，提交任务时，submit 和 execute 的区别在于 submit 能提交 Callable 有返回值，还能通过 Future 捕获任务执行中的异常，而 execute 只能提交 Runnable，未捕获的执行异常通常在工作线程中传播，并非直接抛给提交任务的线程，比如：

```java
// 以下是独立示例，使用一个尚未关闭的线程池
ExecutorService examplePool = Executors.newSingleThreadExecutor();
Future<?> future = examplePool.submit(() -> {
    int i = 1 / 0; // 模拟异常
});
try {
    future.get();
} catch (ExecutionException e) {
    System.out.println("任务执行异常: " + e.getCause()); // 捕获到算术异常
} catch (InterruptedException e) {
    Thread.currentThread().interrupt();
} finally {
    examplePool.shutdown();
}
```

还有线程池的使用原则：不能创建后不关闭，否则会导致线程泄露，JVM 无法退出；任务队列的容量要合理设置，太大可能导致内存溢出，太小容易触发拒绝策略；线程数要根据任务类型调整，CPU 密集型任务（比如复杂计算）线程数不宜过多，一般和 CPU 核心数相当，避免线程切换开销，IO 密集型任务可以多设些线程，因为线程大部分时间在等待 IO 完成。

## 介绍一下线程池的工作原理

线程池的核心作用是**复用线程、控制并发数量**。任务来了以后，交给工作线程执行；执行完之后，线程继续处理下一个任务，减少反复创建和销毁线程的开销。

![](https://cdn.xiaolincoding.com/picgo/1719389039034-0de42388-4ec6-44a6-9583-5d018e5cb4f3.png)

以 `ThreadPoolExecutor` 为例，理解它的工作原理，主要看三个参数：**核心线程数、最大线程数、任务队列**。

提交一个任务时，处理流程如下：

1. **当前线程数小于核心线程数**，创建一个工作线程来执行新任务。
2. **当前线程数达到核心线程数**，尝试把新任务放进任务队列，等待工作线程领取。
3. **任务无法入队**，尝试继续创建工作线程，但线程总数不能超过最大线程数。
4. **任务无法入队，也无法继续创建线程**，执行拒绝策略。

这里最容易答错的地方是：**达到核心线程数之后，会先尝试入队，而不是直接把线程数增加到最大线程数**。

举个例子，假设核心线程数是 2，最大线程数是 4，队列容量是 3。现在连续提交 8 个任务，并且提交过程中，前面的任务都还没有执行完：

- 第 1、2 个任务：分别创建线程执行。
- 第 3、4、5 个任务：进入任务队列。
- 第 6、7 个任务：队列已经满了，分别创建新的工作线程执行，线程总数达到 4。
- 第 8 个任务：队列满了，线程数也达到上限，执行拒绝策略。

这也说明，**线程池不一定按照提交顺序执行任务**。上面第 6、7 个任务可能比队列里的第 3、4、5 个任务更早开始执行，因为新创建的线程会直接执行触发它创建的任务。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/juc/508fb8f1_threadpool-task-distribution.png)

> 工作线程执行完任务后，会做什么？

工作线程执行完一个任务后，会继续从任务队列中获取任务。

如果队列为空，线程就等待新任务。默认情况下，超过核心线程数的空闲线程，等待时间超过 `keepAliveTime` 后会被回收；核心线程通常会保留。

如果开启了 `allowCoreThreadTimeOut(true)`，核心线程也可以因为空闲超时被回收。

另外，核心线程默认也是按需创建的，**不是创建线程池时就把所有核心线程都启动起来**。如果需要提前创建，可以调用 `prestartAllCoreThreads()`。

> 任务队列会怎样影响线程池的行为？

这个问题经常和线程池原理一起追问：

- **有界队列**：能限制积压任务的数量。队列满了以后，才会尝试增加线程，达到最大线程数后再拒绝任务。
- **无界队列**：任务通常能一直入队，因此线程数一般不会因为任务积压而增长到核心线程数以上。即使最大线程数设得很大，也通常发挥不了作用，反而要注意任务堆积带来的内存压力。
- **SynchronousQueue**：不存储任务，需要直接把任务交给接收它的工作线程。如果无法交接，就尝试创建新线程；无法创建时执行拒绝策略。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/juc/13612ec3_threadpool-queue-behavior.png)

还有一点，**触发拒绝策略不只是因为线程数和队列都满了**。线程池关闭后再提交新任务，也会触发拒绝策略。

## 线程池的参数有哪些？

`ThreadPoolExecutor` 常用的完整构造方法有 7 个参数：

![](https://cdn.xiaolincoding.com/picgo/1719104064073-534db922-6f8c-416c-9d56-6f2a5892896d.webp)

- **corePoolSize**：核心线程数。默认按需创建，当前工作线程数小于它时，提交任务通常会创建新线程，即使已有线程处于空闲状态。默认情况下，空闲回收不会让线程数降到它以下；开启核心线程超时后则可以继续回收。
- **maximumPoolSize**：最大工作线程总数，包括核心线程和非核心线程。达到核心线程数后，会先尝试入队，入队失败才尝试创建更多线程。

![](https://cdn.xiaolincoding.com/picgo/image-20260403154613469.png)

- **keepAliveTime**：空闲线程等待新任务的最长时间。默认用于超过核心线程数的部分，开启 `allowCoreThreadTimeOut(true)` 后也适用于核心线程，此时必须设置大于 0 的存活时间。
- **unit**：`keepAliveTime` 的时间单位，比如秒、毫秒。
- **workQueue**：保存等待执行任务的阻塞队列。它的类型和容量会影响排队、扩容和拒绝行为，不能只根据“有没有空闲线程”来理解任务是否入队。
- **threadFactory**：线程创建工厂。可以设置有意义的线程名、异常处理器等，方便排查问题。
- **handler**：拒绝策略。当线程池关闭，或者无法接收新任务时，决定是抛异常、让调用者执行，还是丢弃任务等。

参数之间不是互相独立的。**比如使用无界队列时，任务通常会持续入队，maximumPoolSize 设得再大，也通常不会因为任务积压而扩容**。

另外，构造时需要满足 `corePoolSize >= 0`、`maximumPoolSize > 0`、最大线程数不小于核心线程数，空闲存活时间不能为负。配置时要把线程数、队列容量和拒绝策略放在一起考虑。

## 线程池工作队列满了有哪些拒接策略？

先说明一点：**队列满了，不一定马上拒绝任务**。如果线程数还没达到 `maximumPoolSize`，线程池会先尝试创建新的工作线程；无法继续接收任务时才执行拒绝策略。线程池关闭后提交任务，也会触发拒绝策略。

`ThreadPoolExecutor` 内置了四种策略：

- **AbortPolicy**：默认策略，直接抛出 `RejectedExecutionException`。适合需要让调用方明确知道提交失败的场景，调用方可以返回错误、降级或者安排后续重试。
- **CallerRunsPolicy**：线程池没有关闭时，由提交任务的线程自己执行任务，让提交方慢下来。注意是“提交任务的线程”，不一定是主线程；线程池已经关闭时，则丢弃任务。
- **DiscardPolicy**：直接丢弃新任务，不抛异常。只适合业务明确允许丢失的任务，否则容易造成结果缺失又不好排查。
- **DiscardOldestPolicy**：线程池没有关闭时，丢弃队列头部的任务，再尝试提交新任务。它丢掉的是队列头，不一定是提交时间最早的任务，具体取决于队列的排序规则。

还可以实现 `RejectedExecutionHandler` 自定义策略，比如记录告警、写入可靠的任务存储，再由其他流程处理。重试需要有次数和时间限制，不能在系统过载时无限重试。

这里有两个常见的坑：

第一，**CallerRunsPolicy 会占用调用线程的时间**。如果提交方是处理请求或事件循环的线程，执行耗时任务可能影响整个入口的响应。

第二，**静默丢弃和 Future 一起使用，可能让 get() 一直等待**。比如 `submit()` 包装出来的任务被丢弃了，但对应 Future 没有完成，也没有被取消。需要明确失败结果的任务，通常应该让拒绝变得可见，或者在自定义策略里完成取消和通知。

## 有线程池参数设置的经验吗？

线程池参数不能只套“CPU 核数加 1”或者“CPU 核数乘 2”。我会先看**任务类型、处理时间、流量，以及下游能承受多少并发**，再通过压测调整。

> 先估算线程数

- **CPU 密集型**：比如加密、计算，线程数可以从可用 CPU 核数附近开始。线程太多不会让 CPU 多出算力，反而增加上下文切换。
- **IO 密集型**：比如调用数据库、远程接口，线程经常等待，可以适当增加。一个粗略的估算是：`线程数 ≈ CPU 核数 × 目标 CPU 利用率 × (1 + 等待时间 / 计算时间)`。

比如有 8 个可用 CPU 核，目标利用率是 80%，任务平均计算 10 毫秒、等待 90 毫秒，估算得到约 64 个线程。但这只是起点，**不能只看这个数字，还要看数据库连接池、下游限流和服务自身的资源上限**。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/juc/13bc5035_threadpool-sizing-constraints.png)

从流量角度，也可以用“每秒任务数 × 平均处理时间”估算平均在途任务数。比如每秒 200 个任务，平均耗时 100 毫秒，平均约有 20 个任务在处理或等待，不是只要有几条线程就一定能扛住。

> 再设置队列和拒绝策略

队列需要有界，容量要结合允许的排队时间和任务占用内存来估算。队列太大，虽然暂时不拒绝，但用户可能早已超时；队列太小，则可能在短暂峰值时频繁拒绝。

比如一个调用下游服务的线程池，压测确认下游能承受 32 个并发请求，而每个任务同一时刻最多发出一个请求，可以先尝试下面的配置：

```java
ThreadPoolExecutor executor = new ThreadPoolExecutor(
        16,
        32,
        60, TimeUnit.SECONDS,
        new ArrayBlockingQueue<>(100),
        Executors.defaultThreadFactory(),
        new ThreadPoolExecutor.AbortPolicy()
);
```

这里的 16、32、100 是待验证的初始配置，不是所有 8 核机器都适用。还要注意，**队列满了才会从 16 继续扩到 32**，如果队列很大，扩容可能迟迟不发生。

> 最后看压测和监控结果

我会重点观察活跃线程数、队列长度、任务排队时间、执行时间、拒绝次数，以及 CPU、内存、下游响应时间。

- CPU 已经很高，再加线程通常没有帮助。
- 队列在增长、CPU 不高，要检查是不是等待下游或连接池，而不是直接无限加线程。
- 下游已经变慢，要配合超时、限流和降级，增加并发可能进一步拖垮它。

不同类型的任务也尽量使用独立线程池，比如耗时的报表任务和在线接口调用分开，避免一个业务的积压把另一个业务也堵住。

## **核心线程数设置为0可不可以？**

可以，**corePoolSize 可以设置为 0，但 maximumPoolSize 必须大于 0**。这不代表线程池永远没有工作线程。

提交任务时，会先尝试入队。如果入队成功，而当前工作线程数为 0，线程池会尝试创建一个工作线程，从队列里取任务，避免任务一直没人执行。

![](https://cdn.xiaolincoding.com/picgo/image-20240820113849549.png)

但这个流程取决于队列类型。比如使用 `SynchronousQueue`，没有接收者时任务无法入队，就会走创建工作线程的分支，而不是先把任务存进队列。

再比如，`corePoolSize = 0`、最大线程数是 10、使用无界队列。通常第一个任务入队后会创建一个线程，后续任务继续排队，**不能认为它会自动扩到 10 个线程**。

因为核心线程数为 0，空闲线程可以根据 `keepAliveTime` 被回收，最终回到没有工作线程的状态。适合需要空闲时释放线程的场景，但要结合队列和最大线程数一起设计。

## 线程池种类有哪些？

- ScheduledThreadPool：可以设置定期的执行任务，它支持定时或周期性执行任务，比如每隔 10 秒钟执行一次任务，我通过这个实现类设置定期执行任务的策略。
- FixedThreadPool：它的核心线程数和最大线程数是一样的，所以可以把它看作是固定线程数的线程池，它的特点是线程池中的线程数除了初始阶段需要从 0 开始增加外，之后的线程数量就是固定的，就算任务数超过线程数，线程池也不会再创建更多的线程来处理任务，而是会把超出线程处理能力的任务放到任务队列中进行等待。需要特别注意的是：**它使用的是无界的 `LinkedBlockingQueue`（容量 Integer.MAX_VALUE）**，在任务消费速度跟不上生产速度时，队列会无限堆积，最终可能导致 OOM——这也是阿里手册禁止直接使用 `Executors.newFixedThreadPool()` 的主要原因。
- CachedThreadPool：可以称作可缓存线程池，它的特点在于线程数理论上没有上限（`maximumPoolSize` 被设置为 `Integer.MAX_VALUE`），当线程闲置 60 秒后会被回收。它使用 `SynchronousQueue` 作为工作队列，容量为 0，只负责对任务进行中转和传递，每来一个任务若无空闲线程就会立即创建新线程。**在高并发瞬时大量任务提交的场景下，CachedThreadPool 会快速创建成百上千的线程，很可能直接把系统资源耗尽导致 OOM**，这也是阿里手册禁止使用它的核心原因，生产环境请手动 new `ThreadPoolExecutor` 并显式约束最大线程数。
- SingleThreadExecutor：它会使用唯一的线程去执行任务，原理和 FixedThreadPool 是一样的，只不过这里线程只有一个，如果线程在执行任务的过程中发生异常，线程池也会重新创建一个线程来执行后续的任务。这种线程池由于只有一个线程，所以非常适合用于所有任务都需要按被提交的顺序依次执行的场景，而前几种线程池不一定能够保障任务的执行顺序等于被提交的顺序，因为它们是多线程并行执行的。
- SingleThreadScheduledExecutor：它实际和 ScheduledThreadPool 线程池非常相似，它只是 ScheduledThreadPool 的一个特例，内部只有一个线程。

## 线程池一般是怎么用的？

Java 中的 Executors 类定义了一些快捷的工具方法，来帮助我们快速创建线程池。《阿里巴巴 Java 开发手册》中提到，禁止使用这些方法来创建线程池，而应该手动 new ThreadPoolExecutor 来创建线程池。这一条规则的背后，是大量血淋淋的生产事故，最典型的就是 newFixedThreadPool 和 newCachedThreadPool，可能因为资源耗尽导致 OOM 问题。

所以，不建议使用 Executors 提供的两种快捷的线程池，原因如下：

- 我们需要根据自己的场景、并发情况来评估线程池的几个核心参数，包括核心线程数、最大线程数、线程回收策略、工作队列的类型，以及拒绝策略，确保线程池的工作行为符合需求，一般都需要设置有界的工作队列和可控的线程数。
- 任何时候，都应该为自定义线程池指定有意义的名称，以方便排查问题。当出现线程数量暴增、线程死锁、线程占用大量 CPU、线程执行出现异常等问题时，我们往往会抓取线程栈。此时，有意义的线程名称，就可以方便我们定位问题。

除了建议手动声明线程池以外，我还建议用一些监控手段来观察线程池的状态。线程池这个组件往往会表现得任劳任怨、默默无闻，除非是出现了拒绝策略，否则压力再大都不会抛出一个异常。如果我们能提前观察到线程池队列的积压，或者线程数量的快速膨胀，往往可以提早发现并解决问题。

## 线程池和三个线程同时并发比有什么优势？

假设业务中需要处理大量并发任务，直接创建三个线程（或每次任务来了新建线程）存在明显局限，而线程池的优势主要体现在：

- **资源复用，降低开销**：线程创建 / 销毁需要内核态操作（如系统调用），开销较大。线程池会复用核心线程，避免频繁创建线程，尤其在任务量大时，能显著减少资源消耗。而三个固定线程若任务超过负载，要么排队等待（效率低），要么需要临时新建线程（开销高）。
- **控制并发强度，避免资源耗尽**：线程池通过最大线程数和队列限制并发数，防止线程无限制创建（比如瞬间 1000 个任务直接创建 1000 个线程，可能导致 CPU / 内存耗尽）。而三个线程若面对突发大量任务，要么处理不过来（任务堆积），要么手动扩容线程（难以控制）。
- **任务管理更灵活**：线程池支持任务排队、优先级调度、拒绝策略等，能应对任务峰值（如秒杀场景的突发请求）。而三个线程的并发方式，缺乏这些机制，任务处理逻辑会和业务代码耦合（如手动写队列、处理超时）。

比如在接口网关场景中，每秒可能有上百个请求，若用三个线程处理，会导致大量请求排队超时；而线程池通过合理的核心线程数（如 10）、队列（如 200）和最大线程数（如 20），既能高效处理请求，又不会因线程过多拖垮系统。

## 线程池用了哪些设计模式？

线程池的实现中运用了多种设计模式，这些模式共同支撑了其高效的线程管理和任务调度能力，主要包括：

首先是**工厂模式**，体现在线程池的创建过程中。Java 中`Executors`类提供的`newFixedThreadPool`、`newCachedThreadPool`等静态方法，本质上是工厂方法，它们封装了`ThreadPoolExecutor`复杂的参数配置，根据不同场景返回预配置的线程池实例，简化了用户创建线程池的操作。用户无需关心线程池内部参数的细节，只需根据需求选择对应的工厂方法即可。

其次是**享元模式**，这是线程池的核心设计思想之一。线程池通过复用已创建的线程（尤其是核心线程）来执行多个任务，避免了频繁创建和销毁线程带来的资源消耗。线程作为 “共享资源”，在完成一个任务后不会被销毁，而是回到线程池等待新的任务，这种对线程资源的共享复用，正是享元模式的典型应用，有效提高了系统的资源利用率。

还有**生产者 - 消费者模式**，体现在任务的提交与执行流程中。用户通过`execute`或`submit`方法提交任务（生产者），任务被放入阻塞队列中；线程池中的工作线程（消费者）不断从队列中取出任务并执行。阻塞队列作为缓冲区，平衡了生产者和消费者的处理速度，避免了任务提交过快导致的线程资源不足，或线程空闲时的资源浪费，实现了任务的异步处理和解耦。

另外，线程池还隐式用到了**模板方法模式**。`ThreadPoolExecutor`的`execute`方法定义了任务执行的整体流程框架：先尝试添加任务到核心线程，失败则加入队列，再失败则创建非核心线程，最后执行拒绝策略。这个流程是固定的模板，而具体的任务执行、线程创建等细节则通过重写`beforeExecute`、`afterExecute`等钩子方法进行扩展，用户可以在不改变核心流程的前提下自定义任务执行前后的操作。

## 线程池中shutdown ()，shutdownNow()这两个方法有什么作用？

两者都会让线程池停止接收新任务，区别在于**怎样处理已经提交的任务**。

- **shutdown()**：有序关闭。已经运行的任务继续执行，队列里的任务也会继续处理；后续提交的新任务交给拒绝策略。它会唤醒空闲工作线程，让线程池逐步退出，但不会为了关闭而中断正在执行的任务。
- **shutdownNow()**：尝试更快地停止。通过中断请求让正在执行的任务停止，不再领取队列里的等待任务，并返回从队列中取出的未执行任务。

不过，**shutdownNow() 不是强制终止线程**。如果任务不检查中断，或者阻塞在不能通过中断取消的操作上，就可能继续运行。计算任务即使没有调用 `sleep()`，也可以通过检查中断标志来配合退出。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/juc/a1e14232_threadpool-shutdown.png)

这两个方法本身都不会等待线程池彻底结束。如果需要确认已经退出，应使用 `awaitTermination()`，例如：

```java
executor.shutdown();
try {
    if (!executor.awaitTermination(30, TimeUnit.SECONDS)) {
        executor.shutdownNow();
        if (!executor.awaitTermination(10, TimeUnit.SECONDS)) {
            System.out.println("仍有任务没有结束，需要进一步处理");
        }
    }
} catch (InterruptedException e) {
    executor.shutdownNow();
    Thread.currentThread().interrupt();
}
```

`isShutdown()` 表示已经发起关闭，`isTerminated()` 才表示关闭后所有任务和工作线程都已结束。

另外，`shutdownNow()` 返回的任务，需要由业务决定是否记录、补偿或重新提交。**从队列移除不代表对应的 Future 一定自动进入取消状态**，不能继续无条件等待这些任务的结果。

## execute 和 submit 有什么区别？

两者都能提交任务，主要区别是**可提交的任务类型、返回值，以及异常如何被观察到**。

- **execute()**：接受 `Runnable`，没有 Future 返回值。
- **submit()**：可以接受 `Runnable` 或 `Callable`，返回 Future。`Callable` 可以返回结果，`Runnable` 也可以通过 Future 判断完成或取消。

对于常见的 `ThreadPoolExecutor`，任务通过 `execute()` 执行时，如果有未捕获的运行时异常，会离开任务执行流程，通常导致这个工作线程退出，异常可以交给线程的未捕获异常处理器。线程池会根据状态和配置补充工作线程。

通过 `submit()` 提交时，任务通常会被包装成 `FutureTask`。任务异常会保存在 Future 里，调用 `get()` 时以 `ExecutionException` 的形式抛出，原始原因可以通过 `getCause()` 获取。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/juc/7b724455_execute-submit-exceptions.png)

```java
Future<?> future = executor.submit(() -> {
    throw new IllegalStateException("任务执行失败");
});
try {
    future.get();
} catch (ExecutionException e) {
    System.out.println(e.getCause());
} catch (InterruptedException e) {
    Thread.currentThread().interrupt();
}
```

所以，**submit() 不是让异常消失了，而是改变了异常的传递方式**。如果不检查 Future，也没有其他异常记录机制，就可能忽略任务失败。

另外，任务执行异常和任务提交失败是两回事。线程池使用 `AbortPolicy` 拒绝任务时，`execute()`、`submit()` 都可能在提交阶段直接抛出 `RejectedExecutionException`。

## 提交给线程池中的任务可以被撤回吗？

可以尝试取消，但要区分**取消任务的结果状态**和**让实际执行停止**。通过 `submit()` 提交任务后，可以用返回的 `Future` 调用 `cancel()`。

- **任务还没开始**：成功取消后，不应再执行它。
- **任务已经开始，调用 `cancel(true)`**：对于常见的 `ThreadPoolExecutor` 和 `FutureTask`，会尝试中断执行线程，任务需要配合响应。
- **任务已经开始，调用 `cancel(false)`**：不向执行线程发送中断。`FutureTask` 仍可能成功标记取消，但实际任务会继续运行，结果不会再通过这个 Future 正常返回。
- **任务已经完成**：通常无法再取消，取消也不会撤销已经发生的数据库写入或其他业务操作。

比如等待任务超过 2 秒，就尝试取消：

```java
import java.util.concurrent.*;

class FutureCancelExample {
    public static void main(String[] args) {
        ExecutorService executor = Executors.newSingleThreadExecutor();
        Future<Integer> future = executor.submit(() -> {
            Thread.sleep(5000); // 可以响应中断
            return 42;
        });

        try {
            System.out.println(future.get(2, TimeUnit.SECONDS));
        } catch (TimeoutException e) {
            future.cancel(true);
        } catch (InterruptedException e) {
            future.cancel(true);
            Thread.currentThread().interrupt();
        } catch (ExecutionException e) {
            System.out.println("任务失败：" + e.getCause());
        } finally {
            executor.shutdown();
        }
    }
}
```

这里要注意：**get() 超时只表示调用方等不下去了，不会自动取消任务**，所以需要显式调用 `cancel()`。

取消之后，`get()` 会抛出 `CancellationException`。即使 `isCancelled()`、`isDone()` 都是 `true`，也不能据此认为执行线程已经停止。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/juc/51065a6c_future-cancel-vs-stop.png)

另外，取消的任务包装对象可能暂时还在普通线程池的队列里，需要时可结合 `ThreadPoolExecutor.purge()` 清理。不同 Future 实现的取消机制也不完全一样，比如 `CompletableFuture.cancel(true)` 不会因此中断底层计算线程。

## CompletableFuture 和 Future 有什么区别？

`Future` 主要用于获取异步结果、等待完成和取消任务，`CompletableFuture` 在这些能力上，进一步支持**异步任务之间的组合和完成后的回调**。

比如先查询用户，再用用户信息查询订单；或者同时查询价格和库存，等两个结果都回来后组合。这些场景用普通 Future 往往要手动调用 `get()`，用 `CompletableFuture` 可以表达任务之间的关系。

常见方法可以这样区分：

- **supplyAsync() / runAsync()**：启动有返回值或无返回值的异步任务。
- **thenApply()**：把上一个阶段的结果转换成另一个值。
- **thenCompose()**：下一步也返回 `CompletableFuture` 时，把两层异步结果串起来。
- **thenCombine()**：等两个阶段正常完成后，组合它们的结果。
- **allOf()**：等待多个阶段全部完成，返回 `CompletableFuture<Void>`，各个结果仍需从原来的 Future 获取。
- **exceptionally() / handle()**：处理失败，或者把成功和失败都转换成后续结果。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/juc/2f2dedba_completablefuture-composition.png)

```java
import java.util.concurrent.*;

class CompletableFutureExample {
    public static void main(String[] args) {
        ExecutorService executor = Executors.newFixedThreadPool(2);
        try {
            CompletableFuture<Integer> price =
                    CompletableFuture.supplyAsync(() -> 100, executor);
            CompletableFuture<Integer> stock =
                    CompletableFuture.supplyAsync(() -> 20, executor);
            CompletableFuture<String> result = price.thenCombine(stock,
                    (p, s) -> "价格：" + p + "，库存：" + s);
            System.out.println(result.join());
        } finally {
            executor.shutdown();
        }
    }
}
```

这里还要注意几个容易被追问的点：

第一，不指定执行器的异步方法，通常使用公共 `ForkJoinPool`。如果大量阻塞 IO 共用这个池，可能影响其他任务，业务里可以传入专用执行器。

第二，**不带 Async 的回调，不保证运行在一个新的线程里**。它可能由完成前一个阶段的线程执行，也可能在注册回调的线程中直接执行，不能依靠它自动切换线程。

第三，`get()` 会抛出受检异常，能处理中断；`join()` 主要用 `CompletionException` 传递计算异常，没有受检的 `InterruptedException`，但两者都可能阻塞。

第四，**CompletableFuture.cancel(true) 不会因此中断底层计算线程**。取消和超时首先影响结果状态，要停止实际计算，还需要任务本身的取消机制。

最后，不要在资源有限的线程池里，让所有工作线程都阻塞等待同一个池中尚未执行的子任务。可以用异步组合减少这种等待，必要时把不同任务安排到独立的执行器。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/juc/cab3e9bf_threadpool-starvation.png)
