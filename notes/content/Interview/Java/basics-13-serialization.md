---
title: Java 基础：序列化
date: 2026-10-04
lang: zh-cn
parent: Interview/Java/
---

> 原文来源：[小林coding — Java 基础面试题（序列化）](https://www.xiaolincoding.com/interview/java.html)

## 怎么把一个对象从一个jvm转移到另一个jvm?

- **使用序列化和反序列化**：将对象序列化为字节流，并将其发送到另一个 JVM，然后在另一个 JVM 中反序列化字节流恢复对象。这可以通过 Java 的 ObjectOutputStream 和 ObjectInputStream 来实现。
- **使用消息传递机制**：利用消息传递机制，比如使用消息队列（如 RabbitMQ、Kafka）或者通过网络套接字进行通信，将对象从一个 JVM 发送到另一个。这需要自定义协议来序列化对象并在另一个 JVM 中反序列化。
- **使用远程方法调用（RPC）**：可以使用远程方法调用框架，如  gRPC，来实现对象在不同 JVM 之间的传输。远程方法调用可以让你在分布式系统中调用远程 JVM 上的对象的方法。
- **使用共享数据库或缓存**：将对象存储在共享数据库（如 MySQL、PostgreSQL）或共享缓存（如 Redis）中，让不同的 JVM 可以访问这些共享数据。这种方法适用于需要共享数据但不需要直接传输对象的场景。

## 序列化和反序列化让你自己实现你会怎么做?

如果让我自己实现，我会先定义一套**对象和字节流之间的转换协议**，再分别实现编码器和解码器。核心不是简单地把字段拼起来，而是让接收方知道每一段数据是什么、怎么还原，以及版本变化后怎么兼容。

> 先确定支持哪些数据

第一版可以先支持基本类型、字符串、列表和简单对象，把支持范围说清楚。比如要传一个User对象，里面有id、name，就要约定这两个字段如何编码。

整数需要约定占用字节数和字节序；字符串需要约定字符编码，比如UTF-8，以及长度表示的是编码后的字节数。null和空字符串也要能区分。

> 定义字节流格式

我会把消息分成消息头和消息体。消息头保存魔数、协议版本、消息体长度和类型标识；消息体按字段组织，比如采用“字段编号、字段类型、数据长度、字段数据”的格式。

```text
消息头：魔数 | 协议版本 | 消息体长度 | 类型标识
消息体：字段编号 | 字段类型 | 数据长度 | 字段数据
```

比如User的id用字段编号1，name用字段编号2。字段编号固定后，即使以后调整代码里的字段顺序，解码时也可以根据编号找到对应的字段。

![自定义序列化：对象如何变成字节？](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/java/8b383a3b_serialization-wire-format.png)

> 实现序列化和反序列化

序列化时，读取对象的字段，把数值按约定格式写入字节流；字符串先转成UTF-8字节，再写入长度和内容。可以用DataOutputStream写入基本类型数据，也可以用ByteBuffer组织字节。

反序列化时，先检查消息头，再逐个读取字段，根据类型和编号解析数据，最后创建对象并填充字段。简单对象可以手写编码器，通用场景可以借助反射或者代码生成，但两边必须遵循同一套协议。

如果数据通过TCP发送，还需要按消息长度识别边界，处理一次只收到部分消息，或者一次收到多条消息的情况，不能认为一次read就对应一个完整对象。

> 处理版本兼容

新增字段时使用新的编号，旧版本遇到不认识的字段，可以根据长度跳过；新版本读取旧数据时，对缺失字段使用约定的默认值。已经删除的字段编号不要复用，已有字段的类型也不能随意修改。

循环引用和重复引用也需要单独设计。比如A引用B、B又引用A，直接递归编码会停不下来。如果要支持这种对象图，就需要给对象分配编号，后续写入引用编号；如果第一版不支持，就要检测后明确报错。

> 做好输入检查

反序列化时需要限制消息大小、字符串长度、集合大小和嵌套深度，检查长度是否合法、数据是否完整，避免畸形数据导致越界或者大量内存分配。类型标识也应该映射到允许的类型，不能根据输入里的任意类名加载和创建对象。

所以，面试里我会从格式设计、编码解码、版本兼容、对象引用和输入校验这几个方面回答。实际项目中，如果没有特殊要求，一般优先选择成熟方案，比如跨语言的结构化数据可以考虑Protobuf，调试和可读性优先时可以考虑JSON，再根据需求评估体积和性能。

## 将对象转为二进制字节流具体怎么实现?

其实，像序列化和反序列化，无论这些可逆操作是什么机制，都会有对应的**处理和解析协议**，例如加密和解密，TCP的粘包和拆包，序列化机制是通过序列化协议来进行处理的，和 class 文件类似，它其实是定义了序列化后的字节流格式，然后对此格式进行操作，生成符合格式的字节流或者将字节流解析成对象。

在Java中通过序列化对象流来完成序列化和反序列化：

- ObjectOutputStream：通过writeObject(）方法做序列化操作。
- ObjectInputStrean：通过readObject()方法做反序列化操作。

只有实现了Serializable或Externalizable接口的类的对象才能被序列化，否则抛出异常！

实现对象序列化：

- 让类实现Serializable接口：

```java
import java.io.Serializable;

public class MyClass implements Serializable {
    // class code
}
```

- 创建输出流并写入对象：

```java
import java.io.FileOutputStream;
import java.io.ObjectOutputStream;

MyClass obj = new MyClass();
try {
    FileOutputStream fileOut = new FileOutputStream("object.ser");
    ObjectOutputStream out = new ObjectOutputStream(fileOut);
    out.writeObject(obj);
    out.close();
    fileOut.close();
} catch (IOException e) {
    e.printStackTrace();
}
```

实现对象反序列化：

- 创建输入流并读取对象：

```java
import java.io.FileInputStream;
import java.io.ObjectInputStream;

MyClass newObj = null;
try {
    FileInputStream fileIn = new FileInputStream("object.ser");
    ObjectInputStream in = new ObjectInputStream(fileIn);
    newObj = (MyClass) in.readObject();
    in.close();
    fileIn.close();
} catch (IOException | ClassNotFoundException e) {
    e.printStackTrace();
}
```

通过以上步骤，对象 obj 会被序列化并写入到文件 "object.ser" 中，然后通过反序列化操作，从文件中读取字节流并恢复为对象 newObj。这种方式可以方便地将对象转换为字节流用于持久化存储、网络传输等操作。需要注意的是，要确保类实现了 Serializable 接口，并且所有需要序列化的（即非 `static`、非 `transient`）成员变量都是 Serializable 的才能被正确序列化；被 `transient` 或 `static` 修饰的字段不会参与默认序列化。
