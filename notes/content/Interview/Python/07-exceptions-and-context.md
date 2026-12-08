---
title: 7. 异常处理与上下文管理
date: 2026-10-02
lang: zh-cn
parent: Interview/Python/
---

> 原文来源：[小林coding — Python 面试题（7. 异常处理与上下文管理面试题）](https://www.xiaolincoding.com/interview/python.html)

## 7.1 `try`、`except`、`else`和`finally`的执行顺序是怎样的？

执行从 `try` 开始，接下来根据结果走不同路径：

- **正常执行到底**：跳过 `except`，进入 `else`，再执行 `finally`。
- **出现异常且有匹配处理器**：进入对应的 `except`，跳过 `else`，再执行 `finally`。
- **异常没有匹配处理器**：先执行 `finally`，再把异常向外传播。

`try` 通过 `return`、`break`、`continue` 提前离开时，不执行 `else`，但仍会先执行 `finally`。同一组 `except` 只处理 `try` 中的异常，不会再捕获 `else` 或某个 `except` 中新出现的异常。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/python/5c7cd8b9_try-except-else-finally-paths.png)

所以，成功后才做、又不希望被这组 `except` 捕获的操作，可以放在 `else`；资源释放适合放在 `finally`。如果 `finally` 自己抛出新异常或改变控制流，最终结果也会随之改变。

## 7.2 `try`和`finally`中都有`return`时，最终返回什么？

最终以执行到的 `finally` 中的 `return` 为准。比如 `try` 准备返回 `1`，`finally` 又返回 `2`，调用方拿到的是 `2`。因为 `try` 中的返回表达式虽然已经算好，函数还要先执行清理代码；`finally` 发出的新返回指令覆盖了原来的待返回结果。

同样的覆盖还会影响异常：`try` 原本抛出的异常正在向外传播，`finally` 如果返回，异常就被压下了。CPython 3.14 会对离开 `finally` 的 `return`、`break`、`continue` 发出 `SyntaxWarning`，也是为了暴露这类容易隐藏错误的写法，返回语义本身没有改变。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/python/670fad64_finally-return-overrides-result.png)

如果 `finally` 没有新的 `return`，只是修改待返回的列表内容，返回的仍是同一个列表，调用方会看到修改；只把局部变量重新绑定到另一个列表，则不会替换此前已经确定的返回对象。

## 7.3 `raise`、`raise e`和`raise ... from ...`有什么区别？

- **裸 `raise`**：重新抛出正在处理的异常，保留原有回溯。记录错误后还要继续传播，通常用这种方式；没有正在处理的异常时，它会抛出 `RuntimeError`。
- **`raise e`**：显式抛出异常对象，会把当前抛出位置加入回溯，不是清空原始回溯。
- **`raise NewError(...) from e`**：抛出一个新异常，把 `e` 设为直接原因，适合把底层错误转换为业务错误，同时保留排查线索。

处理异常时直接抛出新异常，即使不写 `from`，通常也会保留隐式上下文；`from e` 是把原因显式关联起来。`from None` 则隐藏默认展示的原异常上下文，适合简化对外错误信息，但上下文对象并没有因此被删除。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/python/2f8925fe_raise-traceback-cause-context.png)

## 7.4 `Exception`和`BaseException`有什么区别？为什么不建议随意捕获所有异常？

`BaseException` 是异常体系的根类。`Exception` 是它下面用于普通错误的主要分支，像 `ValueError`、`TypeError`、`OSError` 都在这一支；`KeyboardInterrupt`、`SystemExit`、`GeneratorExit` 则不属于 `Exception`。

因此，`except Exception` 不会拦住这些中断和退出，而裸 `except:` 或 `except BaseException` 会把它们一起捕获，可能造成用户按了中断却停不下来。`asyncio.CancelledError` 从 Python 3.8 起也继承 `BaseException`，捕获它做完清理后，通常应继续抛出，让任务取消传递下去。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/python/44a9dbf2_exception-capture-scope.png)

捕获范围过宽还会混淆失败原因。比如文件读取失败，却被 `except Exception: pass` 吞掉，程序可能拿着不完整数据继续处理。捕获应对应可执行的恢复、转换或失败响应；纯粹清理资源可以用 `finally`、`with`，不必吞掉异常。

## 7.5 如何设计自定义异常？什么时候应该捕获，什么时候应该继续向上抛出？

自定义异常通常继承 `Exception`，按上层需要区分的失败原因组织。例如工具错误用一个共同基类，下面区分超时、参数不合法、权限不足；调用方既能统一捕获工具错误，也能针对超时决定是否重试。工具名称、错误码等信息可以放在字段里，不必让调用方解析错误字符串。

捕获位置取决于这一层能做什么：

- 调用层能恢复临时故障，就捕获相应异常，进行有限重试。
- 中间层需要把底层错误转成业务错误，就抛出自定义异常，并用 `raise ... from ...` 保留原因。
- 请求入口负责对外响应，可以统一把未处理的业务错误转换成失败结果。

无法恢复或转换的层就继续传播。仅记录日志之后，通常还要裸 `raise`；释放资源交给 `finally` 或上下文管理器。如果直接返回默认值掩盖错误，调用方就无法判断操作是否失败。

## 7.6 `with`语句的底层原理是怎样的？

`with` 依靠**上下文管理协议**把进入、执行、退出组织起来，文件、锁、事务都可以使用这个协议。以 `with manager as resource:` 为例：

1. 计算表达式取得管理器，按特殊方法规则找到 `__enter__()`、`__exit__()`。
2. 调用 `__enter__()`，将其返回值绑定给 `resource`。返回值可以是打开的资源，不一定是管理器自身。
3. 执行代码块。正常结束或通过 `return`、`break` 等离开时，调用 `__exit__(None, None, None)`。
4. 若代码块抛出异常，将异常类型、异常对象和回溯传给 `__exit__()`；它返回真值就抑制异常，否则异常继续传播。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/python/ae93fe0d_with-context-manager-flow.png)

`__enter__()` 自己失败时，还没有成功进入，这个管理器的 `__exit__()` 不会被调用，所以进入阶段获得部分资源后再出错，需要自行清理。多个管理器相当于嵌套 `with`：从左到右进入、从右到左退出，后面的进入失败，前面已成功进入的仍会退出。

## 7.7 `__enter__()`和`__exit__()`分别什么时候执行？`__exit__()`的返回值有什么作用？

`__enter__()` 在代码块前执行，通常获取资源；成功进入之后，离开代码块时执行 `__exit__()`，通常释放资源。返回、正常结束或代码块抛出异常，都要经过这个退出过程。

`__exit__()` 的返回值只在**异常退出**时决定异常是否传播：

- 返回真值：表示管理器处理了异常，离开整个 `with` 块，继续后面的代码。
- 返回假值或 `None`：异常继续向外传播。

抑制异常不会让程序回到出错的那一行；正常退出时返回值也不会改变原来的 `return` 等控制流。如果退出方法自己抛出异常，传播的就是新异常，所以不能为了“继续运行”就无条件返回 `True`，把写入或事务失败隐藏掉。

## 7.8 如何使用`contextlib.contextmanager`实现上下文管理器？

可以把生成器函数交给 `@contextmanager`，用一个 `yield` 把进入与退出逻辑分开，而不必手写管理器类：

1. `yield` 前获取资源、执行进入准备。
2. `yield resource` 把资源交给 `as` 后的变量，生成器暂停，执行权交给 `with` 代码块。
3. 代码块退出后恢复生成器，执行退出逻辑；资源释放通常放在包围 `yield` 的 `finally` 里。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/python/1bf7fd75_generator-context-cleanup.png)

异常退出时，包装器会把异常抛入 `yield` 的暂停点，而不是简单从下一行往后跑。因此周围的 `except` 可以处理它，`finally` 仍会清理；如果捕获后没有重新抛出，就相当于抑制了代码块异常。生成器必须恰好产出一次，不能没有 `yield`，也不能再产出第二次；每次调用函数会创建新管理器，同一个生成器式实例通常不能重复进入。
