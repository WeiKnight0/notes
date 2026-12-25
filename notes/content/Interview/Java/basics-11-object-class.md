---
title: Java 基础：Object
date: 2026-10-04
lang: zh-cn
parent: Interview/Java/
---

> 原文来源：[小林coding — Java 基础面试题（object）](https://www.xiaolincoding.com/interview/java.html)

## **Object类有哪些方法？**

Java Object 类是所有类的超类，默认提供 11 个核心方法，核心用于对象比较、哈希、字符串表示、线程同步等。

首先最常用的是 equals 方法，它的默认实现是比较两个对象的内存地址，也就是和 == 的效果一样，但实际开发中我们常需要按对象的内容比较，比如两个用户对象只要 id 相同就认为相等，这时候就需要重写 equals。比如：

```java
class User {
    private int id;
    private String name;

    @Override
    public boolean equals(Object obj) {
        if (this == obj) return true;
        if (obj == null || getClass() != obj.getClass()) return false;
        User user = (User) obj;
        return id == user.id;
    }
}
```

和 equals 配套的必须重写 hashCode 方法，因为 Java 的约定是如果两个对象 equals 返回 true，它们的 hashCode 必须相等；如果 hashCode 不相等，equals 一定返回 false。如果只重写 equals 不重写 hashCode，会导致对象在 HashMap HashSet 等集合中无法正确存储，比如两个 id 相同的 User 对象，equals 返回 true，但 hashCode 不同，会被当成两个不同元素存入集合。重写示例：

```java
@Override
public int hashCode() {
    return Integer.hashCode(id);
}
```

然后是 toString 方法，默认返回类名加 @加对象的哈希码十六进制表示，比如 User@1b6d3586，可读性很差。实际开发中重写它是为了返回对象的具体信息，方便日志打印和调试，比如：

```java
@Override
public String toString() {
    return "User{id=" + id + ", name=" + name + "}";
}
```

接下来是 getClass 方法，它返回对象运行时的实际类对象，和编译时类型可能不同，而且这个方法不能重写。比如父类 Animal 的子类 Dog，Animal animal = new Dog，animal.getClass 返回的是 Dog 的类对象，常用于反射场景，比如通过 getClass 获取类的属性和方法：

```java
Animal animal = new Dog();
Class<?> clazz = animal.getClass();
System.out.println(clazz.getName()); // 输出Dog
```

然后是 clone 方法，用于创建对象的浅拷贝，默认是浅拷贝意味着如果对象有引用类型属性，拷贝后的对象和原对象会共享该引用属性。使用 clone 需要让类实现 Cloneable 接口，否则会抛出 CloneNotSupportedException，比如：

```java
class Product implements Cloneable {
    private String name;
    private double price;

    @Override
    protected Object clone() throws CloneNotSupportedException {
        return super.clone();
    }
}
```

还有 notify 和 notifyAll 方法，它们都是用于多线程同步的，和 synchronized 配合使用，作用是唤醒等待当前对象锁的线程。notify 是随机唤醒一个等待线程，notifyAll 是唤醒所有等待线程，比如生产者消费者模式中，生产者生产完数据后调用 notifyAll，唤醒等待的消费者线程。

wait 方法有三个重载，作用是让当前持有对象锁的线程释放锁并进入等待状态，直到被 notify notifyAll 唤醒或者等待时间到期。同样需要在 synchronized 同步块或方法中使用，否则会抛 IllegalMonitorStateException，比如：

```java
synchronized (lockObj) {
    while (条件不满足) {
        lockObj.wait(1000); // 等待1秒，超时自动唤醒
    }
    // 执行业务逻辑
}
```

![notifyAll 唤醒线程，但不会立即交出锁](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/java/cd53a78d_wait-notify-lock-handoff.png)

最后是 finalize 方法，它是对象被垃圾回收器回收前会调用的方法，默认是空实现。但现在基本不推荐使用，因为它的执行时机不确定，可能很久才执行甚至不执行，而且可能导致对象复活，影响垃圾回收效率，Java9 之后已经标记为过时，替代方案是使用 try with resources 或者 PhantomReference 来处理资源释放。

## == 与 equals 有什么区别？

简单来说，**`==` 比较的是"地址"，而 `equals` 比较的是"内容"**。但这句话如果不展开讲，其实很容易让人懵，我给你详细说一下。

**先说 `==` 这个运算符。**

`==` 在 Java 里其实是个非常**简单粗暴**的比较方式。如果你比较的是**基本数据类型**（比如 int、double），那它就直接比数值是不是相等，这个没啥问题。

但如果你比较的是**对象（引用类型）**，那 `==` 比较的就不是对象里面装的内容了，而是比较这两个变量**是不是指向内存中同一个对象**，也就是**地址是否相同**。

我举个例子你就明白了：

```
String a = new String("hello");
String b = new String("hello");

System.out.println(a == b);  // 输出 false
```

虽然 a 和 b 里面装的内容都是 "hello"，但因为我用了两次 `new`，所以在堆内存里创建了两个完全独立的 String 对象。a 和 b 这两个变量分别指向了不同的对象，所以 `==` 一比较，发现地址不一样，就返回 false 了。

**再说 `equals` 方法。**

`equals` 是 Object 类里定义的一个方法，所有的 Java 对象都继承了它。它的**默认行为其实和 `==` 一模一样**，也是比地址。

但关键在于，很多常用的类（比如 String、Integer）都把这个方法给**重写**了。重写之后，`equals` 就不再比地址了，而是去比较**对象里面实际存储的内容**是否相等。

还是刚才那个例子：

```
String a = new String("hello");
String b = new String("hello");

System.out.println(a.equals(b));  // 输出 true
```

虽然 a 和 b 是两个不同的对象，但 String 类重写了 `equals` 方法，会逐个字符去比较内容。发现都是 "hello"，所以返回 true。

**这里有个经典的面试陷阱，就是字符串常量池的问题。**

```
String c = "hello";
String d = "hello";

System.out.println(c == d);  // 输出 true
```

这里为什么 `==` 比较也是 true 呢？因为当你直接用双引号创建字符串的时候，JVM 会把它扔到一个叫"字符串常量池"的地方。如果池子里已经有了 "hello"，那 d 就直接复用 c 指向的那个对象，所以它俩地址是一样的，`==` 自然就返回 true 了。

![== 比地址，String.equals 比内容](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/java/66d8fee1_string-identity-equality.png)

**总结一下：**

- `==` 是比较**引用地址**，适合用来判断两个变量是不是指向同一个对象；
- `equals` 是比较**对象内容**，但前提是这个类重写了 equals 方法（比如 String），如果没重写，那它俩效果是一样的。

所以在实际开发中，如果我们要比较两个字符串或者对象的内容是否相等，一定要用 `equals`，而不是 `==`。这也是为什么阿里巴巴开发规范里明确要求，判断字符串相等必须用 `equals` 的原因。

## hashcode和equals方法有什么关系？

**equals用来判断两个对象是否相等，hashCode用来帮助哈希集合快速定位对象。**它们的关系主要有以下几点：

- 如果两个对象通过equals比较为true，那么它们的hashCode必须相同。
- 如果两个对象的hashCode相同，equals不一定为true，因为不同对象也可能发生哈希冲突。
- 如果参与equals比较的信息没有改变，那么同一个对象在一次程序运行期间，多次调用hashCode应该得到相同的结果。

为什么重写equals时，也要重写hashCode呢？这就要看HashMap、HashSet是怎么判断对象的了。

以HashMap为例，查找一个key时，它会先根据key的hashCode计算哈希值，再定位到对应的桶。找到桶之后，还要比较保存的哈希值，并通过`==`或者equals判断是不是要找的key。**它不会把整个Map里的key都拿出来逐个调用equals。**

所以，如果只重写equals，没有重写hashCode，两个业务上相等的对象就可能产生不同的哈希值，导致明明存过这个key，换一个相等的对象去查却查不到。

![相等的对象，必须有相同的 hashCode](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/java/b94b87a5_equals-hashcode-contract.png)

比如，我们认为两个User对象只要id相同，就是同一个用户，那么equals和hashCode都应该围绕id来实现：

```java
final class User {
    private final int id;

    User(int id) {
        this.id = id;
    }

    @Override
    public boolean equals(Object obj) {
        if (this == obj) {
            return true;
        }
        if (obj == null || getClass() != obj.getClass()) {
            return false;
        }
        User other = (User) obj;
        return id == other.id;
    }

    @Override
    public int hashCode() {
        return Integer.hashCode(id);
    }
}
```

这样，即使是两个不同的User对象，也能作为同一个key来使用：

```java
Map<User, String> map = new HashMap<>();
map.put(new User(1), "小林");

System.out.println(map.get(new User(1))); // 输出“小林”
```

还有一个需要注意的地方：**对象作为HashMap的key之后，不要修改参与equals和hashCode计算的字段。**否则，存入时计算的哈希值和查找时计算的哈希值可能不一致，也会出现查不到的问题。上面的例子把id声明为final，就是为了避免这种情况。

![修改参与 hash 的字段，可能找不到 key](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/java/d9107b38_mutable-hashmap-key.png)

## java 里  string的常用方法有哪些？

我常用的 String 常用方法有这些：

- **获取长度**：`int length()`：返回字符串的长度（字符个数）。例：`"abc".length()` → 3
- **判断内容**：`boolean equals(Object obj)`：比较两个字符串的内容是否完全相同（区分大小写）。例：`"abc".equals("ABC")` → false
- **截取子串：**`String substring(int beginIndex)`：从指定索引开始截取到末尾。例：`"hello".substring(2)` → "llo"
- **去除空格：**`String trim()`：去除字符串首尾的空白字符（空格、制表符等）。例：`" abc ".trim()` → "abc"
- **替换内容：**`String replace(char oldChar, char newChar)`：替换所有指定字符。例：`"aaa".replace('a', 'b')` → "bbb"
- **判断空字符串：**`boolean isEmpty()`：判断字符串长度是否为 0（注意：`null` 调用会报错，需先判空）。

## String、StringBuffer、StringBuilder的区别和联系

三者都可以用来处理字符串，主要区别在于**内容是否可变、是否支持多线程共享，以及适合什么场景**。

**1、可变性**：String是不可变的，创建后不能通过正常的String API修改它的内容。拼接、替换这些操作会返回结果字符串，原来的字符串不会被改掉。StringBuilder和StringBuffer是可变的，可以通过append、insert、delete等方法修改自身内容。

```java
String str = "abc";
String old = str;
str = str + "def";

System.out.println(str); // abcdef
System.out.println(old); // abc，原对象的内容没有改变
```

**2、线程安全性**：String的内容不可变，可以被多个线程安全地共享。StringBuilder没有提供同步保护，适合由一个线程独立使用。StringBuffer在需要同步的方法上使用了synchronized，可以支持多个线程对同一个实例进行操作。

不过，**StringBuffer的方法线程安全，不代表多个方法组合起来的业务操作也一定线程安全**。比如先判断长度，再追加内容，这两步之间仍然可能被其他线程插入操作，需要额外同步。假设buffer是多个线程共享的StringBuffer实例，可以把两步放在同一个同步块里：

```java
synchronized (buffer) {
    if (buffer.length() < 10) {
        buffer.append("a");
    }
}
```

![方法加锁，不等于组合操作原子](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/java/9096324e_stringbuffer-compound-lock.png)

**3、性能**：不能简单地说String性能最低。对于固定内容、少量拼接，直接使用String通常就可以，编译器和JVM也会进行优化，比如`"a" + "b"`会在编译时合并为`"ab"`。

如果在循环里不断把内容拼接到同一个String变量上，会反复产生结果字符串、复制已有内容，这时候一般使用StringBuilder更合适：

```java
StringBuilder builder = new StringBuilder();
for (int i = 0; i < 100; i++) {
    builder.append(i).append(",");
}
String result = builder.toString();
```

StringBuffer因为有同步开销，在不需要共享同一个实例的情况下，一般优先选择StringBuilder。另外，StringBuilder和StringBuffer追加内容时也可能触发内部缓冲区扩容，并不是整个操作过程完全不分配新内存。

**4、使用场景**：可以参考下面的对比：

| 特性 | String | StringBuilder | StringBuffer |
| --- | --- | --- | --- |
| 内容是否可变 | 不可变 | 可变 | 可变 |
| 线程安全性 | 内容可安全共享 | 不提供同步保护 | 方法提供同步保护，组合操作需另行判断 |
| 适用场景 | 字符串存储、传递和少量拼接 | 单个线程内频繁拼接 | 多线程共享同一个可变字符串实例 |

这里要注意，**应用是多线程的，不代表就必须使用StringBuffer**。比如Web请求中的局部StringBuilder，每个请求各用各的实例，没有共享，通常就不需要StringBuffer。
