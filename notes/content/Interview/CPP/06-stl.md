---
title: C++ STL
date: 2026-09-20
lang: zh-cn
parent: Interview/CPP/
---

> 原文来源：[小林coding — C++ 面试题（C++ STL）](https://www.xiaolincoding.com/interview/cpp.html)

C++ STL（标准模板库）提供了多种容器，用于存储和管理数据，这些容器可分为**序列式容器**、**关联式容器**和**容器适配器**三大类，各自适用于不同场景：

![](https://cdn.xiaolincoding.com/picgo/1755322959383-cd0b105e-fee9-429e-8859-c9e6c14de1c3.png)

序列式容器：按元素插入顺序存储，元素位置与插入顺序相关，不自动排序。

- `vector`：动态数组，内存连续，支持随机访问（`[]` 或 `at()`），优点尾插 / 尾删效率高（O (1)），适合频繁访问元素的场景。缺点是中间插入 / 删除效率低（O (n)），扩容时可能重新分配内存。
- `deque`：双端队列，内存分段连续，支持首尾高效操作。优点头插 / 头删、尾插 / 尾删效率均为 O (1)，可随机访问，适合场景需要在两端频繁操作的场景（如实现队列、栈）。
- `list`：双向链表，元素通过指针连接，内存不连续。优点任意位置插入 / 删除效率高（O (1)，只需修改指针）。缺点不支持随机访问（访问元素需遍历，O (n)），内存开销较大。
- `array`：固定大小数组（C++11 新增），编译时确定大小，内存连续，比原生数组更安全（支持边界检查），但大小不可变。

关联式容器：元素按键（key） 排序存储，支持快速查找（通常 O (log n)），分为有序和无序两类。

**有序关联容器（基于红黑树实现）**

- `set`：存储唯一键值，元素自动按键升序排序，键即值（`key=value`）。适合场景需要去重且有序的数据集合（如存储不重复的 ID 并排序）。
- `multiset`：与 `set` 类似，但允许键值重复，其他特性相同。
- `map`：存储键值对（`key-value`），键唯一且自动排序，通过键快速查找值。适合场景键值映射场景（如字典、配置表）。
- `multimap`：与 `map` 类似，但允许键重复（一个键可对应多个值）。

**无序关联容器（C++11 新增，基于哈希表实现）**

- `unordered_set` / `unordered_multiset`：功能同 `set` / `multiset`，但元素无序，通过哈希表实现，查找、插入、删除平均效率更高（O (1)）。适合场景对顺序无要求，但需要快速增删查的场景。
- `unordered_map` / `unordered_multimap`：功能同 `map` / `multimap`，无序，基于哈希表，平均操作效率 O (1)。

容器适配器：基于其他容器实现，封装特定接口，提供受限功能。

- `stack`：栈，遵循 “后进先出（LIFO）”，仅支持在顶部插入 / 删除 / 访问元素，默认基于 `deque` 实现，也可指定 `vector` 或 `list` 作为底层容器。
- `queue`：队列，遵循 “先进先出（FIFO）”，仅支持在尾部插入、头部删除。默认基于 `deque` 实现，也可指定 `list` 作为底层容器。
- `priority_queue`：**优先队列**，元素按优先级自动排序（默认最大元素在顶部），插入 / 删除效率 O (log n)。默认基于 `vector` 实现，底层用堆结构维护优先级。

## vector中push_back和emplace_back的区别？

![vector 扩容迁移和迭代器失效图](https://cdn.xiaolincoding.com/picgo/cpp-34-vector-reallocation-zh-cartoon-c80edfef.png)

![push_back 和 emplace_back 对比图](https://cdn.xiaolincoding.com/picgo/cpp-35-push-back-emplace-back-zh-cartoon-9dc74d98.png)

- push_back() 向容器尾部添加元素时，首先会创建这个元素，然后再将这个元素拷贝或者移动到容器中（如果是拷贝的话，事后会自行销毁先前创建的这个元素）；
- 而emplace_back() 在实现时，则是直接在容器尾部创建这个元素，省去了拷贝或移动元素的过程。

## C++  的map是线程安全的么？

不是线程安全的。如果多个线程同时对 `std::map` 进行操作（尤其是写操作，如插入、删除、修改元素），可能会导致未定义行为（例如数据损坏、迭代器失效、程序崩溃等）。

具体来说，线程不安全主要体现在：

1. **并发写操作**：多个线程同时执行插入（`insert`）、删除（`erase`）或修改（如 `operator[]` 赋值）时，会破坏 `std::map` 内部的红黑树结构（有序关联容器的底层实现），导致数据错乱。
2. **读写并发**：即使一个线程读、另一个线程写，也可能出现问题。例如，读线程正在遍历 `map` 时，写线程修改了结构，可能导致读线程的迭代器失效，触发不可预知的错误。
3. **无内置同步机制**：`std::map` 没有提供任何锁（如互斥量）或原子操作来保证多线程安全，所有同步逻辑需要开发者手动实现。

如果要多线程安全使用map，需通过**外部同步机制**保证线程安全，常见方式：

- **加锁保护**：使用 `std::mutex` 或 `std::lock_guard` 等同步工具，确保同一时间只有一个线程能访问或修改 `map`。例如：

```cpp
#include <map>
#include <mutex>

std::map<int, int> my_map;
std::mutex mtx;  // 互斥锁

// 线程安全的插入操作
void safe_insert(int key, int value) {
    std::lock_guard<std::mutex> lock(mtx);  // 自动加锁/解锁
    my_map[key] = value;
}

// 线程安全的查找操作
int safe_find(int key) {
    std::lock_guard<std::mutex> lock(mtx);
    auto it = my_map.find(key);
    return (it != my_map.end()) ? it->second : -1;
}
```

- **使用线程安全的替代容器**：C++ 标准库本身并未提供线程安全的 map / unordered_map，但第三方库（如 Intel TBB 的 `concurrent_hash_map` / `concurrent_unordered_map`、folly 的并发容器等）提供了线程安全的哈希表/映射容器，可减少手动加锁的开销。

## unordered_map的底层结构是什么？

底层结构基于哈希表实现。

![](https://cdn.xiaolincoding.com/picgo/1741937063457-5cc8e74c-14de-4255-8946-b4a5b949313e.png)

`std::unordered_map` 内部维护了一个哈希桶数组，数组中的每个元素称为一个哈希桶。每个哈希桶可以存储一个或多个键值对。当多个键通过哈希函数计算得到相同的索引时，就会发生哈希冲突。

`std::unordered_map` 通常使用链地址法来解决哈希冲突。在链地址法中，每个哈希桶是一个链表，当发生哈希冲突时，新的键值对会被插入到对应的链表或容器中。

## C++容器可以一边遍历一边插入吗？

当处理vector,string,deque时，当在一个循环中可能增加或移除元素时，要考虑到迭代器可能会失效的问题。

vector插入的时候：

- 当插入(push_back)一个元素后，end操作返回的迭代器肯定失效；
- 当插入(push_back)一个元素后，如果vector的capacity发生了改变，则需要重新加载整个容器，此时first和end操作返回的迭代器都会失效；

list插入的时候：

- 插入操作(insert)和接合操作(splice)不会造成原有的list迭代器失效，

deque插入的时候：

- 在deque容器首部或者尾部插入元素，不会使得任何迭代器失效；
- 在deque容器的任何其他位置进行**插入**或**删除**操作都将使指向该容器元素的所有迭代器失效；

set和map插入的时候：

- 与list相同，当对其进行insert或者erase操作时，操作之前的所有迭代器，在操作完成之后都依然有效，但被删除元素的迭代器失效。

## 使用迭代器怎么删除一个元素？

顺序容器（序列式容器，比如vector、deque）删除元素的方式：erase迭代器不仅使所指向被删除的迭代器失效，而且使被删元素之后的所有迭代器失效(list除外)，所以不能使用erase(it++)的方式，但是erase的返回值是下一个有效迭代器：It = c.erase(it);

```cpp
std::vector<int> arrayInt;
...
std::vector<int>::iterator it = arrayInt.begin();
while (it != arrayInt.end())
{
    if (...)
    {
        // 需要注意的是，因为顺序式容器会使本身和后面的元素迭代器都失效，所以不能简单的++操作
        // erase(it) 返回被删除元素之后的迭代器；若删除的是最后一个元素，则返回 end()
        it = arrayInt.erase(it);
    }
    else
    {
        it++;
    }
}
```

关联容器（比如 `map`、`set`、`multimap`、`multiset`）删除元素时，只有被删除元素的迭代器失效，其他元素的迭代器仍然有效。**从 C++11 开始，按迭代器删除的 `erase(it)` 会返回被删除元素之后的迭代器；如果没有下一个元素，则返回 `end()`**。因此，可以统一使用 `it = c.erase(it)` 来继续遍历。

C++98/03 中，这些关联容器的 `erase(it)` 返回 `void`，所以旧代码常写成 `c.erase(it++)`。这种写法在新标准中仍然有效，但不能再说关联容器的 `erase(it)` 都返回 `void`。注意，按键删除的 `erase(key)` 返回的是删除的元素个数，不是迭代器。

```cpp
std::map<int, int> mapInfo;
...
auto it = mapInfo.begin();
while (it != mapInfo.end())
{
    if (...)
    {
        // C++11 起，用返回的迭代器继续遍历
        it = mapInfo.erase(it);
    }
    else
    {
        it++;
    }
}
```

## stl迭代器的失效情况你知道哪些？

序列式容器（`vector`、`deque`），迭代器失效的情况

当在 `vector` 中插入元素时，如果插入操作导致容器的内存重新分配（即插入后容器的容量不足，需要重新分配更大的内存空间），那么所有指向 `vector` 的迭代器、指针和引用都会失效。因为重新分配内存后，元素会被移动到新的内存位置，例子代码：

```cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> vec = {1, 2, 3};
    auto it = vec.begin();
    vec.push_back(4); // 可能导致内存重新分配
    // 此时 it 可能已经失效
    // std::cout << *it << std::endl; // 未定义行为
    return 0;
}
```

当在 `vector` 中删除元素时，指向被删除元素的迭代器、指针和引用会失效，并且指向删除位置之后的元素的迭代器、指针和引用也会失效。代码如下：

```cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> vec = {1, 2, 3};
    auto it = vec.begin() + 1;
    vec.erase(vec.begin()); // 删除第一个元素
    // 此时 it 失效
    // std::cout << *it << std::endl; // 未定义行为
    return 0;
}
```

在 `deque` 的中间插入元素时，所有迭代器、指针和引用都会失效，还有在 `deque` 的头部或尾部插入元素时，指向元素的迭代器、指针和引用不会失效，但如果插入操作导致内存重新分配，那么迭代器可能会失效。

```cpp
#include <iostream>
#include <deque>

int main() {
    std::deque<int> deq = {1, 2, 3};
    auto it = deq.begin() + 1;
    deq.insert(deq.begin() + 1, 4); // 在中间插入元素
    // 此时 it 失效
    // std::cout << *it << std::endl; // 未定义行为
    return 0;
}
```

删除 `deque` 中间的元素时，所有迭代器、指针和引用都会失效，还有删除 `deque` 头部或尾部的元素时，指向被删除元素的迭代器、指针和引用会失效。

```cpp
#include <iostream>
#include <deque>

int main() {
    std::deque<int> deq = {1, 2, 3};
    auto it = deq.begin() + 1;
    deq.erase(deq.begin() + 1); // 删除中间元素
    // 此时 it 失效
    // std::cout << *it << std::endl; // 未定义行为
    return 0;
}
```

关联式容器（`set`、`map`），迭代器失效的情况

`set` 在插入元素不会使任何迭代器、指针和引用失效，因为关联式容器使用红黑树等平衡二叉搜索树实现，插入操作只是在树中添加新节点，不会影响其他节点的内存位置。

不过指向被删除元素的迭代器、指针和引用会失效，其他迭代器、指针和引用不会失效。

```cpp
#include <iostream>
#include <set>

int main() {
    std::set<int> s = {1, 2, 3};
    auto it = s.begin();
    auto it_to_delete = s.find(2);
    s.erase(it_to_delete);
    // 此时 it_to_delete 失效
    // std::cout << *it_to_delete << std::endl; // 未定义行为
    std::cout << *it << std::endl; // 正常输出
    return 0;
}
```

`map` 在插入元素不会使任何迭代器、指针和引用失效，原因与 `set` 。但是指向被删除元素的迭代器、指针和引用会失效，其他迭代器、指针和引用不会失效。

```cpp
#include <iostream>
#include <map>

int main() {
    std::map<int, int> m = {{1, 10}, {2, 20}, {3, 30}};
    auto it = m.begin();
    auto it_to_delete = m.find(2);
    m.erase(it_to_delete);
    // 此时 it_to_delete 失效
    // std::cout << it_to_delete->second << std::endl; // 未定义行为
    std::cout << it->second << std::endl; // 正常输出
    return 0;
}
```

链表式容器（`list`），迭代器失效

在 `list` 插入元素不会使任何迭代器、指针和引用失效，因为链表的插入操作只是修改节点的指针，不会影响其他节点的内存位置。但是，指向被删除元素的迭代器、指针和引用会失效，其他迭代器、指针和引用不会失效。

```cpp
#include <iostream>
#include <list>

int main() {
    std::list<int> lst = {1, 2, 3};
    auto it = lst.begin();
    auto it_to_delete = ++lst.begin();
    lst.erase(it_to_delete);
    // 此时 it_to_delete 失效
    // std::cout << *it_to_delete << std::endl; // 未定义行为
    std::cout << *it << std::endl; // 正常输出
    return 0;
}
```

## STL 容器中优先级队列 priority_queue 的底层原理

priority_queue 优先级队列之所以总能保证优先级最高的元素位于队头，最重要的原因是其底层采用堆数据结构存储结构。

有读者可能会问，priority_queue 底层不是采用 vector 或 deque 容器存储数据吗，这里又说使用堆结构存储数据，它们之间不冲突吗？显然，它们之间是不冲突的。

priority_queue 底层采用 vector 或 deque 容器存储数据和采用堆数据结构是不冲突的。

首先，vector 和 deque 是用来存储元素的容器，而堆是一种数据结构，其本身无法存储数据，只能依附于某个存储介质，辅助其组织数据存储的先后次序。

其次，priority_queue 底层采用 vector 或者 deque 作为基础容器，这毋庸置疑。但由于 vector 或 deque 容器并没有提供实现 priority_queue 容器适配器 “First in,Largest out” 特性的功能，因此 STL 选择使用堆来重新组织 vector 或 deque 容器中存储的数据，从而实现该特性。

简单的理解堆，它在是完全二叉树的基础上，要求树中所有的父节点和子节点之间，都要满足既定的排序规则：

- 如果排序规则为从大到小排序，则表示堆的完全二叉树中，每个父节点的值都要不小于子节点的值，这种堆通常称为大顶堆；
- 如果排序规则为从小到大排序，则表示堆的完全二叉树中，每个父节点的值都要不大于子节点的值，这种堆通常称为小顶堆；

下图展示了一个由 {10,20,15,30,40,25,35,50,45} 这些元素构成的大顶堆和小顶堆。其中经大顶堆组织后的数据先后次序变为 {50,45,40,20,25,35,30,10,15}，而经小顶堆组织后的数据次序为{10,20,15,25,50,30,40,35,45}。

![](https://cdn.xiaolincoding.com/picgo/1717313804435-bb501497-0555-4916-afac-d9227817a8d7.png)

可以看到，大顶堆中，每个父节点的值都不小于子节点；同样在小顶堆中，每个父节点的值都不大于子节点。但需要注意的是，无论是大顶堆还是小顶堆，同一父节点下子节点的次序是不做规定的，这也是经大顶堆或小顶堆组织后的数据整体依然无序的原因。

可以确定的一点是，无论是通过大顶堆或者小顶堆，总可以筛选出最大或最小的那个元素（优先级最大），并将其移至序列的开头，此功能也正是 priority_queue 容器适配器所需要的。

## 双向队列底层是如何实现的？

vector 底层采用的是动态数组实现，list 底层是**双向链表**（C++ 标准只规定了双向链表的行为；libstdc++ 的具体实现采用带哨兵节点的循环双向链表，这属于实现细节），而 deque 则是前两者的折中——既不像 vector 那样完全连续，也不像 list 那样完全离散。我们知道，vector 支持随机访问，list 支持任意位置常量时间的插入/删除，deque 则支持随机访问以及首尾元素的快速插入删除。

deque与vector的最大差异，一是deque允许常数时间内对起头端进行元素的插入和删除，二是deque没有所谓的容量概念，因为它是以分段连续空间组合而成，随时可以增加一段新的空间并连接起来。换句话说，像vector那样因旧空间不足而重新配置更大空间，复制元素，释放原空间的事情，deque是不会出现的。也因此，deque不需要提供所谓的空间保留。

![](https://cdn.xiaolincoding.com/picgo/1717313353336-0530b333-459a-464b-844e-ffa0ce0d040a.png)

双端队列deque是一种双向开口的存储空间分段连续的数据结构，每段数据空间内部是连续的，而每段数据空间之间则不一定连续，如下图所示：

![](https://cdn.xiaolincoding.com/picgo/1717313583226-26095650-4783-41d9-8c7c-460261543294.png)

上图的deque有四段数据空间，这些空间都是程序运行过程中在堆上动态分配的。中控器（或叫map）保存着一组指针，每个指针指向一段数据空间的起始位置，通过中控器可以找到所有的数据空间。如果中控器的数据空间满了，会重新申请一块更大的空间，并将中控器的所有指针拷贝到新空间中。

![](https://cdn.xiaolincoding.com/picgo/1717313618635-c63f53f9-b95c-4e9a-9c5b-9def955a6db2.png)

如上图所示，deque是由一段一段的定量连续空间构造。一旦有必要在deque的前端或尾端增加新空间，便配置一段连续空间，串接在整个deque的头部或尾部。

deque采用一块所谓的map（不是STL的map容器）作为主控，这里的map也是一块连续空间，其中每个元素为一个节点（也是deque的迭代器），指向另一段较大的连续线性空间，称为缓冲区，缓冲区才是deque的储存空间主体。

![](https://cdn.xiaolincoding.com/picgo/1717313629882-f7f13423-40ac-4847-af38-a9f5d14a5ae4.png)

## Std::sort的底层是怎么实现的？

std::sort主要是三种算法的结合体：插入排序，快速排序，堆排序。

| 算法 | 时间复杂度 | 优点 | 缺点 |
| --- | --- | --- | --- |
| 插入排序 | `O(N²)` | 当数据量很少时，效率比较高。 | 当数据量比较大时，时间复杂度比较高。 |
| 快速排序 | 平均 `O(N·logN)`，最坏 `O(N²)` | 大部分时候性能比较好。 | 算法时间复杂度不稳定，数据量大时递归深度很大，影响程序工作效率。 |
| 堆排序 | `O(N·logN)` | 算法时间复杂度稳定，比较小，适合数据量比较大的排序。 | 堆排序在建堆和调整堆的过程中会产生比较大的开销，数据量少的时候不适用。 |

std::sort 根据上文提到的几种算法的优缺点，对排序算法进行整合（libstdc++ 的实现为 **introsort**，内省式排序）：

1. **主体仍是快速排序**：先以快速排序的方式不断二分区间。
2. **递归深度超限时切换为堆排序**：当某次递归深度超过 `2 * log2(N)` 时，说明快速排序有退化为 O(N²) 的风险，于是把这个子区间交给堆排序来处理，保证整体最坏时间复杂度稳定在 O(N·logN)。
3. **小区间留给最后的插入排序**：当子区间长度 ≤ `_S_threshold`（libstdc++ 中取 **16**）时，暂时不对其排序，而是留到最后——整个数组大部分元素已经"接近有序"，这时再做一次**插入排序**就能以 O(N) 级别的代价完成收尾，最终得到完全有序的结果。

![](https://cdn.xiaolincoding.com/picgo/1754903695377-f8b6b2d7-a520-43f4-8a1e-df39726eb0ac.png)

1. std::sort 采用的是分治思维，先采用快速排序，将整个区域分成多个子区域，每个子区域内部根据数据量采用不同算法。
2. 分治后，各个子区域局部有序后再通过整个区域进行排序。
