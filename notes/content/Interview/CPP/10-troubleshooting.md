---
title: C++ 问题排查
date: 2026-09-20
lang: zh-cn
parent: Interview/CPP/
---

> 原文来源：[小林coding — C++ 面试题（C++问题排查）](https://www.xiaolincoding.com/interview/cpp.html)

## linux程序崩溃怎么定位问题？

如果开启了core dump文件的转存，那么程序崩溃之后，就会生成 core dump 文件，这里面会有程序运行时的堆栈信息，然后我们可以用 gdp 工具去分析 core dump 文件。

```cpp
gdb myapp core
```

在 GDB 中，使用 `bt`（backtrace）命令可以查看程序崩溃时的调用栈：

```cpp
(gdb) bt
```

如果程序崩溃问题可以重现，页可以使用 GDB 直接调试程序。在编译程序时，使用 `-g` 选项添加调试信息。例如：

```cpp
gcc -g -o myapp myapp.c
```

使用 GDB 启动程序并运行，当程序崩溃时，GDB 会停在崩溃的位置。

```cpp
gdb myapp
(gdb) run
```

程序崩溃后，使用 `bt` 命令查看调用栈，找出问题所在的函数和代码行。

有些程序会在崩溃时输出错误信息到标准错误输出（stderr），那么这时候直接去看错误日志就行了。

```cpp
 cat error.log
```

## 内存泄露怎么避免？

可以使用智能指针。C++ 提供了智能指针（如 `std::shared_ptr`、`std::unique_ptr` 等），可以自动管理动态分配的内存。智能指针利用了 RAII（资源获取即初始化）的原则，在对象生命周期结束时自动释放内存，避免了显式调用 `delete` 的繁琐以及容易遗漏释放的问题。

也可以使用内存泄漏检测工具（如Valgrind等）来分析程序，在程序运行过程中检测内存泄漏，并及时修复。

## 如果遇到内存泄漏这种问题，你一般是怎么去解决？

打断点定位然后做处理，后来思考对方应该是想让我回答这种处理措施⬇️

- 在程序中加入必要的错误处理代码，避免程序因为异常情况而导致内存泄漏。
- 使用智能指针等RAII机制，自动管理内存，避免手动管理内存的麻烦和出错风险。
- 使用内存分析工具，检测程序中的内存泄漏，并进行相应的修复。

## 内存泄露怎么检测？

可以用 Valgrind 工具。

首先看一段 C 程序示例，比如：

```cpp
#include <stdlib.h>
int main()
{
    int *array = malloc(sizeof(int));
    return 0;
}
```

编译程序：`gcc -g -o main main.c`，比哪一需要加上 `-g` 选项打开调试，使用 IDE 的可以用 Debug 模式编译。

使用 Valgrind 检测内存使用情况：

```cpp
valgrind --tool=memcheck --leak-check=full ./main
```

结果：

```cpp
==31416== Memcheck, a memory error detector
==31416== Copyright (C) 2002-2017, and GNU GPL'd, by Julian Seward et al.
==31416== Using Valgrind-3.13.0 and LibVEX; rerun with -h for copyright info
==31416== Command: ./main_c
==31416==
==31416==
==31416== HEAP SUMMARY:
==31416==     in use at exit: 4 bytes in 1 blocks
==31416==   total heap usage: 1 allocs, 0 frees, 4 bytes allocated
==31416==
==31416== 4 bytes in 1 blocks are definitely lost in loss record 1 of 1
==31416==    at 0x4C2DBF6: malloc (vg_replace_malloc.c:299)
==31416==    by 0x400537: main (main.c:5)
==31416==
==31416== LEAK SUMMARY:
==31416==    definitely lost: 4 bytes in 1 blocks
==31416==    indirectly lost: 0 bytes in 0 blocks
==31416==      possibly lost: 0 bytes in 0 blocks
==31416==    still reachable: 0 bytes in 0 blocks
==31416==         suppressed: 0 bytes in 0 blocks
==31416==
==31416== For counts of detected and suppressed errors, rerun with: -v
==31416== ERROR SUMMARY: 1 errors from 1 contexts (suppressed: 0 from 0)
```

先看看输出信息中的 `HEAP SUMMARY`，它表示程序在堆上分配内存的情况，其中的 `1 allocs` 表示程序分配了 1 次内存，`0 frees` 表示程序释放了 0 次内存，`4 bytes allocated` 表示分配了 4 个字节的内存。

另外，Valgrind 也会报告程序是在哪个位置发生内存泄漏。例如，从下面的信息可以看到，程序发生了一次内存泄漏，位置是 `main.c` 文件的第 5 行：

```cpp
==31416== 4 bytes in 1 blocks are definitely lost in loss record 1 of 1
==31416==    at 0x4C2DBF6: malloc (vg_replace_malloc.c:299)
==31416==    by 0x400537: main (main.c:5)
```

## C++代码异常core dump会生成一个栈，里面内容是什么？

栈内容就是程序崩溃前的 “现场录像”，能帮你顺着调用链找到哪里出了问题，以及当时的变量状态。当时的变量状态。主要包含这些信息：

- **函数调用链**：从崩溃的那个函数开始，一层层往上列所有调用它的函数。比如 A 调用 B，B 调用 C，C 崩溃了，栈里就会显示 C → B → A 的顺序，能看出 “崩溃是从哪个入口一步步走到这里的”。
- **每个函数的地址**：记录每个函数在内存中的具体地址（比如`0x400520`），结合编译时的符号表（如果没被 strip 掉），就能对应到具体是哪个函数（比如`main()`、`func()`）。
- **函数的参数和局部变量**：每个函数调用时传入的参数值、以及函数内部定义的临时变量（比如`int a=5`中的`a`），会按栈的顺序保存。这能帮你排查 “是不是参数传错了”“变量值是不是异常了”。
- **栈指针位置**：记录崩溃时栈顶的位置，告诉你当前栈用到了哪里，有没有溢出（比如栈被写满了）。
