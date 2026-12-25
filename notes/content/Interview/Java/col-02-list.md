---
title: Java 集合：List
date: 2026-10-04
lang: zh-cn
parent: Interview/Java/
---

> 原文来源：[小林coding — Java 集合面试题（List）](https://www.xiaolincoding.com/interview/collections.html)

![](https://cdn.xiaolincoding.com/picgo/1737438845596-760eb59b-c34c-441c-bea7-5b4eb1da4db4.png)

常见的List集合（非线程安全）：

- `ArrayList`基于动态数组实现，它允许快速的随机访问，即通过索引访问元素的时间复杂度为 O (1)。在添加和删除元素时，如果操作位置不是列表末尾，可能需要移动大量元素，性能相对较低。适用于需要频繁随机访问元素，而对插入和删除操作性能要求不高的场景，如数据的查询和展示等。
- `LinkedList` 基于双向链表实现，头尾插入、删除是 O(1)；通过已经定位的迭代器插入、删除，也只需要调整节点指针。但 add(index, element)、remove(index) 需要先找到节点，最坏是 O(n)，不能笼统地说它在中间增删就比 ArrayList 快。

常见的List集合（线程安全）：

- `Vector`和`ArrayList`类似，也是基于数组实现。`Vector`中的方法大多是同步的，这使得它在多线程环境下可以保证数据的一致性，但在单线程环境下，由于同步带来的开销，性能会略低于`ArrayList`。
- `CopyOnWriteArrayList`在对列表进行修改（如添加、删除元素）时，会创建一个新的底层数组，将修改操作应用到新数组上，而读操作仍然在原数组上进行，这样可以保证读操作不会被写操作阻塞，实现了读写分离，提高了并发性能。适用于读操作远远多于写操作的并发场景，如事件监听列表等，在这种场景下可以避免大量的锁竞争，提高系统的性能和响应速度。

## 讲一下java里面list的几种实现，几种实现有什么不同？

在Java中，`List`接口是最常用的集合类型之一，用于存储元素的有序集合。以下是Java中常见的`List`实现及其特点：
![image.png](https://cdn.xiaolincoding.com/picgo/1721807143695-c1058186-be42-4746-a273-6302a128e328.png)

- Vector 是 Java 早期提供的线程安全的动态数组，如果不需要线程安全，并不建议选择，毕竟同步是有额外开销的。Vector 内部是使用对象数组来保存数据，可以根据需要自动的增加容量，当数组已满时，会创建新的数组，并拷贝原有数组数据。
- ArrayList 是应用更加广泛的动态数组实现，它本身不是线程安全的，所以性能要好很多。与 Vector 近似，ArrayList 也是可以根据需要调整容量，不过两者的调整逻辑有所区别：Vector 默认按 2 倍扩容（如果构造时指定了 `capacityIncrement`，则按该值线性增长），而 ArrayList 则是增加 50%（即 1.5 倍）。
- LinkedList 顾名思义是 Java 提供的双向链表，所以它不需要像上面两种那样调整容量，它也不是线程安全的。

> 这几种实现具体在什么场景下应该用哪种？

- Vector 和 ArrayList 作为动态数组，其内部元素以数组形式顺序存储的，所以非常适合随机访问的场合。除了尾部插入和删除元素，往往性能会相对较差，比如我们在中间位置插入一个元素，需要移动后续所有元素。
- 而 LinkedList 在头尾操作，或者通过已经定位的迭代器增删节点时，只需要调整指针；按下标增删仍然要先遍历。选择时还要考虑节点的额外内存和数组更好的缓存局部性，多数普通列表场景优先考虑 ArrayList。

## list可以一边遍历一边修改元素吗？

在 Java 中，`List`在遍历过程中是否可以修改元素取决于遍历方式和具体的`List`实现类，以下是几种常见情况：

- 使用普通 for 循环遍历：可以用 set 替换元素；如果要删除，注意后面的元素会前移，直接 i++ 容易漏掉元素，可以倒序遍历，或者删除后调整索引。

```java
import java.util.ArrayList;
import java.util.List;

public class ListTraversalAndModification {
    public static void main(String[] args) {
        List<Integer> list = new ArrayList<>();
        list.add(1);
        list.add(2);
        list.add(3);

        // 使用普通for循环遍历并修改元素
        for (int i = 0; i < list.size(); i++) {
            list.set(i, list.get(i) * 2);
        }

        System.out.println(list);
    }
}
```

- 使用 foreach 循环遍历：一般不建议在 `foreach` 循环中直接**修改集合结构**（add/remove），因为 `foreach` 底层基于迭代器实现，集合结构被修改后，迭代器下一次调用 `next()` 时会检测到 `modCount != expectedModCount`，从而抛出 `ConcurrentModificationException` 异常。注意：对 ArrayList 来说，"替换元素值"（即 `list.set(i, newValue)`）**并不会改变 `modCount`**，所以这种替换不会触发它的迭代器检查；成功增删元素则会改变结构。不过 fail-fast 只是尽力检测，并不保证每次修改都一定抛异常。下面是一个会抛 CME 的反例：

```java
import java.util.ArrayList;
import java.util.List;

public class ListTraversalAndModification {
    public static void main(String[] args) {
        List<Integer> list = new ArrayList<>();
        list.add(1);
        list.add(2);
        list.add(3);
        list.add(4);

        // 在foreach中调用list.add/remove会抛出ConcurrentModificationException
        for (Integer num : list) {
            if (num == 2) {
                list.remove(num); // 修改了结构，下一次迭代会抛CME
            }
        }

        System.out.println(list);
    }
}
```

- 使用迭代器遍历时：如果需要在遍历过程中删除元素，应使用 `Iterator.remove()`；如果需要替换元素，使用 `ListIterator.set()` 是最通用、最推荐的做法。直接调用 `List.set(index, value)` 虽然不会抛 CME（因为它不改变结构），但通过 `ListIterator.set()` 更符合"遍历中修改"的惯用写法，可读性也更好。

```java
import java.util.ArrayList;
import java.util.ListIterator;

public class ListTraversalAndModification {
    public static void main(String[] args) {
        ArrayList<Integer> list = new ArrayList<>();
        list.add(1);
        list.add(2);
        list.add(3);

        // 使用 ListIterator 遍历并修改元素
        ListIterator<Integer> iterator = list.listIterator();
        while (iterator.hasNext()) {
            Integer num = iterator.next();
            if (num.equals(2)) {
                // 使用 ListIterator 的 set 方法修改（替换）元素
                iterator.set(4);
            }
        }
        
        System.out.println(list); // 输出: [1, 4, 3]
    }
}
```

对于 CopyOnWriteArrayList，可以在遍历时调用列表自身的 add、remove 等方法，迭代器仍然读创建时的快照，不会抛 ConcurrentModificationException。不过它的迭代器不支持 remove、set、add，会抛 UnsupportedOperationException。Vector 和 synchronizedList 并没有这种快照机制，不能把这个结论推广到所有线程安全的 List。

如果只是按条件删除，支持该操作的集合还可以直接使用 removeIf，比如 list.removeIf(num -> num % 2 == 0)，通常比自己维护下标更清楚。

## list如何快速删除某个指定下标的元素？

`ArrayList`提供了`remove(int index)`方法来删除指定下标的元素，该方法在删除元素后，会将后续元素向前移动，以填补被删除元素的位置。如果删除的是列表末尾的元素，时间复杂度为 O (1)；如果删除的是列表中间的元素，时间复杂度为 O (n)，n 为列表中元素的个数，因为需要移动后续的元素。示例代码如下：

```java
import java.util.ArrayList;
import java.util.List;

public class ArrayListRemoveExample {
    public static void main(String[] args) {
        List<Integer> list = new ArrayList<>();
        list.add(1);
        list.add(2);
        list.add(3);

        // 删除下标为1的元素
        list.remove(1);

        System.out.println(list);
    }
}
```

`LinkedList`的`remove(int index)`方法也可以用来删除指定下标的元素。它需要先遍历到指定下标位置，然后修改链表的指针来删除元素。最坏时间复杂度为 O(n)，n 为集合元素总数；它会根据下标离头还是尾更近，选择从哪一端开始遍历。不过，如果已知要删除的元素是链表的头节点或尾节点，可以直接通过修改头指针或尾指针来实现删除，时间复杂度为 O (1)。示例代码如下：

```java
import java.util.LinkedList;
import java.util.List;

public class LinkedListRemoveExample {
    public static void main(String[] args) {
        List<Integer> list = new LinkedList<>();
        list.add(1);
        list.add(2);
        list.add(3);

        // 删除下标为1的元素
        list.remove(1);

        System.out.println(list);
    }
}
```

`CopyOnWriteArrayList`的`remove`方法同样可以删除指定下标的元素。由于`CopyOnWriteArrayList`在写操作时会创建一个新的数组，所以删除操作的时间复杂度取决于数组的复制速度，通常为 O (n)，n 为数组的长度。但在并发环境下，它的删除操作不会影响读操作，具有较好的并发性能。示例代码如下：

```java
import java.util.concurrent.CopyOnWriteArrayList;

public class CopyOnWriteArrayListRemoveExample {
    public static void main(String[] args) {
        CopyOnWriteArrayList<Integer> list = new CopyOnWriteArrayList<>();
        list.add(1);
        list.add(2);
        list.add(3);

        // 删除下标为1的元素
        list.remove(1);

        System.out.println(list);
    }
}
```

## Arraylist和LinkedList的区别，哪个集合是线程安全的？

ArrayList和LinkedList都是Java中常见的集合类，它们都实现了List接口。

- **底层数据结构不同**：ArrayList 使用动态数组实现，通过索引可以快速定位到元素。LinkedList 使用双向链表实现，每个节点都存储了元素本身以及指向前一个和后一个节点的指针，通过节点之间的指针关联来访问和操作元素。
- **插入和删除操作的效率不同**：ArrayList 在尾部进行插入和删除操作时效率较高，因为不需要移动其他元素；但如果是在中间或开头插入、删除，就需要移动后面的所有元素，效率会比较低。LinkedList 在头部和尾部进行插入、删除操作时效率很高，只需要调整节点的指针即可；但如果是在中间位置操作，需要先从头或尾遍历链表找到目标位置，时间复杂度也是 O (n)，不过找到位置后只需要调整指针，不需要像 ArrayList 那样移动大量元素，所以在某些特定场景下还是有优势的，而且 LinkedList 实现了 Deque 接口，还可以当作双端队列、栈来使用。
- **随机访问的效率不同**：ArrayList 支持通过索引直接快速访问元素，时间复杂度为 O (1)。LinkedList 不支持随机访问，想要获取某个位置的元素，必须从头节点或尾节点开始逐个遍历，时间复杂度为 O (n)。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/collections/7a62239a_list-insertion-cost.png)

- **空间占用**：ArrayList 使用数组保存元素引用，虽然会有一定的容量浪费（比如实际元素没装满数组），但不需要为每个元素额外分配链表节点，元素对象本身也不一定连续存放。无参构造在 JDK 8 中会延迟分配实际的存储数组。LinkedList 每个节点除了存储元素引用，还需要额外存储两个指针（指向前一个和后一个节点），所以在存储相同数量元素的情况下，LinkedList 的空间占用通常会比 ArrayList 更大一些。
- **使用场景**：ArrayList 更适合需要频繁随机访问元素，或者主要在尾部进行插入、删除操作的场景。LinkedList 更适合需要频繁在头部或尾部进行插入、删除操作，或者需要作为双端队列、栈使用的场景；如果是通过迭代器直接操作已知位置的节点，在中间插入、删除时也能发挥它调整指针快的优势。
- **线程安全**：这两个集合都不是线程安全的，如果在多线程环境下使用，需要自己加锁保证线程安全，或者使用线程安全的 List 集合，比如 Vector、Collections.synchronizedList () 包装的 List，或者 CopyOnWriteArrayList。

## arraylist和vector 区别是什么？

ArrayList 和 Vector 都是 Java 中常用的动态数组实现，用于存储和操作对象集合，但它们在设计上有几个关键区别，主要体现在线程安全性、性能和功能细节上。

![](https://cdn.xiaolincoding.com/picgo/1760427391842-f29a59f5-8557-4d56-8f45-93fd1c6db320.png)

首先是线程安全性，这是最核心的区别。Vector 是线程安全的，它的大部分方法（比如 add、remove、get 等）都被 synchronized 修饰，这能保证单个同步方法的线程安全，但遍历、先判断再操作等复合逻辑，仍然可能需要在整个操作外层加锁。而 ArrayList 没有任何同步机制，是非线程安全的，在多线程并发修改时可能会出现数据不一致的问题，比如抛出 ConcurrentModificationException 异常。

正因为同步机制的存在，两者在性能上也有差异。由于 Vector 的方法需要加锁释放锁，在单线程环境下，它的操作效率通常比 ArrayList 低。所以如果是单线程场景，或者能自己保证线程安全的情况下，ArrayList 是更优的选择，性能更好。

另外，在扩容机制上，两者也有所不同。当集合元素数量超过当前容量时，都会自动扩容。Vector 默认的扩容策略是翻倍（如果没有指定容量增量的话），比如初始容量 10，满了之后会扩容到 20。而 ArrayList 默认扩容为原来的 1.5 倍（`newCapacity = oldCapacity + (oldCapacity >> 1)`），通常按这个比例增长，如果最小所需容量更大，就直接满足最小需求，相对来说扩容幅度更小，能在一定程度上节省内存空间。Vector 可以通过构造方法指定容量增量 `capacityIncrement`（按固定数值线性增长），灵活控制扩容幅度，而 ArrayList 没有这个功能。

总的来说，选择两者时主要看是否需要线程安全：如果是多线程环境且需要内置同步支持，可能会用到 Vector；但现在更多时候会用 ArrayList，因为它性能更好，而且在需要线程安全时，可以通过 Collections.synchronizedList () 方法将 ArrayList 包装成线程安全的集合，灵活性更高。

## ArrayList线程安全吗？把ArrayList变成线程安全有哪些方法？

不是线程安全的，ArrayList变成线程安全的方式有：

- 使用Collections类的synchronizedList方法将ArrayList包装成线程安全的List：

```java
List<String> synchronizedList = Collections.synchronizedList(arrayList);
```

- 使用CopyOnWriteArrayList类代替ArrayList，它是一个线程安全的List实现：

```java
CopyOnWriteArrayList<String> copyOnWriteArrayList = new CopyOnWriteArrayList<>(arrayList);
```

- 使用Vector类代替ArrayList，Vector是线程安全的List实现：

```java
Vector<String> vector = new Vector<>(arrayList);
```

包装成 synchronizedList 后，单个方法调用有同步保护，但遍历和复合操作还需要自己保证整体同步，而且所有访问都应该经过包装后的列表，不能绕过它操作原 ArrayList。

```java
List<String> list = Collections.synchronizedList(new ArrayList<>());
synchronized (list) {
    for (String value : list) {
        System.out.println(value);
    }
}

synchronized (list) {
    if (!list.contains("a")) {
        list.add("a");
    }
}
```

注意锁的是返回的 list 对象，并且迭代器也应该在同步块里创建。CopyOnWriteArrayList 适合读多写少；如果是写入很多、需要复合操作的场景，统一加锁的列表通常更合适。

## 为什么ArrayList不是线程安全的，具体来说是哪里不安全？

ArrayList 的问题在于：**检查容量、写入元素、更新 size 这几个步骤没有同步保护，整个 add 操作不是原子的。**并发时可能出现元素被覆盖、size 不准确、索引越界，扩容竞争还可能让部分位置出现 null。

以 JDK 8 的 add 为例：

```java
public boolean add(E e) {
    ensureCapacityInternal(size + 1);
    elementData[size++] = e;
    return true;
}
```

大体可以分为三步：

- 判断当前容量是否够用，不够就创建更大的数组并复制数据；
- 取得写入位置，并更新 size；
- 把元素写入数组。

注意，size++ 是后缀自增，表达式返回旧值作为下标，更新 size 发生在数组赋值完成之前，不能简单理解成“先写元素，再执行 size++”。

下面用几个例子说明：

- **元素覆盖、size 少算**：两个线程都读到 size 为 5，都选择下标 5 写入，并把 size 更新为 6。结果本来添加了两个元素，却可能只保留一个。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/collections/feff683d_arraylist-concurrent-overwrite.png)

- **索引越界**：size 为 9，数组容量为 10，两个线程都通过了容量检查。线程 1 写入下标 9，并把 size 更新为 10；线程 2 随后执行写入表达式，取得下标 10，此时没有重新检查容量，就可能越界。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/collections/4ffe67fd_arraylist-capacity-race.png)

- **扩容时数据丢失或出现 null**：一个线程复制旧数组，另一个线程还在向旧数组写入。如果新数组没复制到这次写入，随后又替换了数组引用，那么这次写入就可能丢失，新数组对应位置也可能保留 null。

所以，不能只把 size 改成 volatile 就认为安全了。volatile 解决可见性，不能让 size++ 和整个 add 过程变成原子操作。并发读写时需要统一加锁，或者选择合适的线程安全集合。

## ArrayList 和 LinkedList 的应用场景？

- **ArrayList**：适合普通列表、按下标访问、遍历，以及主要在尾部追加的场景。尾部追加的均摊时间复杂度是 O(1)，但单次扩容需要 O(n) 复制，所以“大小经常变化”并不代表 ArrayList 就不适合。
- **LinkedList**：适合头尾增删，或者通过已经定位的 ListIterator 连续增删节点的场景。如果每次都按下标定位，中间增删仍然是 O(n)，还要承担节点分配和额外指针的开销。
- **如果只是实现栈或双端队列**：通常可以优先考虑 ArrayDeque，它用数组保存元素，头尾操作均摊 O(1)，也没有每个链表节点的额外开销。不过它不允许 null，也不是线程安全的。

## ArrayList的扩容机制说一下

ArrayList 底层是数组，**size 是实际元素个数，capacity 是数组能容纳的元素个数**，这两个概念要分清楚。

以 JDK 8 为例：

- 无参构造时，先使用一个共享的空数组，第一次 add 时才分配容量为 10 的数组。
- 如果通过 new ArrayList<>(20) 指定容量，会直接创建容量为 20 的数组，但 size 仍然是 0，不能马上调用 get(0) 或 set(0, value)。
- 容量不足时，通常计算 oldCapacity + (oldCapacity >> 1)，也就是原容量的约 1.5 倍。
- 如果新容量仍然小于本次所需容量，比如一次 addAll 很多元素，就以最小所需容量为准，并处理最大数组长度和溢出问题。
- 最后通过 Arrays.copyOf 创建新数组、复制原数组中的引用，再让 elementData 指向新数组。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/collections/8c6e7f7b_arraylist-growth.png)

```java
int newCapacity = oldCapacity + (oldCapacity >> 1);
if (newCapacity < minCapacity) {
    newCapacity = minCapacity;
}
```

1.5 倍主要是在空间浪费和复制次数之间做权衡：增长太小会频繁扩容，增长太大又会空出很多位置。移位只是计算方式，不能把“为了使用移位”当作选择这个比例的主要原因。

如果提前知道数据量，可以通过构造方法或 ensureCapacity 预留容量，减少复制。删除元素后不会自动缩容；如果确实需要释放多余容量，可以调用 trimToSize，但反复缩容、扩容也会增加开销。

## 线程安全的 List，  CopyonWriteArraylist是如何实现线程安全的

CopyOnWriteArrayList底层也是通过一个数组保存数据，使用volatile关键字修饰数组，保证当前线程对数组对象重新赋值后，其他线程可以及时感知到。

```java
private transient volatile Object[] array;
```

下面以 JDK 8 的 add 源码为例，写入时使用 ReentrantLock，避免多个写线程同时复制并覆盖结果。不同 JDK 版本的锁实现可能不同，但“写入串行化、复制数组、发布新数组”的思路一致。

```java
public boolean add(E e) {
    //获取锁
    final ReentrantLock lock = this.lock;
    //加锁
    lock.lock();
    try {
        //获取到当前List集合保存数据的数组
        Object[] elements = getArray();
        //获取该数组的长度（这是一个伏笔，同时len也是新数组的最后一个元素的索引值）
        int len = elements.length;
        //将当前数组拷贝一份的同时，让其长度加1
        Object[] newElements = Arrays.copyOf(elements, len + 1);
        //将加入的元素放在新数组最后一位，len不是旧数组长度吗，为什么现在用它当成新数组的最后一个元素的下标？建议自行画图推演，就很容易理解。
        newElements[len] = e;
        //替换引用，将数组的引用指向给新数组的地址
        setArray(newElements);
        return true;
    } finally {
        //释放锁
        lock.unlock();
    }
}
```

看到源码可以知道写入新元素时，首先会先将原来的数组拷贝一份并且让原来数组的长度+1后就得到了一个新数组，新数组里的元素和旧数组的元素一样并且长度比旧数组多一个长度，然后将新加入的元素放置都在新数组最后一个位置后，用新数组的地址替换掉老数组的地址就能得到最新的数据了。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/collections/54470bd7_copy-on-write-publish.png)

在我们执行替换地址操作之前，读取的是老数组的数据，数据是有效数据；执行替换地址操作之后，读取的是新数组的数据，同样也是有效数据，这样可以避免读写之间的锁竞争，更适合读多写少的场景；如果写入频繁，反复复制数组反而会增加开销。

现在我们来看读操作，它先取得当前数组引用，再从该数组读取元素，不需要获取写锁：

```java
public E get(int index) {
    return get(getArray(), index);
}
```

这里还有几个容易被追问的点：

- **迭代器读的是快照**：创建迭代器时取得的数组不会被后续写操作修改，因此本轮遍历看不到之后的增删。后续新发起的 get 会读取当时已发布的数组，但并不保证多次读取组成一个整体快照。
- **复制的是引用**：新旧数组里的元素对象仍然可能是同一个。集合线程安全，并不代表元素对象里的字段也线程安全。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/collections/61c02b29_copy-on-write-snapshot.png)

- **适合读多写少**：写操作通常要复制 O(n) 个引用；迭代器还可能持有旧数组，因此会增加内存占用。监听器列表、较少更新的配置列表比较合适，频繁写入的大列表不合适。

## List<>里面填基本数据类型为什么会报错？

`List<>` 等泛型集合类要求填充的必须是**引用类型**（对象类型），而不能直接使用**基本数据类型**（如 `int`、`char`、`double` 等），否则会编译报错。

这是因为 Java 的泛型机制在设计时就只支持引用类型，不支持基本数据类型。例如，下面的代码会报错：

```java
// 错误示例：List 中直接使用基本数据类型 int
List<int> list = new ArrayList<>(); // 编译报错
```

解决的办法是，使用基本数据类型对应的包装类。因此，正确的写法是：

```java
// 正确示例：使用包装类 Integer
List<Integer> list = new ArrayList<>();
list.add(10); // 自动装箱：int -> Integer
int num = list.get(0); // 自动拆箱：Integer -> int
```

这么设计的原因是：

- **泛型的类型擦除机制**：Java 泛型的类型参数在编译后会被擦除为上界，没有显式上界时就是 `Object`，而 `Object` 只能接收引用类型，不能接收基本数据类型。
- **历史原因**：Java 最初设计时基本数据类型和引用类型是严格区分的，泛型是后期（JDK 1.5）才引入的特性，为了兼容已有的类型系统，选择只支持引用类型。

通过使用包装类，结合 Java 的**自动装箱**（基本类型 → 包装类）和**自动拆箱**（包装类 → 基本类型）机制，可以很方便地在泛型集合中操作基本数据类型的数据。

## List和数组如何互相转换？

> List 转数组

主要有两种方式，核心是用 List 的`toArray()`方法，重点注意「泛型和类型匹配」：

- 无参 toArray ()（返回 Object []，不推荐）

```java
List<String> strList = new ArrayList<>();
strList.add("a");
strList.add("b");
// 返回Object[]，强转可能报错
Object[] objArr = strList.toArray();
```

这种方式返回的是 Object 数组，若强转成 String [] 会抛 ClassCastException，仅适合不确定数组类型的场景，基本不用。

- 带参 toArray (T [] a)（推荐，指定类型）

```java
List<String> strList = new ArrayList<>();
strList.add("a");
strList.add("b");
// 方式1：传入指定长度的数组
String[] strArr1 = strList.toArray(new String[strList.size()]);
// 方式2：传入空数组，由方法创建合适长度的数组
String[] strArr2 = strList.toArray(new String[0]);

// 自定义对象List转数组
List<User> userList = new ArrayList<>();
userList.add(new User("张三", 20));
User[] userArr = userList.toArray(new User[0]);
```

这是最常用的方式，传入对应类型的数组，List 会把元素复制到该数组中，若传入的数组长度不足，会自动创建新数组，两种写法都正确，不必把某一种写法说成在所有 JDK 和场景下都更快。JDK 11 起还可以写 strList.toArray(String[]::new)。

> 数组转 List

核心是用`Arrays.asList()`，但要注意「返回的 List 固定大小、与原数组共享数据」和「基本类型数组的坑」：

- 普通对象数组转 List（常用）

```java
String[] strArr = {"a", "b", "c"};
// 返回固定大小的List（属于Arrays内部类，不可add/remove）
List<String> strList1 = Arrays.asList(strArr);

// 若需要可变List，包装一层ArrayList
List<String> strList2 = new ArrayList<>(Arrays.asList(strArr));
strList2.add("d"); // 正常执行
```

Arrays.asList() 返回的是 java.util.Arrays.ArrayList，和常用的 java.util.ArrayList 不是同一个类。它不支持改变大小，但支持 set 替换元素，而且与原数组共享数据：

```java
strList1.set(0, "x");
System.out.println(strArr[0]); // x，原数组也变了
strArr[1] = "y";
System.out.println(strList1); // [x, y]
```

如果需要自由增删，并且不希望列表的结构变化影响原数组，就像上面一样再套一层 new ArrayList<>(...)。不过这仍然只是复制元素引用，不是深拷贝。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/collections/ce131b97_arrays-aslist-sharing.png)

- 基本类型数组转 List（避坑）

```java
// 错误示例：int[]转List会变成List<int[]>，而非List<Integer>
int[] numArr = {1, 2, 3};
List<int[]> wrongList = Arrays.asList(numArr);

// 正确方式1：手动装箱（JDK8-）
List<Integer> numList1 = new ArrayList<>();
for (int num : numArr) {
    numList1.add(num);
}

// 正确方式2：Stream流（JDK8+）
List<Integer> numList2 = Arrays.stream(numArr).boxed().collect(Collectors.toList());
```

基本类型数组（int []、long []）直接用`Arrays.asList()`会把整个数组当成一个元素，必须手动装箱或用 Stream 流转换为包装类（Integer）的 List。

## ArrayList 的 subList 是复制了一份新列表吗？

不是，**subList 返回的是原列表一段范围的视图**，范围是左闭右开，也就是包含 fromIndex，不包含 toIndex。

```java
List<String> list = new ArrayList<>(Arrays.asList("a", "b", "c", "d"));
List<String> sub = list.subList(1, 3);
sub.set(0, "B");
System.out.println(list); // [a, B, c, d]
sub.clear();
System.out.println(list); // [a, d]
```

通过 sub 修改会影响原列表。如果创建视图后，又绕过视图对原 ArrayList 做 add、remove 等结构修改，继续使用原来的 sub 就可能抛 ConcurrentModificationException，不要依赖它还能正常工作。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/collections/c917f9ff_sublist-range-view.png)

另外，一个很小的 subList 也可能持有整个原列表的引用，让大数组无法被回收。如果需要独立保存一段数据，可以写：

```java
List<String> copy = new ArrayList<>(list.subList(0, 1));
```

这会复制列表中的元素引用，元素对象本身仍然共享。

## List 中的 remove(1) 删除的是下标还是元素？

删除的是**下标 1**，因为 List 的 remove 有两个重载：

- remove(int index)：按下标删除，返回被删除的元素。
- remove(Object value)：删除第一个匹配的元素，返回是否删除成功。

```java
List<Integer> list = new ArrayList<>(Arrays.asList(1, 2, 1));
list.remove(1);
System.out.println(list); // [1, 1]，删除了下标 1 的元素 2

list.remove(Integer.valueOf(1));
System.out.println(list); // [1]，删除了第一个值为 1 的元素
```

所以，整数列表中按值删除时，要显式传 Integer，或者把参数转成 Object。想删除所有值为 1 的元素，则可以用 list.removeIf(value -> Integer.valueOf(1).equals(value))。
