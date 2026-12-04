---
title: 第 3 章：程序的机器级表示
date: 2026-10-16
lang: zh-cn
tags:
  - CSAPP
  - x86-64
  - 汇编
  - 过程调用
---

# 1. 程序编码

## 1.1 从源程序到可执行文件

将两个 C 源文件 `p1.c`、`p2.c` 编译为可执行文件，可以使用 `gcc -Og p1.c p2.c -o p`。`-Og` 使生成的代码较容易与源程序对应，`-o p` 指定输出文件名。

GCC 依次调用多个程序完成转换。**预处理器**把 `#include` 指定的文件内容插入源文件，并展开 `#define` 定义的宏；**编译器**把预处理后的 C 程序转换为汇编代码；**汇编器**把汇编指令编码为机器指令，形成目标文件 `p1.o` 和 `p2.o`。此时目标文件还不能独立运行，其中跨文件引用的地址尚未确定。最后，**链接器**将两个目标文件与所需的库代码合并，确定这些引用指向的位置，生成处理器可以执行的文件 `p`。

## 1.2 机器级代码

机器级编程建立在两种抽象之上：

- **指令集架构（Instruction Set Architecture，ISA）**规定处理器状态、指令格式，以及每条指令对状态的影响。它将程序描述为按顺序执行的指令序列；硬件内部即使并行执行多条指令，也要保持与该模型一致的程序行为。
- **虚拟地址**是机器级程序使用的内存地址。程序看到的内存是按字节寻址的数组，实际地址转换和存储管理由硬件与操作系统共同完成。

x86 经历了从 16 位到 IA32，再到 x86-64 的演进。为了兼容已有程序，新架构保留了许多早期指令和寄存器名称。本章采用 x86-64、Linux 上的调用约定和 AT&T 汇编语法，例子中的 `long` 与指针均为 8 字节。

**机器代码（Machine Code）**是处理器执行的指令字节，**汇编代码（Assembly Code）**用指令名和操作数表示这些指令。分析机器级程序时，需要跟踪以下状态。

| 状态 | 作用 |
| --- | --- |
| 程序计数器（PC，x86-64 中为 `%rip`） | 保存下一条将要执行的指令地址 |
| 通用寄存器 | 保存正在使用的整数、地址和临时结果 |
| 条件码 | 记录算术或逻辑运算产生的状态，供条件操作读取 |
| 向量寄存器 | 保存一个或多个整数或浮点数 |
| 内存 | 按字节寻址，保存指令、数据和运行时栈 |

**机器代码把内存看成按字节寻址的数组**。C 语言中的数组、结构体等对象，在机器代码中由连续的字节表示；访问这些对象时，需要根据地址找到相应的字节。

## 1.3 代码示例

例如，`multstore` 调用 `mult2`，将返回值写入 `dest` 指向的位置。

```c
long mult2(long, long);

void multstore(long x, long y, long *dest) {
    long t = mult2(x, y);
    *dest = t;
}
```

对应的汇编代码如下。

```asm
multstore:
    pushq %rbx
    movq %rdx, %rbx
    call mult2
    movq %rax, (%rbx)
    popq %rbx
    ret
```

汇编中的每条指令对应一个基本操作：这里先保存 `dest`，调用 `mult2`，再把返回结果写回内存。C 代码中的局部变量名 `t` 不再出现在指令中。

## 1.4 反汇编

**反汇编器（Disassembler）根据机器码字节还原指令的文本表示**，不需要原始 C 源码或汇编文件。例如，`objdump -d mstore.o` 可以查看目标文件中的指令，输出依次列出指令地址、机器码字节和对应的汇编指令：

```asm
0:  53             push %rbx
1:  48 89 d3       mov  %rdx,%rbx
```

**x86-64 指令长度为 1～15 字节**，反汇编器从给定的起始位置将字节序列解码为指令。反汇编与 GCC 输出的指令名称可能略有差异，例如 `push` 与 `pushq` 表示相同的操作。

链接后的可执行文件也可以反汇编。与目标文件相比，**链接器会重新安排代码地址，并填入调用外部函数所需的地址信息**。

# 2. 数据格式

Intel 沿用 16 位体系结构中的命名：**字（Word）为 16 位，双字（Double Word）为 32 位，四字（Quad Word）为 64 位**。本章采用的 x86-64 Linux 环境中，C 基本类型的大小如下。

| C 类型 | 数据格式 | 大小 | 整数指令后缀 |
| --- | --- | ---: | --- |
| `char` | 字节 | 1 字节 | `b` |
| `short` | 字 | 2 字节 | `w` |
| `int` | 双字 | 4 字节 | `l` |
| `long` | 四字 | 8 字节 | `q` |
| 指针 | 四字 | 8 字节 | `q` |
| `float` | 单精度浮点数 | 4 字节 | — |
| `double` | 双精度浮点数 | 8 字节 | — |

**多数指令用后缀表示操作数的大小**，例如 `movb`、`movw`、`movl` 和 `movq` 分别传送 1、2、4、8 字节。后缀 `l` 源于“长字”（Long Word），用于 4 字节整数操作。

# 3. 数据访问

## 3.1 通用寄存器

x86-64 包含 **16 个存储 64 位值的通用目的寄存器**，用于保存整数数据和指针。寄存器名称反映了架构的演变：原有的 16 位寄存器（如 `%ax`）扩展为 IA32 的 32 位寄存器（`%eax`），再扩展为 x86-64 的 64 位寄存器（`%rax`）；另外新增了 `%r8`～`%r15`。

指令可以访问整个寄存器，也可以只访问其低位部分。下表同一行中的名称分别表示该寄存器的全部 64 位、低 32 位、低 16 位和低 8 位。

| 64 位 | 低 32 位 | 低 16 位 | 低 8 位 | 用途 |
| --- | --- | --- | --- | --- |
| `%rax` | `%eax` | `%ax` | `%al` | 返回值 |
| `%rbx` | `%ebx` | `%bx` | `%bl` | 被调用者保存 |
| `%rcx` | `%ecx` | `%cx` | `%cl` | 第 4 个参数 |
| `%rdx` | `%edx` | `%dx` | `%dl` | 第 3 个参数 |
| `%rsi` | `%esi` | `%si` | `%sil` | 第 2 个参数 |
| `%rdi` | `%edi` | `%di` | `%dil` | 第 1 个参数 |
| `%rbp` | `%ebp` | `%bp` | `%bpl` | 被调用者保存 |
| `%rsp` | `%esp` | `%sp` | `%spl` | 栈指针 |
| `%r8` | `%r8d` | `%r8w` | `%r8b` | 第 5 个参数 |
| `%r9` | `%r9d` | `%r9w` | `%r9b` | 第 6 个参数 |
| `%r10` | `%r10d` | `%r10w` | `%r10b` | 调用者保存 |
| `%r11` | `%r11d` | `%r11w` | `%r11b` | 调用者保存 |
| `%r12` | `%r12d` | `%r12w` | `%r12b` | 被调用者保存 |
| `%r13` | `%r13d` | `%r13w` | `%r13b` | 被调用者保存 |
| `%r14` | `%r14d` | `%r14w` | `%r14b` | 被调用者保存 |
| `%r15` | `%r15d` | `%r15w` | `%r15b` | 被调用者保存 |

以寄存器为目的位置时，**写入 1 或 2 字节会保留其余字节，写入 4 字节则将高 4 字节清零**。例如，写 `%al` 只修改 `%rax` 的低 8 位；`movl %eax, %edx` 写入 `%edx` 后，`%rdx` 的高 32 位也会变为 0。

表中的用途遵循本章使用的调用约定。**调用者保存**表示调用者若需要在函数调用后继续使用原值，就要在调用前保存它；**被调用者保存**表示被调用函数若使用该寄存器，就必须在返回前恢复原值。栈指针 `%rsp` 指向运行时栈的栈顶。

## 3.2 操作数指示符

**操作数（Operand）指明指令使用的源数据，以及存放结果的目的位置**。源数据可以是常数，也可以来自寄存器或内存；结果可以写入寄存器或内存。操作数分为以下三类。

- **立即数（Immediate）**表示常数值。在 AT&T 语法中，写作 `$` 后跟一个整数，例如 `$-577`、`$0x1F`。不同指令允许的立即数范围不同。
- **寄存器（Register）**表示某个寄存器中的内容。根据所用的寄存器名称，可以取低位的 1、2、4 字节或完整的 8 字节，例如 `%al`、`%ax`、`%eax` 和 `%rax`。用 $r_a$ 表示任意寄存器的标识，用 $R[r_a]$ 表示其中的值，即把寄存器集合看作数组 $R$，以寄存器标识作为索引。
- **内存引用（Memory Reference）**表示内存中某个位置的数据。它先计算要访问的地址，这个地址称为**有效地址**，再读取从该地址开始的相应字节。用 $M_b[\mathrm{Addr}]$ 表示从地址 $\mathrm{Addr}$ 开始的 $b$ 个字节组成的值；为简便，通常省略下标 $b$，写作 $M[\mathrm{Addr}]$。

| 类型 | 格式 | 操作数值 | 名称 |
| --- | --- | --- | --- |
| 立即数 | `$Imm` | $\mathrm{Imm}$ | 立即数寻址 |
| 寄存器 | `ra` | $R[r_a]$ | 寄存器寻址 |
| 内存 | `Imm` | $M[\mathrm{Imm}]$ | 绝对寻址 |
| 内存 | `(ra)` | $M[R[r_a]]$ | 间接寻址 |
| 内存 | `Imm(ra)` | $M[\mathrm{Imm}+R[r_a]]$ | （基址＋偏移量）寻址 |
| 内存 | `(rb,ri)` | $M[R[r_b]+R[r_i]]$ | 变址寻址 |
| 内存 | `Imm(rb,ri)` | $M[\mathrm{Imm}+R[r_b]+R[r_i]]$ | 变址寻址 |
| 内存 | `(,ri,s)` | $M[R[r_i]\cdot s]$ | 比例变址寻址 |
| 内存 | `Imm(,ri,s)` | $M[\mathrm{Imm}+R[r_i]\cdot s]$ | 比例变址寻址 |
| 内存 | `(rb,ri,s)` | $M[R[r_b]+R[r_i]\cdot s]$ | 比例变址寻址 |
| 内存 | `Imm(rb,ri,s)` | $M[\mathrm{Imm}+R[r_b]+R[r_i]\cdot s]$ | 比例变址寻址 |

表中 `Imm` 表示整数常量；`ra` 表示任意寄存器，`rb`、`ri` 分别表示基址寄存器和变址寄存器，实际书写时使用 `%rax` 等寄存器名称。基址和变址寄存器均为 64 位，比例因子 `s` 只能取 **1、2、4、8**。

一般的内存引用形式 `Imm(rb,ri,s)` 包含四个部分：偏移量 `Imm`、基址寄存器 `rb`、变址寄存器 `ri` 和比例因子 `s`。其有效地址为 $\mathrm{Imm}+R[r_b]+R[r_i]\cdot s$，其他寻址形式可通过省略其中的部分得到。

## 3.3 数据传送指令

数据传送指令将数据从源位置复制到目的位置。在 AT&T 汇编语法中，**源操作数写在前，目的操作数写在后**，例如 `movq %rax, %rdx` 将 `%rax` 中的数据复制到 `%rdx`。普通传送直接复制数据；将较小的值复制到较大的寄存器时，还可以使用零扩展或符号扩展传送。

### 3.3.1 普通传送

**MOV 类指令把数据从源位置复制到目的位置，传送过程中不改变数据的位表示。** `movb`、`movw`、`movl` 和 `movq` 执行相同的操作，分别传送 1、2、4、8 字节。源操作数可以是立即数、寄存器或内存引用，目的操作数可以是寄存器或内存引用；一条 MOV 指令不能同时读写两个内存位置，因此源和目的不能同时是内存引用。

| 指令 | 效果 | 说明 |
| --- | --- | --- |
| `movb S,D` | $D \leftarrow S$ | 传送字节，1 字节 |
| `movw S,D` | $D \leftarrow S$ | 传送字，2 字节 |
| `movl S,D` | $D \leftarrow S$ | 传送双字，4 字节 |
| `movq S,D` | $D \leftarrow S$ | 传送四字，8 字节 |
| `movabsq I,R` | $R \leftarrow I$ | 传送绝对四字，8 字节立即数只能传送到寄存器 |

内存之间的复制需要先把数据读入寄存器，再写入目的内存。寄存器名称所表示的宽度必须与指令后缀一致。

下面五条指令展示了源与目的操作数的五种合法组合。

| 指令 | 源与目的类型 | 传送大小 |
| --- | --- | --- |
| `movl $0x4050,%eax` | 立即数 → 寄存器 | 4 字节 |
| `movw %bp,%sp` | 寄存器 → 寄存器 | 2 字节 |
| `movb (%rdi,%rcx),%al` | 内存 → 寄存器 | 1 字节 |
| `movb $-17,(%rsp)` | 立即数 → 内存 | 1 字节 |
| `movq %rax,-12(%rbp)` | 寄存器 → 内存 | 8 字节 |

常规 `movq` 的立即数形式使用可表示为 32 位补码的值，并将它符号扩展到 64 位。**`movabsq` 可以传送任意 64 位立即数，但目的必须是寄存器**。

普通传送通常只修改目的所指定的字节。**`movl` 以寄存器为目的时，还会将该寄存器的高 4 字节清零**。以下指令依次执行，展示了不同传送宽度对 `%rax` 的影响。

```asm
    movabsq $0x0011223344556677, %rax  # rax = 0011223344556677
    movb $-1, %al                    # rax = 00112233445566ff
    movw $-1, %ax                    # rax = 001122334455ffff
    movl $-1, %eax                   # rax = 00000000ffffffff
    movq $-1, %rax                   # rax = ffffffffffffffff
```

### 3.3.2 扩展传送

把较小的源值复制到较大的目的寄存器时，目的寄存器中多出的高位需要由传送指令填充。扩展传送分为两类：**MOVZ 类以零扩展方式传送，用 0 填充高位；MOVS 类以符号扩展方式传送，复制源操作数的最高位来填充高位。** 两类指令都可以使用寄存器或内存作为源，但目的必须是寄存器。指令名末尾的两个大小后缀分别表示源操作数和目的操作数的大小，例如 `movzbq` 表示把字节零扩展为四字。

MOVZ 类指令如下：

| 指令 | 效果 | 说明 |
| --- | --- | --- |
| `movzbw S,R` | $R \leftarrow \operatorname{ZeroExtend}(S)$ | 将字节零扩展为字 |
| `movzbl S,R` | $R \leftarrow \operatorname{ZeroExtend}(S)$ | 将字节零扩展为双字 |
| `movzwl S,R` | $R \leftarrow \operatorname{ZeroExtend}(S)$ | 将字零扩展为双字 |
| `movzbq S,R` | $R \leftarrow \operatorname{ZeroExtend}(S)$ | 将字节零扩展为四字 |
| `movzwq S,R` | $R \leftarrow \operatorname{ZeroExtend}(S)$ | 将字零扩展为四字 |

MOVS 类指令如下：

| 指令 | 效果 | 说明 |
| --- | --- | --- |
| `movsbw S,R` | $R \leftarrow \operatorname{SignExtend}(S)$ | 将字节符号扩展为字 |
| `movsbl S,R` | $R \leftarrow \operatorname{SignExtend}(S)$ | 将字节符号扩展为双字 |
| `movswl S,R` | $R \leftarrow \operatorname{SignExtend}(S)$ | 将字进行符号扩展，得到双字 |
| `movsbq S,R` | $R \leftarrow \operatorname{SignExtend}(S)$ | 将字节符号扩展为四字 |
| `movswq S,R` | $R \leftarrow \operatorname{SignExtend}(S)$ | 将字进行符号扩展，得到四字 |
| `movslq S,R` | $R \leftarrow \operatorname{SignExtend}(S)$ | 将双字符号扩展为四字 |
| `cltq` | $\%rax \leftarrow \operatorname{SignExtend}(\%eax)$ | 将 `%eax` 符号扩展到 `%rax` |

零扩展指令中没有 `movzlq`。把 4 字节值传送到寄存器时，`movl` 本身就会把目的寄存器的高 4 字节置为 0，因此可以用 `movl` 完成双字到四字的零扩展。`cltq` 没有显式操作数，固定以 `%eax` 为源、以 `%rax` 为目的，效果与 `movslq %eax,%rax` 相同，但编码更紧凑。

例如，源字节 `0xaa` 的最高位为 1。下面依次比较普通传送、符号扩展和零扩展的结果。

```asm
    movabsq $0x0011223344556677, %rax
    movb $0xaa, %dl
    movb %dl, %al       # rax = 00112233445566aa
    movsbq %dl, %rax    # rax = ffffffffffffffaa
    movzbq %dl, %rax    # rax = 00000000000000aa
```

`movb` 保留目的寄存器的其余字节，`movsbq` 将源字节的最高位复制到高 56 位，`movzbq` 将高 56 位全部填为 0。

## 3.4 数据传送示例

`exchange` 将 `y` 写入 `xp` 指向的位置，并返回该位置原来的值。参数 `xp`、`y` 分别放在 `%rdi`、`%rsi` 中，返回值放在 `%rax` 中。

```c
long exchange(long *xp, long y) {
    long x = *xp;
    *xp = y;
    return x;
}
```

```asm
exchange:
    movq (%rdi), %rax    # 读取 *xp，保存为返回值
    movq %rsi, (%rdi)    # 将 y 写入 *xp
    ret
```

**指针的值就是地址，间接引用通过内存访问实现**。这里 `%rdi` 保存地址，`(%rdi)` 访问该地址处的值。局部变量 `x` 直接保存在 `%rax` 中，不需要另在栈上分配空间。例如，`a=4` 时执行 `b=exchange(&a,3)`，结果为 `a=3`、`b=4`。

## 3.5 压入和弹出栈数据

栈是一种只能在同一端添加和删除数据的数据结构，这一端称为**栈顶**。`push` 操作把值压入栈顶，`pop` 操作从栈顶弹出值，因此栈遵循**后进先出**原则：弹出的总是最近压入且尚未弹出的值。程序栈将在后面的过程调用中用于保存返回地址、寄存器和局部数据。

x86-64 的程序栈位于内存中，并且**向低地址方向增长**。因此，栈顶元素的地址是当前所有栈中元素地址中最低的，栈指针 `%rsp` 保存这个地址。这里的 `pushq` 和 `popq` 每次处理一个四字，即 8 字节；压栈会使 `%rsp` 减小，弹栈会使 `%rsp` 增大。

| 指令 | 效果 | 说明 |
| --- | --- | --- |
| `pushq S` | $R[\%rsp] \leftarrow R[\%rsp]-8$；$M[R[\%rsp]] \leftarrow S$ | 将四字压入栈 |
| `popq D` | $D \leftarrow M[R[\%rsp]]$；$R[\%rsp] \leftarrow R[\%rsp]+8$ | 将四字弹出栈 |

压入一个四字时，处理器先将 `%rsp` 减 8，再把源值写入新的栈顶地址。因此，`pushq %rbp` 的作用等价于：

![pushq 使栈指针减 8，并把源值写入新的栈顶](figures/chapter03/stack-push.png)

```asm
    subq $8, %rsp
    movq %rbp, (%rsp)
```

弹出一个四字时，处理器先读取 `%rsp` 所指位置的值，再将 `%rsp` 加 8。因此，`popq %rax` 的作用等价于：

![popq 读出栈顶值并使栈指针加 8](figures/chapter03/stack-pop.png)

```asm
    movq (%rsp), %rax
    addq $8, %rsp
```

例如，初始 `%rsp=0x108`、`%rax=0x123`。执行 `pushq %rax` 后，`%rsp=0x100`，地址 `0x100` 处保存 `0x123`；再执行 `popq %rdx`，`%rdx` 得到 `0x123`，`%rsp` 恢复为 `0x108`。弹出后，原内存字节仍保留，直到被后续写入覆盖。

栈内的数据也可以用普通寻址方式访问。例如，栈顶元素为 8 字节时，`movq 8(%rsp),%rdx` 读取紧邻栈顶的下一个元素。

# 4. 算术和逻辑操作

## 4.1 加载有效地址

| 指令 | 效果 | 说明 |
| --- | --- | --- |
| `leaq S,D` | $D \leftarrow \&S$ | 加载有效地址 |

加载有效地址（Load Effective Address）指令 `leaq S,D` 可以看作 `movq` 的一种变形。源操作数 `S` 采用内存引用的写法，但 **`leaq` 不访问该地址处的内存，而是直接计算有效地址，并把地址值写入目的寄存器 `D`**。目的操作数只能是寄存器。

这种指令首先可以为后续的内存访问生成指针。例如，若 `%rdi` 保存数组首地址，`leaq 8(%rdi),%rax` 会把首地址加 8 后写入 `%rax`，而不会读取这两个地址中的任何数据。另一方面，有效地址本身具有 $\mathrm{Imm}+R[r_b]+R[r_i]\cdot s$ 的形式，因此 `leaq` 也常用于计算只包含加法和有限倍数乘法的整数表达式。例如，当 `%rdx` 的值为 $x$ 时，`leaq 7(%rdx,%rdx,4),%rax` 计算 $x+4x+7=5x+7$。这种用法与内存访问无关。

例如，`scale` 计算 `x+4*y+12*z`。三个参数分别位于 `%rdi`、`%rsi`、`%rdx`，返回值位于 `%rax`。

```c
long scale(long x, long y, long z) {
    long t = x + 4 * y + 12 * z;
    return t;
}
```

```asm
scale:
    leaq (%rdi,%rsi,4), %rax   # x+4*y
    leaq (%rdx,%rdx,2), %rdx   # 3*z
    leaq (%rax,%rdx,4), %rax   # x+4*y+12*z
    ret
```

第一条指令把 $x+4y$ 保存到 `%rax`。第二条指令把 `%rdx` 中的 $z$ 改写为 $3z$。最后一条指令计算 $(x+4y)+4(3z)$，得到返回值 $x+4y+12z$。三条指令都只使用寻址运算完成计算，没有访问内存。

## 4.2 一元和二元操作

算术和逻辑指令会直接修改目的操作数。按照操作数的数量，可以分为一元操作和二元操作。除特别说明外，这些指令都有 `b`、`w`、`l`、`q` 四种形式，分别处理 1、2、4、8 字节的数据。

**一元操作只有一个操作数，这个操作数既提供原值，也接收运算结果。** 它可以是寄存器，也可以是内存位置。例如，`incq (%rsp)` 先读取栈顶的 8 字节值，将它加 1，再把结果写回同一位置。其读写方式与 C 语言中的 `++`、`--` 等原地修改操作相似。

| 指令类 | 指令形式 | 效果 | 说明 |
| --- | --- | --- | --- |
| INC | `inc D` | $D \leftarrow D+1$ | 加 1 |
| DEC | `dec D` | $D \leftarrow D-1$ | 减 1 |
| NEG | `neg D` | $D \leftarrow -D$ | 取负 |
| NOT | `not D` | $D \leftarrow \sim D$ | 按位取反 |

**二元操作有源操作数 `S` 和目的操作数 `D`，其中 `D` 同时也是另一个源。** 指令先读取 `S` 和 `D` 的原值，计算结果，再把结果写回 `D`，可以概括为 $D \leftarrow D\;\mathrm{op}\;S$。这种形式对应 C 语言中的 `D op= S`。AT&T 语法把源写在前、目的写在后，因此 `subq %rax,%rdx` 表示从 `%rdx` 中减去 `%rax`，结果仍写回 `%rdx`。

| 指令类 | 指令形式 | 效果 | 说明 |
| --- | --- | --- | --- |
| ADD | `add S,D` | $D \leftarrow D+S$ | 加法 |
| SUB | `sub S,D` | $D \leftarrow D-S$ | 减法 |
| IMUL | `imul S,D` | $D \leftarrow D\times S$ | 乘法，保留与目的操作数等宽的低位 |
| XOR | `xor S,D` | $D \leftarrow D\mathbin{\hat{}}S$ | 按位异或 |
| OR | `or S,D` | $D \leftarrow D\mathbin{\vert}S$ | 按位或 |
| AND | `and S,D` | $D \leftarrow D\mathbin{\&}S$ | 按位与 |

二元操作的源 `S` 可以是立即数、寄存器或内存引用，目的 `D` 可以是寄存器或内存引用，但两个操作数不能同时引用内存。目的为内存时，处理器需要先从内存读取原值，完成运算，再把结果写回原地址。例如，`addq %rcx,(%rax)` 把 `%rcx` 的值加到地址 `%rax` 所指的四字上；`subq %rdx,8(%rax)` 则从地址 `%rax+8` 处的四字中减去 `%rdx` 的值。

## 4.3 移位操作

移位操作有两个操作数：第一个操作数 `k` 给出移位量，第二个操作数 `D` 是需要移位的值，同时也是结果的写入位置。目的操作数可以是寄存器或内存位置。与其他算术指令一样，指令后缀 `b`、`w`、`l`、`q` 分别指定 1、2、4、8 字节的操作数宽度。

| 指令 | 效果 | 说明 |
| --- | --- | --- |
| `sal k,D` | $D \leftarrow D \ll k$ | 左移 |
| `shl k,D` | $D \leftarrow D \ll k$ | 左移，与 `sal` 相同 |
| `sar k,D` | $D \leftarrow D \gg_A k$ | 算术右移，左侧填充符号位 |
| `shr k,D` | $D \leftarrow D \gg_L k$ | 逻辑右移，左侧填充 0 |

左移指令有 `sal` 和 `shl` 两个名称，二者效果相同：原有位向左移动，右侧空出的位补 0。右移则必须区分两种形式：**`sar` 执行算术右移，用原值的最高位填充左侧，因而能够保持补码数的符号；`shr` 执行逻辑右移，左侧始终填 0。**

移位量 `k` 可以是立即数，也可以来自单字节寄存器 `%cl`。x86-64 不会使用 `%cl` 中的全部 8 位：对宽度为 $w$ 位的操作数，只使用 `%cl` 的低 $m$ 位，其中 $2^m=w$。因此，字节、字、双字和四字操作分别使用 `%cl` 的低 3、4、5、6 位。例如，当 `%cl=0xff` 时，`salb`、`salw`、`sall` 和 `salq` 的实际移位量分别是 7、15、31 和 63。

## 4.4 算术运算示例

下面的 `arith` 组合了异或、乘法、按位与和减法。

```c
long arith(long x, long y, long z) {
    long t1 = x ^ y;
    long t2 = z * 48;
    long t3 = t1 & 0x0F0F0F0F;
    long t4 = t2 - t3;
    return t4;
}
```

```asm
arith:
    xorq %rsi, %rdi               # t1=x^y
    leaq (%rdx,%rdx,2), %rax      # 3*z
    salq $4, %rax                 # t2=48*z
    andl $252645135, %edi         # t3=t1 & 0x0f0f0f0f
    subq %rdi, %rax               # t4=t2-t3
    ret
```

掩码的高 32 位全为 0，因此 `andl` 计算低 32 位并清零高 32 位，即可得到完整的 `t3`。一个寄存器可以先后保存多个程序值：这里 `%rax` 依次保存 `3*z`、`48*z` 和返回值。

## 4.5 特殊的算术操作

两个 64 位整数相乘，完整乘积可能需要 128 位。x86-64 对这种 16 字节的值提供了有限支持，并把它称为**八字（Oct Word）**。一对寄存器 `%rdx` 和 `%rax` 可以共同保存一个 128 位值，用 $R[\%rdx]:R[\%rax]$ 表示：$R[\%rdx]$ 是高 64 位，$R[\%rax]$ 是低 64 位。

| 指令 | 效果 | 说明 |
| --- | --- | --- |
| `imulq S` | $R[\%rdx]:R[\%rax] \leftarrow S \times R[\%rax]$ | 有符号全乘法 |
| `mulq S` | $R[\%rdx]:R[\%rax] \leftarrow S \times R[\%rax]$ | 无符号全乘法 |
| `cqto` | $R[\%rdx]:R[\%rax] \leftarrow \operatorname{SignExtend}(R[\%rax])$ | 将四字符号扩展为八字 |
| `idivq S` | $R[\%rax] \leftarrow R[\%rdx]:R[\%rax] \div S$<br>$R[\%rdx] \leftarrow R[\%rdx]:R[\%rax] \bmod S$ | 有符号除法 |
| `divq S` | $R[\%rax] \leftarrow R[\%rdx]:R[\%rax] \div S$<br>$R[\%rdx] \leftarrow R[\%rdx]:R[\%rax] \bmod S$ | 无符号除法 |

`imulq` 有两种形式。前面表格中的双操作数形式 `imulq S,D` 只保留乘积中与目的操作数等宽的低位；在结果被截断到 64 位时，有符号乘法和无符号乘法得到的低 64 位相同。这里的单操作数形式 `imulq S` 则计算两个有符号 64 位数的完整 128 位乘积。它固定把 `%rax` 作为一个乘数，把显式操作数 `S` 作为另一个乘数，并把结果写入 `%rdx:%rax`。`mulq S` 的寄存器使用方式相同，但执行无符号全乘法。汇编器根据操作数的数量区分两种 `imulq`。

例如，下面的函数计算两个无符号 64 位数的完整乘积，并把结果保存到 `dest` 指向的 16 字节内存中。

```c
#include <inttypes.h>

typedef unsigned __int128 uint128_t;

void store_uprod(uint128_t *dest, uint64_t x, uint64_t y) {
    *dest = x * (uint128_t)y;
}
```

```asm
store_uprod:
    movq %rsi, %rax       # 将 x 放入隐含乘数寄存器
    mulq %rdx             # 计算 x*y，结果位于 %rdx:%rax
    movq %rax, (%rdi)     # 保存乘积的低 64 位
    movq %rdx, 8(%rdi)    # 保存乘积的高 64 位
    ret
```

由于 x86-64 使用小端字节序，乘积的低 8 字节存放在较低地址 `(%rdi)`，高 8 字节存放在较高地址 `8(%rdi)`。

除法指令同样使用 `%rdx:%rax`，但此时它表示 128 位被除数，指令的显式操作数 `S` 表示除数。**`idivq` 和 `divq` 都把商写入 `%rax`，把余数写入 `%rdx`。** 在常见的 64 位除法中，需要先把 64 位被除数放入 `%rax`，再准备高 64 位：有符号除法使用 `cqto`，把 `%rax` 的符号位复制到 `%rdx` 的所有位；无符号除法则把 `%rdx` 清零。

下面的 `remdiv` 同时保存两个有符号 64 位数相除所得的商和余数。

```c
void remdiv(long x, long y, long *qp, long *rp) {
    long q = x / y;
    long r = x % y;
    *qp = q;
    *rp = r;
}
```

```asm
remdiv:
    movq %rdx, %r8       # qp 原本在 rdx，先保存
    movq %rdi, %rax      # 被除数 x
    cqto                  # 将 x 符号扩展为 %rdx:%rax
    idivq %rsi           # 用 %rdx:%rax 除以 y
    movq %rax, (%r8)     # 保存商
    movq %rdx, (%rcx)    # 保存余数
    ret
```

参数 `qp` 原本位于 `%rdx`，而 `cqto` 和 `idivq` 都要使用 `%rdx`，所以第一条指令先把 `qp` 保存到 `%r8`。随后将 `x` 放入 `%rax` 并用 `cqto` 组成 128 位被除数。除法完成后，`%rax` 中的商写入 `*qp`，`%rdx` 中的余数写入 `*rp`。

# 5. 控制流

## 5.1 条件码

除了通用寄存器，处理器还维护一组单比特的**条件码（Condition Codes）**。算术和逻辑指令在得到结果的同时设置这些位，用来记录结果的某些性质。后续指令可以根据条件码生成布尔值、执行条件跳转或进行条件传送。最常用的四个条件码如下。

| 条件码 | 名称 | 含义 |
| --- | --- | --- |
| CF | 进位标志（Carry Flag） | 最近的操作使最高位产生了进位。可用来检查无符号操作的溢出 |
| ZF | 零标志（Zero Flag） | 最近的操作得出的结果为 0 |
| SF | 符号标志（Sign Flag） | 最近的操作得到的结果为负数 |
| OF | 溢出标志（Overflow Flag） | 最近的操作导致一个补码溢出——正溢出或负溢出 |

以一条 ADD 指令计算 $t=a+b$ 为例，其中 $a$、$b$ 和 $t$ 都具有相同的 $w$ 位宽，$t$ 是截断到 $w$ 位后的结果。四个条件码可以理解为下面的判断。

| 条件码 | 设置条件 | 所表示的结果性质 |
| --- | --- | --- |
| CF | `(unsigned)t < (unsigned)a` | 无符号加法产生进位，即无符号溢出 |
| ZF | `t == 0` | 结果为零 |
| SF | `t < 0` | 补码结果为负数 |
| OF | `((a < 0) == (b < 0)) && ((t < 0) != (a < 0))` | 两个同号操作数相加后结果变号，即有符号溢出 |

CF 和 OF 描述的是两种不同的溢出。CF 把位模式解释为无符号整数，检查最高位是否产生进位；OF 把位模式解释为补码整数，检查数学结果是否超出有符号数的表示范围。同一次加法可能只设置其中一个，也可能两个都不设置。

除 `leaq` 外，前面介绍的算术和逻辑指令都会设置条件码；`leaq` 只计算地址，不改变条件码。不同指令对标志位的处理有所区别：

- `add`、`sub` 等算术指令根据运算结果设置条件码；
- `and`、`or`、`xor` 根据结果设置 ZF 和 SF，并将 CF、OF 清零；
- 移位指令把 CF 设置为最后一个被移出的位，并将 OF 清零；
- `inc` 和 `dec` 设置 OF、ZF、SF，但保留原来的 CF。

除了产生运算结果的指令，`CMP` 和 `TEST` 两类指令**只设置条件码，不保存计算结果**。它们都有 1、2、4、8 字节的形式。

`CMP S1,S2` 基于 `S2-S1` 设置条件码，用于比较两个操作数。

| 指令 | 说明 |
| --- | --- |
| `cmpb S1,S2` | 比较字节 |
| `cmpw S1,S2` | 比较字 |
| `cmpl S1,S2` | 比较双字 |
| `cmpq S1,S2` | 比较四字 |

`TEST S1,S2` 基于 `S1&S2` 设置条件码，用于测试两个操作数的位。

| 指令 | 说明 |
| --- | --- |
| `testb S1,S2` | 测试字节 |
| `testw S1,S2` | 测试字 |
| `testl S1,S2` | 测试双字 |
| `testq S1,S2` | 测试四字 |

`CMP` 的行为与 `SUB` 相同，但它只根据差值设置条件码，不把差值写回目的操作数。AT&T 语法仍然把源写在前、目的写在后，因此 `cmpq %rsi,%rdi` 基于 `%rdi-%rsi` 设置条件码。若两个操作数相等，差值为 0，ZF 就会置为 1；其他条件码可以进一步判断两个操作数的大小关系。

`TEST` 的行为与 `AND` 相同，但同样不保存按位与的结果。`testq %rax,%rax` 用同一个值与自身进行按位与，可以在不修改 `%rax` 的情况下判断它是负数、零还是正数。另一个常见用法是让其中一个操作数充当掩码，只检查另一个操作数中的指定比特。

## 5.2 访问条件码

条件码通常不会被直接读入通用寄存器。程序主要通过三种方式使用它们：

1. 根据条件码的某种组合，将一个字节设置为 0 或 1；
2. 根据条件码决定是否跳转到程序的其他位置；
3. 根据条件码决定是否传送数据。

本节先介绍第一种方式，条件跳转和条件传送将在后面分别说明。

SET 指令根据某种条件码组合，把目的字节设置为 0 或 1。指令名中的后缀表示所测试的条件，而不是操作数大小。例如，`setl` 表示“小于时设置”（Set Less），`setb` 表示“低于时设置”（Set Below）；这里的 `l` 和 `b` 并不表示长字和字节。

| 指令 | 同义名 | 效果 | 设置条件 |
| --- | --- | --- | --- |
| `sete D` | `setz D` | $D \leftarrow \mathrm{ZF}$ | 相等／零 |
| `setne D` | `setnz D` | $D \leftarrow \sim\mathrm{ZF}$ | 不等／非零 |
| `sets D` |  | $D \leftarrow \mathrm{SF}$ | 负数 |
| `setns D` |  | $D \leftarrow \sim\mathrm{SF}$ | 非负数 |
| `setg D` | `setnle D` | $D \leftarrow \sim(\mathrm{SF}\mathbin{\hat{}}\mathrm{OF})\land\sim\mathrm{ZF}$ | 大于（有符号 >） |
| `setge D` | `setnl D` | $D \leftarrow \sim(\mathrm{SF}\mathbin{\hat{}}\mathrm{OF})$ | 大于等于（有符号 >=） |
| `setl D` | `setnge D` | $D \leftarrow \mathrm{SF}\mathbin{\hat{}}\mathrm{OF}$ | 小于（有符号 <） |
| `setle D` | `setng D` | $D \leftarrow (\mathrm{SF}\mathbin{\hat{}}\mathrm{OF})\lor\mathrm{ZF}$ | 小于等于（有符号 <=） |
| `seta D` | `setnbe D` | $D \leftarrow \sim\mathrm{CF}\land\sim\mathrm{ZF}$ | 超过（无符号 >） |
| `setae D` | `setnb D` | $D \leftarrow \sim\mathrm{CF}$ | 超过或相等（无符号 >=） |
| `setb D` | `setnae D` | $D \leftarrow \mathrm{CF}$ | 低于（无符号 <） |
| `setbe D` | `setna D` | $D \leftarrow \mathrm{CF}\lor\mathrm{ZF}$ | 低于或相等（无符号 <=） |

同义名表示同一条机器指令。例如，`setg` 的含义是“大于时设置”，`setnle` 的含义是“不小于等于时设置”，二者测试同一个条件。汇编器和反汇编器可能采用其中任意一个名字。

SET 指令的目的操作数只能是一个低位字节寄存器或一个字节大小的内存位置。指令只写这个字节，不会自动清除寄存器中的其余位。因此，如果需要得到完整的 32 位或 64 位布尔值，还要将这个字节零扩展。下面的函数计算有符号比较 `a<b`。

```c
int comp(long a, long b) {
    return a < b;
}
```

```asm
comp:
    cmpq %rsi, %rdi      # 根据 a-b 设置条件码
    setl %al             # a<b 时将 %al 设为 1，否则设为 0
    movzbl %al, %eax     # 将结果零扩展到 %eax
    ret
```

`cmpq %rsi,%rdi` 按 `%rdi-%rsi`，也就是 $a-b$ 设置条件码。`setl` 只写 `%al`，随后 `movzbl` 将它零扩展到 `%eax`；写入 `%eax` 又会把 `%rax` 的高 32 位清零，因此返回值最终是完整的 0 或 1。

有符号比较不能只查看差值的符号。没有发生溢出时，SF 能反映 $a-b$ 是否为负；发生溢出时，差值的符号会与真实大小关系相反。因此，有符号的 $a<b$ 由 $\mathrm{SF}\mathbin{\hat{}}\mathrm{OF}$ 判断。无符号减法在 $a<b$ 时产生借位并设置 CF，所以无符号比较主要使用 CF 和 ZF。

## 5.3 跳转指令

正常情况下，处理器按照指令在内存中的顺序依次执行。**跳转（Jump）指令会改变程序计数器，使程序从指定的目标位置继续执行。** 汇编代码通常用标号（Label）表示跳转目标，汇编器在生成目标文件时确定标号对应的指令地址。

例如，下面的 `jmp .L1` 跳过了对地址 0 的内存访问，直接从标号 `.L1` 处的 `popq` 继续执行。

```asm
    movq $0, %rax
    jmp .L1
    movq (%rax), %rdx    # 被跳过，否则会访问空地址
.L1:
    popq %rdx
```

`jmp` 是无条件跳转，执行到它时一定会转移到目标位置。无条件跳转有两种形式：

- **直接跳转**把标号写在指令中，例如 `jmp .L1`。汇编器把标号对应的目标编码到跳转指令中；
- **间接跳转**在操作数前加 `*`，从寄存器或内存中取得目标地址。例如，`jmp *%rax` 以 `R[%rax]` 作为目标地址，`jmp *(%rax)` 则从地址 `R[%rax]` 处读取目标地址。

其余跳转指令都是条件跳转。条件成立时，程序跳转到标号指定的位置；条件不成立时，继续执行紧随其后的指令。它们的名字、同义名和条件码组合与 SET 指令相对应。**条件跳转只能使用直接跳转形式。**

| 指令 | 同义名 | 跳转条件 | 说明 |
| --- | --- | --- | --- |
| `jmp` $Label$ |  | `1` | 直接跳转 |
| `jmp` $*Operand$ |  | `1` | 间接跳转 |
| `je` $Label$ | `jz` $Label$ | `ZF` | 相等／零 |
| `jne` $Label$ | `jnz` $Label$ | `~ZF` | 不相等／非零 |
| `js` $Label$ |  | `SF` | 负数 |
| `jns` $Label$ |  | `~SF` | 非负数 |
| `jg` $Label$ | `jnle` $Label$ | `~(SF ^ OF) & ~ZF` | 大于（有符号 >） |
| `jge` $Label$ | `jnl` $Label$ | `~(SF ^ OF)` | 大于或等于（有符号 >=） |
| `jl` $Label$ | `jnge` $Label$ | `SF ^ OF` | 小于（有符号 <） |
| `jle` $Label$ | `jng` $Label$ | <code>(SF ^ OF) &#124; ZF</code> | 小于或等于（有符号 <=） |
| `ja` $Label$ | `jnbe` $Label$ | `~CF & ~ZF` | 超过（无符号 >） |
| `jae` $Label$ | `jnb` $Label$ | `~CF` | 超过或相等（无符号 >=） |
| `jb` $Label$ | `jnae` $Label$ | `CF` | 低于（无符号 <） |
| `jbe` $Label$ | `jna` $Label$ | <code>CF &#124; ZF</code> | 低于或相等（无符号 <=） |

## 5.4 跳转指令的编码

汇编代码使用标号表示目标，机器指令则必须编码目标地址。最常用的方式是 **PC 相对寻址（PC-relative）**：指令中保存的不是目标的绝对地址，而是目标地址与跳转指令之后那条指令地址之间的差。这个偏移量可以用 1、2 或 4 字节编码。另一种方式是在指令中用 4 字节直接给出绝对地址；汇编器和链接器会选择合适的编码。

下面的代码包含一次前向跳转和一次后向跳转。

```asm
    movq %rdi, %rax
    jmp .L2
.L3:
    sarq %rax
.L2:
    testq %rax, %rax
    jg .L3
    rep; ret
```

目标文件中的反汇编结果如下。

```asm
0:  48 89 f8    mov %rdi,%rax
3:  eb 03       jmp 8 <loop+0x8>
5:  48 d1 f8    sar %rax
8:  48 85 c0    test %rax,%rax
b:  7f f8       jg 5 <loop+0x5>
d:  f3 c3       repz retq
```

地址 `0x3` 处的 `jmp` 长 2 字节，因此下一条指令位于 `0x5`。指令编码中的偏移量是 `0x03`，目标地址为 `0x5+0x03=0x8`。地址 `0xb` 处的 `jg` 同样长 2 字节，下一条指令位于 `0xd`；它的偏移字节 `0xf8` 是 8 位补码数 `-8`，所以目标地址为 `0xd-0x8=0x5`。

计算 PC 相对目标时，使用的是**跳转指令之后那条指令的地址**，而不是跳转指令自身的地址。链接后，整段代码可能被移动到新的内存位置，但跳转指令和目标之间的距离不变，因此这些相对偏移量通常不需要改变。这种编码既紧凑，也便于代码重定位。

示例末尾的 `repz retq` 中，`repz` 在这里不改变 `retq` 的返回行为，可以把它看作编译器为特定处理器加入的兼容性处理；它与本节的跳转目标计算无关。

## 5.5 用条件控制来实现条件分支

将 C 语言中的条件表达式和语句翻译成机器代码，最常用的方法是结合条件跳转和无条件跳转，用**控制的条件转移**选择执行路径。

下面的 `absdiff_se` 根据 `x<y` 计算两个数之差的绝对值。它还带有副作用：根据实际执行的分支，增加全局变量 `lt_cnt` 或 `ge_cnt`。

```c
long lt_cnt = 0;
long ge_cnt = 0;

long absdiff_se(long x, long y) {
    long result;
    if (x < y) {
        lt_cnt++;
        result = y - x;
    } else {
        ge_cnt++;
        result = x - y;
    }
    return result;
}
```

GCC 生成汇编代码后，还可以把机器代码的控制结构重新写成 C 语言形式。下面的 `gotodiff_se` 与 `absdiff_se` 执行相同的计算，但使用了 C 语言的 `goto` 语句。`goto x_ge_y` 与汇编中的无条件跳转相似，会把控制转移到标号 `x_ge_y:`；`if (x >= y) goto x_ge_y` 则只在条件成立时执行这个跳转。

日常程序中通常不建议使用 `goto`，因为它容易使代码难以阅读和调试。这里使用它，是为了构造与汇编程序控制流高度一致的 C 程序。**这种用 C 语言的标号和 `goto` 描述机器代码控制流的表示称为 goto 代码。**

```c
long gotodiff_se(long x, long y) {
    long result;
    if (x >= y)
        goto x_ge_y;
    lt_cnt++;
    result = y - x;
    return result;
x_ge_y:
    ge_cnt++;
    result = x - y;
    return result;
}
```

对应的汇编代码具有相同的控制结构。

```asm
absdiff_se:
    cmpq %rsi, %rdi          # 比较 x 和 y
    jge .L2                  # x>=y 时跳到 x_ge_y
    addq $1, lt_cnt(%rip)    # lt_cnt++
    movq %rsi, %rax
    subq %rdi, %rax          # result=y-x
    ret
.L2:
    addq $1, ge_cnt(%rip)    # ge_cnt++
    movq %rdi, %rax
    subq %rsi, %rax          # result=x-y
    ret
```

`cmpq %rsi,%rdi` 根据 $x-y$ 设置条件码。若 `x>=y`，`jge .L2` 跳到 `.L2`，增加 `ge_cnt` 并计算 `x-y`；若条件不成立，说明 `x<y`，程序不跳转，顺序增加 `lt_cnt` 并计算 `y-x`。两个代码块都以 `ret` 结束，因此执行完其中一个后函数立即返回，不需要再用无条件跳转越过另一个代码块。

对于一般形式的 `if-else`：

```c
if (test_expr)
    then_statement
else
    else_statement
```

其中 `test_expr` 是整数表达式，值为 0 时解释为假，非 0 时解释为真，`then_statement` 和 `else_statement` 只会执行一个。编译器可以把它组织成下面的控制流：先把测试结果保存为 `t`；当 `t` 为 0 时，条件跳转进入 `false` 代码块，否则顺序执行 `then_statement`；执行完真分支后，再无条件跳转到 `done`，从而跳过假分支。

```c
    t = test_expr;
    if (!t)
        goto false;
    then_statement;
    goto done;
false:
    else_statement;
done:
```

这段模板中的条件跳转负责选择分支，无条件跳转负责在执行完真分支后汇合到 `done`。这种方法只执行一个分支，因此即使分支包含内存访问、函数调用或修改程序状态等副作用，也能保持 C 程序规定的行为。

## 5.6 用条件传送来实现条件分支

条件控制依赖测试结果改变指令流。另一种策略是**同时计算两个候选结果，再使用条件传送指令选择其中一个**。下面的 `absdiff` 没有修改全局计数器等副作用，因此可以采用这种方式。

```c
long absdiff(long x, long y) {
    long result;
    if (x < y)
        result = y - x;
    else
        result = x - y;
    return result;
}
```

下面的等价 C 代码更直接地表示条件传送的计算过程：先得到 `y-x` 和 `x-y`，再根据 `x>=y` 决定是否用后者替换前者。

```c
long cmovdiff(long x, long y) {
    long rval = y - x;
    long eval = x - y;
    long ntest = x >= y;
    if (ntest)
        rval = eval;
    return rval;
}
```

```asm
absdiff:
    movq %rsi, %rax
    subq %rdi, %rax       # rval=y-x
    movq %rdi, %rdx
    subq %rsi, %rdx       # eval=x-y
    cmpq %rsi, %rdi       # 比较 x 和 y
    cmovge %rdx, %rax     # x>=y 时 rval=eval
    ret
```

`cmovge` 在条件成立时把源寄存器 `%rdx` 的值复制到目的寄存器 `%rax`，条件不成立时保持 `%rax` 不变。无论测试结果如何，前面的两次减法都会执行，控制流不会因数据而改变。

条件传送指令的用途为：**条件成立时，指令把源操作数 $S$ 的值复制到目的寄存器 $R$，即 $R \leftarrow S$；条件不成立时，不进行复制，$R$ 保持原值。** 源 $S$ 可以是寄存器或内存位置，目的 $R$ 必须是寄存器。源和目的可以是 2、4 或 8 字节，不支持单字节条件传送。汇编器可以根据目的寄存器的名称推断操作数宽度，因此不同宽度使用相同的指令名。

| 指令 | 同义名 | 传送条件 | 说明 |
| --- | --- | --- | --- |
| `cmove` $S,R$ | `cmovz` $S,R$ | `ZF` | 相等／零 |
| `cmovne` $S,R$ | `cmovnz` $S,R$ | `~ZF` | 不相等／非零 |
| `cmovs` $S,R$ |  | `SF` | 负数 |
| `cmovns` $S,R$ |  | `~SF` | 非负数 |
| `cmovg` $S,R$ | `cmovnle` $S,R$ | `~(SF ^ OF) & ~ZF` | 大于（有符号 >） |
| `cmovge` $S,R$ | `cmovnl` $S,R$ | `~(SF ^ OF)` | 大于或等于（有符号 >=） |
| `cmovl` $S,R$ | `cmovnge` $S,R$ | `SF ^ OF` | 小于（有符号 <） |
| `cmovle` $S,R$ | `cmovng` $S,R$ | <code>(SF ^ OF) &#124; ZF</code> | 小于或等于（有符号 <=） |
| `cmova` $S,R$ | `cmovnbe` $S,R$ | `~CF & ~ZF` | 超过（无符号 >） |
| `cmovae` $S,R$ | `cmovnb` $S,R$ | `~CF` | 超过或相等（无符号 >=） |
| `cmovb` $S,R$ | `cmovnae` $S,R$ | `CF` | 低于（无符号 <） |
| `cmovbe` $S,R$ | `cmovna` $S,R$ | <code>CF &#124; ZF</code> | 低于或相等（无符号 <=） |

现代处理器通过流水线重叠多条指令的不同执行阶段。遇到条件跳转时，处理器必须预测接下来执行哪个分支；预测错误后，需要丢弃错误路径上已经完成的工作，再从正确位置重新填充流水线。一次错误预测通常会浪费约 15～30 个时钟周期。在 Haswell 处理器的一组测试中，可预测分支每次调用约需 8 个周期，随机分支平均约需 17.5 个周期，由此可估计一次错误预测的代价约为 19 个周期；条件传送版本则稳定在约 8 个周期。

条件传送不要求处理器预测测试结果。处理器读取源值并检查条件码，条件成立时更新目的寄存器，否则保持目的寄存器不变。不过，它只能用于两个候选表达式都可以安全求值的情况。对于一般的条件表达式：

```c
v = test_expr ? then_expr : else_expr;
```

条件控制只计算实际选择的表达式，而条件传送需要采用下面的结构，同时计算两个候选值。

```c
    v = then_expr;
    ve = else_expr;
    t = test_expr;
    if (!t)
        v = ve;
```

如果任一候选表达式可能出错或产生副作用，就不能这样转换。例如：

```c
long cread(long *xp) {
    return xp ? *xp : 0;
}
```

若先无条件读取 `*xp`，即使随后根据 `xp==0` 选择 0，也可能已经解引用了空指针。因此，这个函数必须用条件跳转跳过非法的内存访问。前面的 `absdiff_se` 也不能改用条件传送，因为两个分支分别修改 `lt_cnt` 和 `ge_cnt`，同时执行会改变程序行为。

即使两个表达式都能安全求值，条件传送也不一定更快。如果某个候选结果的计算代价很高，同时计算两边会浪费大量工作。编译器需要在额外计算的开销与分支预测失败的代价之间权衡，通常只在两个候选表达式都较容易计算时使用条件传送。

## 5.7 循环

C 语言提供 `do-while`、`while` 和 `for` 三种循环。汇编语言没有与它们直接对应的循环指令，编译器使用条件测试和跳转组合出相同的控制流。三种循环最终都会被转换成包含标号和条件跳转的 goto 代码。

### 5.7.1 `do-while` 循环

`do-while` 的通用形式为：

```c
do
    body_statement
while (test_expr);
```

程序先执行 `body_statement`，再计算 `test_expr`。测试结果非 0 时返回循环开头，结果为 0 时退出，因此循环体至少执行一次。它可以直接翻译成下面的 goto 代码：

```c
loop:
    body_statement;
    t = test_expr;
    if (t)
        goto loop;
```

每轮先执行循环体，再在尾部测试是否跳回 `loop`，所以这种结构只需要一个条件跳转。

例如，`fact_do` 对正整数 `n` 计算阶乘，每轮将当前的 `n` 乘入结果，再将 `n` 减 1。

```c
long fact_do(long n) {
    long result = 1;
    do {
        result *= n;
        n = n - 1;
    } while (n > 1);
    return result;
}
```

对应的 goto 代码把循环体和尾部测试显式写出：

```c
long fact_do_goto(long n) {
    long result = 1;
loop:
    result *= n;
    n = n - 1;
    if (n > 1)
        goto loop;
    return result;
}
```

```asm
fact_do:
    movl $1, %eax
.L2:
    imulq %rdi, %rax
    subq $1, %rdi
    cmpq $1, %rdi
    jg .L2
    rep; ret
```

`%rdi` 保存 `n`，`%rax` 初始化为 1 并保存 `result`。每轮在乘法和减法之后，用 `cmpq` 检查新的 `n`；`jg` 在 `n>1` 时跳回 `.L2`。这个版本在第一次测试前就执行循环体，因此只用于正整数阶乘。

### 5.7.2 `while` 循环

`while` 的通用形式为：

```c
while (test_expr)
    body_statement
```

它与 `do-while` 的区别是：第一次执行 `body_statement` 之前就要计算 `test_expr`，所以循环体可能一次也不执行。GCC 主要使用两种方法完成初始测试。

第一种翻译方法称为**跳转到中间（Jump to Middle）**。它先用无条件跳转到达循环末尾的测试位置，以此完成进入循环前的初始测试；测试成立时，再跳回循环体。

```c
    goto test;
loop:
    body_statement;
test:
    t = test_expr;
    if (t)
        goto loop;
```

阶乘函数的 `while` 版本可以正确处理 `0!`，因为 `n<=1` 时初始测试失败，循环体不会执行。

```c
long fact_while(long n) {
    long result = 1;
    while (n > 1) {
        result *= n;
        n = n - 1;
    }
    return result;
}
```

```c
long fact_while_jm_goto(long n) {
    long result = 1;
    goto test;
loop:
    result *= n;
    n = n - 1;
test:
    if (n > 1)
        goto loop;
    return result;
}
```

```asm
fact_while:
    movl $1, %eax
    jmp .L5
.L6:
    imulq %rdi, %rax
    subq $1, %rdi
.L5:
    cmpq $1, %rdi
    jg .L6
    rep; ret
```

入口处的 `jmp .L5` 先执行测试。只有 `n>1` 时，`jg .L6` 才进入循环体；每轮结束后控制顺序落到 `.L5`，再次测试。

第二种翻译方法称为 **Guarded-do**。它先用条件分支完成入口检查：初始条件不成立时直接跳到 `done`，条件成立时则把剩余循环转换为 `do-while`。转换后的中间形式为：

```c
    t = test_expr;
    if (!t)
        goto done;
    do
        body_statement;
    while (test_expr);
done:
```

再把其中的 `do-while` 翻译成 goto 代码：

```c
    t = test_expr;
    if (!t)
        goto done;
loop:
    body_statement;
    t = test_expr;
    if (t)
        goto loop;
done:
```

对阶乘函数采用 guarded-do，可以得到：

```c
long fact_while_gd_goto(long n) {
    long result = 1;
    if (n <= 1)
        goto done;
loop:
    result *= n;
    n = n - 1;
    if (n != 1)
        goto loop;
done:
    return result;
}
```

入口测试保证只有 `n>1` 才进入循环。因此进入循环后，每轮把 `n` 减 1，继续条件 `n>1` 可以简化为 `n!=1`。这体现了 guarded-do 形式允许编译器利用入口测试进一步优化循环内部的测试。

### 5.7.3 `for` 循环

`for` 循环的通用形式为：

```c
for (init_expr; test_expr; update_expr)
    body_statement
```

它的执行顺序是：先执行一次 `init_expr`；每轮先计算 `test_expr`，结果为 0 时退出；否则执行 `body_statement`，再执行 `update_expr`。除涉及 `continue` 的特殊情况外，它等价于下面的 `while` 循环：

```c
init_expr;
while (test_expr) {
    body_statement;
    update_expr;
}
```

编译器再按照 `while` 的两种翻译方法处理这个循环。跳转到中间形式为：

```c
    init_expr;
    goto test;
loop:
    body_statement;
    update_expr;
test:
    t = test_expr;
    if (t)
        goto loop;
```

guarded-do 形式为：

```c
    init_expr;
    t = test_expr;
    if (!t)
        goto done;
loop:
    body_statement;
    update_expr;
    t = test_expr;
    if (t)
        goto loop;
done:
```

例如，阶乘也可以从 2 开始逐项相乘。

```c
long fact_for(long n) {
    long i;
    long result = 1;
    for (i = 2; i <= n; i++)
        result *= i;
    return result;
}
```

这个循环的四个组成部分为：

- `init_expr`：`i=2`；
- `test_expr`：`i<=n`；
- `body_statement`：`result*=i`；
- `update_expr`：`i++`。

先将它改写为等价的 `while` 循环：

```c
long fact_for_while(long n) {
    long i = 2;
    long result = 1;
    while (i <= n) {
        result *= i;
        i++;
    }
    return result;
}
```

再采用跳转到中间形式，可以得到接近汇编结构的 goto 代码：

```c
long fact_for_jm_goto(long n) {
    long i = 2;
    long result = 1;
    goto test;
loop:
    result *= i;
    i++;
test:
    if (i <= n)
        goto loop;
    return result;
}
```

```asm
fact_for:
    movl $1, %eax
    movl $2, %edx
    jmp .L8
.L9:
    imulq %rdx, %rax
    addq $1, %rdx
.L8:
    cmpq %rdi, %rdx
    jle .L9
    rep; ret
```

`%rax` 保存 `result`，`%rdx` 保存 `i`。初始化完成后先跳到 `.L8` 测试 `i<=n`；条件成立时执行乘法和自增，再回到测试位置。还原汇编中的 `for` 循环时，也要分别找出初始化、测试、循环体和更新四部分。

三种 C 循环最终都通过条件测试和跳转实现。`do-while` 天然对应尾部测试；`while` 和 `for` 还需要用跳转到中间或 guarded-do 完成第一次测试。

## 5.8 `switch` 语句

`switch` 语句根据一个整数索引值进行多重分支，适合处理具有多种可能结果的测试。当分支数量较多、分支值的分布又比较密集时，GCC 通常使用**跳转表（Jump Table）**实现 `switch`。跳转表是一个由代码地址组成的数组：索引值确定要读取的表项，表项中的地址确定接下来执行哪个代码块。因此，无论表中有多少个分支，程序都只需进行一次表项访问和一次间接跳转，执行时间不会随 `case` 数量线性增长。

下面的函数包含不连续的分支值、多个 `case` 共享同一段代码，以及一个分支继续执行下一个分支的情况。

```c
void switch_eg(long x, long n, long *dest) {
    long val = x;
    switch (n) {
    case 100:
        val *= 13;
        break;
    case 102:
        val += 10;
        /* Fall through */
    case 103:
        val += 11;
        break;
    case 104:
    case 106:
        val *= val;
        break;
    default:
        val = 0;
    }
    *dest = val;
}
```

`n` 的有效分支值分布在 100～106 之间。编译器先计算 `index = n - 100`，把这一范围转换为 0～6，再用 `index` 访问跳转表。下面的扩展 C 代码明确写出了这个过程；其中，`&&loc_A` 表示代码标号 `loc_A` 的地址，`goto *jt[index]` 根据表项中保存的地址跳转。这种**计算 `goto`（Computed Goto）**是 GCC 对 C 语言的扩展。

```c
void switch_eg_impl(long x, long n, long *dest) {
    static void *jt[7] = {
        &&loc_A, &&loc_def, &&loc_B, &&loc_C,
        &&loc_D, &&loc_def, &&loc_D
    };
    unsigned long index = n - 100;
    long val;

    if (index > 6)
        goto loc_def;
    goto *jt[index];

loc_A:                     /* case 100 */
    val = x * 13;
    goto done;
loc_B:                     /* case 102 */
    x = x + 10;
                            /* Fall through */
loc_C:                     /* case 103 */
    val = x + 11;
    goto done;
loc_D:                     /* case 104, 106 */
    val = x * x;
    goto done;
loc_def:                   /* default */
    val = 0;
done:
    *dest = val;
}
```

这里将 `index` 声明为无符号数，可以用一次 `index > 6` 同时排除两类无效值：大于 106 的 `n` 会得到大于 6 的索引，小于 100 的 `n` 在无符号表示下则会成为很大的正数。两者都进入默认分支。

下面的图展示了 `switch`、跳转表和各个代码块之间的关系。多个表项可以指向同一个代码块，一个代码块也可以不经跳转而继续执行紧随其后的代码块。

![跳转表中的目标地址与代码块](figures/chapter03/jump-table.png)

对应的汇编代码将 `x`、`n` 和 `dest` 分别保存在 `%rdi`、`%rsi` 和 `%rdx` 中：

```asm
switch_eg:
    subq $100, %rsi                 # index = n - 100
    cmpq $6, %rsi
    ja .L8                          # index > 6，转到 default
    jmp *.L4(,%rsi,8)               # 跳转到 jt[index]
.L3:                                # case 100
    leaq (%rdi,%rdi,2), %rax
    leaq (%rdi,%rax,4), %rdi        # val = 13 * x
    jmp .L2
.L5:                                # case 102
    addq $10, %rdi                  # x = x + 10
.L6:                                # case 103
    addq $11, %rdi                  # val = x + 11
    jmp .L2
.L7:                                # case 104, 106
    imulq %rdi, %rdi                # val = x * x
    jmp .L2
.L8:                                # default
    movl $0, %edi                   # val = 0
.L2:
    movq %rdi, (%rdx)               # *dest = val
    ret
```

`jmp *.L4(,%rsi,8)` 是间接跳转。内存地址 `.L4 + 8 * index` 指向跳转表中的一个表项，每个表项占 8 字节；处理器先从该表项读出代码地址，再跳转到这个地址。跳转前的无符号比较保证 `index` 位于 0～6 之间，不会访问跳转表之外的内存。

跳转表存放在目标文件的只读数据段 `.rodata` 中，`.quad` 为每个表项分配 8 字节并填入相应代码标号的地址：

```asm
    .section .rodata
    .align 8
.L4:
    .quad .L3                       # index 0，case 100
    .quad .L8                       # index 1，case 101：default
    .quad .L5                       # index 2，case 102
    .quad .L6                       # index 3，case 103
    .quad .L7                       # index 4，case 104
    .quad .L8                       # index 5，case 105：default
    .quad .L7                       # index 6，case 106
```

跳转表直接反映了各个分支之间的关系：缺失的 `case 101` 和 `case 105` 都指向默认代码块 `.L8`；`case 104` 和 `case 106` 共用代码，因此两个表项都指向 `.L7`。`case 102` 对应的 `.L5` 末尾没有跳转指令，执行完 `x += 10` 后会继续进入紧随其后的 `.L6`，从而实现源码中没有 `break` 的贯穿执行。这样，程序只需一次跳转表访问，就能在五个不同的代码位置之间进行选择。


# 6. 过程

## 6.1 过程调用的基本机制

**过程（Procedure）是对代码的封装**：调用者通过一组参数指定输入，过程完成相应的功能，并可以返回一个值。函数、方法和子例程都是过程的不同形式。过程隐藏了功能的具体实现，只通过接口说明它需要哪些值，以及会产生什么结果。

假设过程 P 调用过程 Q，Q 执行完后再返回 P。机器必须完成以下工作：

1. **传递控制**：进入 Q 时，将程序计数器设置为 Q 的起始地址；Q 返回时，回到 P 中紧随调用之后的位置。
2. **传递数据**：P 将参数交给 Q，Q 将返回值交回 P。
3. **分配和释放内存**：Q 根据需要为局部数据分配存储空间，并在返回前释放这些空间。

x86-64 通过专门的调用和返回指令，以及一套寄存器和栈的使用约定实现这些机制。为了降低过程调用的开销，一个过程只使用自己实际需要的机制：不需要栈上存储的过程不会建立栈帧，不需要保存的寄存器也不会被保存。下面依次介绍运行时栈、控制转移和数据传送。

## 6.2 运行时栈

过程调用适合使用栈管理存储空间。P 调用 Q 时，P 以及调用链中更早的过程都会暂时停止；Q 只需为自己的局部数据和后续调用分配空间。Q 返回后，它分配的空间便不再需要，可以按与分配相反的顺序释放。这正好符合栈的后进先出规则。

x86-64 的栈向低地址方向增长，`%rsp` 指向栈顶。`pushq` 和 `popq` 可以在栈顶存入和取出数据；将 `%rsp` 减小一定的值可以分配一块未初始化的栈空间，将 `%rsp` 增大相同的值则释放这块空间。

一个过程在栈上使用的存储区域称为**栈帧（Stack Frame）**。当前正在执行的过程的栈帧总在栈顶。P 调用 Q 时，`call` 会将返回地址压入栈中，记录 Q 返回后应从 P 的哪个位置继续执行；这个返回地址保存的是 P 的状态，因此可以看作 P 的栈帧的一部分。随后，Q 可以继续降低 `%rsp`，为自己的栈帧分配空间。

Q 的栈帧可以包含保存的寄存器、局部变量，以及调用其他过程时用于放置额外参数的**参数构造区**。如果 Q 的整数或指针参数超过 6 个，P 还要在自己的栈帧中存放第 7 个及以后的参数。下面的图展示了这些区域之间的关系。

![调用方、被调用方与栈帧中的数据](figures/chapter03/stack-frame.png)

图中给出的是通用结构，并非每个过程都会使用所有区域。x86-64 只分配实际需要的部分：如果参数都能通过寄存器传递，局部变量也能保存在寄存器中，某些区域就可以省略；如果一个过程既不需要栈上局部存储，也不调用其他过程，它甚至可以完全不建立栈帧。这种不再调用其他过程的函数称为**叶子过程（Leaf Procedure）**。

## 6.3 转移控制

P 调用 Q 时，程序计数器（PC，x86-64 中为 `%rip`）必须被设置为 Q 的起始地址；Q 返回时，`%rip` 必须恢复为 P 中紧随调用指令之后的地址。x86-64 使用 `call` 和 `ret` 完成这一过程。

| 指令 | 作用 |
| --- | --- |
| `call Label` | 直接调用标号指定的过程 |
| `call *Operand` | 从寄存器或内存操作数取得目标地址，间接调用过程 |
| `ret` | 从过程调用中返回 |

`call` 不只是跳到另一个过程，还要保存将来返回的位置。设 `call` 后面一条指令的地址为 A，执行 `call` 时会同时发生两件事：先将 A 压入栈中，再把程序计数器设置为被调用过程的起始地址。A 称为**返回地址（Return Address）**。

`ret` 执行相反的操作：从栈顶弹出返回地址 A，再将程序计数器设置为 A。这样，被调用过程不需要知道是谁调用了它，只要执行 `ret`，就能回到本次调用之后继续执行。反汇编结果可能将这两条指令写成 `callq` 和 `retq`；在 x86-64 汇编中，这两组名称可以互换。

直接调用以代码标号作为目标。间接调用与间接跳转相似，目标前带有 `*`，目标地址可以来自寄存器，也可以来自内存。例如，`call *%rax` 调用入口地址保存在 `%rax` 中的过程。

前面介绍程序编码时使用的 `multstore` 包含一次直接调用：

```asm
multstore:
    pushq %rbx
    movq %rdx, %rbx
    call mult2
    movq %rax, (%rbx)
    popq %rbx
    ret
```

其中，地址 `0x400544` 处的 `call` 调用入口位于 `0x400550` 的 `mult2`。紧随 `call` 之后的指令位于 `0x400549`，因此 `0x400549` 就是这次调用的返回地址。执行 `call` 后，`%rsp` 从 `0x120` 减少到 `0x118`，返回地址 `0x400549` 被写入新的栈顶，同时 `%rip` 被设置为 `0x400550`，开始执行 `mult2`。

![call 将返回地址压栈并转入被调用过程](figures/chapter03/control-flow-call.png)

`mult2` 执行到 `ret` 时，栈顶仍保存着 `0x400549`。`ret` 将这个地址弹出，使 `%rsp` 恢复为 `0x120`，再把 `%rip` 设置为 `0x400549`。处理器因此回到 `multstore` 中 `call` 后面的 `movq` 指令，而不是回到 `call` 本身。

![ret 弹出返回地址并回到调用后的指令](figures/chapter03/control-flow-ret.png)

下面的例子展示了嵌套调用。`main` 调用 `top(100)`，`top` 再调用 `leaf(95)`：

```c
long leaf(long y) {
    return y + 2;
}

long top(long x) {
    return 2 * leaf(x - 5);
}
```

下面列出两个过程的反汇编代码，以及 `main` 中调用 `top` 的位置。每条指令用 L1～L2、T1～T4 或 M1～M2 标记，便于与后面的执行状态表对应。

```asm
# leaf(long y)，y 位于 %rdi
0000000000400540 <leaf>:
    400540: 48 8d 47 02       lea 0x2(%rdi),%rax       # L1：y + 2
    400544: c3                retq                      # L2：返回

# top(long x)，x 位于 %rdi
0000000000400545 <top>:
    400545: 48 83 ef 05       sub $0x5,%rdi             # T1：x - 5
    400549: e8 f2 ff ff ff    callq 400540 <leaf>        # T2：调用 leaf(x - 5)
    40054e: 48 01 c0          add %rax,%rax              # T3：将结果乘 2
    400551: c3                retq                      # T4：返回

# main 中调用 top(100) 的位置
    40055b: e8 e5 ff ff ff    callq 400545 <top>         # M1：调用 top(100)
    400560: 48 89 c2          mov %rax,%rdx              # M2：继续执行 main
```

下表按照实际执行顺序记录各条指令，所有状态值都是**该行指令执行之前**的值。PC 对应 `%rip`，`*%rsp` 表示栈顶保存的值；空白单元格表示此处未列出该值，并不表示它为 0。调用 `top(100)` 前，`%rdi` 为 100，`%rsp` 为 `0x7fffffffe820`。

| 标号 | PC | 指令 | `%rdi` | `%rax` | `%rsp` | `*%rsp` | 描述 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| M1 | `0x40055b` | `callq` | 100 | | `0x7fffffffe820` | | 调用 `top(100)` |
| T1 | `0x400545` | `sub` | 100 | | `0x7fffffffe818` | `0x400560` | 进入 `top` |
| T2 | `0x400549` | `callq` | 95 | | `0x7fffffffe818` | `0x400560` | 调用 `leaf(95)` |
| L1 | `0x400540` | `lea` | 95 | | `0x7fffffffe810` | `0x40054e` | 进入 `leaf` |
| L2 | `0x400544` | `retq` | | 97 | `0x7fffffffe810` | `0x40054e` | 从 `leaf` 返回 97 |
| T3 | `0x40054e` | `add` | | 97 | `0x7fffffffe818` | `0x400560` | 继续执行 `top` |
| T4 | `0x400551` | `retq` | | 194 | `0x7fffffffe818` | `0x400560` | 从 `top` 返回 194 |
| M2 | `0x400560` | `mov` | | 194 | `0x7fffffffe820` | | 继续执行 `main` |

M1 执行 `callq` 时，先将返回地址 `0x400560` 压栈，使 `%rsp` 从 `0x7fffffffe820` 减少到 `0x7fffffffe818`，再进入 `top`。T1 把 `%rdi` 从 100 减为 95；T2 再次执行 `callq`，将返回地址 `0x40054e` 压栈，使 `%rsp` 减少到 `0x7fffffffe810`，然后进入 `leaf`。此时栈顶的 `0x40054e` 用于返回 `top`，更高地址处的 `0x400560` 则仍保留着，用于之后返回 `main`。

L1 将 `%rax` 设置为 97。L2 执行 `retq`，从栈顶弹出 `0x40054e`，于是回到 T3，且 `%rsp` 恢复为 `0x7fffffffe818`。T3 将 `%rax` 加倍为 194；T4 再弹出栈顶的 `0x400560`，回到 M2。此时 `%rsp` 恢复为 `0x7fffffffe820`，与调用 `top` 之前相同。

返回地址的压入和弹出顺序与调用、返回顺序一致，因此栈能够保存嵌套调用所需的返回位置。过程执行 `ret` 前，必须先释放自己的栈空间并恢复压入的寄存器，使 `%rsp` 再次指向正确的返回地址。

## 6.4 数据传送

过程调用除了转移控制，还要传递参数和返回值。P 调用 Q 前，必须把参数放到约定的位置；Q 返回后，P 从 `%rax` 中取得整数或指针返回值。x86-64 的大部分过程间数据传送都通过寄存器完成。

前六个整数或指针参数按照参数列表中的顺序通过寄存器传递。使用哪个寄存器由参数的位置决定，使用寄存器的哪一部分则由参数大小决定。

| 参数位置 | 第 1 个 | 第 2 个 | 第 3 个 | 第 4 个 | 第 5 个 | 第 6 个 |
| --- | --- | --- | --- | --- | --- | --- |
| 64 位 | `%rdi` | `%rsi` | `%rdx` | `%rcx` | `%r8` | `%r9` |
| 32 位 | `%edi` | `%esi` | `%edx` | `%ecx` | `%r8d` | `%r9d` |
| 16 位 | `%di` | `%si` | `%dx` | `%cx` | `%r8w` | `%r9w` |
| 8 位 | `%dil` | `%sil` | `%dl` | `%cl` | `%r8b` | `%r9b` |

如果整数或指针参数超过 6 个，调用者必须在自己的栈帧中为第 7 个及以后的参数分配空间。参数 7 放在栈顶，其后的参数依次放在更高的地址；通过栈传递的每个参数所占空间都按 8 字节的倍数对齐。参数准备完成后，`call` 又会将返回地址压栈。因此，被调用过程刚进入且尚未改变 `%rsp` 时，`(%rsp)` 保存返回地址，第 7 个参数位于 `8(%rsp)`，第 8 个参数位于 `16(%rsp)`。

下面的 `proc` 有 8 个参数，包括不同宽度的整数和相应的指针。参数 `a1`～`a3p` 通过六个参数寄存器传递，`a4` 和 `a4p` 通过栈传递。

```c
void proc(long a1, long *a1p, int a2, int *a2p,
          short a3, short *a3p, char a4, char *a4p) {
    *a1p += a1;
    *a2p += a2;
    *a3p += a3;
    *a4p += a4;
}
```

```asm
proc:
    movq 16(%rsp), %rax          # 取出 a4p
    addq %rdi, (%rsi)            # *a1p += a1
    addl %edx, (%rcx)            # *a2p += a2
    addw %r8w, (%r9)             # *a3p += a3
    movl 8(%rsp), %edx           # 取出 a4 所在栈槽的低 4 字节
    addb %dl, (%rax)             # *a4p += a4，只使用 %dl
    ret
```

虽然栈上的参数槽按 8 字节的倍数安排，运算仍按照参数本身的类型选择数据宽度。`long`、`int`、`short` 和 `char` 分别使用 `addq`、`addl`、`addw` 和 `addb`。读取 `a4` 时，`movl` 从 `8(%rsp)` 读入 4 字节，但随后的 `addb` 只使用 `%edx` 的低 8 位 `%dl`，也就是实际的 `char` 参数。

## 6.5 栈上的局部存储

局部数据通常可以保存在寄存器中，但有些情况下必须放在内存中：

- **寄存器不足**，无法存放所有局部数据。
- **对局部变量使用地址运算符 `&`**，需要为它生成可通过指针访问的内存地址。
- **局部变量是数组或结构体**，需要通过数组或结构体引用访问其中的数据。

过程通常通过减小 `%rsp` 在栈上分配空间，将这些局部数据放在自己的栈帧中，并在返回前通过增大 `%rsp` 释放空间。

下面的 `swap_add` 交换两个指针所指向的值，并返回它们的和。`caller` 将局部变量 `arg1` 和 `arg2` 的地址传给 `swap_add`，再用交换后的两个值计算差。

```c
long swap_add(long *xp, long *yp) {
    long x = *xp;
    long y = *yp;
    *xp = y;
    *yp = x;
    return x + y;
}

long caller(void) {
    long arg1 = 534;
    long arg2 = 1057;
    long sum = swap_add(&arg1, &arg2);
    long diff = arg1 - arg2;
    return sum * diff;
}
```

因为 `swap_add` 要通过指针读写 `arg1` 和 `arg2`，`caller` 必须在栈上为这两个变量分配空间。其汇编代码如下：

```asm
caller:
    subq $16, %rsp             # 分配 16 字节栈空间
    movq $534, (%rsp)          # arg1 = 534
    movq $1057, 8(%rsp)        # arg2 = 1057
    leaq 8(%rsp), %rsi         # 第二个参数 &arg2
    movq %rsp, %rdi            # 第一个参数 &arg1
    call swap_add
    movq (%rsp), %rdx          # 读取交换后的 arg1
    subq 8(%rsp), %rdx         # diff = arg1 - arg2
    imulq %rdx, %rax           # sum * diff
    addq $16, %rsp             # 释放栈空间
    ret
```

设分配空间后的 `%rsp` 为 S，则 `arg1` 位于 S，`arg2` 位于 S+8。`movq %rsp, %rdi` 将 `arg1` 的地址作为第一个参数，`leaq 8(%rsp), %rsi` 计算 `arg2` 的地址作为第二个参数。**这里传递的是变量的地址，`swap_add` 因而能够直接修改调用者栈帧中的变量。**

调用结束后，`%rax` 保存返回的和，栈上的 `arg1` 和 `arg2` 已经交换。`caller` 必须重新从栈上读取这两个值，计算 `diff`，再与 `%rax` 中的 `sum` 相乘。最后，`addq $16, %rsp` 撤销进入过程时的空间分配，使栈指针重新指向返回地址。

下面的 `call_proc` 同时需要栈上的局部存储和栈上传参。它调用 6.4 中有 8 个参数的 `proc`，四个局部变量的值和地址分别作为参数传入。

```c
long call_proc(void) {
    long x1 = 1;
    int x2 = 2;
    short x3 = 3;
    char x4 = 4;
    proc(x1, &x1, x2, &x2, x3, &x3, x4, &x4);
    return (x1 + x2) * (x3 - x4);
}
```

```asm
call_proc:
    subq $32, %rsp             # 分配 32 字节栈帧
    movq $1, 24(%rsp)          # x1 = 1
    movl $2, 20(%rsp)          # x2 = 2
    movw $3, 18(%rsp)          # x3 = 3
    movb $4, 17(%rsp)          # x4 = 4
    leaq 17(%rsp), %rax        # 计算 &x4
    movq %rax, 8(%rsp)         # 第 8 个参数：&x4
    movl $4, (%rsp)            # 第 7 个参数：x4
    leaq 18(%rsp), %r9         # 第 6 个参数：&x3
    movl $3, %r8d              # 第 5 个参数：x3
    leaq 20(%rsp), %rcx        # 第 4 个参数：&x2
    movl $2, %edx              # 第 3 个参数：x2
    leaq 24(%rsp), %rsi        # 第 2 个参数：&x1
    movl $1, %edi              # 第 1 个参数：x1
    call proc
    movslq 20(%rsp), %rdx      # 读取 x2，符号扩展为 long
    addq 24(%rsp), %rdx        # x1 + x2
    movswl 18(%rsp), %eax      # 读取 x3，符号扩展为 int
    movsbl 17(%rsp), %ecx      # 读取 x4，符号扩展为 int
    subl %ecx, %eax            # x3 - x4
    cltq                      # 将差符号扩展为 long
    imulq %rdx, %rax           # (x1 + x2) * (x3 - x4)
    addq $32, %rsp             # 释放栈帧
    ret
```

设执行 `subq $32, %rsp` 后的栈指针为 S，栈帧布局如下。图中的数字表示相对 S 的字节偏移，地址从下向上增大。

![call_proc 的栈帧：局部变量与传给 proc 的两个栈参数](figures/chapter03/call-proc-stack-frame.png)

四个局部变量位于栈帧的高地址部分，按各自类型占用 8、4、2 和 1 字节；低地址处的两个 8 字节参数槽则供本次调用 `proc` 使用。各区域的字节范围如下：

| 相对 S 的字节偏移 | 内容 | 大小 |
| --- | --- | --- |
| 32～39 | `call_proc` 返回到调用者的地址 | 8 字节 |
| 24～31 | 局部变量 `x1` | 8 字节 |
| 20～23 | 局部变量 `x2` | 4 字节 |
| 18～19 | 局部变量 `x3` | 2 字节 |
| 17 | 局部变量 `x4` | 1 字节 |
| 16 | 未使用 | 1 字节 |
| 8～15 | 第 8 个参数：`&x4`，即 S+17 | 8 字节 |
| 0～7 | 第 7 个参数：`x4` 的值 4 | 8 字节参数槽 |

准备调用时，`leaq` 分别生成四个局部变量的地址。前六个参数放入寄存器，第 7、8 个参数放在 S 和 S+8 处。**执行 `call proc` 后，返回地址被压入栈中，`%rsp` 变为 S−8；参数本身并未移动，因此 `proc` 要用 `8(%rsp)` 和 `16(%rsp)` 访问第 7、8 个参数。**

`proc` 返回后，`%rsp` 恢复为 S。`call_proc` 从栈上读取被 `proc` 修改后的四个局部变量，进行返回值计算。`x2` 要符号扩展为 `long` 后与 `x1` 相加；`x3` 和 `x4` 先提升为 `int` 计算差，再将差扩展为 `long`，完成最后的乘法。返回前，将 `%rsp` 增加 32，释放本次分配的栈帧。

## 6.6 寄存器中的局部存储空间

局部数据除了放在栈上，也可以保存在寄存器中。但是，**寄存器组由所有过程共享**：P 调用 Q 后，Q 也会使用同一组寄存器。如果 P 将局部数据保存在寄存器中，并且在 Q 返回后还要使用，就必须保证这些值不会被 Q 的执行破坏。为此，x86-64 规定了一套所有过程都要遵循的寄存器使用惯例。

`%rbx`、`%rbp` 和 `%r12`～`%r15` 属于**被调用者保存寄存器（Callee-Saved Registers）**。P 调用 Q 时，Q 必须保证这些寄存器在返回 P 时的值与进入 Q 时相同。Q 可以完全不修改某个寄存器；如果需要修改，就先将原值压入栈中，使用后再在返回前弹出并恢复。保存的值构成栈帧中“保存的寄存器”区域。

因此，P 可以把需要跨调用保留的局部值放在这些寄存器中，调用 Q 后继续使用。不过，P 本身也是另一个过程的被调用者，所以 **P 修改这些寄存器之前，也必须保存自己调用者留下的原值，并在返回前恢复。**

除 `%rsp` 外，其余通用寄存器属于**调用者保存寄存器（Caller-Saved Registers）**。Q 可以修改这些寄存器，而不负责恢复。如果 P 在其中保存了调用后还需要的局部数据，就必须在调用 Q 之前自行保存，例如将值放到栈中，或转移到被调用者保存寄存器中。

| 类别 | 寄存器 | 保存责任 |
| --- | --- | --- |
| 被调用者保存 | `%rbx`、`%rbp`、`%r12`～`%r15` | 被调用者若修改寄存器，必须在返回前恢复进入时的值 |
| 调用者保存 | `%rax`、`%rdi`、`%rsi`、`%rdx`、`%rcx`、`%r8`～`%r11` | 调用者若在调用后仍需使用其中的值，必须在调用前保存 |
| 栈指针 | `%rsp` | 过程返回前撤销自己的栈空间分配和保存操作，使调用者恢复原有栈位置 |

保存责任并不意味着每次调用都要把这些寄存器全部压栈。被调用者只需保存自己要修改的被调用者保存寄存器；调用者只需保护调用后仍然需要的数据。

例如，下面的 P 连续调用两次 Q。第一次调用 `Q(y)` 时，必须保留之后计算 `Q(x)` 所需的 `x`；第二次调用 `Q(x)` 时，必须保留第一次调用得到的 `Q(y)`，以便最后求和。

```c
long Q(long x);

long P(long x, long y) {
    long u = Q(y);
    long v = Q(x);
    return u + v;
}
```

```asm
P:
    pushq %rbp                 # 保存调用者的 %rbp
    pushq %rbx                 # 保存调用者的 %rbx
    subq $8, %rsp              # 对齐栈帧
    movq %rdi, %rbp            # 将 x 保存在 %rbp 中
    movq %rsi, %rdi            # 第一个参数改为 y
    call Q                     # 计算 Q(y)
    movq %rax, %rbx            # 将 Q(y) 保存在 %rbx 中
    movq %rbp, %rdi            # 第一个参数改为 x
    call Q                     # 计算 Q(x)
    addq %rbx, %rax            # Q(x) + Q(y)
    addq $8, %rsp              # 释放对齐空间
    popq %rbx                  # 恢复调用者的 %rbx
    popq %rbp                  # 恢复调用者的 %rbp
    ret
```

进入 P 时，`x` 和 `y` 分别位于 `%rdi` 和 `%rsi`。第一次调用 Q 之前，P 将 `x` 复制到 `%rbp`，再将 `y` 放入参数寄存器 `%rdi`。由于 Q 必须保持 `%rbp` 不变，第一次调用结束后，P 仍能从中取回 `x`。

第一次调用的返回值位于 `%rax`，但 `%rax` 会被第二次调用用来存放新的返回值，所以 P 先把 `Q(y)` 复制到 `%rbx`。第二次调用结束后，`%rax` 保存 `Q(x)`，`%rbx` 仍保存 `Q(y)`，两者相加得到最终结果。

P 在入口处先保存 `%rbp` 和 `%rbx` 的原值，结束时再恢复，因而也履行了自己作为被调用者的责任。恢复时先弹出 `%rbx`，再弹出 `%rbp`，顺序与压入时相反，符合栈的后进先出规则。

## 6.7 递归过程

**递归过程使用与普通过程相同的寄存器和栈约定。** 每次调用都在栈中拥有自己的私有存储空间，保存本次调用的返回位置、需要恢复的寄存器值，以及必要的局部变量。因此，同一个过程可以同时存在多个尚未完成的调用，它们各自需要保留的状态不会相互覆盖。

下面的 `rfact` 递归计算阶乘：当 `n<=1` 时直接返回 1，否则调用 `rfact(n-1)`，再将结果乘以本次调用的 `n`。

```c
long rfact(long n) {
    long result;
    if (n <= 1)
        result = 1;
    else
        result = n * rfact(n - 1);
    return result;
}
```

```asm
rfact:
    pushq %rbx                 # 保存进入本次调用时的 %rbx
    movq %rdi, %rbx            # 用 %rbx 保存本次调用的 n
    movl $1, %eax              # 默认返回值为 1
    cmpq $1, %rdi
    jle .L35                   # n <= 1 时直接返回
    leaq -1(%rdi), %rdi        # 递归调用的参数 n - 1
    call rfact                 # 计算 rfact(n - 1)
    imulq %rbx, %rax           # n * rfact(n - 1)
.L35:
    popq %rbx                  # 恢复进入本次调用时的 %rbx
    ret
```

进入每次调用时，先用 `pushq %rbx` 保存原值，再把参数 `n` 复制到 `%rbx`。这是因为 `%rdi` 随后要改为 `n-1`，供下一次调用使用，而当前调用仍需要原来的 `n` 来完成乘法。

当 `n<=1` 时，`%rax` 已经被设置为 1，程序直接跳到 `.L35`，恢复 `%rbx` 并返回。当 `n>1` 时，程序先递归调用 `rfact(n-1)`。调用返回后，寄存器和栈的约定保证：

1. **`%rax` 保存递归调用的返回值 `rfact(n-1)`。**
2. **`%rbx` 仍保存当前调用的参数 `n`。** 下一次调用虽然也使用 `%rbx`，但它会先保存进入时的值，并在返回前恢复。

于是，`imulq %rbx, %rax` 将两者相乘，得到本次调用的结果。随后，当前调用也弹出自己保存的 `%rbx` 原值，将它还给上一层，再执行 `ret` 返回。

这里并不是每层递归拥有不同的物理寄存器，而是每次调用在栈上保存了需要恢复的值。随着递归调用逐层返回，保存的寄存器值和返回地址按后进先出的顺序恢复，栈空间也依次释放。这套机制同样适用于**相互递归**，例如 P 调用 Q，而 Q 又调用 P，无需额外的递归指令。

# 7. 数组分配和访问

数组将多个同类型的标量数据组织成一个整体。C 语言将数组元素连续存放在内存中，并允许产生指向元素的指针、对指针进行运算。这些数组引用和指针运算在机器代码中都转化为地址计算。编译器还会根据访问规律简化索引计算，因此理解数组的内存布局，是理解相关汇编代码的基础。

## 7.1 基本原则

对于数据类型 `T` 和整型常数 `N`，声明如下：

```c
T A[N];
```

设类型 `T` 的大小为 $L$ 字节，数组起始地址为 $x_A$。这个声明有两个效果：

1. 在内存中分配一段 **$L\cdot N$ 字节的连续区域**，存放 `N` 个类型为 `T` 的元素。
2. 引入数组名 `A`。在访问元素等表达式中，可以用它作为指向数组开头的指针，其值为 $x_A$。

元素索引从 0 到 `N-1`，第 `i` 个元素的地址为 $x_A+L\cdot i$。例如：

```c
char A[12];
char *B[8];
int C[6];
double *D[5];
```

| 数组 | 元素类型 | 元素大小 | 整个数组大小 | 起始地址 | 元素 `i` 的地址 |
| --- | --- | --- | --- | --- | --- |
| `A` | `char` | 1 字节 | 12 字节 | $x_A$ | $x_A+i$ |
| `B` | `char *` | 8 字节 | 64 字节 | $x_B$ | $x_B+8i$ |
| `C` | `int` | 4 字节 | 24 字节 | $x_C$ | $x_C+4i$ |
| `D` | `double *` | 8 字节 | 40 字节 | $x_D$ | $x_D+8i$ |

`B` 和 `D` 都是指针数组，每个元素都是一个指针（地址），因此元素大小都是 8 字节，与它们分别指向的 `char` 和 `double` 无关。

x86-64 的比例变址寻址可以直接完成数组元素的地址计算。例如，整型数组 `E` 的起始地址保存在 `%rdx` 中，索引 `i` 保存在 `%rcx` 中，下面的指令读取 `E[i]`：

```asm
    movl (%rdx,%rcx,4), %eax   # 从 x_E + 4*i 处读取一个 int
```

这里比例因子 4 对应 `int` 的字节数。寻址方式允许的比例因子为 1、2、4 和 8，覆盖了基本数据类型的大小。

## 7.2 指针运算

**指针加上一个整数时，地址的增量要按所指类型的大小伸缩。** 如果 `p` 是指向类型 `T` 的指针，其值为 $x_p$，`T` 的大小为 $L$ 字节，那么 `p+i` 的值就是 $x_p+L\cdot i$。

**地址运算符 `&` 用于产生指针，间接引用运算符 `*` 用于通过指针访问对象。** 对于表示某个对象的表达式 `Expr`，`&Expr` 给出该对象的地址；对于表示地址的表达式 `AExpr`，`*AExpr` 给出该地址处的值。因此，`*&Expr` 与 `Expr` 等价：先取得对象的地址，再通过这个地址访问原来的对象。

例如，若 `x` 是一个 `int` 变量，`int *p = &x` 将 `x` 的地址保存在 `p` 中。此时 `*p` 和 `*&x` 都表示 `x`；读取它们得到 `x` 的值，通过它们赋值也会修改 `x`。

数组下标也可以用指针运算表示。**`A[i]` 等价于 `*(A+i)`**：`A+i` 计算第 `i` 个元素的地址，外面的 `*` 再访问这个元素。

仍设 `int` 数组 `E` 的起始地址 $x_E$ 位于 `%rdx`，索引 `i` 位于 `%rcx`。下表列出相关表达式的类型、值和汇编实现。用 $M[x]$ 表示地址 $x$ 处的内存值；`int` 结果放入 `%eax`，指针和 `long` 结果放入 `%rax`。

| 表达式 | 类型 | 值 | 汇编代码 |
| --- | --- | --- | --- |
| `E` | `int *` | $x_E$ | `movq %rdx, %rax` |
| `E[0]` | `int` | $M[x_E]$ | `movl (%rdx), %eax` |
| `E[i]` | `int` | $M[x_E+4i]$ | `movl (%rdx,%rcx,4), %eax` |
| `&E[2]` | `int *` | $x_E+8$ | `leaq 8(%rdx), %rax` |
| `E+i-1` | `int *` | $x_E+4i-4$ | `leaq -4(%rdx,%rcx,4), %rax` |
| `*(E+i-3)` | `int` | $M[x_E+4i-12]$ | `movl -12(%rdx,%rcx,4), %eax` |
| `&E[i]-E` | `long` | $i$ | `movq %rcx, %rax` |

表中读取数组元素的操作使用 4 字节的 `movl`；结果为指针的操作使用 8 字节的 `movq` 或 `leaq`。

同一数组中的两个元素指针相减，得到的是**相隔的元素个数**。例如，`&E[i]` 与 `E` 的地址相差 `4*i` 字节，但 `&E[i]-E` 要再除以元素大小 4，结果为 `i`，因此编译器可以直接复制索引。

## 7.3 嵌套的数组

多维数组是数组的数组，其分配规则仍然是将各个元素连续存放。例如：

```c
int A[5][3];
```

等价于：

```c
typedef int row3_t[3];
row3_t A[5];
```

`row3_t` 是包含 3 个 `int` 的数组类型，占 12 字节。`A` 包含 5 个这样的行数组，总大小为 `5*3*4=60` 字节。

从二维角度看，`A` 有 5 行 3 列。元素按照**行优先（Row-Major）**顺序存储：先存放 `A[0]` 的全部元素，再存放 `A[1]`，依次类推。这个顺序直接来自嵌套声明，因为外层数组的一个元素就是完整的一行。

![int A[5][3] 按照行优先顺序存储的元素与地址](figures/chapter03/array-row-major.png)

图中每行占 12 字节，行内相邻元素相差 4 字节。`A[0][2]` 位于 $x_A+8$，紧随其后的 `A[1][0]` 位于 $x_A+12$，两行之间没有额外的行指针。

一般地，对于数组：

```c
T D[R][C];
```

设起始地址为 $x_D$，类型 `T` 的大小为 $L$ 字节，则元素 `D[i][j]` 的地址为：

$$
\&D[i][j]=x_D+L(C\cdot i+j)
$$

其中，前 `i` 行共有 `C*i` 个元素，再加上当前行中的 `j` 个元素，最后乘以元素大小 $L$，得到相对于数组起始地址的字节偏移。

以 `int A[5][3]` 为例，若数组地址、`i` 和 `j` 分别位于 `%rdi`、`%rsi` 和 `%rdx`，可以用下面的代码读取 `A[i][j]`：

```asm
    leaq (%rsi,%rsi,2), %rax   # 3*i
    leaq (%rdi,%rax,4), %rax   # x_A + 12*i，即第 i 行的起始地址
    movl (%rax,%rdx,4), %eax   # 从 x_A + 12*i + 4*j 处读取元素
```

这里先用伸缩和加法算出行偏移，再利用内存操作数的比例因子加入列偏移，最终访问地址 $x_A+4(3i+j)$。

## 7.4 定长数组

C 编译器能够优化定长多维数组的访问。下面以 GCC 在 `-O1` 优化等级下生成的代码为例，将 `fix_matrix` 定义为一个 `16*16` 的整型数组：

```c
#define N 16
typedef int fix_matrix[N][N];
```

使用 `#define` 将数组维度命名为 `N`，后续的数组声明和循环都使用这个名字。这样需要改变维度时，只需修改这一处定义，不必逐个修改代码中的数值。

函数 `fix_prod_ele` 计算矩阵 A 和 B 乘积的元素 `(i,k)`，也就是 **A 的第 `i` 行与 B 的第 `k` 列的内积**。将 GCC 生成的机器代码重新表示成 C，可以得到 `fix_prod_ele_opt`。这个优化版本消除了整数索引 `j`，并将所有数组引用转换成指针间接引用，其中使用了三个指针：

1. `Aptr` 指向 A 的第 `i` 行中依次访问的元素。
2. `Bptr` 指向 B 的第 `k` 列中依次访问的元素。
3. `Bend` 标记循环终止位置；当 `Bptr` 等于它时，循环结束。

`Aptr` 的初始值为 `&A[i][0]`，即 A 的第 `i` 行第一个元素的地址；`Bptr` 的初始值为 `&B[0][k]`，即 B 的第 `k` 列第一个元素的地址。`Bend` 用 `&B[N][k]` 表示，是沿第 `k` 列越过全部 `N` 个元素后到达的假想地址，只用于终止判断，不用于读取元素。

原始 C 代码如下：

```c
int fix_prod_ele(fix_matrix A, fix_matrix B, long i, long k) {
    long j;
    int result = 0;
    for (j = 0; j < N; j++)
        result += A[i][j] * B[j][k];
    return result;
}
```

优化后的访问过程可以表示为：

```c
int fix_prod_ele_opt(fix_matrix A, fix_matrix B, long i, long k) {
    int *Aptr = &A[i][0];
    int *Bptr = &B[0][k];
    int *Bend = &B[N][k];
    int result = 0;
    do {
        result += *Aptr * *Bptr;
        Aptr++;
        Bptr += N;
    } while (Bptr != Bend);
    return result;
}
```

这些优化由编译器自动完成。下面给出 `fix_prod_ele` 的实际汇编代码。循环中用四个寄存器保存状态：`%eax` 保存 `result`，`%rdi` 保存 `Aptr`，`%rcx` 保存 `Bptr`，`%rsi` 保存 `Bend`。入口处的参数 A、B、`i`、`k` 则分别位于 `%rdi`、`%rsi`、`%rdx` 和 `%rcx` 中。

```asm
fix_prod_ele:
    salq $6, %rdx                # 64*i
    addq %rdx, %rdi              # Aptr = x_A + 64*i
    leaq (%rsi,%rcx,4), %rcx     # Bptr = x_B + 4*k
    leaq 1024(%rcx), %rsi        # Bend = Bptr + 1024
    movl $0, %eax                # result = 0
.L7:
    movl (%rdi), %edx            # *Aptr
    imull (%rcx), %edx           # *Aptr * *Bptr
    addl %edx, %eax              # 累加到 result
    addq $4, %rdi                # Aptr++，移动 4 字节
    addq $64, %rcx               # Bptr += N，移动 64 字节
    cmpq %rsi, %rcx              # 比较 Bptr 与 Bend
    jne .L7
    rep; ret
```

每轮中，`Aptr` 沿一行前进一个 `int`，移动 4 字节；`Bptr` 沿一列前进一行，移动 `4*N=64` 字节。`Bend` 比 `Bptr` 的初始地址大 `N` 个行跨度，即 `16*64=1024` 字节，因而执行 16 次后循环结束。`N` 固定为 16，循环至少执行一次，所以这里可以直接使用 `do-while`。行地址和终止地址只在循环前计算一次，循环内部只需更新指针并比较终止地址。

## 7.5 变长数组

变长数组允许数组维度由表达式指定，在运行时确定，而不要求维度是编译时常量。例如：

```c
int A[expr1][expr2];
```

当它是局部数组时，在执行到声明处计算维度并分配空间；当它出现在函数参数中时，维度用于描述传入数组的布局，函数通过传入的地址访问数组。下面的函数读取一个 `n*n` 数组中的元素：

```c
int var_ele(long n, int A[n][n], long i, long j) {
    return A[i][j];
}
```

参数 `n` 必须出现在 `A[n][n]` 之前，才能在解释数组参数时确定维度。数组仍然按照行优先顺序连续存放，`A[i][j]` 的地址为 $x_A+4(ni+j)$。

```asm
var_ele:
    imulq %rdx, %rdi            # n*i
    leaq (%rsi,%rdi,4), %rax    # x_A + 4*n*i
    movl (%rax,%rcx,4), %eax    # 从 x_A + 4*n*i + 4*j 处读取元素
    ret
```

这里 `n`、A、`i`、`j` 分别位于 `%rdi`、`%rsi`、`%rdx` 和 `%rcx` 中。与固定 3 列的数组相比，地址公式相同，但行长度 `n` 只有运行时才知道，因此需要 `imulq` 计算 `n*i`，不能预先将它替换为常量倍数的移位和加法。

不过，**在循环中访问变长数组时，编译器仍然可以利用固定的访问步长，避免每轮重新计算完整地址。** 下面的函数计算两个 `n*n` 矩阵乘积的元素 `(i,k)`：

```c
int var_prod_ele(long n, int A[n][n], int B[n][n], long i, long k) {
    long j;
    int result = 0;
    for (j = 0; j < n; j++)
        result += A[i][j] * B[j][k];
    return result;
}
```

优化后的访问方式可以表示为：

```c
int var_prod_ele_opt(long n, int A[n][n], int B[n][n],
                     long i, long k) {
    int *Arow = A[i];
    int *Bptr = &B[0][k];
    int result = 0;
    long j;
    for (j = 0; j < n; j++) {
        result += Arow[j] * *Bptr;
        Bptr += n;
    }
    return result;
}
```

`Arow` 保存 A 的第 `i` 行的起始地址，循环中用 `j` 访问这一行的元素。`Bptr` 指向 B 的第 `k` 列的当前元素，每轮增加 `n` 个 `int`，也就是 `4*n` 字节。与定长数组示例不同，这个版本保留了 `j`，既用它访问 A 的行内元素，也用它判断循环是否结束；这只是编译器选择的不同，并不意味着两种数组需要完全不同的优化方法。

下面是循环体的汇编。进入循环前，`n`、`Arow`、`Bptr` 分别位于 `%rdi`、`%rsi` 和 `%rcx`，`%r9` 保存预先算好的字节步长 `4*n`，`%eax` 保存 `result`，`%rdx` 保存 `j`。

```asm
.L24:
    movl (%rsi,%rdx,4), %r8d   # Arow[j]
    imull (%rcx), %r8d         # Arow[j] * *Bptr
    addl %r8d, %eax            # 累加到 result
    addq $1, %rdx              # j++
    addq %r9, %rcx             # Bptr 前进 4*n 字节
    cmpq %rdi, %rdx            # 比较 j 与 n
    jne .L24
```

如果每轮都按地址公式计算 `B[j][k]` 的位置，就需要计算 `x_B + 4*(n*j+k)`，其中包含乘法 `n*j`。但循环中 `k` 不变，`j` 每次增加 1，因此下一个元素的地址总比当前地址大 `4*n`。**编译器可以先计算字节步长 `4*n`，再在每轮中将它加到 `Bptr` 上，从而避免反复计算 `n*j`。** 上面的 `addq %r9, %rcx` 就完成了这次地址更新。即使数组的行长度在运行时才确定，也可以利用这种固定的访问步长进行优化。

# 8. 数据结构布局

## 8.1 结构体

结构体把不同类型的成员放在一个内存块中，字段按声明顺序排列。编译器确定成员偏移，汇编中通过地址加偏移访问成员。

```c
struct rec {
    int a[4];
    long i;
    struct rec *next;
};
```

在本章平台上，`a` 占 16 字节，`i` 和 `next` 各占 8 字节，整个结构体占 32 字节。

| 成员 | 相对结构体起始地址的偏移 | 大小 |
| --- | ---: | ---: |
| `a` | 0 | 16 字节 |
| `i` | 16 | 8 字节 |
| `next` | 24 | 8 字节 |

`&r->a[idx]` 可以用 `leaq (%rdi,%rsi,4),%rax` 计算。访问 `r->next` 则需要读取地址 `r+24` 处的指针。

```c
long length(struct rec *r) {
    long len = 0;
    while (r) {
        len++;
        r = r->next;
    }
    return len;
}
```

```asm
length:
    movl $0, %eax
    testq %rdi, %rdi
    je .Ldone
.Lloop:
    addq $1, %rax
    movq 24(%rdi), %rdi      # 取 next 指针作为新的 r
    testq %rdi, %rdi
    jne .Lloop
.Ldone:
    ret
```

其中 `movq 24(%rdi),%rdi` 先用旧 `%rdi` 计算读取地址，再把读取到的下一结点地址写回同一寄存器。它使循环沿链表前进。

若要执行 `r->a[r->i]=val`，需要先从 `16(%rdi)` 读出索引 `i`，再向 `(%rdi,%rax,4)` 写入 4 字节值。成员偏移和数组索引可以组合使用，但该访存过程仍不会自动检查 `i` 是否在 0～3 内。

## 8.2 联合体

**联合体（Union）**让多个成员共用同一块存储。成员都从偏移 0 开始，整体大小必须容纳最大成员并满足对齐要求。写入一个成员会改变其他成员所看到的同一组字节。

```c
union U1 {
    char c;
    int i[2];
    double v;
};
```

下面把这个联合体与具有相同成员的结构体对照。

![联合体重叠成员与结构体依次分配成员的布局对照](figures/chapter03/union-layout.png)

联合体中 `c`、`i[0]`、`v` 都从偏移 0 开始，`i[1]` 从偏移 4 开始，整个对象为 8 字节。结构体则按声明顺序为所有成员安排独立空间，总大小为 24 字节。成员之间的填充和整体大小由对齐要求决定。

在采用 32 位 `unsigned` 和 IEEE 754 单精度数的 C 实现中，可以用如下联合体观察浮点数的位模式。

```c
typedef union {
    float f;
    unsigned u;
} bit_float_t;

unsigned float2bits(float f) {
    bit_float_t arg;
    arg.f = f;
    return arg.u;
}
```

这里写入和读取的是相同的 4 字节。例如，`1.0f` 的位模式为 `0x3f800000`，函数返回该整数位模式。数值转换 `(unsigned)1.0f` 则生成整数 1 的编码。观察位模式与转换数值具有不同目的。

如果联合体用于保存多种不同类别的值，程序还需要记录当前使用的成员。

```c
#include <stdbool.h>

typedef union {
    float f;
    unsigned u;
} num_t;

typedef struct {
    bool is_float;
    num_t val;
} value_t;
```

读取时先检查 `is_float`，再选择 `val.f` 或 `val.u`。在本章平台上，标记占 1 字节，其后补 3 字节以对齐 `val`，联合体占 4 字节，整个 `value_t` 占 8 字节。

### 8.2.1 字节表示

联合体还可以让同一组字节按不同宽度读取，帮助理解字节序与类型宽度的共同作用。

```c
union {
    unsigned char c[8];
    unsigned short s[4];
    unsigned int i[2];
    unsigned long l[1];
} dw;

for (int j = 0; j < 8; j++)
    dw.c[j] = 0xf0 + j;
```

按地址递增顺序，8 个字节为 `f0 f1 f2 f3 f4 f5 f6 f7`。在本章的小端平台上，最低地址的字节具有最低数值权重。

| 读取的成员 | 读取字节数 | 十六进制解释 |
| --- | ---: | --- |
| `dw.c[0]` | 1 | `0xf0` |
| `dw.s[0]` | 2 | `0xf1f0` |
| `dw.i[0]` | 4 | `0xf3f2f1f0` |
| `dw.l[0]` | 8 | `0xf7f6f5f4f3f2f1f0` |

同一组字节按不同类型读取时，读取宽度和各字节的数值权重共同决定结果。

## 8.3 数据对齐

**对齐（Alignment）**要求某类对象的起始地址满足特定倍数关系。按要求对齐可以简化内存访问，避免一个对象跨越多个存储块而需要分次读写。例如，本章平台中，`int` 通常要求按 4 字节对齐，`double`、`long` 和指针通常按 8 字节对齐。编译器通过插入填充字节安排结构体成员。

```c
struct S1 {
    char c;
    int i[2];
    double v;
};
```

若紧接着排列成员，`i` 会从偏移 1 开始，`v` 从偏移 9 开始，无法满足所采用的对齐要求。对齐后的布局如下。

![结构体成员之间插入填充以满足对齐](figures/chapter03/structure-alignment.png)

`c` 位于偏移 0，随后补 3 字节，使 `i` 从偏移 4 开始。两个整数占用偏移 4～11，再补 4 字节，使 `v` 从偏移 16 开始。`v` 占 8 字节，因此整个结构体大小为 24 字节。

这种成员之间的空隙称为**内部填充（Internal Padding）**。结构体本身还要满足整体对齐，使结构体数组中的每个元素都正确对齐。若最后一个字段结束时没有达到所需倍数，还要增加**尾部填充（Tail Padding）**。

例如，下面的 `S2` 中，最后一个 `char` 位于偏移 16，占 1 字节。末尾还需补 7 字节，整个对象仍为 24 字节。

```c
struct S2 {
    double v;
    int i[2];
    char c;
};
```

数组元素之间以 `sizeof(struct S2)` 为步长，第二个对象从首地址上方 24 字节处开始，内部成员的对齐也随之成立。

字段排列可能改变填充总量。

```c
struct S4 { char c; int i; char d; };
struct S5 { int i; char c; char d; };
```

在 4 字节 `int` 对齐的条件下，`S4` 包含 3 字节内部填充和 3 字节尾部填充，共 12 字节。`S5` 只有 2 字节尾部填充，共 8 字节。

结构体数组访问要同时计算元素步长和成员偏移。例如，`struct S3 { short i; float v; short j; }` 的成员偏移为 0、4、8，末尾再补 2 字节，总大小为 12。于是 `a[idx].j` 的地址为数组首地址加 `12*idx+8`，可以先用 `leaq` 计算 `3*idx`，再乘以 4 并加成员偏移。

# 9. 内存使用

## 9.1 指针

**指针的值是地址，指针的类型决定如何解释该地址处的对象，以及指针运算的步长**。例如，`int *ip` 指向整数，`char **cpp` 指向一个字符指针。类型是 C 语言提供的抽象，不作为独立的类型信息保存在机器指令中。

| C 操作 | 含义 | 机器级实现 |
| --- | --- | --- |
| `&x` | 取得对象的地址 | 常用 `leaq` 计算地址 |
| `*p` | 访问指针所指的对象 | 从内存读取或向内存写入 |
| `p+i` | 向后移动 `i` 个元素 | 地址增加 `i*sizeof(*p)` |
| `a[i]` | 访问数组元素 | 等价于 `*(a+i)` |

将对象指针转换为另一种指针类型时，地址值不变，但后续指针运算的步长会改变。例如，`p` 为 `char *` 时，`(int *)p+7` 将地址增加 28 字节，`(int *)(p+7)` 则先增加 7 字节，再转换类型。

**函数指针保存函数入口的地址**。例如，`int (*fp)(int,int *)` 声明一个指向函数的指针，该函数接受 `int`、`int *` 两个参数并返回 `int`。令 `fp=fun` 后，可以用 `fp(3,&y)` 调用 `fun`。

## 9.2 GDB 调试

GDB 可以在程序运行时检查指令、寄存器和内存。用 `gdb prog` 打开可执行文件 `prog` 后，通常先在函数入口或指定地址设置断点，运行到断点后检查状态，再按指令单步执行。

| 命令 | 作用 |
| --- | --- |
| `break multstore` | 在函数入口设置断点 |
| `run` | 运行程序 |
| `stepi` | 执行一条指令，遇到调用时进入被调用函数 |
| `nexti` | 执行一条指令，将函数调用作为一个整体 |
| `continue` | 继续运行到下一个断点或程序结束 |
| `disas multstore` | 查看函数的反汇编 |
| `info registers` | 查看寄存器的值 |
| `print /x $rax` | 以十六进制查看 `%rax` |
| `x/8xb $rsp` | 从栈顶开始，以十六进制查看 8 个字节 |
| `info frame` | 查看当前栈帧 |

## 9.3 程序内存布局

程序中的不同对象使用不同存储区域。下面展示一份 x86-64 Linux 进程地址空间示意，其中地址、区域大小与栈限制对应示例环境，实际布局由构建方式、操作系统配置和运行时分配决定。

![代码、数据、堆、共享库与栈的地址空间示意](figures/chapter03/memory-layout.png)

从图的低地址向上，可以观察代码、静态数据和堆区域，较高位置有共享库等映射区域，以及向低地址增长的栈。

| 区域 | 常见内容 |
| --- | --- |
| 代码区域 Text | 函数的机器指令 |
| 静态数据区域 Data | 全局变量、静态存储期对象等，具体对象可有不同权限 |
| 堆 Heap | 动态分配的数据 |
| 映射区域 | 共享库，以及部分较大的动态分配块等 |
| 栈 Stack | 活动函数调用的局部存储、返回信息等 |

例如，一个全局大数组、一个局部整数和一次 `malloc` 返回的数据块可能位于不同区域。指针变量本身的位置与它保存的目标地址也需要分别考虑，一个位于栈上的局部指针可以指向动态分配的数据。

## 9.4 缓冲区溢出

**缓冲区溢出是指写入的数据超出缓冲区所分配的空间**。C 不会自动检查数组边界，越界写入可能破坏相邻变量、保存的寄存器或返回地址。

`gets` 从输入读取字符直到换行或文件结束，并在末尾写入 `\0`。它的接口没有缓冲区长度参数，因此无法根据目标对象的容量限制输入。

```c
void echo(void) {
    char buf[4];
    gets(buf);
    puts(buf);
}
```

这个数组只能容纳最多 3 个普通字符和一个结束符。下面是一份没有栈保护的示例汇编，编译器为局部区域安排了 24 字节。

```asm
echo:
    subq $24, %rsp
    movq %rsp, %rdi       # buf 的起始地址
    call gets
    movq %rsp, %rdi
    call puts
    addq $24, %rsp
    ret
```

在调用 `gets` 前，以此时的 `%rsp` 为起点，布局如下。

| 相对偏移 | 对应区域 |
| --- | --- |
| 0～3 | `buf[0]`～`buf[3]` |
| 4～23 | 此示例分配的其他空隙，共 20 字节 |
| 24～31 | 返回到调用者的 8 字节返回地址 |

输入按从低地址到高地址的顺序写入。长度为 23 的字符串连同末尾 `\0` 占 24 字节，已经越过 `buf` 边界，但尚未改写保存的返回地址。输入增加到 24 个字符时，结束符会写到偏移 24，覆盖返回地址的最低字节。

下面的图显示返回地址的一个字节被结束符覆盖后的状态。

![字符串结束符越过局部区域并覆盖返回地址](figures/chapter03/buffer-overflow.png)

若原返回地址为 `0x4006c3`，小端存储的最低字节 `c3` 被改成 `00` 后，`ret` 会使用 `0x400600`。程序可能仍能完成前面的输出，却在返回时跳到错误位置并崩溃。

越界写入发生的位置与故障出现的位置可以相隔多条指令。缓冲区边界由对象大小决定，观察到某次运行没有崩溃，也无法把分配空间中的填充字节当作数组可用空间。

### 9.4.1 控制流劫持

如果输入不仅覆盖返回地址，还把它替换为另一个代码地址，函数返回时就会转向该处。原本返回到调用方的控制流由此改变。

例如，若示例中另一个函数 `smash` 位于地址 `0x4006c8`，写入返回地址槽的 8 个小端字节可以表示为

```text
c8 06 40 00 00 00 00 00
```

前面的输入先到达返回地址所在位置，这些字节再替换原地址。后续 `ret` 取出被修改的目标，而不会判断它是否仍指向原来的调用位置。

**代码注入（Code Injection）**进一步把指令字节放在输入缓冲区内，并令返回地址指向该缓冲区。此时输入同时承担了保存数据和提供待执行指令的作用。要执行这些字节，还需要相关内存页允许执行，以及目标地址与实际缓冲区位置相符。

## 9.5 缓冲区溢出防护

不同防护作用于不同环节。

| 措施 | 作用 |
| --- | --- |
| 限制输入长度 | 在写入时约束目标对象边界，避免覆盖其他数据 |
| 地址空间布局随机化 ASLR | 改变部分区域的位置，提高预测目标地址的难度 |
| 不可执行内存 NX | 把数据所在页面标记为不可执行，阻止从该页取指 |
| 栈 canary | 在返回前检查栈上的校验值是否被破坏 |

例如，`fgets` 接受目标容量。对 4 字节缓冲区，下面的调用最多读入 3 个字符，再保留结束符空间。

```c
void echo_bounded(void) {
    char buf[4];
    if (fgets(buf, sizeof buf, stdin) != NULL)
        puts(buf);
}
```

地址随机化可以改变栈的位置，使输入中猜测的缓冲区地址难以稳定命中。不可执行标记则在程序试图跳到数据页执行时阻止取指。两者分别约束地址预测与代码执行，栈上的越界写入仍需要从输入长度和对象边界处处理。

### 9.5.1 栈保护 canary

**栈 canary**是在局部缓冲区与关键控制信息之间放置的校验值。函数入口保存它，返回前比较其是否改变。连续越界写入若经过该位置，往往会同时破坏校验值，从而在使用返回地址前被检测到。

![缓冲区上方的 canary 与返回地址](figures/chapter03/stack-canary.png)

图中缓冲区位于较低地址，canary 在更高处，保存的返回地址又在其上方。在这份布局中，canary 位于分配后栈顶上方 8 字节处。

```asm
    # 入口片段
    movq %fs:0x28, %rax       # 从线程相关区域取得校验值
    movq %rax, 8(%rsp)       # 保存到当前栈帧

    # 返回前的片段
    movq 8(%rsp), %rax
    xorq %fs:0x28, %rax       # 相同则结果为零
    je .Lcanary_ok
    call __stack_chk_fail    # 校验失败
.Lcanary_ok:
    # 恢复局部空间后返回
```

`%fs:0x28` 是这个实现中取得校验值的位置。`xorq` 比较后的零标志决定是否通过检查，失败时转入错误处理函数。canary 通过检测被覆盖的值发现问题，不能替代写入时的边界约束。

## 9.6 变长栈帧

**变长栈帧的大小在运行时才能确定**。例如，局部变长数组的长度来自函数参数，编译器就无法提前确定需要分配多少空间。编译器可以在运行时根据元素个数调整 `%rsp`；若还要通过固定偏移访问其他局部变量，则可用 `%rbp` 作为帧指针。进入函数时先保存原 `%rbp`，再令它指向当前栈帧的固定位置。之后即使 `%rsp` 因分配变长数组而继续下降，仍能用相对 `%rbp` 的偏移访问固定位置的变量。

例如，局部数组 `long *p[n]` 的每个元素是一个 8 字节指针，因此需要至少 `8n` 字节。为满足栈对齐要求，实际分配量可能大于 `8n`，数组首地址也可能在分配区域内进一步对齐。函数返回前，`leave` 相当于先执行 `movq %rbp, %rsp`，再执行 `popq %rbp`：这样同时释放变长区域并恢复调用者的帧指针，随后 `ret` 使用栈上的返回地址。

# 10. 浮点代码

## 10.1 浮点寄存器

x86-64 用独立的寄存器和指令处理浮点数。**XMM 寄存器为 128 位，YMM 寄存器为 256 位，XMM 对应 YMM 的低 128 位**。共有 16 个这样的寄存器，分别编号为 0～15。

**标量（Scalar）操作一次处理一个数值**，`float` 使用 XMM 寄存器的低 32 位，`double` 使用低 64 位。**单指令多数据（Single Instruction, Multiple Data，SIMD）**操作则在一条指令中对多个数据项执行同类运算。

下面的 SSE 指令示意图展示两者的差异：`addss` 只对最低的单精度数相加，`addps` 则对四组对应的单精度数分别相加。

![XMM 中的单精度标量加法与四路 SIMD 加法](figures/chapter03/scalar-simd.png)

以下采用 AVX 指令形式，名称通常以 `v` 开头。标量指令中的 `ss` 表示单精度，`sd` 表示双精度。

## 10.2 浮点传送和类型转换

浮点传送在内存与 XMM 寄存器之间，或两个 XMM 寄存器之间复制数据。

| 指令 | 作用 |
| --- | --- |
| `vmovss` | 在内存与 XMM 寄存器间传送单精度数 |
| `vmovsd` | 在内存与 XMM 寄存器间传送双精度数 |
| `vmovaps`、`vmovapd` | 可用于两个 XMM 寄存器间的数据复制 |

例如，`float_mov` 从 `src` 读取一个数作为返回值，同时将参数 `v1` 写入 `dst`。`v1` 在 `%xmm0`，`src`、`dst` 分别在 `%rdi`、`%rsi`。

```c
float float_mov(float v1, float *src, float *dst) {
    float v2 = *src;
    *dst = v1;
    return v2;
}
```

```asm
float_mov:
    vmovaps %xmm0, %xmm1   # 保存 v1
    vmovss (%rdi), %xmm0   # 读取 v2，作为返回值
    vmovss %xmm1, (%rsi)   # 写入 v1
    ret
```

**传送复制原有数据，类型转换则计算目标类型的数值表示**。例如，从 `double` 转换为 `long` 时，必须使用转换指令，而不是把浮点位模式直接复制到整数寄存器。

| 转换 | 指令示例 | 结果位置 |
| --- | --- | --- |
| `float` → `int` | `vcvttss2si` | 32 位通用寄存器 |
| `double` → `int` | `vcvttsd2si` | 32 位通用寄存器 |
| `float` → `long` | `vcvttss2siq` | 64 位通用寄存器 |
| `double` → `long` | `vcvttsd2siq` | 64 位通用寄存器 |
| `int` → `float` / `double` | `vcvtsi2ss` / `vcvtsi2sd` | XMM 寄存器 |
| `long` → `float` / `double` | `vcvtsi2ssq` / `vcvtsi2sdq` | XMM 寄存器 |
| `float` → `double` | `vcvtss2sd` | XMM 寄存器 |
| `double` → `float` | `vcvtsd2ss` | XMM 寄存器 |

浮点转整数使用**向零舍入**，例如 `3.9` 转为 3，`-3.9` 转为 -3。整数转浮点以及两种浮点精度之间的转换采用三操作数形式，例如 `vcvtsi2sdq %rax,%xmm1,%xmm1` 将 `%rax` 中的 `long` 转成 `double`，写入 `%xmm1` 的低 64 位。第二个源操作数用于提供目的寄存器其余部分的内容。

## 10.3 浮点参数和返回值

**前八个浮点参数通过 `%xmm0`～`%xmm7` 传递，浮点返回值放在 `%xmm0`**。更多浮点参数通过栈传递。XMM 寄存器均由调用者保存。

整数、指针参数与浮点参数分别使用自己的寄存器序列。例如：

```c
double funct(double a, float x, double b, int i) {
    return a * x - b / i;
}
```

这里 `a`、`x`、`b` 分别使用 `%xmm0`、`%xmm1`、`%xmm2`，`i` 使用 `%edi`。计算前要将 `x` 和 `i` 转成双精度，再进行乘法、除法和减法。

## 10.4 浮点算术

AVX 标量算术通常有两个源操作数和一个目的操作数，写作 `指令 S1,S2,D`。**减法计算 `S2-S1`，除法计算 `S2/S1`**；结果写入 `D`。第一个源可以是 XMM 寄存器或内存，第二个源和目的必须是 XMM 寄存器。

| 单精度 | 双精度 | 运算 |
| --- | --- | --- |
| `vaddss` | `vaddsd` | `D=S2+S1` |
| `vsubss` | `vsubsd` | `D=S2-S1` |
| `vmulss` | `vmulsd` | `D=S2*S1` |
| `vdivss` | `vdivsd` | `D=S2/S1` |
| `vmaxss` | `vmaxsd` | 取较大值 |
| `vminss` | `vminsd` | 取较小值 |

平方根也有单精度和双精度形式，例如 `vsqrtss`、`vsqrtsd`，计算源浮点数的平方根。

例如，`vdivsd %xmm1,%xmm2,%xmm2` 计算 `%xmm2` 中的双精度数除以 `%xmm1` 中的双精度数，再写回 `%xmm2`。

## 10.5 浮点常数和位级操作

**浮点算术不能直接使用立即数常量**。编译器通常将常数的位模式存入内存，再由指令读取。例如，摄氏温度转换函数计算 `1.8*temp+32.0`：

```asm
cel2fahr:
    vmulsd .LC2(%rip), %xmm0, %xmm0   # 乘以常数 1.8
    vaddsd .LC3(%rip), %xmm0, %xmm0   # 加上常数 32.0
    ret
```

`.LC2`、`.LC3` 分别标记两个双精度常数的存储位置，`(%rip)` 表示相对于程序计数器的内存引用。

浮点代码也可以通过位级操作构造结果。例如，`vxorpd %xmm0,%xmm0,%xmm0` 把寄存器清零，低 64 位表示双精度的正零；用掩码清除浮点数的符号位可以取绝对值，翻转符号位则可以取负。

## 10.6 浮点比较

`ucomiss S1,S2`、`ucomisd S1,S2` 分别比较单精度数、双精度数，并根据 **`S2` 与 `S1` 的关系**设置 ZF、PF、CF。`S2` 必须在 XMM 寄存器中，`S1` 可以是 XMM 寄存器或内存。设 `S2` 为 `x`、`S1` 为 `y`，比较结果如下。

| `x` 与 `y` 的关系 | ZF | PF | CF |
| --- | ---: | ---: | ---: |
| `x>y` | 0 | 0 | 0 |
| `x<y` | 0 | 0 | 1 |
| `x==y` | 1 | 0 | 0 |
| 无序，即至少一项为 NaN | 1 | 1 | 1 |

**PF 用来识别无序比较**。NaN 不能按普通大小关系比较；无序时三个标志都为 1。因此仅用 `je` 检查 ZF 无法区分相等与无序，还需要用 `jp` 等检查 PF。

# 11. 小结

- 汇编把程序行为落实为寄存器、内存、条件码与控制转移，操作数位置和宽度决定每条指令的含义。
- 分支、循环和 `switch` 通过标签、条件跳转、条件传送和间接跳转组织执行路径。
- `call`、`ret`、栈帧和寄存器保存约定共同支持嵌套调用与递归，返回前要正确恢复所需状态。
- 数组访问组合基址与索引，结构体访问组合对象地址与成员偏移，对齐还会影响大小与步长。
- 浮点指令使用 XMM 寄存器，混合参数和 NaN 比较需要按相应约定解释。
- 越界写入可能破坏相邻数据和返回信息，分析时应把对象边界、存储布局与后续控制流联系起来。
