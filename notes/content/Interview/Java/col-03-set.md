---
title: Java 集合：Set
date: 2026-10-04
lang: zh-cn
parent: Interview/Java/
---

> 原文来源：[小林coding — Java 集合面试题（Set）](https://www.xiaolincoding.com/interview/collections.html)

## Java 集合中 List 和 Set区别是什么？

Java 里 List 和 Set 作为 Collection 的核心子接口，最核心的区别就是「是否允许元素重复」和「是否支持位置索引」，原理和使用场景也因此完全不同。

![](https://cdn.xiaolincoding.com/picgo/1764572280125-18cda8d4-22e9-4c17-8fd3-4fb4f734a435.png)

先说说 **List**，它是按位置组织的集合，允许元素重复。通常尾部追加时会保留添加顺序，但也可以按下标插入或排序，所以不一定始终等于最初的添加顺序。ArrayList、LinkedList 允许多个 null，但 List.of 等实现不允许 null。

比如往 ArrayList 里依次加 1、2、1，遍历出来还是 1、2、1，能通过下标（索引）直接访问元素，像 get (0) 就能拿到第一个元素，这是 List 独有的特性。底层实现比如 ArrayList 靠数组、LinkedList 靠双向链表，都是为了维护顺序和支持下标操作，适合需要按顺序存取、频繁根据位置访问元素的场景，比如购物车列表、订单明细这类要保留添加顺序的场景。

再看 **Set**，它的核心是「元素唯一」，不允许重复，HashSet / LinkedHashSet 最多只能存一个 null 值（TreeSet 默认不允许 null，因为排序时调用 compare 会抛 NPE），至于顺序则取决于具体实现，HashSet 不保证顺序，LinkedHashSet 保留插入顺序，TreeSet 按比较规则排序。

比如往 HashSet 里加 1、2、1，最终只会存 1 和 2，重复的 1 会被过滤掉。Set 判断元素重复的依据是 equals () 和 hashCode () 方法（HashSet、LinkedHashSet），或者元素的自然排序 / 自定义比较器（TreeSet），它没有下标，没法通过索引访问元素，只能遍历。适合需要去重的场景，比如用户标签、商品分类、抽奖名单（避免同一个用户重复中奖）这类不允许重复元素的场景。

补充一点特殊实现的差异：List 里的 Vector 是线程安全的，但性能差，现在基本不用；Set 里的 LinkedHashSet 既保证元素唯一，又能保留添加顺序，TreeSet 则会按元素大小排序，而 ArrayList、HashSet 都是非线程安全的。

## HashSet 怎么保证元素不重复？自定义对象为什么有时去重失败？

HashSet 底层用 HashMap 保存元素，元素作为 key，value 统一使用一个占位对象 PRESENT。

```java
public boolean add(E e) {
    return map.put(e, PRESENT) == null;
}
```

如果 Map 中已经有相同的 key，put 会返回原来的 PRESENT，add 就返回 false；如果是新 key，put 返回 null，add 返回 true。

判断相同元素时，先计算 hash 定位，再比较引用是否相同或 equals 是否相等。**只有 hashCode 相同还不够，哈希冲突并不代表元素重复。**

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/collections/131aaf3f_hashset-deduplication.png)

自定义对象去重失败，常见原因有两个：

- 没有重写 equals 和 hashCode，默认按对象身份判断，两个字段一样的新对象仍然可能被当成不同元素。
- 只重写 equals，没有配套重写 hashCode，逻辑相等的对象可能因为 hash 不同而没有被识别出来。

如果按用户 id 去重，就让两个方法都基于 id。存入后也不要修改参与这两个方法的字段，否则 contains、remove 可能找不到元素，Set 的去重行为也可能被破坏。

## 如何对Set排序？

Set 接口本身不规定排序规则。需要排序时，可以使用 TreeSet，或者先转成 List 再排序。比较数字时建议用 Integer.compare 等方法，直接相减可能溢出，导致比较结果错误。

TreeSet 底层是红黑树，插入时自动排序，支持「自然排序」（元素实现 Comparable）和「自定义 Comparator 排序」。

```java
import java.util.TreeSet;
import java.util.Comparator;
import java.util.LinkedHashSet;

public class SetSortDemo {
    // 1. 包装类型/字符串（自然排序）
    public static void testTreeSetBasic() {
        TreeSet<Integer> numSet = new TreeSet<>();
        numSet.add(3);
        numSet.add(1);
        numSet.add(2);
        // 遍历输出：1 2 3（自动按自然顺序升序）
        for (Integer num : numSet) {
            System.out.print(num + " ");
        }
    }

    // 2. 自定义对象（实现Comparable接口）
    static class User implements Comparable<User> {
        private String name;
        private int age;

        public User(String name, int age) {
            this.name = name;
            this.age = age;
        }

        // 按年龄升序，同龄时再按姓名排序
        @Override
        public int compareTo(User o) {
            int result = Integer.compare(this.age, o.age);
            return result != 0 ? result : this.name.compareTo(o.name);
        }

        @Override
        public String toString() {
            return name + ":" + age;
        }
    }

    // 3. 自定义对象（传入Comparator，按年龄降序）
    public static void testTreeSetCustom() {
        TreeSet<User> userSet = new TreeSet<>(new Comparator<User>() {
            @Override
            public int compare(User u1, User u2) {
                int result = Integer.compare(u2.age, u1.age); // 年龄降序
                return result != 0 ? result : u1.name.compareTo(u2.name);
            }
        });
        userSet.add(new User("张三", 20));
        userSet.add(new User("李四", 25));
        userSet.add(new User("王五", 22));
        // 遍历输出：李四:25 王五:22 张三:20（按年龄降序）
        for (User user : userSet) {
            System.out.println(user);
        }
    }

    // 4. LinkedHashSet：保留添加顺序（不按值排序）
    public static void testLinkedHashSet() {
        LinkedHashSet<String> strSet = new LinkedHashSet<>();
        strSet.add("b");
        strSet.add("a");
        strSet.add("c");
        // 遍历输出：b a c（和添加顺序一致）
        for (String str : strSet) {
            System.out.print(str + " ");
        }
    }
}
```

如果只是想按「插入顺序」遍历，不用按元素值排序，用 LinkedHashSet 即可，它的基本增删查在哈希分布良好时平均是 O(1)，而 TreeSet 是 O(log n)：

```java
import java.util.LinkedHashSet;

public class LinkedHashSetDemo {
    public static void main(String[] args) {
        LinkedHashSet<String> strSet = new LinkedHashSet<>();
        strSet.add("b");
        strSet.add("a");
        strSet.add("c");
        // 遍历输出：b a c（严格按添加顺序）
        for (String str : strSet) {
            System.out.print(str + " ");
        }
    }
}
```

## Set集合有什么特点？如何实现key无重复的？

- **set集合特点**：Set集合中的元素是唯一的，不会出现重复的元素。
- **set实现原理**：Set 集合通过内部的数据结构来实现元素的无重复，不同实现去重方式不同：
  - **HashSet / LinkedHashSet**：底层是哈希表，插入元素时先用 `hashCode()` 定位桶，再用 `equals()` 比较是否已存在相同元素，存在则不再插入；
  - **TreeSet**：底层是红黑树，插入元素时不调用 `hashCode/equals`，而是用 `Comparable.compareTo()`（自然排序）或自定义 `Comparator.compare()` 的返回值是否为 0 来判断是否重复。

## 有序的Set是什么？记录插入顺序的集合是什么？

- **"有序" 的 Set 有 TreeSet 和 LinkedHashSet，但两者"有序"的含义并不一样**：
  - **TreeSet** 基于红黑树实现，元素按"**自然顺序**（natural ordering，即 `Comparable.compareTo()` 定义的顺序）"或自定义 `Comparator` 排序存储，属于"**按值排序**"。
  - **LinkedHashSet** 基于哈希表 + 双向链表实现，链表记录了元素的**插入顺序**，遍历时按插入顺序输出，属于"**保留插入顺序**"（注意：这不是"自然顺序"，和元素值的大小无关）。
- **记录插入顺序的集合通常指的是 LinkedHashSet**，它既保证元素唯一，又能按插入顺序遍历，当你需要"去重 + 保留添加顺序"时它是首选。

## TreeSet 为什么会把两个不同的对象当成重复元素？

因为 TreeSet 判断重复看的是 **compareTo 或 Comparator.compare 的结果是否为 0**，不是看两个对象是不是同一个引用，也不是直接调用 equals。

比如只按年龄排序，两个人即使姓名不同，只要年龄一样，比较结果就是 0，TreeSet 就只会保留其中一个。

```java
TreeSet<String> set = new TreeSet<>(Comparator.comparingInt(String::length));
set.add("ab");
set.add("cd");
System.out.println(set.size()); // 1，因为两个字符串长度相同
```

如果长度相同时还要保留不同字符串，就需要加第二个比较条件：

```java
Comparator<String> comparator = Comparator.comparingInt(String::length)
        .thenComparing(Comparator.naturalOrder());
TreeSet<String> set = new TreeSet<>(comparator);
```

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/collections/4cec3b9e_treeset-comparator-equality.png)

比较器的“相等”最好和 equals 的“相等”一致，才能符合 Set 的通用约定。如果只是想把所有元素排个序，不想让比较器影响去重规则，可以先转成 List 再排序。

TreeMap 也一样，比较结果为 0 的 key 会被当成同一个 key，后插入的 value 会替换之前的 value。
