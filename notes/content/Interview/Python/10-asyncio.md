---
title: 10. asyncio 异步编程
date: 2026-10-02
lang: zh-cn
parent: Interview/Python/
---

> 原文来源：[小林coding — Python 面试题（10. asyncio异步编程面试题）](https://www.xiaolincoding.com/interview/python.html)

## 10.1 Python的协程是什么？与线程有什么区别？

协程能在暂停时保留局部变量和执行位置，再从原位置恢复。现代Python通常用`async def`定义原生协程，用`await`参与异步计算；协程对象本身不对应一个操作系统线程。

线程由操作系统调度，而asyncio通常在同一个事件循环线程里**协作调度**多个任务。例如任务A等待工具响应时，把控制权交回循环，循环推进B；A的响应就绪后，再安排A继续。这样可以用较少的线程组织大量在途I/O。

这种调度依赖任务及时返回控制权。耗时计算或同步阻塞调用会占住循环线程，拖慢其他协程。共享状态的读写如果被实际挂起点分开，也可能发生交错更新，需要`asyncio.Lock`或队列协调。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/python/aea53e37_coroutine-single-thread-io-timeline.png)

## 10.2 调用`async def`定义的函数时，会立即执行函数体吗？

不会。普通原生协程函数调用时先返回协程对象，函数体要交给运行机制推进才执行。

`await coroutine()`沿当前Task执行它；`create_task(coroutine())`将它包装成独立调度的Task；`asyncio.run()`可以作为程序入口运行协程。仅创建对象，之后既不等待也不调度，通常会产生“协程未被等待”的警告。协程对象结束后不能再次执行，需要重新调用函数创建对象。

含`yield`的`async def`定义的是异步生成器。急切任务工厂和Python 3.14的`eager_start`可以让创建Task时就推进协程，但只调用普通协程函数，仍然先得到对象。

## 10.3 `await`的作用是什么？每次执行`await`都一定会切换任务吗？

`await`取得可等待对象的结果，也传播它的异常。它是否交还控制权，取决于这次等待有没有**实际挂起**。

- Future还未完成：当前Task暂停，等待结果就绪后恢复，循环可以在此期间处理其他任务。
- Future已经完成，或被等待协程一路执行而没有挂起：可以直接取得结果，当前Task继续运行。

比如循环中每次`await`都立即命中已完成的缓存结果，仍可能连续占用线程很久。`asyncio.sleep(0)`可以主动让出执行机会；较重的计算则需要分批处理或移出事件循环。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/python/7ba856fb_await-future-suspension-branches.png)

## 10.4 asyncio的事件循环是如何调度协程的？

asyncio事件循环负责等待外部事件、执行就绪回调，再由回调推进Task。以CPython默认实现为例，循环会管理**就绪队列、计时器和I/O事件**。

一个等待网络响应的任务，大致经过以下过程：

1. 循环执行推进Task的回调，协程开始运行。
2. 协程等待一个未完成的Future，Task挂起，并登记结果完成后的唤醒机制；这一段执行交还控制权，循环能处理其他回调。
3. 网络事件就绪，底层回调读到数据并完成相应Future。
4. Future完成后安排Task的唤醒回调，Task再次获得执行机会，继续运行到下一个实际挂起点、返回或异常。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/python/2d4bb85e_asyncio-event-loop-callback-flow.png)

计时器到期也会使相关回调进入执行流程。就绪队列里的基本单位是回调，Task通过这些回调推进，不是简单地把全部协程按固定时间片轮流运行。不同平台的底层I/O机制可以不同。

协程一旦开始执行，循环不会自动抢占它。一个回调或协程片段执行太久，会延迟其他I/O处理、定时器和取消请求，因此异步程序中的计算和同步调用也会影响整个循环的响应速度。

## 10.5 协程对象、`Task`和`Future`有什么区别？

三者可以沿“描述计算、推进计算、保存结果”来区分。

| 对象 | 职责 | 常见来源 |
| --- | --- | --- |
| 协程对象 | 保存可被推进的执行状态 | 调用普通协程函数 |
| Task | 驱动协程，管理完成和取消 | `asyncio.create_task()` |
| Future | 保存将来可用的结果、异常与完成通知 | 底层异步接口、`loop.create_future()` |

协程对象单独存在时不会自动进入调度，Task将它交给事件循环。Task本身又是Future的一种具体形式，所以也能被等待、检查状态和添加完成回调。普通Future通常不负责执行计算，由其他过程完成后设置结果。

应用层常用协程和Task，底层则用Future把回调接口接到`await`上。`asyncio.Future.result()`在未完成时会报错，与可以阻塞线程等待的`concurrent.futures.Future.result()`不同。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/python/2ddb58ce_coroutine-task-future.png)

## 10.6 连续`await`两个任务，与先创建两个`Task`再等待，有什么区别？

如果是两个尚未调度的协程，先等A完成再调用B，就会串行。先创建两个Task，A和B都进入调度，等待I/O的时间就有机会重叠。

```python
# 以下写法位于协程函数内部：A结束后才开始B
await fetch("A")
await fetch("B")

# A、B先进入调度，等待可以重叠
a = asyncio.create_task(fetch("A"))
b = asyncio.create_task(fetch("B"))
await a
await b
```

后半段虽然按A、B的顺序获取结果，但B不需要等A结束才执行。已经在运行的Task被连续`await`，也不等于它们从此串行。

两个Task独立创建后，还需要处理失败路径：若等待A抛异常，B可能仍在执行，应按任务关系继续等待或取消并收尾。TaskGroup可以把这组生命周期放在同一个作用域管理。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/python/54e8f88b_await-versus-tasks.png)

## 10.7 `asyncio.gather()`和`TaskGroup`有什么区别？子任务异常时如何处理？

`gather()`偏向**结果收集**，TaskGroup偏向**把一组相关任务的生命周期放在同一作用域管理**。TaskGroup从Python 3.11开始提供。

| 行为 | `gather()` | TaskGroup |
| --- | --- | --- |
| 成功完成 | 按传入顺序返回结果列表 | 退出上下文前等待任务，结果从各Task获取 |
| 一个任务普通失败 | 默认立即向调用者传播首个异常，其他任务继续 | 取消未完成兄弟任务并等待清理，再汇总异常 |
| 允许独立失败 | 可用`return_exceptions=True`收集异常 | 非取消异常通常导致整组失败 |

比如A、B、C一起执行，A抛出`ValueError`：默认gather把这个异常交给等待它的调用者，B和C不会因此自动停止。调用者必须决定继续等待它们，还是取消并收尾。`return_exceptions=True`会等待并将异常对象放入结果，调用方要区分成功与失败。

TaskGroup的处理链条更完整：A失败后，向未结束的B和C请求取消；等待它们执行`finally`等清理；收集非取消异常；退出时通常抛出`ExceptionGroup`。这样上下文结束后，不会把组内任务遗留在后台。`KeyboardInterrupt`、`SystemExit`有特殊传播规则，不按普通异常组处理。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/python/2e080812_gather-taskgroup-failure.png)

取消与普通失败也要区分。gather自身被取消，会向未完成子任务传播取消；单个子任务取消，不会自动取消其他任务。TaskGroup里的单个子任务取消，也不等于普通失败触发全组取消。主协程退出时，`asyncio.run()`清理未完成任务的行为，应与gather本身的异常规则分开。

## 10.8 为什么在异步函数里调用`time.sleep()`或同步网络请求，会拖慢整个服务？

同步调用会阻塞**事件循环所在的线程**。比如一个请求在协程里执行同步网络调用，卡住五秒，这五秒里同一循环的其他请求回调、计时器和取消处理都可能只能等待。

`time.sleep()`即使释放了GIL，也只是允许其他操作系统线程运行；当前循环线程仍在休眠，它负责调度的协程不会因此继续执行。`async def`也不会改造函数内部的同步操作。

处理方式对应实际工作：等待时间用`await asyncio.sleep()`，网络或数据库调用用异步客户端；只有同步接口时交给受控线程池。较重的纯Python计算通常要优化算法或交给进程池，避免持续占住循环线程。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/python/305b5bff_blocking-event-loop.png)

## 10.9 如何使用`asyncio.to_thread()`或执行器调用同步函数？CPU密集型任务应该怎么处理？

同步函数可以通过`await asyncio.to_thread(func, ...)`交给线程执行，Task在等待结果时把执行机会交回事件循环。`to_thread()`还会把当前contextvars上下文传播到执行线程，适合同步文件、网络等调用。

需要指定池时，用`loop.run_in_executor(pool, func, ...)`，执行器可以选择线程池或进程池。它与`to_thread()`的上下文传播行为不能直接等同。

**CPU密集型要区分计算实现。** 在启用GIL的CPython中，纯Python计算转入线程通常不能获得多核加速；它避免了直接在循环线程里连续计算，但仍可能与循环争用GIL。较重任务可以考虑进程池，释放GIL的C扩展或自由线程构建则另行评估。

取消等待方也不会杀死已经运行的线程函数。同步客户端需要自己的超时，必要时通过协作停止信号结束工作；池大小和提交量都应受控，避免请求已取消而后台工作继续积压。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/python/5b9b40bf_to-thread-cancellation.png)

## 10.10 如何为工具调用设置超时？任务取消是如何生效的，为什么需要清理资源？

`asyncio.timeout()`适合给一段异步流程设置时间预算，`wait_for()`适合限制一个可等待操作。timeout从Python 3.11开始提供。

以timeout为例：进入上下文后开始等待工具结果；预算到期，事件循环请求取消当前Task；Task在后续合适的执行机会收到`CancelledError`，展开异常处理和资源清理；退出超时上下文时，由它触发的取消转换为`TimeoutError`，通常在上下文外捕获。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/python/aabdeeb4_asyncio-timeout-cleanup.png)

`Task.cancel()`采用**协作取消**。任务正在同步阻塞或持续计算时，事件循环无法及时推进取消，所以时间预算不保证在到期瞬间结束。`wait_for()`还可能等待被取消任务完成清理，使实际返回时间超过设定值。

连接、文件和锁的清理放在`finally`、`with`或`async with`中。`CancelledError`继承`BaseException`，普通`except Exception`不会捕获它；如果显式捕获取消，通常在清理后重新抛出，让外层正常感知取消。

本地等待结束后，线程函数或远程服务仍可能继续执行。同步库需要自身超时，远程写操作还需要幂等机制和结果确认，防止重新调用造成重复副作用。

## 10.11 如何使用`Semaphore`和有界队列控制并发，避免一次创建过多任务？

两者限制的对象不同：**Semaphore控制同时进入操作的任务数，有界队列控制等待处理的数据量。**

给工具调用加上容量为10的Semaphore，就能让最多10个任务同时进入这段调用，但如果预先创建十万个Task，其余Task仍然存在，只是在等待许可。它们的上下文和参数也会占内存。

大量输入更适合用有界队列配合固定worker：生产者边读边`put()`，队列满时等待；固定数量的worker逐个`get()`并处理，结束后调用`task_done()`。这样Task数量和排队量都有上限，任务失败、worker退出与清理需要统一管理，结果也要及时写出，避免另一端积压。

并发上限控制在途请求数，QPS限制控制单位时间内的调用次数，二者需要分别管理。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/python/ee5510ce_semaphore-bounded-queue.png)

## 10.12 `contextvars`有什么作用？如何在并发请求中隔离请求ID、用户信息等上下文？

请求A设置全局请求ID后暂停，请求B又覆盖这个变量，A恢复时就可能读到B的ID。contextvars通过为不同执行上下文维护各自的**变量绑定**，解决这类上下文串扰。

asyncio创建Task时通常复制当前上下文，切换Task时恢复它对应的上下文。所以两个请求即使在同一个线程里交替执行，也能读取各自的ID；线程局部变量只能按线程隔离，无法单独区分这些协程请求。

一次请求可以用`ContextVar.set()`设置值，保存返回的token，在`finally`里`reset(token)`恢复原绑定。这样同一Task后续处理不会残留上一段请求信息。

上下文复制不会深拷贝绑定对象。如果多个Task继承的是同一个可变字典，修改字典内容仍然共享；因此请求数据应独立绑定，能用不可变值时更容易控制共享关系。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/python/e33c6479_contextvars-binding-isolation.png)
