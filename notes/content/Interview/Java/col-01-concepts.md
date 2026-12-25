---
title: Java 集合：概念
date: 2026-10-04
lang: zh-cn
parent: Interview/Java/
---

> 原文来源：[小林coding — Java 集合面试题（概念）](https://www.xiaolincoding.com/interview/collections.html)

## 数组与集合区别，用过哪些？

数组和集合的区别：

- 数组是固定长度的数据结构，一旦创建长度就无法改变，而常见的 ArrayList、HashSet 等集合支持动态增删元素。不过，Arrays.asList() 返回的列表是固定大小的，并不是所有集合都能增删。
- 数组可以包含基本数据类型和对象，而集合只能包含对象。
- 数组通过下标访问元素，List 也支持 get(index) 访问；Set 没有下标，Map 则通过 key 查找 value。能不能随机访问、访问有多快，要看具体实现。

我用过的一些 Java 集合类：

1. **ArrayList：** 动态数组，实现了List接口，支持动态增长。
2. **LinkedList：** 双向链表，实现了 List 和 Deque 接口，头尾插入、删除很快，按下标操作则需要先遍历定位。
3. **HashMap：** 基于哈希表的Map实现，存储键值对，通过键快速查找值。
4. **HashSet：** 基于HashMap实现的Set集合，用于存储唯一元素。
5. **TreeMap：** 基于红黑树实现的有序Map集合，可以按照键的顺序进行排序。
6. **LinkedHashMap：** 基于哈希表和双向链表实现的Map集合，保持插入顺序或访问顺序。
7. **PriorityQueue：** 优先队列，保证队头是优先级最高的元素，但遍历整个队列并不保证有序。

## 说说Java中的集合？

![](https://cdn.xiaolincoding.com/picgo/1717481094793-b8ffe6ae-2ee6-4de5-b61b-8468e32bf269.webp)List是有序的Collection，使用此接口能够精确的控制每个元素的插入位置，用户能根据索引访问List中元素。常用的实现List的类有LinkedList，ArrayList，Vector，Stack。

- ArrayList 是容量可变的非线程安全列表，其底层使用数组实现。当集合扩容时，会创建更大的数组，并把原数组复制到新数组。ArrayList 支持对元素的快速随机访问，在尾部追加/删除元素效率很高，但在中间位置插入/删除需要搬移元素，代价较高。
- LinkedList 本质是一个双向链表，支持高效的头尾插入/删除和作为双端队列使用。需要注意的是："LinkedList 插入/删除比 ArrayList 更快"是一个常见误区：其 O(1) 的前提是**已经持有目标节点的引用**；如果要在任意位置插入/删除，仍需先 O(n) 遍历链表找到位置，加上每个节点都需要独立分配、对 CPU 缓存不友好，实测大多数场景下 LinkedList 反而比 ArrayList 慢，这也是现在主流建议优先使用 ArrayList 的原因。

Set 不允许存在重复的元素，但是否有序取决于实现类：HashSet 不保证顺序，LinkedHashSet 保留插入顺序，TreeSet 按比较规则排序。常用的实现有HashSet，LinkedHashSet和TreeSet。

- HashSet通过HashMap实现，HashMap的Key即HashSet存储的元素，所有Key都是用相同的Value，一个名为PRESENT的Object类型常量。使用Key保证元素唯一性，但不保证有序性。由于其底层的 HashMap 本身就是非线程安全的，因此 HashSet 也是非线程安全的。
- LinkedHashSet继承自HashSet，通过LinkedHashMap实现，使用双向链表维护元素插入顺序。
- TreeSet通过TreeMap实现的，添加元素到集合时按照比较规则将其插入合适的位置，保证插入后的集合仍然有序。

Map 是一个键值对集合，存储键、值和之间的映射。Key 唯一，value 可以重复；遍历顺序由实现类决定，比如 HashMap 不保证顺序，TreeMap 按 key 排序。Map 没有继承于 Collection 接口，从 Map 集合中检索元素时，只要给出键对象，就会返回对应的值对象。主要实现有TreeMap、HashMap、Hashtable、LinkedHashMap、ConcurrentHashMap

- HashMap：JDK1.8 之前 HashMap 由数组+链表组成的，数组是 HashMap 的主体，链表则是主要为了解决哈希冲突而存在的（"拉链法"解决冲突），JDK1.8 以后在解决哈希冲突时有了较大的变化：以 JDK 8 的 `put` 为例，当桶中已有至少 8 个节点，再插入一个新节点（插入后长度至少为 9），**且哈希表数组长度 ≥ 64** 时，才会将该链表转化为红黑树，以减少搜索时间；如果数组长度 < 64，则只会触发扩容而不做树化。
- LinkedHashMap：LinkedHashMap 继承自 HashMap，所以它的底层仍然是基于拉链式散列结构即由数组和链表或红黑树组成。另外，LinkedHashMap 在上面结构的基础上，增加了一条双向链表，使得上面的结构可以保持键值对的插入顺序。同时通过对链表进行相应的操作，实现了访问顺序相关逻辑。
- Hashtable：数组+链表组成的，数组是 Hashtable 的主体，链表则是主要为了解决哈希冲突而存在的
- TreeMap：红黑树（自平衡的排序二叉树）
- ConcurrentHashMap：Node数组+链表+红黑树实现，线程安全的（jdk1.8以前Segment锁，1.8以后volatile + CAS 或者 synchronized）

## Java中的线程安全的集合是什么？

在 java.util 包中，常见的老牌线程安全集合有 Vector 和 Hashtable，Stack 继承自 Vector，也带有同步能力。另外，还可以用 Collections.synchronizedList()、synchronizedMap() 等方法包装普通集合。

- **Vector**：线程安全的动态数组，其内部方法基本都经过synchronized修饰，如果不需要线程安全，并不建议选择，毕竟同步是有额外开销的。Vector 内部是使用对象数组来保存数据，可以根据需要自动的增加容量，当数组已满时，会创建新的数组，并拷贝原有数组数据。
- **Hashtable**：线程安全的哈希表，Hashtable 的加锁方法是给每个方法加上 synchronized 关键字，这样锁住的是整个 Table 对象，不支持 null 键和值，由于同步导致的性能开销，所以已经很少被推荐使用，如果要保证线程安全的哈希表，可以用ConcurrentHashMap。

java.util.concurrent 包还提供了多种线程安全的集合：

并发Map：

- **ConcurrentHashMap**：它与 Hashtable 的主要区别是二者加锁粒度的不同，在 **JDK 1.7**，ConcurrentHashMap 加的是分段锁，也就是 Segment 锁，每个 Segment 含有整个 table 的一部分，这样不同分段之间的并发操作就互不影响。在 **JDK 1.8**，它取消了 Segment，直接在 table 元素（桶的头节点）上加锁，使加锁粒度进一步缩小到单个桶级别。对于 put 操作，如果 Key 对应的数组槽位为 null，则通过 CAS 操作（Compare and Swap）将新节点写入该槽位；如果槽位不为 null（即已存在链表头或红黑树根节点），则对该头节点使用 `synchronized` 加锁，然后遍历桶中的数据执行替换或新增。如果该 put 操作使得当前桶的链表长度超过阈值，则将其转换为红黑树，从而提高查找效率。
- **ConcurrentSkipListMap**：实现了一个基于SkipList（跳表）算法的可排序的并发集合，SkipList是一种可以在对数预期时间内完成搜索、插入、删除等操作的数据结构，通过维护多个指向其他元素的“跳跃”链接来实现高效查找。

并发Set：

- **ConcurrentSkipListSet**：是线程安全的有序的集合。底层是使用ConcurrentSkipListMap实现。
- **CopyOnWriteArraySet**：是线程安全的Set实现，它基于 CopyOnWriteArrayList 实现，按元素的添加顺序遍历，通过 equals 判断重复，更适合元素较少、读多写少的场景。有意思的是，CopyOnWriteArraySet和HashSet虽然都继承于共同的父类AbstractSet；但是，HashSet是通过“散列表”实现的，而CopyOnWriteArraySet则是通过“动态数组(CopyOnWriteArrayList)”实现的，并不是散列表。

并发List：

- **CopyOnWriteArrayList**：它是 ArrayList 的线程安全的变体，其中改变数组内容的写操作通常通过复制底层数组来实现，允许存储 null 元素。即当对象进行写操作时，使用了Lock锁做同步处理，内部拷贝了原数组，并在新数组上进行添加操作，最后将新数组替换掉旧数组；若进行的读操作，则直接返回结果，操作过程中不需要进行同步。

并发 Queue：

- **ConcurrentLinkedQueue**：是一个适用于高并发场景下的队列，它通过无锁的方式(CAS)，实现了高并发状态下的高性能。它不提供阻塞等待，队列为空时 poll() 返回 null。BlockingQueue 是一类接口，是否更快要看具体实现和使用场景，不能直接比较。
- **BlockingQueue**：与 ConcurrentLinkedQueue 的使用场景不同，BlockingQueue 的主要功能并不是在于提升高并发时的队列性能，而在于简化多线程间的数据共享。BlockingQueue 提供一种读写阻塞等待的机制，即如果消费者速度较快，则 BlockingQueue 则可能被清空，此时消费线程再试图从 BlockingQueue 读取数据时就会被阻塞。反之，如果生产线程较快，则 BlockingQueue 可能会被装满，此时，生产线程再试图向 BlockingQueue 队列装入数据时，便会被阻塞等待。

并发 Deque：

- **LinkedBlockingDeque**：是一个线程安全的双端队列实现。它的内部使用链表结构，每一个节点都维护了一个前驱节点和一个后驱节点。LinkedBlockingDeque 的入队、出队共用一把 ReentrantLock，通过条件变量等待队列非空或未满；等待时会释放锁，让其他线程继续入队或出队。
- **ConcurrentLinkedDeque**：ConcurrentLinkedDeque是一种基于链接节点的无限并发链表。可以安全地并发执行插入、删除和访问操作。当许多线程同时访问一个公共集合时，ConcurrentLinkedDeque是一个合适的选择。

## Collections和Collection的区别

- Collection 是 Java 集合框架中的一个接口，是 List、Set、Queue 等接口的上层接口，Map 不继承它。它定义了一组通用的操作和方法，如添加、删除、遍历等，用于操作和管理一组对象。List、Set、Queue 都是它的子接口，ArrayList、HashSet 等才是具体实现类。
- Collections（注意有一个s）是Java提供的一个工具类，位于java.util包中。它提供了一系列静态方法，用于对集合进行操作和算法。Collections类中的方法包括排序、查找、替换、反转、随机化等等。这些方法可以对实现了Collection接口的集合进行操作，如List和Set。

## 集合遍历的方法有哪些？

在Java中，集合的遍历方法主要有以下几种：

- **普通 for 循环：** 可以使用带有索引的普通 for 循环来遍历 List。

```java
List<String> list = new ArrayList<>();
list.add("A");
list.add("B");
list.add("C");

for (int i = 0; i < list.size(); i++) {
    String element = list.get(i);
    System.out.println(element);
}
```

- **增强 for 循环（for-each循环）：** 用于循环访问数组或集合中的元素。

```java
List<String> list = new ArrayList<>();
list.add("A");
list.add("B");
list.add("C");

for (String element : list) {
    System.out.println(element);
}
```

- **Iterator 迭代器：** 可以使用迭代器来遍历集合，特别适用于需要删除元素的情况。

```java
List<String> list = new ArrayList<>();
list.add("A");
list.add("B");
list.add("C");

Iterator<String> iterator = list.iterator();
while(iterator.hasNext()) {
    String element = iterator.next();
    System.out.println(element);
}
```

- **ListIterator 列表迭代器：** ListIterator是迭代器的子类，可以双向访问列表并在迭代过程中修改元素。

```java
List<String> list = new ArrayList<>();
list.add("A");
list.add("B");
list.add("C");

ListIterator<String> listIterator= list.listIterator();
while(listIterator.hasNext()) {
    String element = listIterator.next();
    System.out.println(element);
}
```

- **使用 forEach 方法：** Java 8引入了 forEach 方法，可以对集合进行快速遍历。

```java
List<String> list = new ArrayList<>();
list.add("A");
list.add("B");
list.add("C");

list.forEach(element -> System.out.println(element));
```

- **Stream API：** Java 8的Stream API提供了丰富的功能，可以对集合进行函数式操作，如过滤、映射等。

```java
List<String> list = new ArrayList<>();
list.add("A");
list.add("B");
list.add("C");

list.stream().forEach(element -> System.out.println(element));
```

这些是常用的集合遍历方法，根据情况选择合适的方法来遍历和操作集合。

需要注意，LinkedList 不适合用 get(i) 配合普通 for 循环遍历，因为每次 get 都要重新定位节点，整轮遍历可能达到 O(n²)。用增强 for 或 Iterator 才是 O(n)。forEach 和 Stream 主要是写法更简洁，并不代表一定比普通循环更快。

## fail-fast 是什么？线程安全的集合遍历就一定能看到最新数据吗？

fail-fast 就是“快速失败”：遍历时发现集合被意外修改，就尽早抛出 ConcurrentModificationException，帮助我们发现错误。

以 ArrayList 为例，集合用 modCount 记录结构修改，迭代器创建时保存 expectedModCount。调用 next 等方法时，如果两个值不一致，就说明迭代器之外有人改了结构。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/collections/48cf9fea_iterator-fail-fast.png)

这里要注意两点：

- **单线程也可能触发**：比如在增强 for 里调用 list.remove，和有没有多个线程无关。
- **它不是线程安全机制**：检查只是尽力而为，不保证一定抛异常，更不能靠“没有异常”判断并发操作安全。

并发集合的遍历也不一定看到最新的完整数据，常见的有两种方式：

- **CopyOnWriteArrayList 的快照迭代**：读取迭代器创建时的数组，之后的增删不会反映在本轮遍历里。
- **ConcurrentHashMap 的弱一致迭代**：允许一边遍历一边更新，不会因为并发更新抛 CME，但可能看到部分更新，不是某一时刻整个 Map 的快照。

所以，线程安全保证的是规定操作的并发安全，不等于遍历结果具有整体快照或实时一致性。

## 不可修改集合和不可变集合有什么区别？

不可修改，通常指不能通过当前引用调用 add、remove、set 等方法；不可变则强调对象状态不会再变化，这两个说法不能直接画等号。

比如 Collections.unmodifiableList 返回的是原列表的只读视图，原列表改了，视图也会跟着变：

```java
List<String> source = new ArrayList<>(Arrays.asList("a", "b"));
List<String> view = Collections.unmodifiableList(source);
source.add("c");
System.out.println(view); // [a, b, c]
// view.add("d"); // 抛 UnsupportedOperationException
```

如果不希望原集合后续的增删影响结果，可以先复制，再包装：

```java
List<String> snapshot = Collections.unmodifiableList(new ArrayList<>(source));
```

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/collections/f1ca35a8_unmodifiable-view-snapshot.png)

JDK 9 的 List.of、JDK 10 的 List.copyOf 也能创建不可修改列表，并且不允许 null 元素。List.copyOf 不会随着原集合的后续增删而变化。

但这些方式都不会自动深拷贝元素。如果里面放的是可变 User 对象，仍然可以修改 User 的字段。要做到整个对象结构都不可变，还需要元素本身不可变，或者按需求做防御性拷贝。
