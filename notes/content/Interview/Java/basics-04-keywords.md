---
title: Java 基础：关键字
date: 2026-10-04
lang: zh-cn
parent: Interview/Java/
---

> 原文来源：[小林coding — Java 基础面试题（关键字）](https://www.xiaolincoding.com/interview/java.html)

## Java 中 final 作用是什么？

final主要用来修饰类、方法和变量，分别表示**不能继承、不能重写、不能再次赋值**。

> 修饰类

final修饰的类不能被继承，比如String就是final类。这样可以避免子类重写方法，改变这个类原本的行为。

不过，**类被final修饰，不代表它的对象就一定不可变**。如果类里还有可以修改字段的方法，对象的内容仍然可以改变。

> 修饰方法

final修饰的方法不能被子类重写，但可以正常被继承和调用，也可以定义不同参数列表的同名方法，也就是重载。

比如Object的getClass方法就是final方法，子类不能通过重写改变它返回对象实际类型的行为。

> 修饰变量

final变量只能被赋值一次。局部变量必须在使用前完成赋值；final实例字段可以在声明、实例初始化块或者构造方法中赋值，但必须保证构造完成时已经赋值，而且不能重复赋值。

对于基本类型，不能再改变变量保存的值；对于引用类型，不能再让变量指向另一个对象，但对象内部的数据可能仍然可以修改：

```java
final int num = 10;
// num = 20; // 编译不通过

final StringBuilder builder = new StringBuilder("Hello");
builder.append(" World"); // 可以，修改的是对象内部的内容
// builder = new StringBuilder(); // 编译不通过，不能重新赋值
```

![final 固定引用，对象内容仍可变](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/java/ec45c2ac_final-reference-mutability.png)

另外，final变量不一定都是编译期常量。只有基本类型或者String类型的final变量，并且使用常量表达式初始化，才是Java所说的常量变量。比如`final int num = 10`是，但`final int num = getNum()`不是。

> 为什么String是不可变的？

String不可变不是只靠类上的final。它还把内部存储封装起来，不提供修改自身内容的公开方法，构造和对外传递数据时也会避免把可修改的内部存储直接暴露出去。final类主要是防止子类通过继承改变这些行为。

所以，设计不可变对象时，需要同时考虑字段、可变成员的防御性拷贝和对外接口，不能只给类或者引用加一个final就认为完成了。

## Java 中 static的作用是什么？

`static` 关键字主要用于修饰类的成员（变量、方法、代码块）和内部类，其核心作用是**将成员与类本身关联，而非与类的实例（对象）关联**。具体作用如下：

> 1、修饰变量

被 `static` 修饰的变量属于类本身，而非类的某个实例。所有对象共享同一份静态变量，内存中只存在一份副本。可以通过 `类名.变量名` 直接访问，无需创建对象（也可通过对象访问，但不推荐）。

通常用于存储所有对象共享的数据，如常量、计数器等。

```java
public class Student {
    // 静态变量（所有学生共享同一个学校名称）
    public static String schoolName = "阳光中学";
    // 实例变量（每个学生有自己的姓名）
    private String name;
}

// 访问静态变量
public class Test {
    public static void main(String[] args) {
        System.out.println(Student.schoolName); // 直接通过类名访问
    }
}
```

![static 共享一份，实例字段各自一份](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/java/57076486_static-instance-fields.png)

> 2、修饰方法

静态方法属于类，不属于任何实例，因此**不能直接访问类中的非静态成员（变量 / 方法）**（因为非静态成员依赖于对象存在），但可以访问静态成员。通过 `类名.方法名` 直接调用，无需创建对象。

通常用于工具类方法（如 `Math.random()`）、工厂方法等，不需要依赖对象状态即可完成操作。

```java
public class MathUtils {
    // 静态方法（无需创建对象即可调用）
    public static int add(int a, int b) {
        return a + b;
    }
}

// 调用静态方法
public class Test {
    public static void main(String[] args) {
        int result = MathUtils.add(2, 3); // 直接通过类名调用
    }
}
```

> 3、修饰代码块

静态代码块在**类初始化阶段**（即执行 `<clinit>` 时）执行，且只执行一次（优于对象构造方法），用于初始化静态变量或执行类级别的预处理操作。JVM 的类生命周期为：加载 → 链接（验证、准备、解析）→ 初始化，静态代码块属于"初始化"阶段而非"加载"阶段。

多个静态代码块按定义顺序执行，且先于非静态代码块和构造方法。

```java
public class Database {
    private static String url;
    
    // 静态代码块：初始化静态变量
    static {
        url = "jdbc:mysql://localhost:3306/test";
        System.out.println("数据库连接地址初始化完成");
    }
}
```

> 4、修饰内部类

静态内部类不依赖于外部类的实例，可以独立存在，**不能直接访问外部类的非静态成员**（需通过外部类实例访问）。

当内部类与外部类的实例无关时使用，避免内部类持有外部类的引用导致的内存泄漏。

```java
public class OuterClass {
    private static int staticVar = 10;
    private int instanceVar = 20;
    
    // 静态内部类
    public static class StaticInnerClass {
        public void print() {
            System.out.println(staticVar); // 可访问外部类静态变量
            // System.out.println(instanceVar); // 错误：不能直接访问非静态变量
        }
    }
}

// 使用静态内部类
public class Test {
    public static void main(String[] args) {
        OuterClass.StaticInnerClass inner = new OuterClass.StaticInnerClass();
        inner.print();
    }
}
```
