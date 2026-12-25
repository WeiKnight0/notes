---
title: Java 基础：I/O
date: 2026-10-04
lang: zh-cn
parent: Interview/Java/
---

> 原文来源：[小林coding — Java 基础面试题（I/O）](https://www.xiaolincoding.com/interview/java.html)

## **Java怎么实现网络IO高并发编程？**

可以用 Java NIO ，是一种同步非阻塞的I/O模型，也是I/O多路复用的基础。

传统的BIO里面socket.read()，如果TCP RecvBuffer里没有数据，函数会一直阻塞，直到收到数据，返回读到的数据， 如果使用BIO要想要并发处理多个客户端的i/o，那么会使用多线程模式，一个线程专门处理一个客户端 io，这种模式随着客户端越来越多，所需要创建的线程也越来越多，会急剧消耗系统的性能。

![](https://cdn.xiaolincoding.com/picgo/image-20240820112641716.png)

NIO 是基于I/O多路复用实现的，它可以只用一个线程处理多个客户端I/O，如果你需要同时管理成千上万的连接，但是每个连接只发送少量数据，例如一个聊天服务器，用NIO实现会更好一些。

![](https://cdn.xiaolincoding.com/picgo/image-20240820112656259.png)

## BIO、NIO、AIO区别是什么？

- BIO（blocking IO）：就是传统的 java.io 包，它是基于流模型实现的，交互的方式是同步、阻塞方式，也就是说在读入输入流或者输出流时，在读写动作完成之前，线程会一直阻塞在那里，它们之间的调用是可靠的线性顺序。优点是代码比较简单、直观；缺点是 IO 的效率和扩展性很低，容易成为应用性能瓶颈。
- NIO（non-blocking IO） ：Java 1.4 引入的 java.nio 包，提供了 Channel、Selector、Buffer 等新的抽象，可以构建多路复用的、同步非阻塞 IO 程序，同时提供了更接近操作系统底层高性能的数据操作方式。
- AIO（Asynchronous IO） ：也称 NIO.2，是 Java 1.7 引入的，对 NIO 的扩展，提供了异步非阻塞的 IO 操作方式，所以人们叫它 AIO（Asynchronous IO）。异步 IO 是基于事件和回调机制实现的，也就是应用操作之后会直接返回，不会阻塞在那里，当后台处理完成，操作系统会通知相应的线程进行后续的操作。

![BIO / NIO / AIO：等待与完成有什么区别？](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/java/8787e9d8_bio-nio-aio-timing.png)

## NIO是怎么实现的？

Java NIO主要通过**Channel、Buffer、Selector**这三个核心组件来实现。在网络编程中，把通道设置为非阻塞模式，再配合Selector，就可以让一个线程管理多个连接。

三个组件的作用分别是：

- **Channel（通道）**：负责数据的读写，比如SocketChannel用于网络连接。通道本身可以工作在阻塞模式，也可以工作在非阻塞模式，使用Selector时需要设置为非阻塞模式。
- **Buffer（缓冲区）**：负责存放数据。从Channel读取的数据会放进Buffer，发送数据时则把Buffer中的数据写入Channel。
- **Selector（多路复用器）**：负责监听多个通道的就绪事件，比如有新的连接到来、通道可读或者可写。

以一个网络服务器为例，基本的处理过程是：

1. 把ServerSocketChannel设置为非阻塞模式，注册到Selector，监听连接事件。
2. 有客户端连接后，创建对应的SocketChannel，同样设置为非阻塞模式，注册到Selector，监听读事件。
3. 线程调用Selector的select方法，等待通道就绪。
4. select返回后，遍历就绪事件，对相应的通道执行接收连接、读取数据或者写入数据的操作。

这样，一个连接暂时没有数据时，线程就不用一直等在这个连接上，可以去处理其他已经就绪的连接。

**这里的“非阻塞”，主要指通道的读写操作不会为了等待数据就绪而一直阻塞。**比如非阻塞的SocketChannel调用read时，没有数据可读，就可能返回0。但Selector的`select()`本身可以阻塞等待事件，`selectNow()`才是立即返回。

**而“同步”，是指通道就绪后，仍然需要应用线程自己调用read、write完成数据读写。**Selector通知的是“可以读写了”，不会替应用把数据读好。

还要注意，**通道就绪不代表一次就能读完或写完所有数据**。一次read可能只读到一部分数据，一次write也可能只写出一部分数据，所以程序需要保留未处理的数据，后续继续处理。Buffer只是存放数据的容器，不能保证一次IO操作就完成。

![一次 read / write，不一定传完一条消息](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/java/ad529372_nio-partial-transfer.png)

NIO提高并发能力的关键，就是让少量线程管理大量连接，减少一个连接对应一个线程带来的资源开销。如果业务处理比较耗时，一般还会把业务任务交给其他线程处理，避免占住负责IO事件的线程。

![](https://cdn.xiaolincoding.com/picgo/1716018476312-e5525ca7-acf8-46b1-8fff-8a7d22db5304.webp)

## 你知道有哪个框架用到NIO了吗？

**Netty就是一个典型的例子。**它在Java NIO之上封装了网络通信能力，我们不用自己写Selector循环、维护连接状态，就能实现网络服务。

使用NIO传输时，Netty主要通过NioEventLoopGroup、NioEventLoop和Channel来组织IO处理：

- **EventLoopGroup**：管理一组EventLoop，负责分配连接。
- **EventLoop**：在NIO实现中，通常由一个线程运行事件循环，通过Selector监听多个Channel的就绪事件，再处理读写和其他任务。
- **ChannelPipeline和ChannelHandler**：负责把网络事件交给相应的处理逻辑，比如解码、业务处理、编码等。

以TCP服务器为例，常见的配置是两组EventLoopGroup：bossGroup处理接收连接，workerGroup处理连接上的读写事件。一个worker中的EventLoop可以管理多个连接，所以不需要给每个连接都创建一个线程。

![](https://cdn.xiaolincoding.com/picgo/1715424254674-7a7159b1-d1ed-4236-ae18-09421c9837ed.png)

这里要区分一下，**Netty的NIO传输和原生epoll传输是两种实现**：

- 使用NioEventLoopGroup时，依赖Java NIO的Selector；Selector底层采用什么机制，由JDK和操作系统的实现决定。
- 在Linux上使用EpollEventLoopGroup时，走的是Netty的原生epoll传输，不再通过Java的Selector API，需要对应的原生依赖。

![Netty 的 NIO 与 epoll 两条路径](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/java/7b354246_netty-nio-native-transport.png)

所以，不能简单理解成“Netty使用epoll后，整个服务就只有一个线程”。线程数量取决于EventLoopGroup的配置，一个EventLoop管理多个Channel，多个EventLoop可以一起工作。

从事件模型上说，这两类实现主要采用Reactor模式：监听IO就绪事件，再由应用线程执行读写。Netty API中的异步操作和Future，也不代表底层就一定采用Proactor模型。

实际开发中还要注意，**不要在EventLoop里直接执行耗时的数据库查询、阻塞RPC调用等任务**，否则会影响同一个EventLoop管理的其他连接。可以把这些任务交给业务线程池，再把结果交回后续处理流程。
