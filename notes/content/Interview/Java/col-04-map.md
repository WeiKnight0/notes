---
title: Java 集合：Map
date: 2026-10-04
lang: zh-cn
parent: Interview/Java/
---

> 原文来源：[小林coding — Java 集合面试题（Map）](https://www.xiaolincoding.com/interview/collections.html)

![](https://cdn.xiaolincoding.com/picgo/1737437072655-fd232d5c-f89c-4d28-b2f2-a29f908ecaba.png)

常见的Map集合（非线程安全）：

- `HashMap` 是基于哈希表实现的 `Map`，它根据键的哈希值来存储和获取键值对，JDK 1.8 中使用数组 + 链表 + 红黑树来实现。`HashMap` 是非线程安全的，在多线程环境下可能出现数据不一致的问题。需要区分两个时代：**JDK 1.7** 使用头插法 + 并发扩容时可能形成环形链表，进而触发 `get()` 时的死循环；**JDK 1.8** 改为尾插法后已经**避免了旧版头插迁移导致的典型环形链表问题**，但多线程 `put()` 仍存在数据覆盖和丢失等线程安全问题。
- `LinkedHashMap`继承自`HashMap`，它在`HashMap`的基础上，使用双向链表维护了键值对的插入顺序或访问顺序，使得迭代顺序与插入顺序或访问顺序一致。由于它继承自`HashMap`，在多线程并发访问时，同样会出现与`HashMap`类似的线程安全问题。
- `TreeMap`是基于红黑树实现的`Map`，它可以对键进行排序，默认按照自然顺序排序，也可以通过指定的比较器进行排序。`TreeMap`是非线程安全的，在多线程环境下，如果多个线程同时对`TreeMap`进行插入、删除等操作，可能会破坏红黑树的结构，导致数据不一致或程序出现异常。

常见的Map集合（线程安全）：

- `Hashtable`是早期 Java 提供的线程安全的`Map`实现，它的实现方式与`HashMap`类似，但在方法上使用了`synchronized`关键字来保证线程安全。通过在每个可能修改`Hashtable`状态的方法上加上`synchronized`关键字，使得在同一时刻，只能有一个线程能够访问`Hashtable`的这些方法，从而保证了线程安全。
- `ConcurrentHashMap`在 JDK 1.8 以前采用了分段锁等技术来提高并发性能。在`ConcurrentHashMap`中，将数据分成多个段（Segment），每个段都有自己的锁。在进行插入、删除等操作时，只需要获取相应段的锁，而不是整个`Map`的锁，这样可以允许多个线程同时访问不同的段，提高了并发访问的效率。在 JDK 1.8 以后是通过 volatile + CAS 或者 synchronized 来保证线程安全的。

## 如何对map进行快速遍历？

如果同时需要 key 和 value，通常优先使用 entrySet() 或 map.forEach()，不用遍历 key 后再调用一次 get。Stream 更适合过滤、映射等处理，并不保证遍历更快。

- 使用for-each循环和entrySet()方法：这是一种较为常见和简洁的遍历方式，它可以同时获取`Map`中的键和值

```java
import java.util.HashMap;
import java.util.Map;

public class MapTraversalExample {
    public static void main(String[] args) {
        Map<String, Integer> map = new HashMap<>();
        map.put("key1", 1);
        map.put("key2", 2);
        map.put("key3", 3);

        // 使用for-each循环和entrySet()遍历Map
        for (Map.Entry<String, Integer> entry : map.entrySet()) {
            System.out.println("Key: " + entry.getKey() + ", Value: " + entry.getValue());
        }
    }
}
```

- 使用for-each循环和keySet()方法：如果只需要遍历`Map`中的键，可以使用`keySet()`方法，这种方式相对简单，性能也较好。

```java
import java.util.HashMap;
import java.util.Map;

public class MapTraversalExample {
    public static void main(String[] args) {
        Map<String, Integer> map = new HashMap<>();
        map.put("key1", 1);
        map.put("key2", 2);
        map.put("key3", 3);

        // 使用for-each循环和keySet()遍历Map的键
        for (String key : map.keySet()) {
            System.out.println("Key: " + key);
        }
    }
}
```

- 使用迭代器：通过获取Map的entrySet()或keySet()的迭代器，也可以实现对Map的遍历，这种方式在需要删除元素等操作时比较有用。

```java
import java.util.HashMap;
import java.util.Iterator;
import java.util.Map;
import java.util.Map.Entry;

public class MapTraversalExample {
    public static void main(String[] args) {
        Map<String, Integer> map = new HashMap<>();
        map.put("key1", 1);
        map.put("key2", 2);
        map.put("key3", 3);

        // 使用迭代器遍历Map
        Iterator<Entry<String, Integer>> iterator = map.entrySet().iterator();
        while (iterator.hasNext()) {
            Entry<String, Integer> entry = iterator.next();
            System.out.println("Key: " + entry.getKey() + ", Value: " + entry.getValue());
        }
    }
}
```

- 使用 Lambda 表达式和forEach()方法：在 Java 8 及以上版本中，可以使用 Lambda 表达式和`forEach()`方法来遍历`Map`，这种方式更加简洁和函数式。

```java
import java.util.HashMap;
import java.util.Map;

public class MapTraversalExample {
    public static void main(String[] args) {
        Map<String, Integer> map = new HashMap<>();
        map.put("key1", 1);
        map.put("key2", 2);
        map.put("key3", 3);

        // 使用Lambda表达式和forEach()方法遍历Map
        map.forEach((key, value) -> System.out.println("Key: " + key + ", Value: " + value));
    }
}
```

- 使用Stream API：Java 8 引入的`Stream API`也可以用于遍历`Map`，可以将`Map`转换为流，然后进行各种操作。

```java
import java.util.HashMap;
import java.util.Map;
import java.util.stream.Collectors;

public class MapTraversalExample {
    public static void main(String[] args) {
        Map<String, Integer> map = new HashMap<>();
        map.put("key1", 1);
        map.put("key2", 2);
        map.put("key3", 3);

        // 使用Stream API遍历Map
        map.entrySet().stream()
          .forEach(entry -> System.out.println("Key: " + entry.getKey() + ", Value: " + entry.getValue()));

        // 还可以进行其他操作，如过滤、映射等
        Map<String, Integer> filteredMap = map.entrySet().stream()
                                            .filter(entry -> entry.getValue() > 1)
                                            .collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue));
        System.out.println(filteredMap);
    }
}
```

## HashMap实现原理介绍一下？

在 JDK 1.7 及以前，HashMap 数据结构是数组和链表，HashMap通过哈希算法将元素的键（Key）映射到数组中的槽位（Bucket）。如果多个键映射到同一个槽位，它们会以链表的形式存储在同一个槽位上，因为链表的查询时间是O(n)，所以冲突很严重，一个索引上的链表非常长，效率就很低了。
![](https://cdn.xiaolincoding.com/picgo/1719565480532-57a14329-c36b-4514-8e7d-2f2f1df88a82.webp)
所以在 **JDK 1.8** 版本的时候做了优化：以 JDK 8 的 `put` 为例，`TREEIFY_THRESHOLD` 为 **8**：当桶中已有至少 8 个节点，再插入一个新节点（插入后长度至少为 9），且哈希表数组长度 ≥ **64**（`MIN_TREEIFY_CAPACITY`）时，会把链表转换为**红黑树**，改善长链表的查询效率，通常可以接近 O(log n)；如果数组长度 < 64，则只会触发扩容（`resize()`），并不会立刻树化。反向地，在 `resize()` 过程中，若某个桶的节点数 ≤ **6**（`UNTREEIFY_THRESHOLD`），红黑树会被退化回链表。

![](https://cdn.xiaolincoding.com/picgo/1719565481289-0c2164f4-f755-46e3-bb39-b5f28621bb6b.webp)

## HashMap 链表转红黑树、红黑树退化成链表的条件是什么？

以 JDK 8 为例，有三个常见常量：

- TREEIFY_THRESHOLD = 8：树化相关的链表长度阈值。
- MIN_TREEIFY_CAPACITY = 64：允许树化的最小数组容量。
- UNTREEIFY_THRESHOLD = 6：扩容拆分时，退化为链表的节点数阈值。

面试时不能只背“8 转树、6 转链表”，还要说明触发路径：

- **普通 put 追加链表节点时**：桶中已有 8 个节点，再加一个达到 9 个，会尝试树化；数组容量小于 64 时先扩容，容量至少为 64 才转成树。compute 等其他写入路径的计数方式有差异，不能把“第 9 个”推广到所有方法。
- **扩容拆分树桶时**：分别统计低位、高位两部分的节点数，某一部分不超过 6 个，就将那一部分退化为链表。
- **普通 remove 删除树节点时**：还会根据树的结构判断是否退化，不是每删除一个节点都单纯比较“是否小于等于 6”。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/collections/f0bba531_hashmap-treeification-paths.png)

为什么不一发生冲突就用树？因为树节点需要保存更多引用，维护成本比普通链表节点高。节点少的时候，链表更简单；冲突严重时再用树，可以兼顾空间和查询效率。

为什么先扩容？数组小时，不同 hash 可能只是因为下标位数不够才挤在同一个桶，扩容后有机会分散。如果所有 key 的 hash 都一样，扩容也不能把它们分开。

另外，红黑树树高是 O(log n)，但不能据此保证 HashMap 的任何树桶查找都一定是 O(log n)。大量 key 的 hash 完全相同，又无法通过 Comparable 区分方向时，查找可能搜索多个分支，仍然可能退化。

## HashMap链表发生转换后为什么不用平衡二叉树？

这里说的“平衡二叉树”通常指 AVL 树，红黑树本身也是一种自平衡二叉搜索树，所以问题实际是在比较红黑树和 AVL 树。

- **AVL 树平衡要求更严格**：每个节点的左右子树高度差不能超过 1，树通常更矮，适合特别关注查找性能的场景，但增删后可能需要更多平衡调整。
- **红黑树的平衡要求相对宽松**：通过颜色和黑高规则限制树高，在保持 O(log n) 树高的同时，兼顾查找与更新成本。
- **HashMap 的树只用于处理较长的冲突桶**：节点还会不断插入、删除，红黑树能在查找效率和维护成本之间做一个比较合适的权衡。

不能说 AVL 每次修改都要大量旋转，也不能说 HashMap 的增删和查询一定一样多。选择红黑树是通用实现的权衡，不是说它在所有工作负载下都比 AVL 快。

## 了解的哈希冲突解决方法有哪些？

- 链接法：使用链表或其他数据结构来存储冲突的键值对，将它们链接在同一个哈希桶中。
- 开放寻址法：在哈希表中找到另一个可用的位置来存储冲突的键值对，而不是存储在链表中。常见的开放寻址方法包括线性探测、二次探测和双重散列。
- 再哈希法：发生冲突后换用其他哈希函数来确定候选位置。这里要和“扩容后重新分配元素”区分，不同语境下 rehash 的含义可能不同。
- 哈希桶扩容：扩大桶数组并重新分配键值对，有机会减少不同 hash 映射到同一下标的冲突。不过如果原始 hash 完全一样，单纯扩容也无法把它们分开。HashMap 主要使用链接法，扩容和树化是进一步的优化。

## HashMap是线程安全的吗？

hashmap不是线程安全的，hashmap在多线程会存在下面的问题：

- JDK 1.7 HashMap 采用数组 + 链表的数据结构，多线程背景下，在数组扩容的时候，存在 Entry 链死循环和数据丢失问题。
- JDK 1.8 HashMap 采用数组 + 链表 + 红黑树的数据结构，并在扩容时将同一个桶的节点拆成低位链表和高位链表，按原顺序连接，因此解决了 JDK 1.7 头插法在并发扩容时可能形成环形链表、导致死循环的问题。**但 JDK 1.8 并没有解决多线程操作 HashMap 时的数据丢失问题**：`resize()` 和 `put()` 都没有同步保护，并发扩容可能因多个线程竞争 `table`、清空旧桶或改写节点的 `next` 引用而丢失节点；并发 `put()` 也可能发生数据覆盖。

如果要保证线程安全，可以通过这些方法来保证：

- 多线程环境可以使用 Collections.synchronizedMap 包装普通 Map，所有访问都应经过这个包装对象。遍历和复合操作还需要在同一把锁下执行。Hashtable 也能提供同步，但它们的主要操作共用一把对象锁，竞争较多时通常不如 ConcurrentHashMap 适合。
- ConcurrentHashmap在JDK1.7和1.8的版本改动比较大，1.7使用Segment+HashEntry分段锁的方式实现，1.8则抛弃了Segment，改为使用CAS+synchronized+Node实现，同样也加入了红黑树，避免链表过长导致性能的问题。

## 在 Java 的  hashmap 中 get一个元素的过程是怎样的？

`get`方法的作用是传入我们需要获取的节点的`key`，然后将这个节点的`value`返回。首先先贴上`get`方法的代码：

```java
public V get(Object key) {
    Node<K,V> e;
    return (e = getNode(hash(key), key)) == null ? null : e.value;
}
```

可以看到，`get`方法的代码非常的简洁，因为具体的代码都封装在了`getNode`这个方法里面，`get`方法只是对它进行了调用。

`getNode`方法接收两个参数，第一个参数是`key`的`hash`值，第二个参数就是`key`本身。下面我们就来看看`getNode`方法的源代码（通过注释，对源码进行了逐句解读）：

```java
/**
 * Implements Map.get and related methods
 *
 * @param hash key的hash值
 * @param key key值
 * @return the node, or null if none
 */
final HashMap.Node<K,V> getNode(int hash, Object key) {
    HashMap.Node<K,V>[] tab; HashMap.Node<K,V> first, e; int n; K k;

    // 以下if语句中判断三个条件：
    //   1、HashMap中存储数据的数组table不为null；
    //   2、数组table不为null，且长度大于0；
    //   3、table已经创建，且通过hash值计算出的节点存放位置有节点存在；
    // 若上面三个条件都满足，才表示HashMap中可能有我们需要获取的元素
    if ((tab = table) != null && (n = tab.length) > 0 &&
        (first = tab[(n - 1) & hash]) != null) {

        // 定位到元素在数组中的位置后，我们开始沿着这个位置的链表或者树开始遍历寻找
        // 注：JDK1.8之前，HashMap的实现是数组+链表，到1.8开始变成数组+链表+红黑树

        // 首先判断这个位置的第一个节点的key值是否与参数的key值相等，
        // 若相等，则这个节点就是我们要找的节点，将其返回
        if (first.hash == hash && // always check first node
            ((k = first.key) == key || (key != null && key.equals(k))))
            return first;
        // 若上面的不满足，则判断第一个节点是否有下一个节点
        // 若有，继续判断；若没有，那表示我们要找的节点不存在
        if ((e = first.next) != null) {
            // 若第一个节点是应该树节点，则通过红黑树的查找算法进行查找
            if (first instanceof HashMap.TreeNode)
                return ((HashMap.TreeNode<K,V>)first).getTreeNode(hash, key);
            // 若不是一个树节点，表示当前位置是一个链表，则使用do...while循环遍历查找
            do {
                // 若查找到某个节点的key值与参数的key值相等，则表示它就是我们要找的节点，将其返回
                if (e.hash == hash &&
                    ((k = e.key) == key || (key != null && key.equals(k))))
                    return e;
            } while ((e = e.next) != null);
        }
    }
    // 若没有找到对应的节点，返回null
    return null;
}
```

## hashmap的put过程介绍一下

![](https://cdn.xiaolincoding.com/picgo/1720684054342-1e3cb2a9-532e-40b8-b5cf-0043811391dc.png)

HashMap 的 put() 方法用于向HashMap中添加键值对，当调用HashMap的put()方法时，会按照以下详细流程执行（JDK8 1.8版本）：

> 第一步：计算 key 的 hash，如果数组还没有初始化，先初始化数组，再通过 `(n - 1) & hash` 定位桶。

> 第二步：检查该位置是否为空（即没有键值对存在）

- 如果为空，则直接在该位置创建一个新的 Node 对象来存储键值对。将要添加的键值对作为该 Node 的键和值，并保存在数组的对应位置。新增成功后会统一更新 size 和 modCount，以便记录元素数量和检测结构变化。

> 第三步：如果该位置已经存在其他键值对，检查该位置的第一个键值对的哈希码和键是否与要添加的键值对相同？

- 如果相同，则表示找到了相同的键，直接将新的值替换旧的值，完成更新操作。

> 第四步：如果第一个键值对的哈希码和键不相同，则需要遍历链表或红黑树来查找是否有相同的键：

如果键值对集合是链表结构，从链表的头部开始逐个比较键的哈希码和equals()方法，直到找到相同的键或达到链表末尾。

- 如果找到了相同的键，则使用新的值取代旧的值，即更新键对应的值。
- 如果没有找到相同的键，则将新的键值对添加到链表的尾部。

如果键值对集合是红黑树结构，在红黑树中使用哈希码和equals()方法进行查找。根据键的哈希码，定位到红黑树中的某个节点，然后逐个比较键，直到找到相同的键或达到红黑树末尾。

- 如果找到了相同的键，则使用新的值取代旧的值，即更新键对应的值。
- 如果没有找到相同的键，则将新的键值对添加到红黑树中。

> 第五步：判断是否需要将链表转换为红黑树：

- 如果桶中原来已有至少 8 个节点，插入新节点后达到至少 9 个，并且数组长度大于等于 64，就会将链表转换为红黑树；满足上述节点数条件时，如果数组长度小于 64，则先扩容。

> 第六步：新增节点后更新 size、modCount，检查 size 是否超过 threshold。

- threshold 通常是容量乘以负载因子，默认负载因子为 0.75。只有新增映射才会增加 size；替换已有 key 的 value，不会增加 size，也不会因为这次替换而触发容量扩张。

> 第七步：扩容操作：

- 创建一个新的两倍大小的数组。
- 遍历旧数组中的每个键值对，根据 `(e.hash & oldCap)` 的结果重新分配到新数组中的位置（要么原位置，要么 `原位置 + oldCap`），无需重新计算 hash。
- 更新HashMap的数组引用和阈值参数。

> 第八步：完成添加操作。

此外，HashMap是非线程安全的，如果在多线程环境下使用，需要采取额外的同步措施或使用线程安全的ConcurrentHashMap。

## HashMap的put(key,val)和get(key)过程

- **put**：先计算 hash 并定位桶，数组未初始化时先初始化。空桶直接放入新节点，非空桶按链表或红黑树查找；找到相同 key 就替换 value，没有相同 key 就新增。新增后可能触发树化或扩容，替换已有 value 不会增加 size。
- **get**：同样先计算 hash 并定位桶，先比较桶头节点，没找到再沿链表或红黑树查找。判断 key 相同，要满足 hash 相同，并且 key 是同一对象，或者 equals 返回 true。找不到返回 null，不会触发树化或扩容。

这里的 hash 不是直接使用 hashCode()，JDK 8 会把高 16 位与低 16 位异或，让高位也能参与桶下标的计算。

## hashmap 调用get方法一定安全吗？

需要区分“能不能正常调用”和“并发访问是否安全”：

- **map 本身为 null**：调用 get 肯定会抛 NullPointerException。如果已经正常创建 HashMap，get(null) 是合法的，因为它支持 null key。
- **取出的 value 为 null**：可能是 key 不存在，也可能是这个 key 映射的 value 就是 null。单线程下可以结合 containsKey 区分；如果把结果直接拆箱成基本类型，也可能抛空指针异常。
- **多线程只有读取**：如果 HashMap 已经正确构造、安全发布，而且之后没人修改，多线程读取可以使用。
- **多线程同时读写**：没有同步保护就不安全，可能读到旧值、缺失的数据或不一致的结构。JDK 8 的 get 本身没有 modCount 检查，不能把它说成会靠 ConcurrentModificationException 检测并发修改；这个异常主要出现在迭代、遍历等操作中。

```java
Map<String, Integer> map = new HashMap<>();
Integer value = map.get("missing"); // null
// int count = map.get("missing"); // 自动拆箱 null，会抛空指针异常
```

如果需要并发读写，可以使用 ConcurrentHashMap，或者让所有读写都遵循同一套加锁规则。

## HashMap一般用什么做Key？为啥String适合做Key呢？

常见的 key 有 String、Integer、Long，也可以用自定义对象。关键不在于一定用哪一种类型，而在于 **equals、hashCode 实现正确，而且参与这两个方法的字段在存入后保持稳定**。

String 很适合做 key，因为它不可变，已经实现了按内容比较的 equals 和 hashCode，还会缓存计算过的哈希值。

如果 key 是一个可变对象，存入后又修改了参与 hashCode 或 equals 的字段，那么之后的 get、remove 可能找不到它。原因是节点还留在原来的桶里，但查询时已经按新的 hash 去定位了。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/collections/3232596b_mutable-hashmap-key.png)

所以自定义 key 通常使用不可变字段。如果确实要修改这些字段，应先用旧状态的 key 删除映射，再修改并重新插入。

## 为什么HashMap要用红黑树而不是平衡二叉树？

红黑树也是自平衡二叉搜索树，这里通常是在问“为什么不用 AVL 树”。

AVL 对左右子树高度差的约束更严格，查询路径往往更短，但维护平衡的成本也可能更高。红黑树放宽了平衡要求，树高仍然是 O(log n)，适合兼顾查询和频繁更新的通用场景。

HashMap 只在哈希冲突较严重的桶里使用树，并不靠树维护整个 Map 的排序。面试时抓住“防止冲突桶过长”和“查询、更新成本的权衡”这两点就可以，不要把红黑树说成不需要旋转或调整。

## hashmap key可以为null吗？

可以为 null。

- hashMap中使用hash()方法来计算key的哈希值，当key为空时，直接令key的哈希值为0，不走key.hashCode()方法；

![](https://cdn.xiaolincoding.com/picgo/1720685862193-66a32b79-ddf0-46d5-87df-d2fc2b3d87cb.png)

- hashMap虽然支持key和value为null，但是null作为key只能有一个，null作为value可以有多个；
- 因为hashMap中，如果key值一样，那么会覆盖相同key值的value为最新，所以key为null只能有一个。

## 重写HashMap的equal和hashcode方法需要注意什么？

准确来说，重写的是 **key 对象的 equals() 和 hashCode()**，不是 HashMap 自身的方法。

HashMap 先根据 hashCode 计算桶位置，再比较 key 是否相同。重写时需要注意：

- **equals 相等，hashCode 必须相同**，所以一般要配套重写。
- **hashCode 相同，不代表 equals 相等**，不同对象可能发生哈希冲突，HashMap 会继续比较 key。
- equals 要满足自反性、对称性、传递性、一致性，并且与 null 比较返回 false。
- 两个方法应基于同一套用于判断对象身份的字段，存入集合后不要修改这些字段。

比如用用户 id 作为唯一标识，就应让 equals 比较 id，hashCode 也基于 id 计算，而不是一个按 id、另一个按姓名。

这些规则同样适用于 HashSet、LinkedHashSet。不过 TreeMap、TreeSet 判断键或元素重复，依赖的是比较结果是否为 0，不能说所有去重集合都依赖 hashCode。

## 重写HashMap的equal方法不当会出现什么问题？

如果只重写 equals，没有配套重写 hashCode，就可能出现两个逻辑上相等的 key 却得到不同的 hash 值。

这样会带来两个常见问题：

- **重复存储**：本来应该覆盖同一条映射的两个 key，没有被判断为同一个 key，结果都存进了 Map。
- **查询或删除失败**：用一个 equals 相等的新对象去 get、remove，可能因为 hash 不同而找不到原来的映射。

另一种情况是 equals 写得过于宽松，比如只按年龄判断两个用户相等，那么两个同龄用户就可能被当成同一个 key，后插入的 value 覆盖之前的 value。

所以，“漏掉 hashCode”可能导致重复存储，“equals 错把不同对象判为相等”可能导致覆盖，这两个问题要分开说明。

## 列举HashMap在多线程下可能会出现的问题？

- JDK1.7中的 HashMap 使用头插法插入元素，在多线程的环境下，扩容的时候有可能导致环形链表的出现，形成死循环。JDK 1.8 扩容时保持拆分后各条链表的相对顺序，避免了这个典型问题，但它仍然不是线程安全的。
- 多线程同时执行 put 操作，如果都判断同一个桶为空，再分别写入桶头，那就可能让前一个节点被后一个节点覆盖，从而导致元素的丢失。此问题在JDK 1.7和 JDK 1.8 中都存在。

## HashMap的扩容机制介绍一下

hashMap默认的负载因子是0.75，即如果hashmap中的元素个数超过了总容量75%，则会触发扩容，扩容分为两个步骤：

- **第1步**是对哈希表长度的扩展（2倍）
- **第2步**是将旧哈希表中的数据放到新的哈希表中。

因为我们使用的是2次幂的扩展(指长度扩为原来2倍)，所以，元素的位置要么是在原位置，要么是在原位置再移动2次幂的位置。

如我们从16扩展为32时，具体的变化如下所示：

![](https://cdn.xiaolincoding.com/picgo/1713514753772-9467a399-6b18-4a47-89d4-957adcc53cc0.webp)

这里不需要重新调用 key.hashCode()。因为 n 变为 2 倍，那么n-1的mask范围在高位多1bit(红色)，因此新的index就会发生这样的变化：

![](https://cdn.xiaolincoding.com/picgo/1713514753786-cdca10bf-6eda-47f9-9bbe-0cc3beb67d76.webp)

因此，我们在扩充HashMap的时候，不需要重新计算hash，只需要看看原来的hash值新增的那个bit是1还是0就好了，是0的话索引没变，是1的话索引变成“原索引+oldCap”。可以看看下图为16扩充为32的resize示意图：

![](https://cdn.xiaolincoding.com/picgo/1713514753885-d1529537-322c-49b1-beec-5d9953da5150.webp)

这个设计确实非常的巧妙，既省去了重新计算hash值的时间，而且同时，由于新增的1bit是0还是1可以认为是随机的，因此resize的过程，均匀的把之前的冲突的节点分散到新的bucket了。

## HashMap的大小为什么是2的n次方大小呢？

HashMap 底层是「数组 + 链表 / 红黑树」的结构，当我们要存一个 key-value 时，第一步就是**确定这个 key 存在数组的哪个位置（索引）**。

HashMap 用的索引计算公式是：

```
索引 = hash & (length - 1)
```

这里的 `hash` 是经过扰动处理后的 key 的哈希值，`length` 是数组的容量（也就是我们说的 “大小”）。

这个公式的设计初衷是**用位运算替代取模运算**（因为位运算直接操作二进制位，速度远快于除法 / 取模），但它能生效的前提，就是 `length` 必须是 2 的 n 次方 —— 这是所有优化的基础。

下面我们逐个拆解原因，每个原因都配具体例子：

> 原因 1：保证「位运算等价于取模」，实现高效寻址

我们先看**当 length 是 2 的 n 次方时**，会发生什么：

- 假设 length = 16（即 2^4），那么 `length - 1 = 15`，二进制是 `00001111`（低 4 位全是 1）。
- 再假设 key 的 hash 值是 `100`，二进制是 `01100100`。

现在计算 `hash & (length - 1)`：

```
  01100100  (hash = 100)
& 00001111  (length-1 = 15)
= 00000100  (结果 = 4)
```

你会发现，这个结果和 `100 % 16`（取模）的结果**完全一样**，都是 4。

为什么会这样？因为当 `length` 是 2 的 n 次方时，`length - 1` 的二进制低 n 位全是 1，高位全是 0。此时做「与运算」，相当于直接把 hash 值的**低 n 位截取下来**。对非负 hash 来说，结果和 `% length` 一样；hash 为负时，Java 的 `%` 可能返回负数，而这个位运算仍然能得到合法的非负下标。

> 反例对比：如果 length 不是 2 的 n 次方

假设 length = 15（不是 2 的 n 次方），`length - 1 = 14`，二进制是 `00001110`（最后一位是 0）。

还是用 hash = 100（二进制 `01100100`）计算：

```
  01100100  (hash = 100)
& 00001110  (length-1 = 14)
= 00000100  (结果 = 4)
```

看起来结果还行？但你再试一个 hash = 101（二进制 `01100101`）：

```
  01100101  (hash = 101)
& 00001110  (length-1 = 14)
= 00000100  (结果还是 4！)
```

发现问题了吗？因为 `length - 1` 的最后一位是 0，不管 hash 值的最后一位是 0 还是 1，与运算后都会变成 0—— 这就导致**索引的最后一位永远用不到**，比如索引 1、3、5、7... 这些位置永远不会存数据，既浪费了数组空间，又大大增加了哈希碰撞的概率（不同的 hash 挤到同一个索引里）。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/collections/94bffcd9_hashmap-bitmask-capacity.png)

> 原因 2：让哈希值的低位更均匀，减少碰撞

刚才的反例已经提到了碰撞问题，这里再深入说一下：

HashMap 会对 key 的原始 hashCode 做**扰动处理**（比如 JDK1.8 里是 `hash = (h = key.hashCode()) ^ (h >>> 16)`），目的是让 hash 值的二进制位尽可能均匀分布。

但只有当 `length - 1` 的二进制是**全 1** 时，才能 “接住” 这些均匀分布的位。比如 length=16 时，`length-1=15`（`1111`），hash 值的低 4 位每一位都能影响最终索引；如果 length=15，`length-1=14`（`1110`），最后一位直接失效，相当于少了一位来分散 hash，碰撞概率自然就高了。

> 原因 3：优化扩容时的元素重分配，不用重新算 hash

HashMap 有个扩容机制：当新增后的元素个数超过 `容量 * 负载因子`（默认是 0.75）时，数组会扩容为**原来的 2 倍**。

如果容量始终是 2 的 n 次方，扩容时元素的新索引就**不用重新计算完整的 hash**，只需要看 hash 值的**某一个高位**就行 —— 这是 JDK1.8 的核心优化之一。

我们还是用具体例子说明：

- 旧容量 oldCap = 16（2^4），二进制是 `00010000`。
- 旧索引：假设某个 key 的 hash 值是 `20`（二进制 `00010100`），旧索引是 `20 & 15 = 4`。
- 扩容后新容量 newCap = 32（2^5），现在要算新索引。

> 关键逻辑：看 hash & oldCap 的结果

旧容量 oldCap = 16（`00010000`），我们计算 `hash & oldCap`：

```
  00010100  (hash = 20)
& 00010000  (oldCap = 16)
= 00010000  (结果 = 16，不为 0)
```

- 如果结果为 **0**：说明 hash 值对应 oldCap 的那一位是 0，新索引 = 旧索引（还是 4）。
- 如果结果**不为 0**：说明那一位是 1，新索引 = 旧索引 + oldCap（4 + 16 = 20）。

你看，整个过程只需要做一次「与运算」，根本不用重新计算 hash，也不用再取模，速度非常快。而且通过这个高位判断，还能把原来挤在同一个旧索引里的元素，均匀拆分到新数组的两个索引位（旧索引和旧索引 + 旧容量），进一步降低了哈希碰撞。

> 总结

HashMap 的大小设计为 2 的 n 次方，是一个**环环相扣的优化设计**：

1. 保证 `hash & (length - 1)` 等价于取模，用位运算实现高效寻址；
2. 让 `length - 1` 的二进制全 1，接住 hash 值的均匀分布，减少碰撞；
3. 为扩容优化铺路，不用重新算 hash，仅通过高位判断就能快速确定新索引。

## 往hashmap存20个元素，会扩容几次？

如果是 **JDK 8、new HashMap<>()、默认负载因子 0.75、20 个不同 key，而且没有严重的哈希冲突**，那么真正从已有容量向更大容量扩张只有一次：

- 创建 HashMap 时还没分配数组，第一次 put 时初始化为 16，threshold 为 12。
- 放入第 1 到第 12 个不同 key 时，不会因为 size 超过阈值而扩容。
- 放入第 13 个不同 key 后，size 为 13，超过 12，容量从 16 扩到 32，threshold 变为 24。
- 放到第 20 个不同 key 时，没有超过 24，不再扩容。

不过，如果问的是“resize() 调用了几次”，第一次初始化也走 resize()，所以是 **两次调用：一次初始化，一次扩容**。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/collections/5124d570_hashmap-resize-timeline.png)

还要注意，连续 put 同一个 key 只是在替换 value，不会让 size 不断增长；如果大量 key 挤在同一个桶里，容量不足 64 时，树化判断还会提前触发扩容。因此这道题要先说明初始容量、负载因子和 key 的分布，不能脱离条件回答。

## 预计放 20 个元素，new HashMap<>(20) 就能避免扩容吗？

在默认负载因子下，普通插入 20 个不同 key 通常可以。传入的 20 会向上取到 2 的幂，也就是 32，首次分配数组后 threshold 为 24，放 20 个没有超过阈值。

但 **initialCapacity 表示桶容量的提示，不是“保证可以放多少个元素”的数量**。比如 new HashMap<>(100) 最终数组容量是 128，默认 threshold 为 96，放第 97 个不同 key 时还是会扩容。

如果预计保存 expectedSize 个元素，可以先按负载因子估算容量，再由 HashMap 向上取整：

```java
int expectedSize = 100;
int initialCapacity = (int) Math.ceil(expectedSize / 0.75d);
Map<String, Integer> map = new HashMap<>(initialCapacity);
```

这个例子首次分配的数组容量是 256，threshold 是 192。实际项目里还要考虑极端数据量下的溢出和内存开销；严重的桶冲突也可能触发额外扩容。这里主要是在减少因 size 超过阈值造成的扩容。

## 说说hashmap的负载因子

HashMap 负载因子 loadFactor 的默认值是 0.75，当 HashMap 中的元素个数超过了容量的 75% 时，就会进行扩容。

默认负载因子为 0.75，是因为它提供了空间和时间复杂度之间的良好平衡。

负载因子太低会导致大量的空桶浪费空间，负载因子太高会导致大量的碰撞，降低性能。0.75 的负载因子在这两个因素之间取得了良好的平衡。

## Hashmap和Hashtable有什么不一样的？Hashmap一般怎么用？

- **HashMap线程不安全**，效率高一点，可以存储null的key和value，null的key只能有一个，null的value可以有多个。默认初始容量为16，每次扩充变为原来2倍。创建时如果给定了初始容量，则扩充为2的幂次方大小。底层数据结构为数组+链表，插入元素后如果链表长度大于阈值（默认为8），先判断数组长度是否小于64，如果小于，则扩充数组，反之将链表转化为红黑树，以减少搜索时间。
- **Hashtable线程安全**，效率低一点，其内部方法基本都经过synchronized修饰，不可以有null的key和value。默认初始容量为11，每次扩容变为原来的2n+1。创建时给定了初始容量，会直接用给定的大小。底层数据结构为数组+链表。它基本被淘汰了，要保证线程安全可以用ConcurrentHashMap。
- **怎么用**：HashMap主要用来存储键值对，可以调用put方法向其中加入元素，调用get方法获取某个键对应的值，也可以通过containsKey方法查看某个键是否存在等

## LinkedHashMap 怎么保证有序？怎么用它实现 LRU？

LinkedHashMap 在 HashMap 的基础上，增加了一条贯穿所有节点的双向链表。哈希表负责快速查找，双向链表负责记录遍历顺序。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/collections/b268462a_linkedhashmap-two-links.png)

它支持两种顺序：

- **插入顺序**：默认模式，按 key 第一次插入的顺序遍历，更新已有 key 的 value 不会把它移到末尾。
- **访问顺序**：构造时把 accessOrder 设置为 true，get、put 等访问已有映射的操作会将对应节点移到末尾，头部就是最久没访问的节点。

实现简单的 LRU，可以使用访问顺序，再重写 removeEldestEntry，超过容量时删除最老的节点：

```java
class LruCache<K, V> extends LinkedHashMap<K, V> {
    private final int capacity;

    LruCache(int capacity) {
        super(16, 0.75f, true);
        if (capacity <= 0) {
            throw new IllegalArgumentException("capacity must be positive");
        }
        this.capacity = capacity;
    }

    @Override
    protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
        return size() > capacity;
    }
}

LruCache<Integer, String> cache = new LruCache<>(2);
cache.put(1, "a");
cache.put(2, "b");
cache.get(1);
cache.put(3, "c");
System.out.println(cache.keySet()); // [1, 3]，2 最久没访问，被淘汰
```

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/collections/488958ad_lru-access-order.png)

这里还要注意，LinkedHashMap 不是线程安全的。访问顺序模式下，get 也可能调整链表，属于结构修改，所以并发使用时不能只给 put 加锁。

## TreeMap 和 HashMap 有什么区别？什么场景用 TreeMap？

- **底层结构**：HashMap 是哈希表，JDK 8 中桶内可以是链表或红黑树；TreeMap 整个结构就是红黑树。
- **查找方式**：HashMap 依赖 hashCode 和 equals；TreeMap 依赖 key 的自然顺序或 Comparator，比较结果为 0 就认为是同一个 key。
- **顺序**：HashMap 不保证遍历顺序；TreeMap 按 key 的比较规则排序，并不是按 value 排序，也不是按插入顺序。
- **复杂度**：哈希分布良好时，HashMap 的基本操作平均是 O(1)；TreeMap 的 get、put、remove 是 O(log n)。

如果只需要按 key 快速查找，通常选择 HashMap。如果需要排序、范围查询、寻找相邻 key，TreeMap 更合适。

```java
TreeMap<Integer, String> map = new TreeMap<>();
map.put(10, "a");
map.put(20, "b");
map.put(30, "c");

System.out.println(map.floorKey(25)); // 20，小于等于 25 的最大 key
System.out.println(map.ceilingKey(25)); // 30，大于等于 25 的最小 key
System.out.println(map.subMap(10, true, 30, false)); // {10=a, 20=b}
```

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/collections/9562fe8d_treemap-range-neighbors.png)

TreeMap 自然排序不允许 null key；如果自定义比较器能够处理 null，则可以支持。value 可以为 null。它本身也不是线程安全的，需要有序的并发 Map 时，可以考虑 ConcurrentSkipListMap。

## Map 的 keySet、values、entrySet 是一份副本吗？

不是，它们是原 Map 的视图，Map 修改后，视图也会反映变化；通过视图删除映射，也会影响原 Map。

以 HashMap 为例：

```java
Map<String, Integer> map = new HashMap<>();
map.put("a", 1);
map.put("b", 2);
Set<String> keys = map.keySet();
keys.remove("a");
System.out.println(map); // {b=2}

for (Map.Entry<String, Integer> entry : map.entrySet()) {
    entry.setValue(entry.getValue() + 1);
}
System.out.println(map); // {b=3}
```

keySet 是 Set，因为 key 唯一；values 是 Collection，因为 value 可以重复；entrySet 是包含键值对的 Set。通常这些视图支持删除，但不支持直接 add，因为缺少完整的 key-value 信息。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/collections/ddc6093f_map-live-views.png)

遍历 HashMap 时，如果要删除当前映射，使用视图迭代器的 remove，不要直接调用 map.remove。想要独立保存 key 列表，可以用 new ArrayList<>(map.keySet())，而不是长期保存视图并认为它不再变化。

## ConcurrentHashMap怎么实现的？

> JDK 1.7 ConcurrentHashMap

在 JDK 1.7 中它使用的是数组加链表的形式实现的，而数组又分为：大数组 Segment 和小数组 HashEntry。 Segment 是一种可重入锁（ReentrantLock），在 ConcurrentHashMap 里扮演锁的角色；HashEntry 则用于存储键值对数据。一个 ConcurrentHashMap 里包含一个 Segment 数组，一个 Segment 里包含一个 HashEntry 数组，每个 HashEntry 是一个链表结构的元素。

![](https://cdn.xiaolincoding.com/picgo/1721807523151-41ad316a-6264-48e8-9704-5b362bc0083c.webp)

JDK 1.7 ConcurrentHashMap 分段锁技术将数据分成一段一段的存储，然后给每一段数据配一把锁，当一个线程占用锁访问其中一个段数据的时候，其他段的数据也能被其他线程访问，能够实现真正的并发访问。

> JDK 1.8 ConcurrentHashMap

在 JDK 1.7 中，ConcurrentHashMap 虽然是线程安全的，但在哈希冲突严重、单个桶链表过长时，查询需要遍历较多节点，而 JDK 1.8 则使用了数组 + 链表/红黑树的方式优化了 ConcurrentHashMap 的实现，具体实现结构如下：

![](https://cdn.xiaolincoding.com/picgo/1721807523128-7b1419e7-e6ba-47e6-aba0-8b29423a8ce7.webp)

JDK 1.8 ConcurrentHashMap 主要通过 volatile + CAS 或者 synchronized 来实现的线程安全的。添加元素时首先会判断容器是否为空：

- 如果数组还没初始化，则通过 CAS 修改 sizeCtl，让一个线程负责初始化，其他线程等待或重试
- 如果容器不为空，则根据存储的元素计算该位置是否为空。
  - 如果根据存储的元素计算结果为空，则利用  CAS  设置该节点；
  - 如果根据存储的元素计算结果不为空，则使用 synchronized  ，然后，遍历桶中的数据，并替换或新增节点到桶中，最后再判断是否需要转为红黑树，这样就能保证并发访问时的线程安全了。

归纳起来就是：空桶写入用 CAS，非空桶写入通过 synchronized 协调，读取依赖安全发布和可见性机制。链表桶锁住头节点，树桶锁住 TreeBin 这个包装节点，粒度比 Segment 更细。写入发现桶已经迁移时，还会走协助扩容的流程。

另外，JDK 1.8 引入红黑树，主要改善单个桶冲突较严重时的查询。在能够根据 hash 或比较结果确定查找方向时，可以从长链表的 O(n) 降到 O(log n)；不能把它理解为任何 key 分布下都保证 O(log n)。

## ConcurrentHashMap 的 get 为什么通常不需要加锁？

以 JDK 8 为例，主要依靠**安全发布和可见性保证**，并不是因为“读取不会出问题”。

- table 是 volatile 引用，桶位置通过带有 volatile 语义的 tabAt 读取；只把数组引用声明成 volatile，并不能自动让每个数组槽位都变成 volatile。
- 节点的 key、hash 是 final，value 和 next 是 volatile，写线程发布节点、更新 value 后，读线程可以按对应的内存语义读取。
- 链表桶可以直接沿 next 查找；遇到扩容标记 ForwardingNode，就转到新数组查找，不需要等待整张表扩容完成。
- 树桶还有 TreeBin 的协调机制，必要时读线程可以沿链表查找，所以不能简单地说整个树桶只靠 volatile 就够了。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/collections/90177971_concurrenthashmap-read-visibility.png)

get 不需要像 Hashtable 那样获取整张表的对象锁，因此通常能与写操作并行。对于同一个 key，如果一次更新已经完成，之后观察到该更新的读取有对应的可见性保证；如果读写正在同时发生，则读到修改前或修改后的合法结果都有可能。

它也不能让多个 key 的读取成为一个原子快照。如果业务要求同时读取一组 key，并保证它们来自同一次更新，仍然需要额外的整体协调。

## ConcurrentHashMap 怎么扩容？扩容时其他线程还能读写吗？

JDK 8 的 ConcurrentHashMap 支持**多个线程协助迁移**，避免全部迁移工作都落在一个线程上。

大体过程是：

1. 创建通常为原容量两倍的新数组，用 nextTable 记录。
2. 通过 transferIndex 分配待迁移的桶区间，让参与线程领取不同的任务。
3. 迁移链表或树桶时，按 hash 与旧容量对应位，把节点分到“原下标”和“原下标 + oldCap”。对非空桶的迁移会和该桶的写入协调。
4. 某个旧桶迁移完成后，在旧桶放入 ForwardingNode，表示这个桶已经转移到新数组。
5. 所有迁移任务完成后，让 table 指向新数组，更新扩容阈值。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/collections/35d20d0b_concurrenthashmap-resize-workers.png)

扩容过程中，读线程遇到 ForwardingNode 可以继续到新数组查找；put 等写线程遇到这个标记，可以协助迁移，然后重试写入。尚未迁移的桶仍然会按原来的方式读写。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/collections/ba5f5a87_concurrenthashmap-forwarding-read-write.png)

所以扩容不需要把整个 Map 的读写全部暂停，但同一个桶的写入与迁移仍然需要协调，不能说扩容过程完全无锁。

## ConcurrentHashMap 为什么不允许 null key 和 null value？

主要是为了让并发场景下的语义更明确，尤其是 null value。

HashMap 的 get 返回 null，可能表示 key 不存在，也可能表示 value 为 null。单线程里可以再用 containsKey 判断。但在并发环境下，两次调用之间可能已经有其他线程修改了 Map，就不能把这两个结果当成一个原子判断。

ConcurrentHashMap 不允许 null value，就能让 get 返回 null 明确表示“这次读取没有找到映射”，putIfAbsent 等方法的返回值也更容易理解。null key 同样被接口实现禁止，这是一种 API 设计选择，不是说哈希表底层无法为 null key 计算位置。

注意，这并不代表 get 返回 null 后，key 就一直不存在了；下一刻其他线程仍然可能插入。如果要“没有就添加”，应直接使用 putIfAbsent 或 computeIfAbsent。

## ConcurrentHashMap 是线程安全的，先 get 再 put 就一定安全吗？

不一定。**单个方法线程安全，不代表多个方法组成的操作也具有原子性。**

比如下面这个计数逻辑，两个线程可能同时读到 0，然后都写入 1，最终少算一次：

```java
ConcurrentHashMap<String, Integer> counts = new ConcurrentHashMap<>();
// 并发调用下面这行，可能丢失更新
counts.put("java", counts.getOrDefault("java", 0) + 1);
```

如果是累加，可以使用 merge，让同一个 key 的这次更新具有原子性：

```java
counts.merge("java", 1, Integer::sum);
```

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/collections/7c52b0a0_concurrenthashmap-atomic-merge.png)

其他常见场景也有对应方法：

- 没有映射才添加：putIfAbsent。
- 没有映射才计算并添加：computeIfAbsent。
- 只有 value 仍是预期值才替换：replace(key, oldValue, newValue)。
- 只有 key-value 仍匹配才删除：remove(key, value)。

compute、merge 等回调应该保持简短，避免在里面做耗时操作或递归修改同一个 Map，以免阻塞其他更新或触发异常。

另外，如果 value 是一个 ArrayList，ConcurrentHashMap 只保护映射本身，不会让这个 ArrayList 的 add 自动变成线程安全。多个 key 之间的转账、联动更新，也需要额外的业务同步。

## ConcurrentHashMap 的 size 是怎么统计的？并发时能作为判断依据吗？

以 JDK 8 为例，它没有让所有写线程都竞争一个 size 变量，而是使用 baseCount 和 CounterCell 数组分散计数竞争，思路和 LongAdder 类似。

- 竞争较少时，通过 CAS 更新 baseCount。
- 竞争较多时，把更新分散到不同的 CounterCell。
- size 时，将 baseCount 和各个 CounterCell 的值相加。

这样能减少写线程在同一个计数器上的竞争，但相加期间其他线程可能继续增删，所以并发更新时的结果不代表整个 Map 在某个时刻的原子快照。没有并发修改时，可以得到准确数量。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/collections/17cdfe1c_concurrenthashmap-striped-count.png)

因此，size、isEmpty 更适合统计和监控，不能直接用来做“容量没满就放入”这样的并发控制：即使 size 小于上限，真正 put 前也可能被其他线程抢先插入。需要严格的容量控制时，可以配合锁、信号量，或者使用有界阻塞队列。

## JDK 1.7 中的分段锁是怎么加锁的？

> 注意：分段锁是 **JDK 1.7** ConcurrentHashMap 的实现，JDK 1.8 之后已经废弃了 Segment，改为对桶头节点加 synchronized，参考前面 ConcurrentHashMap 实现一节。

在 JDK 1.7 的 ConcurrentHashMap 中，将整个数据结构分为多个 Segment，每个 Segment 都类似于一个小的 HashMap，每个 Segment 都有自己的锁，不同 Segment 之间的操作互不影响，从而提高并发性能。

对于插入、更新、删除等操作，需要先定位到具体的 Segment，然后再在该 Segment 上加锁，而不是像 Hashtable 那样对整个表加锁。这样可以使得不同 Segment 之间的操作并行进行，提高了并发性能。

## 分段锁是可重入的吗？

JDK 1.7 ConcurrentHashMap中的分段锁是用了 ReentrantLock，是一个可重入的锁。

## 已经用了synchronized，为什么还要用CAS呢？

ConcurrentHashMap使用这两种手段来保证线程安全主要是一种权衡的考虑，在某些操作中使用synchronized，还是使用CAS，取决于具体操作能否用一次原子更新完成，并不是运行时简单根据竞争程度在两种方式之间切换。

比如：在putVal中，如果计算出来的hash槽没有存放元素，那么就可以直接使用CAS来进行设置值，这是因为在设置元素的时候，因为hash值经过了各种扰动后，造成hash碰撞的几率较低，那么我们可以预测使用较少的自旋来完成具体的hash落槽操作。

当桶位已经存在节点（发生 hash 碰撞）时，需要遍历链表或红黑树进行查找、替换或追加节点，操作步骤较多且需要保护整条链/树的结构，CAS 自旋已经不再适合，因此改用 synchronized 锁住桶的头节点来完成这部分逻辑。

## ConcurrentHashMap用了悲观锁还是乐观锁?

悲观锁和乐观锁都有用到。

添加元素时首先会判断容器是否为空：

- 如果数组还没初始化，则通过 **CAS** 竞争初始化资格，由一个线程完成初始化。
- 如果容器不为空，则根据存储的元素计算该位置是否为空。
- 如果根据存储的元素计算结果为空，则利用  **CAS（乐观锁）**  设置该节点；
- 如果根据存储的元素计算结果不为空，则使用 **synchronized（悲观锁）**  ，然后，遍历桶中的数据，并替换或新增节点到桶中，最后再判断是否需要转为红黑树，这样就能保证并发访问时的线程安全了。

## Hashtable 底层实现原理是什么？

![](https://cdn.xiaolincoding.com/picgo/1719982934770-8587cb0a-6e1d-4007-9a22-bc1e41276491.png)

- Hashtable的底层数据结构主要是**数组加上链表**，数组是主体，链表是解决hash冲突存在的。
- Hashtable是线程安全的，实现方式是**Hashtable 的 put、get、remove 等主要访问方法使用 synchronized 关键字**，当一个线程访问同步方法，另一个线程也访问的时候，需要等待持有同一把锁的线程释放锁。

## Hashtable线程安全是怎么实现的？

因为它的put，get做成了同步方法，保证了Hashtable的线程安全性，每个操作数据的方法都进行同步控制之后，由此带来的问题任何一个时刻**只能有一个线程可以操纵Hashtable，所以其效率比较低**。

Hashtable 的 put(K key, V value) 和 get(Object key) 方法的源码：

```java
public synchronized V put(K key, V value) {
// Make sure the value is not null
if (value == null) {
    throw new NullPointerException();
}
 // Makes sure the key is not already in the hashtable.
Entry<?,?> tab[] = table;
int hash = key.hashCode();
int index = (hash & 0x7FFFFFFF) % tab.length;
@SuppressWarnings("unchecked")
Entry<K,V> entry = (Entry<K,V>)tab[index];
for(; entry != null ; entry = entry.next) {
    if ((entry.hash == hash) && entry.key.equals(key)) {
        V old = entry.value;
        entry.value = value;
        return old;
    }
}
 addEntry(hash, key, value, index);
return null;
}

public synchronized V get(Object key) {
Entry<?,?> tab[] = table;
int hash = key.hashCode();
int index = (hash & 0x7FFFFFFF) % tab.length;
for (Entry<?,?> e = tab[index] ; e != null ; e = e.next) {
    if ((e.hash == hash) && e.key.equals(key)) {
        return (V)e.value;
    }
}
return null;
}
```

可以看到，**Hashtable是通过使用了 synchronized 关键字来保证其线程安全**。

在Java中，可以使用synchronized关键字来标记一个方法或者代码块，当某个线程调用该对象的synchronized方法或者访问synchronized代码块时，这个线程便获得了该对象的锁，其他线程暂时无法访问这个方法，只有等待这个方法执行完毕或者代码块执行完毕，这个线程才会释放该对象的锁，其他线程才能执行这个方法或者代码块。

## hashtable 和concurrentHashMap有什么区别

**底层数据结构：**

- jdk7之前的ConcurrentHashMap底层采用的是**分段的数组+链表**实现，jdk8之后采用的是**数组+链表/红黑树；**
- Hashtable采用的是**数组+链表**，数组是主体，链表是解决hash冲突存在的。

**实现线程安全的方式：**

- jdk8以前，ConcurrentHashMap采用分段锁，对整个数组进行了分段分割，每一把锁只锁容器里的一部分数据，多线程访问不同数据段里的数据，就不会存在锁竞争，提高了并发访问；jdk8以后，直接采用数组+链表/红黑树，并发控制使用CAS和synchronized操作，更加提高了速度。
- Hashtable：put、get、remove 等主要访问方法共用对象锁来保证线程安全，但是效率非常的低下，当一个线程访问同步方法，另一个线程也访问的时候，需要等待持有同一把锁的线程释放锁。

## 说一下HashMap和Hashtable、ConcurrentMap的区别

ConcurrentMap 是接口，定义了 putIfAbsent、条件删除、条件替换等并发操作；ConcurrentHashMap 是它的常见实现。下面比较的是 HashMap、Hashtable 和 ConcurrentHashMap 三个具体类。

- HashMap线程不安全，效率高一点，可以存储null的key和value，null的key只能有一个，null的value可以有多个。默认初始容量为16，每次扩充变为原来2倍。创建时如果给定了初始容量，则扩充为2的幂次方大小。底层数据结构为数组+链表，插入元素后如果链表长度大于阈值（默认为8），先判断数组长度是否小于64，如果小于，则扩充数组，反之将链表转化为红黑树，以减少搜索时间。
- Hashtable线程安全，效率低一点，其内部方法基本都经过synchronized修饰，不可以有null的key和value。默认初始容量为11，每次扩容变为原来的2n+1。创建时给定了初始容量，会直接用给定的大小。底层数据结构为数组+链表。它基本被淘汰了，要保证线程安全可以用ConcurrentHashMap。
- ConcurrentHashMap 是 Java 中的线程安全哈希表实现，它可以在多线程环境下并发进行读写操作，而不需要像 Hashtable 那样对整个表加锁。**与 HashMap 不同，ConcurrentHashMap 不允许 null key 或 null value（会抛 NPE）**，原因是多线程下 null 无法区分「key 不存在」还是「key 对应的 value 就是 null」。需要区分两个版本：
  - **JDK 1.7 及以前**：基于**分段锁**实现，将整个哈希表拆成多个 Segment，每个 Segment 相当于一个小型的 HashMap，拥有自己的数组和独立的 `ReentrantLock`。写操作只需要锁定对应的 Segment，不同 Segment 之间的写入可以并行，读操作基本不需要加锁（依赖 volatile 可见性）。
  - **JDK 1.8 及以后**：**取消了 Segment**，直接在 `table` 数组的头节点上加锁，底层结构变为 **数组 + 链表 / 红黑树**，使用 `volatile + CAS + synchronized` 组合保证线程安全——空槽位写入走 CAS 乐观更新，哈希碰撞时对桶的头节点 `synchronized` 加锁，锁粒度从"段"进一步缩小到"桶"，并发度更高。
