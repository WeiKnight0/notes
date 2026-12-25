---
title: Java 基础：泛型
date: 2026-10-04
lang: zh-cn
parent: Interview/Java/
---

> 原文来源：[小林coding — Java 基础面试题（泛型）](https://www.xiaolincoding.com/interview/java.html)

## 什么是泛型？

泛型就是在定义类、接口或者方法时，先用一个类型参数来表示具体的数据类型，等使用时再指定。比如`List<String>`，就是告诉编译器，这个集合里存放的是String。

**泛型主要解决两个问题：一是复用代码，二是把类型检查提前到编译阶段。**

> 为什么需要泛型？

如果不用泛型，集合中可以放入不同类型的对象，取出时就需要自己强制转换，稍不注意就会出现ClassCastException。

```java
List list = new ArrayList();
list.add("小林");
list.add(100);

String name = (String) list.get(0); // 需要强制转换
String num = (String) list.get(1);  // 运行时抛出ClassCastException
```

使用泛型之后，编译器就能检查放进去的类型，取出来时也不用手动转换：

```java
List<String> list = new ArrayList<>();
list.add("小林");
// list.add(100); // 编译不通过，提前发现类型错误

String name = list.get(0);
```

代码复用也是同样的道理。比如定义一个存放数据的Box，不用分别写StringBox、IntegerBox，用一个泛型类就可以了：

```java
class Box<T> {
    private T value;

    public void set(T value) {
        this.value = value;
    }

    public T get() {
        return value;
    }
}
```

使用时，`Box<String>`存放字符串，`Box<Integer>`存放整数，复用的都是同一份代码。

> 泛型在运行时还存在吗？

Java泛型主要通过**类型擦除**来实现。编译时会进行类型检查，生成字节码时，会把类型参数替换成它的上界，没有指定上界时就替换成Object，并在必要的位置插入类型转换。

比如`List<String>`和`List<Integer>`，运行时都是同一个ArrayList类，不会分别生成两个类：

```java
List<String> names = new ArrayList<>();
List<Integer> numbers = new ArrayList<>();
System.out.println(names.getClass() == numbers.getClass()); // true
```

![泛型：编译期检查，运行时擦除](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/java/f6e84160_generic-type-erasure.png)

不过，类型擦除不代表所有泛型信息都消失了。类、字段和方法声明中的部分泛型信息会保存在class文件的Signature属性中，可以通过反射读取。但不能仅凭一个普通的`new ArrayList<String>()`对象，就直接获知它的类型参数是String。

还有两个常见的注意点：

- 泛型类型参数只能使用引用类型，不能写`List<int>`，要写`List<Integer>`。
- Integer虽然是Number的子类，但`List<Integer>`不是`List<Number>`的子类。如果方法要接收不同数值类型的列表，可以根据读写需求使用通配符，比如`List<? extends Number>`用于读取Number，`List<? super Integer>`允许写入Integer。

![泛型通配符：读和写的边界](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/java/0a04ba71_generic-wildcards.png)

正常使用泛型可以减少类型转换错误，但如果混用原始类型、进行未经检查的转换，仍然可能在运行时出现ClassCastException。
