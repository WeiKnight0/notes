---
title: C++ 新特性
date: 2026-09-20
lang: zh-cn
parent: Interview/CPP/
---

> 原文来源：[小林coding — C++ 面试题（C++新特性）](https://www.xiaolincoding.com/interview/cpp.html)

## 说说你了解的C++11相关特性

- **自动类型推断（auto）**：引入了auto关键字，可以根据变量初始化表达式的类型自动推断变量的类型，使得代码更具灵活性和可读性。
- **范围for循环**：通过for (element : container)语法，允许直接遍历容器中的每个元素，简化了迭代操作，减少了代码量。
- **移动语义和右值引用**：通过引入右值引用（&&）和移动构造函数，减少了资源管理时的不必要拷贝操作，提高了性能。
- **智能指针**：std::shared_ptr和std::unique_ptr等智能指针类的引入，帮助管理动态分配的内存，避免内存泄漏和悬挂指针等问题。
- **Lambda表达式**：引入了匿名函数的Lambda表达式语法，能够更方便地定义和使用函数对象，减少了冗余代码。
- **nullptr空指针**：引入了nullptr关键字，用于表示空指针，替代了传统的NULL，避免了空指针常量与整数间的模糊问题。
- **初始化列表**：通过使用花括号{}来对对象初始化，统一了初始化语法，提供了更安全、简洁的初始化方式。
- **默认和删除成员函数**：引入了=default和=delete来指明默认构造函数、拷贝构造函数等的生成和禁止。
- **强类型枚举**：引入了枚举类（enum class），解决了传统枚举类型带来的全局命名空间和类型安全问题。
- **多线程支持**：引入了std::thread、std::mutex等多线程支持库，使得并发编程更加方便和安全。
- **泛型编程优化**：引入了constexpr关键字，允许在编译时计算表达式，提高了程序的性能。

## C++11 新特性了解哪些内容？

类型推导与简化语法

| **特性名称** | **描述** | **示例** |
| --- | --- | --- |
| `auto` 关键字 | 自动推导变量类型，简化复杂类型声明（如迭代器）。 | `auto x = 42;` → `int x` |
| `decltype` | 推导表达式类型，保留 `const` 和引用属性，适用于模板编程。 | `int i=1; decltype(i) j = i;` → `int j` |

右值引用与移动语义

| 右值引用（`&&`） | 区分左值/右值，支持资源高效转移（如临时对象）。 | `std::vector<int> v2 = std::move(v1);` |
| --- | --- | --- |
| 移动构造函数/赋值运算符 | 减少深拷贝开销，通过资源转移提升性能。 | 类中定义 `ClassName(ClassName&& other) noexcept;` |
| 完美转发（`std::forward`） | 保持参数原始类型，避免多次拷贝。 | 模板中使用 `std::forward<T>(arg)` |

智能指针

| `std::unique_ptr` | 独占所有权，不可复制但可移动，替代 `auto_ptr`。 | `std::unique_ptr<int> ptr = std::make_unique<int>(10);` |
| --- | --- | --- |
| `std::shared_ptr` | 共享所有权，引用计数管理资源，线程安全。 | `std::shared_ptr<int> ptr = std::make_shared<int>(10);` |
| `std::weak_ptr` | 解决 `shared_ptr` 循环引用问题。 | `std::weak_ptr<int> w_ptr = s_ptr;` |

函数与模板增强

| Lambda 表达式 | 匿名函数，支持捕获外部变量，简化回调和算法。 | `std::sort(vec.begin(), vec.end(), [](int a, int b) { return a < b; });` |
| --- | --- | --- |
| 变长参数模板 | 支持任意数量/类型的模板参数，用于元编程和容器设计。 | `template<typename... Args> void func(Args... args);` |
| `constexpr` 常量表达式 | 编译时求值，优化性能，允许函数在编译期执行。 | `constexpr int factorial(int n) { return n <=1 ? 1 : n*factorial(n-1); }` |

并发编程支持

| `std::thread` | 原生多线程支持，结合互斥锁和原子操作实现同步。 | `std::thread t(func); t.join();` |
| --- | --- | --- |
| `std::async` 和 `std::future` | 简化异步任务管理，获取异步操作结果。 | `auto future = std::async(func); int result = future.get();` |

## auto 类型推导的原理是什么？

auto 类型推导的原理：编译器根据初始值来推算变量的类型，要求用 auto 定义变量时必须有初始值。编译器推断出来的 auto 类型有时和初始值类型并不完全一样，编译器会适当改变结果类型使其更符合初始化规则。

## lambda表达式的原理是什么？

从本质上讲，Lambda 表达式是编译器自动生成的一个匿名的函数对象（也称为仿函数）。当我们编写一个 Lambda 表达式时，编译器会创建一个未命名的类，这个类重载了函数调用运算符 `operator()`。

```cpp
#include <iostream>

int main() {
    auto lambda = [](int a, int b) { return a + b; };
    int result = lambda(3, 4);
    std::cout << "Result: " << result << std::endl;
    return 0;
}
```

编译器会将上述 Lambda 表达式转换为类似下面的代码：

```cpp
#include <iostream>

// 编译器生成的未命名类
class __lambda_4_13 {
public:
    __lambda_4_13() = default;
    inline int operator()(int a, int b) const {
        return a + b;
    }
};

int main() {
    __lambda_4_13 lambda;
    int result = lambda(3, 4);
    std::cout << "Result: " << result << std::endl;
    return 0;
}
```

## delete 函数和 default 函数的区别是什么？

- delete 函数：= delete 表示该函数不能被调用。
- default 函数：= default 表示编译器生成默认的函数，例如：生成默认的构造函数。

```cpp
#include <iostream>
using namespace std;

class A
{
public:
	A() = default; // 表示使用默认的构造函数
	~A() = default;	// 表示使用默认的析构函数
	A(const A &) = delete; // 表示类的对象禁止拷贝构造
	A &operator=(const A &) = delete; // 表示类的对象禁止拷贝赋值
};
int main()
{
	A ex1;
	A ex2 = ex1; // error: use of deleted function 'A::A(const A&)'
	A ex3;
	ex3 = ex1; // error: use of deleted function 'A& A::operator=(const A&)'
	return 0;
}
```

## C++ 11 nullptr 比 NULL 优势是什么？

两者的区别：

- NULL：预处理变量，是一个宏，它的值是 0，定义在头文件 中，即 #define NULL 0。
- nullptr：C++ 11 中的关键字，是一种特殊类型的字面值，可以被转换成任意其他类型。

nullptr 的优势：

- 有类型，类型是 typdef decltype(nullptr) nullptr_t;，使用 nullptr 提高代码的健壮性。
- 函数重载：因为 NULL 本质上是 0，在函数调用过程中，若出现函数重载并且传递的实参是 NULL，可能会出现，不知和哪一个函数匹配的情况；但是传递实参 nullptr 就不会出现这种情况。

```cpp
#include <iostream>
#include <cstring>
using namespace std;

void fun(char const *p) {
    cout << "fun(char const *p)" << endl;
}

void fun(int tmp) {
    cout << "fun(int tmp)" << endl;
}

int main() {
    fun(nullptr); // fun(char const *p)
    /*
    fun(NULL); // error: call of overloaded 'fun(NULL)' is ambiguous
    */
    return 0;
}
```
