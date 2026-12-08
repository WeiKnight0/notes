---
title: 5. 迭代器和生成器
date: 2026-10-02
lang: zh-cn
parent: Interview/Python/
---

> 原文来源：[小林coding — Python 面试题（5. 迭代器和生成器面试题）](https://www.xiaolincoding.com/interview/python.html)

## 5.1 可迭代对象和迭代器有什么区别？

区别在于：一个提供遍历入口，一个负责记录遍历进度。

- **可迭代对象**能通过 `iter()` 提供迭代器，比如列表、元组和字符串。它们保存数据，但不负责记住某次遍历读到了哪里。
- **迭代器**能通过 `next()` 逐个返回元素，同时保存当前位置；没有元素时抛出 `StopIteration`。迭代器自身也可迭代，`iter(iterator)` 返回的就是它自己。

因此，对同一列表调用两次 `iter()`，通常会得到两个独立的游标；两个消费者共用一个迭代器，就会接着同一个位置往后读。生成器、文件对象都属于迭代器，能被 `for` 遍历不代表一定能重复遍历。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/python/50821afd_iterators-independent-shared-position.png)

## 5.2 `for`循环的底层执行过程是怎样的？

`for` 使用的是迭代协议，不要求对象有下标，也不需要提前知道元素数量。执行过程是：

1. 对目标调用 `iter()`，得到迭代器。
2. 调用 `next()` 取一个元素，把它绑定给循环变量。
3. 执行循环体，再回到取值步骤。
4. 取值时遇到 `StopIteration`，说明迭代器耗尽，循环正常结束。

`continue` 会进入下一次取值，`break` 则直接退出。`for ... else` 中的 `else` 在正常耗尽、没有执行 `break` 时运行，所以空序列也会进入 `else`；异常或 `return` 离开循环时不会进入。

这里作为结束信号的 `StopIteration` 必须来自**迭代器取值阶段**。循环体里的异常不会被 `for` 自动吞掉，取值时的其他异常也会继续传播。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/python/af48651a_for-loop-iteration-exits.png)

## 5.3 `__iter__()`和`__next__()`分别有什么作用？

`__iter__()` 返回供遍历使用的迭代器，`__next__()` 从这个迭代器中取下一个元素。容器的 `__iter__()` 通常创建新迭代器；迭代器的 `__iter__()` 则返回自己，真正的取值和状态推进放在 `__next__()` 中。

结束必须通过 `StopIteration` 表达，不能返回 `None` 代替，因为 `None` 也可以是正常元素。迭代器一旦耗尽，后续取值应持续报告耗尽，而不是自行重新开始。

Python 的 `iter()` 还兼容旧式序列协议：对象没有 `__iter__()` 时，可以从下标 0 开始调用 `__getitem__()`，直到 `IndexError`。所以判断能否迭代，尝试 `iter(obj)` 比仅检查有没有 `__iter__` 更完整。

## 5.4 什么是生成器？生成器为什么能节省内存？

生成器是**按需产出数据的迭代器**。普通 `def` 函数体直接包含 `yield`，就会成为生成器函数；调用时只创建生成器对象，直到取值才开始运行函数体。

比如处理一百万条记录，列表方案会先算出全部结果并保存下来，消费者随后再取；生成器可以算出一条就交给消费者，暂停后等下一次请求。这样不必同时保存完整结果，也能省掉流水线中间的几个大列表。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/python/5eba7231_generator-lazy-memory.png)

生成器仍要保留执行状态和必要引用。数据源本身如果已经是大列表，或者函数内部先把文件全部读进来，这些内存不会因为用了 `yield` 就消失；把最终结果转换成 `list()`，也会重新保存全部元素。

## 5.5 `yield`和`return`有什么区别？生成器暂停后如何恢复执行？

`return` 表示结束，`yield` 表示交出一个值、暂时停在这里。生成器遇到 `yield` 后，不会丢掉局部变量和执行位置；下一次恢复会从暂停点继续，而不是重跑函数开头。CPython 通过保留执行帧等状态实现这个过程。

恢复方式有两种常见用法：

- `next()` 继续取值，相当于 `send(None)`。
- `send(value)` 在恢复的同时，把 `value` 作为当前 `yield` 表达式的结果传回生成器。首次启动只能使用 `next()` 或 `send(None)`，因为这时还没有能接收数据的暂停点。

生成器里也能写 `return value`，但它表示迭代结束，并把值放进 `StopIteration.value`，不会把这个值当成下一个元素交给 `for`。这与普通函数直接把 `return` 的值交给调用方不同。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/python/d2587ca4_generator-yield-return-lifecycle.png)

## 5.6 列表推导式和生成器表达式有什么区别？

两者可以写相近的转换逻辑，但**计算时机和结果形态**不同。

| 对比项 | 列表推导式 | 生成器表达式 |
| --- | --- | --- |
| 结果 | 完整列表 | 生成器对象 |
| 计算时机 | 创建列表时计算全部元素 | 取值时逐个计算 |
| 保存结果 | 保存全部元素 | 通常只保留执行状态和必要引用 |
| 后续操作 | 支持索引、长度、重复遍历 | 顺序消费，耗尽后不能自动重来 |

需要反复使用结果或按索引访问时，列表更合适；求和、逐条转换等只消费一次的流程可以用生成器减少中间存储。生成器计算得晚，读取外部变量或可变数据源时，也可能看到创建之后的变化。

它也不是所有部分都延迟执行。生成器表达式最左侧 `for` 的可迭代对象表达式，会在创建时求值并获取迭代器，所以 `(x for x in get_data())` 此时就会调用 `get_data()`。是否更快要看实际计算和消费方式，惰性主要改变计算时机与内存需求。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/python/0041bb28_comprehension-generator-evaluation.png)

## 5.7 `yield from`有什么作用？与直接使用`yield`有什么区别？

`yield [1, 2]` 交出的是一个列表对象，`yield from [1, 2]` 则委托这个列表的迭代过程，依次交出 `1` 和 `2`。所以 `yield from` 可以用来串联数据流，省去手写逐个 `yield` 的循环。

委托给子生成器时，它还会按协议转发 `send()`、`throw()` 和 `close()`，让调用方与子生成器交互。子生成器结束时，其 `return` 值成为外层 `yield from` 表达式的结果，外层可以接住它；这个返回值不会自动混进产出的元素里。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/python/3cca1fe8_yield-from-delegation-protocol.png)

普通列表也能接受迭代委托，但不会因此获得子生成器那样完整的双向交互能力。

## 5.8 为什么生成器遍历一次之后，再次遍历可能没有数据？

因为遍历消耗的是**同一个生成器的执行状态**。它已经运行到结束，再调用 `iter()` 得到的仍是自身，不会自动把位置重置到开头。两个消费者共享一个生成器时，也会接着同一条流读取，一个已经读走的元素不会再交给另一个。

需要重新遍历，可以从可重复的数据源重新创建生成器；结果较小则可以先保存成列表。`itertools.tee()` 可以提供独立消费位置，但它靠缓存落后消费者还没读到的数据实现，进度相差很大时会占用很多内存，并不会重新执行上游文件读取或网络请求。
