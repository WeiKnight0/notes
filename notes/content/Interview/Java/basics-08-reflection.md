---
title: Java 基础：反射
date: 2026-10-04
lang: zh-cn
parent: Interview/Java/
---

> 原文来源：[小林coding — Java 基础面试题（反射）](https://www.xiaolincoding.com/interview/java.html)

## 什么是反射？

反射就是**在程序运行时获取类的结构信息，并动态创建对象、调用方法或者访问字段的机制**。比如编译时没有写死要调用哪个类，而是在运行时读取配置，再根据类名找到这个类，就可以用到反射。

Java反射主要围绕Class对象展开，通过它可以获取构造方法、方法、字段等信息：

- **Constructor**：用于调用构造方法，创建对象。
- **Method**：用于获取方法信息，并通过invoke调用方法。
- **Field**：用于读取或者修改字段值。

比如，正常调用一个方法时，我们直接写`user.sayHello()`；使用反射，则是先找到对应的Method，再调用它：

```java
public class User {
    public String sayHello(String name) {
        return "你好，" + name;
    }

    public static void main(String[] args) throws Exception {
        Class<?> clazz = Class.forName("User"); // 有包名时需要使用完整类名
        Object user = clazz.getDeclaredConstructor().newInstance();

        java.lang.reflect.Method method =
            clazz.getMethod("sayHello", String.class);
        Object result = method.invoke(user, "小林");
        System.out.println(result); // 你好，小林
    }
}
```

框架里很常见这种做法。比如Spring可以根据配置和注解创建对象、进行依赖注入；ORM框架可以读取字段信息，把数据库记录映射成对象。

> 反射能随意访问私有成员吗？

不能说完全没有限制。`getMethod`主要获取public方法，包括继承的方法；`getDeclaredMethod`可以获取当前类声明的方法，包括private方法，但不包含继承来的方法。**能获取方法信息，不代表就有权限调用它。**

访问私有成员时，通常需要通过`setAccessible(true)`尝试关闭语言层面的访问检查，但仍然受到权限和模块封装的限制。Java 9引入模块系统后，如果目标包没有向调用方开放，可能无法启用访问。final字段的修改也有额外限制，不能认为反射能任意修改所有字段。

> 反射有什么代价？

反射把部分检查推迟到了运行时，类名、方法名写错，或者参数不匹配，都可能到运行时才报错。它也增加了访问检查、动态调用等成本，具体性能取决于JDK版本和使用方式，不能简单说一定慢多少倍。

所以，反射适合框架、通用工具这些需要动态处理类型的场景，普通业务代码如果能直接调用，一般优先直接调用。频繁使用时，可以缓存Class、Method等信息，减少重复查找。

![](https://cdn.xiaolincoding.com/picgo/1718957173277-863d2ec6-a754-423b-9066-9f28610d1a31.png)

## 反射在你平时写代码或者框架中的应用场景有哪些?

> 加载数据库驱动

我们的项目底层数据库有时是用mysql，有时用oracle，需要动态地根据实际情况加载驱动类，这个时候反射就有用了，假设 com.mikechen.java.myqlConnection，com.mikechen.java.oracleConnection这两个类我们要用。

这时候我们在使用 JDBC 连接数据库时使用 Class.forName()通过反射加载数据库的驱动程序，如果是mysql则传入mysql的驱动类，而如果是oracle则传入的参数就变成另一个了。

```java
//  DriverManager.registerDriver(new com.mysql.cj.jdbc.Driver());
Class.forName("com.mysql.cj.jdbc.Driver");
```

> 配置文件加载

Spring 框架的 IOC（动态加载管理 Bean），Spring通过配置文件配置各种各样的bean，你需要用到哪些bean就配哪些，spring容器就会根据你的需求去动态加载，你的程序就能健壮地运行。

Spring通过XML配置模式装载Bean的过程：

- 将程序中所有XML或properties配置文件加载入内存
- Java类里面解析xml或者properties里面的内容，得到对应实体类的字节码字符串以及相关的属性信息
- 使用反射机制，根据这个字符串获得某个类的Class实例
- 动态配置实例的属性

配置文件

```java
className=com.example.reflectdemo.TestInvoke
methodName=printlnState
```

实体类

```java
public class TestInvoke {
    private void printlnState(){
        System.out.println("I am fine");
    }
}
```

解析配置文件内容

```java
// 解析xml或properties里面的内容，得到对应实体类的字节码字符串以及属性信息
public static String getName(String key) throws IOException {
    Properties properties = new Properties();
    FileInputStream in = new FileInputStream("D:/IdeaProjects/AllDemos/language-specification/src/main/resources/application.properties");
    properties.load(in);
    in.close();
    return properties.getProperty(key);
}
```

利用反射获取实体类的Class实例，创建实体类的实例对象，调用方法

```java
public static void main(String[] args) throws NoSuchMethodException, InvocationTargetException, IllegalAccessException, IOException, ClassNotFoundException, InstantiationException {
    // 使用反射机制，根据这个字符串获得Class对象
    Class<?> c = Class.forName(getName("className"));
    System.out.println(c.getSimpleName());
    // 获取方法
    Method method = c.getDeclaredMethod(getName("methodName"));
    // 绕过安全检查
    method.setAccessible(true);
    // 创建实例对象（Class.newInstance() 已过时，使用 Constructor.newInstance()）
    TestInvoke testInvoke = (TestInvoke) c.getDeclaredConstructor().newInstance();
    // 调用方法
    method.invoke(testInvoke);

}
```

运行结果：

![](https://cdn.xiaolincoding.com/picgo/1718786675327-3a60bcc7-2f70-4096-998e-d6e94f5df6a4.png)
