---
title: Java 集合：Queue
date: 2026-10-04
lang: zh-cn
parent: Interview/Java/
---

> 原文来源：[小林coding — Java 集合面试题（Queue）](https://www.xiaolincoding.com/interview/collections.html)

## Queue 和 Deque 有什么区别？常用方法有什么区别？

Queue 是队列接口，普通队列通常先进先出，但 PriorityQueue 这类实现按优先级出队。Deque 是双端队列，两端都能插入、删除，可以用来实现队列或栈。

Queue 的几组方法，主要区别是操作失败时怎么处理：

- **add 和 offer**：都用于添加元素。有界队列满时，add 抛 IllegalStateException，offer 返回 false。
- **remove 和 poll**：都取出并删除队头。队列空时，remove 抛 NoSuchElementException，poll 返回 null。
- **element 和 peek**：都查看队头但不删除。队列空时，element 抛 NoSuchElementException，peek 返回 null。

Deque 对应提供 addFirst、addLast、pollFirst、pollLast 等方法。作为队列时从尾部添加、从头部取出；作为栈时在同一端 push、pop。

普通单线程栈或双端队列可以优先考虑 ArrayDeque。它不允许 null，便于用 poll 返回 null 表示队列为空；需要线程安全时，则选择并发队列或在外部加锁。

## PriorityQueue 的底层是什么？遍历结果一定有序吗？

PriorityQueue 底层是**数组实现的二叉堆**。默认是小顶堆，队头是自然顺序最小的元素，也可以传 Comparator 改变优先级。

- offer、poll：需要上浮或下沉，时间复杂度是 O(log n)。
- peek：直接看堆顶，时间复杂度是 O(1)。
- contains、remove(Object)：要查找具体元素，时间复杂度是 O(n)。

堆只保证父子节点满足堆序，不保证整个数组完全有序，所以 **for-each 或迭代器遍历不一定按优先级排序**。想按优先级输出，需要不断 poll：

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/collections/049d86cf_priorityqueue-heap-order.png)

```java
PriorityQueue<Integer> queue = new PriorityQueue<>();
queue.offer(3);
queue.offer(1);
queue.offer(2);
while (!queue.isEmpty()) {
    System.out.println(queue.poll()); // 依次输出 1、2、3
}
```

poll 会删除元素，如果还要保留原队列，可以先用 new PriorityQueue<>(queue) 复制一份再处理。PriorityQueue 允许重复元素，不允许 null，也不是线程安全的；并发场景可以考虑 PriorityBlockingQueue。

## BlockingQueue 怎么实现生产者、消费者等待？常见实现怎么选？

BlockingQueue 在普通队列的基础上，提供了等待机制：队列空时，消费者可以等待；有界队列满时，生产者可以等待。

- put：空间不足时等待，直到能放入元素。
- take：没有元素时等待，直到能取出元素。
- offer(element, timeout, unit)、poll(timeout, unit)：最多等待指定时间，超时后分别返回 false 或 null。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/collections/7788ccd2_blockingqueue-wait-signal.png)

常见实现有：

- **ArrayBlockingQueue**：固定容量的数组队列，入队和出队共用一把锁，适合需要明确容量上限的场景。
- **LinkedBlockingQueue**：链表队列，入队和出队使用不同的锁，可以提高两端操作的并发度。默认容量是 Integer.MAX_VALUE，实际使用通常应该根据任务量和内存设置上限。
- **SynchronousQueue**：不保存元素，每次交付都需要与另一端的接收配对，可以理解成直接交接任务。
- **PriorityBlockingQueue**：按优先级取元素，逻辑上无界；队列空时 take 会等待，但 put 不会因为达到固定容量而等待。

比如固定容量的任务队列：

```java
BlockingQueue<String> queue = new ArrayBlockingQueue<>(100);
queue.put("task"); // 队列满时等待
String task = queue.take(); // 队列空时等待
```

put、take 可能抛 InterruptedException，实际使用时要按任务约定处理取消或恢复中断状态。与忙循环反复检查队列相比，阻塞队列通过锁和条件等待来协调线程，等待时会释放对应的锁，让其他线程继续完成入队或出队。

BlockingQueue 不允许 null，也没有统一的 close 方法。如果需要停止消费者，可以通过中断或者约定结束标记来实现。
