---
title: 数据结构与算法：经典算法与思想
date: 2026-10-04
lang: zh-cn
parent: Interview/CS-Fundamentals/
---

> 原文来源：[小林coding — 数据结构与算法面试题（经典算法与思想）](https://www.xiaolincoding.com/interview/data.html)

## 哈希表的原理是什么？哈希冲突怎么解决？

哈希表（Hash Table）是一种通过**哈希函数**把键（key）映射到数组下标，从而在平均 O(1) 时间内完成查找、插入、删除的数据结构。

**核心原理**：

1. 准备一个数组作为「桶数组」，后续可以按需要扩容
2. 用哈希函数 `hash(key)` 把键映射成一个整数
3. 用这个整数对数组长度取模（或位运算）得到桶下标
4. 把键值对放到这个桶里

**哈希冲突**：不同的 key 经过哈希函数后可能映射到同一个下标，这就是哈希冲突，无法完全避免。主要有两大类解决方案：

- **链地址法（拉链法）**：每个桶里挂一个链表（或红黑树），冲突的元素都挂在对应桶的链表上。**Java HashMap 和 Redis 的 dict 都用这种方式**。JDK 8 的 HashMap 在桶内链表较长时会尝试树化，常说的阈值是 8；桶数组长度不足 64 时优先扩容，达到要求时才转换为红黑树，具体触发还取决于插入路径。
- **开放寻址法**：冲突时按一定规则在数组里寻找下一个空位。常见的探测方式有**线性探测**（`i, i+1, i+2...`）、**二次探测**（`i, i+1², i+2²...`）、**双重哈希**（用第二个哈希函数算步长）。**Java 的 `ThreadLocalMap` 就是用线性探测**。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/data/f0cb5934_hash-collision-strategies.png)

**当前负载**可以用 `元素数量 / 桶数量` 表示，装入的元素越多，通常越容易冲突。Java HashMap 默认的负载因子阈值是 0.75，一般在元素数量超过 `容量 × 负载因子` 时扩容。扩容需要重新分配桶，并把原有元素放到新的位置，单次成本可能是 O(n)，所以平均 O(1) 不代表每次插入都是 O(1)。

对于普通链地址哈希表，如果所有元素都冲突到同一个链表，查找最坏会退化为 O(n)。开放寻址法删除元素时也要小心，不能随便把槽位清空，否则可能截断后续元素的探测路径，通常需要删除标记或重新整理探测区间。

## 归并排序的原理是什么？怎么实现？

归并排序（Merge Sort）是一种典型的**分治**算法，思想非常清晰，就是"**分、治、合**"三步：

1. **分**：把数组从中间一分为二
2. **治**：递归地对两半分别排序
3. **合**：把两个已排序的子数组合并成一个有序数组

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/data/eadf2fdd_merge-sort-split-and-combine.png)

**复杂度**：

- 时间复杂度：最好、最坏、平均都是 **O(n log n)**（共 log n 层递归，每层合并总共处理 n 个元素）
- 空间复杂度：**O(n)**（需要额外的临时数组存放合并结果）
- 稳定性：**稳定排序**，合并时相同元素按原始顺序放入

Java 实现：

```java
public class MergeSort {
    public static void mergeSort(int[] arr, int left, int right) {
        if (left >= right) return;
        int mid = left + (right - left) / 2;
        mergeSort(arr, left, mid);        // 递归排序左半
        mergeSort(arr, mid + 1, right);   // 递归排序右半
        merge(arr, left, mid, right);     // 合并两个有序子数组
    }

    private static void merge(int[] arr, int left, int mid, int right) {
        int[] temp = new int[right - left + 1];
        int i = left, j = mid + 1, k = 0;
        while (i <= mid && j <= right) {
            if (arr[i] <= arr[j]) temp[k++] = arr[i++];
            else                   temp[k++] = arr[j++];
        }
        while (i <= mid)   temp[k++] = arr[i++];
        while (j <= right) temp[k++] = arr[j++];
        System.arraycopy(temp, 0, arr, left, temp.length);
    }
}
```

相比快排的优势：**稳定**、最坏情况也是 O(n log n)（快排最坏是 O(n²)）。
相比快排的劣势：需要 O(n) 额外空间，不是原地排序。

归并排序的典型应用场景：**外部排序**（内存放不下的海量数据）、**链表排序**（使用自底向上的迭代归并、不计已有节点时，额外空间可以做到 O(1)；递归版本仍需要 O(log n) 的调用栈）、**需要稳定性**的业务场景。

## 二分查找怎么实现？写代码时容易出哪些坑？

二分查找（Binary Search）是对**有序数组**进行查找的经典算法，时间复杂度 O(log n)。

**核心思想**：每次比较中间元素，根据大小关系把查找范围缩小一半。

标准实现：

```java
public int binarySearch(int[] arr, int target) {
    int left = 0, right = arr.length - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;  // 避免整数溢出
        if (arr[mid] == target) return mid;
        else if (arr[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;  // 未找到
}
```

**容易踩的坑**：

1. **整数溢出**：不要写 `(left + right) / 2`，当 `left` 和 `right` 都接近 `Integer.MAX_VALUE` 时会溢出，必须写成 `left + (right - left) / 2`
2. **边界区间的写法要统一**：
  - 闭区间 `[left, right]`：循环条件 `left <= right`，更新时 `left = mid + 1` / `right = mid - 1`
  - 左闭右开 `[left, right)`：循环条件 `left < right`，更新时 `left = mid + 1` / `right = mid`（**不减 1**）
  - 两种写法不能混用，否则要么死循环要么漏解
3. **死循环**：如果循环里某个分支忘记让 `left` 或 `right` 变化，会导致死循环
4. **变体题**：查找"第一个等于 target"、"最后一个等于 target"、"第一个大于等于 target"等变体，需要小心 `<` 和 `<=` 的取舍，是面试里的高频进阶问法

## 有重复元素时，怎么二分查找第一个大于等于目标值的位置？

普通二分查找遇到等于目标值的元素就返回，只能找到某个匹配位置。如果要求第一个大于等于 target 的位置，就要在满足条件后**继续往左收缩**。

下面采用左闭右开的区间 `[left, right)`：

```java
public int lowerBound(int[] arr, int target) {
    int left = 0, right = arr.length;
    while (left < right) {
        int mid = left + (right - left) / 2;
        if (arr[mid] < target) {
            left = mid + 1; // mid 及左侧都不满足条件
        } else {
            right = mid;   // mid 可能是答案，继续向左找
        }
    }
    return left;
}
```

比如数组 `[1, 2, 2, 4]`：

- target 为 2，返回下标 1，也就是第一个 2。
- target 为 3，返回下标 3，也就是 4 所在的位置。
- target 为 5，返回数组长度 4，表示没有符合条件的元素。

如果需要查找第一个等于 target 的元素，要先判断 `index < arr.length`，再判断 `arr[index] == target`。查找第一个大于 target 的位置时，把代码中的 `< target` 改为 `<= target`，就是 upper bound。

lower bound 和 upper bound 的差值，就是 target 在有序数组中出现的次数。两次查找的时间复杂度仍然是 O(log n)，额外空间是 O(1)。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/data/133528ab_binary-search-lower-bound.png)

## DFS 和 BFS 有什么区别？分别在什么场景用？

DFS（深度优先搜索）和 BFS（广度优先搜索）都是图/树的遍历算法，区别在于遍历方向：

- **DFS（深度优先）**：一条路走到黑，走不通再回溯。通常用**递归**或**栈**实现。
- **BFS（广度优先）**：一层一层向外扩展。通常用**队列**实现。

| 维度 | DFS | BFS |
| --- | --- | --- |
| 实现 | 递归 / 栈 | 队列 |
| 树上的辅助空间 | O(h)，h 是树高，指递归或按路径维护的栈，不计结果 | O(w)，w 是树的最大宽度，不计结果 |
| 能否求最短路径 | 不能直接求 | **可以**（边权相等的图，BFS 第一次到达即最短路径） |
| 典型应用 | 全排列、子集、拓扑排序、检测环、连通分量、回溯 | 层序遍历、求最短路径、"最少几步"类问题 |

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/data/87372c52_dfs-bfs-traversal-order.png)

**经典题举例**：

- 二叉树前/中/后序遍历 → DFS
- 二叉树层序遍历 → BFS
- LeetCode 200 岛屿数量 → DFS/BFS 都行
- LeetCode 994 腐烂的橘子（求最短感染时间）→ BFS
- 回溯类题目（全排列、N 皇后、子集、组合）→ DFS

遍历含 V 个顶点、E 条边的图时，如果使用邻接表，两者的时间复杂度都是 O(V + E)，辅助空间最坏都是 O(V)，包括 visited 和栈或队列。使用邻接矩阵时，扫描所有邻居的时间可能达到 O(V²)。

图可能有环，要通过 visited 避免重复访问。BFS 通常在**入队时就标记已访问**，否则同一个顶点可能被不同邻居重复加入队列；如果图不连通，还要从没有访问过的顶点继续遍历。

需要找无权图或等权图的最短路径、最少步数时，可以用 BFS；要穷举方案或沿一条路径深入时，可以用 DFS。边权不同时，就不能直接套普通 BFS 的最短路结论。

## 图一般怎么存储？邻接矩阵和邻接表有什么区别？

常见的图存储方式有**邻接矩阵**和**邻接表**。假设图有 V 个顶点、E 条边：

| 对比项 | 邻接矩阵 | 邻接表 |
| --- | --- | --- |
| 存储方式 | 用二维数组记录两个顶点之间是否有边或边权 | 每个顶点保存它的邻居列表 |
| 空间复杂度 | O(V²) | O(V + E) |
| 判断两点是否相连 | O(1) | 普通列表最坏需要遍历该顶点的所有邻居 |
| 遍历某个顶点的邻居 | O(V) | O(该顶点的度数) |
| 适用场景 | 稠密图、频繁判断任意两点是否有边 | 稀疏图、经常遍历邻居 |

比如有 1 万个顶点，但只有 2 万条边，用邻接矩阵仍然要保存 1 亿个位置，大部分位置没有边；邻接表只保存实际存在的邻接关系，通常更节省空间。

有向图的一条边 `u → v` 只需要加入 u 的邻接表；无向图的一条边通常要同时加入 u 和 v 的邻接表，所以会存储两次，但空间复杂度仍然是 O(V + E)。加权图还需要在边上保存权重。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/data/49063fb0_graph-matrix-adjacency-list.png)

## 如何反转一个链表？

链表手撕题里最经典的一道，要会两种解法。下面示例中的 `ListNode` 表示包含 `int val` 和 `ListNode next` 的单链表节点，后续链表题也使用这个定义。

**解法一：迭代（推荐，O(1) 空间）**

用三个指针 `prev`、`curr`、`next` 依次调转每个节点的指向：

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/data/4db4da61_linked-list-pointer-reversal.png)

```java
public ListNode reverseList(ListNode head) {
    ListNode prev = null;
    ListNode curr = head;
    while (curr != null) {
        ListNode next = curr.next;  // 暂存下一个节点
        curr.next = prev;            // 反转当前节点的指针
        prev = curr;                 // prev 前进
        curr = next;                 // curr 前进
    }
    return prev;  // 最后 prev 就是新的头节点
}
```

时间复杂度 O(n)，空间复杂度 O(1)。

**解法二：递归**

```java
public ListNode reverseList(ListNode head) {
    if (head == null || head.next == null) return head;
    ListNode newHead = reverseList(head.next);
    head.next.next = head;  // 让下一个节点的 next 指向当前节点
    head.next = null;       // 当前节点的 next 设为 null，避免成环
    return newHead;
}
```

时间复杂度 O(n)，但递归栈占用 O(n) 空间。

面试时一定要考虑**空链表**（`head == null`）和**只有一个节点**的边界情况，上面两种写法都已经处理了。

## 如何判断一个链表是否有环？如何找到环的入口节点？

这是**快慢指针（Floyd 判圈算法）** 的经典应用题，两问都有标准答案。

**第一问：判断有没有环**

用两个指针 `slow` 和 `fast`，`slow` 每次走 1 步，`fast` 每次走 2 步：

- 如果 `fast` 走到了 `null`，说明没有环
- 如果 `fast` 追上了 `slow`（相遇），说明有环

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/data/66140fde_floyd-cycle-detection.png)

```java
public boolean hasCycle(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) return true;
    }
    return false;
}
```

**第二问：找环的入口节点**

关键结论（Floyd 算法的数学推导）：**在 slow 和 fast 相遇后，让其中一个指针回到链表头，两个指针都每次走一步，再次相遇的地方就是环的入口**。

```java
public ListNode detectCycle(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) {
            // 相遇，开始找入口
            ListNode p = head;
            while (p != slow) {
                p = p.next;
                slow = slow.next;
            }
            return p;
        }
    }
    return null;
}
```

两种方法的时间复杂度都是 O(n)，额外空间复杂度都是 O(1)。注意比较的是**节点引用是否相同**，不是节点的值，相同值的两个节点不代表有环。

**数学原理**：设头到入口距离为 `a`，入口到相遇点为 `b`，相遇点到入口（沿环走）为 `c`。相遇时 `slow = a + b`，`fast = a + b + k(b + c)`（多跑了 k 圈）。由 `fast = 2·slow` 推出 `a = (k - 1)(b + c) + c`，含义就是：**从头走 a 步，等价于从相遇点走 c 步再走若干整圈**，两者一定会同时到达入口。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/data/89497979_floyd-cycle-entry.png)

## 二叉树有几种遍历方式？分别怎么实现？

二叉树常见的遍历分两大类：**DFS 三种** 和 **BFS 一种**，一共**四种**。下面的 `TreeNode` 表示包含 `int val`、`TreeNode left`、`TreeNode right` 的二叉树节点，集合类型需要导入 `java.util` 中的对应类。

**DFS 三种**（根据根节点被访问的顺序区分）：

- **前序遍历**：根 → 左 → 右
- **中序遍历**：左 → 根 → 右（**二叉搜索树的中序遍历结果是升序的**，这是经典考点）
- **后序遍历**：左 → 右 → 根（常用于"先处理子树再处理当前节点"的场景，比如释放整棵树的内存）

递归实现（以中序为例）：

```java
public void inorder(TreeNode root, List<Integer> result) {
    if (root == null) return;
    inorder(root.left, result);
    result.add(root.val);
    inorder(root.right, result);
}
```

迭代实现需要显式用栈，面试中常考中序遍历的迭代写法：

```java
public List<Integer> inorderTraversal(TreeNode root) {
    List<Integer> result = new ArrayList<>();
    Deque<TreeNode> stack = new ArrayDeque<>();
    TreeNode curr = root;
    while (curr != null || !stack.isEmpty()) {
        while (curr != null) {
            stack.push(curr);
            curr = curr.left;
        }
        curr = stack.pop();
        result.add(curr.val);
        curr = curr.right;
    }
    return result;
}
```

**BFS 一种：层序遍历（Level Order）**

用队列实现，一层一层访问：

```java
public List<List<Integer>> levelOrder(TreeNode root) {
    List<List<Integer>> result = new ArrayList<>();
    if (root == null) return result;
    Queue<TreeNode> queue = new LinkedList<>();
    queue.offer(root);
    while (!queue.isEmpty()) {
        int size = queue.size();
        List<Integer> level = new ArrayList<>();
        for (int i = 0; i < size; i++) {
            TreeNode node = queue.poll();
            level.add(node.val);
            if (node.left != null)  queue.offer(node.left);
            if (node.right != null) queue.offer(node.right);
        }
        result.add(level);
    }
    return result;
}
```

四种遍历都会访问所有节点，时间复杂度是 O(n)。前面 DFS 写法的栈空间是 O(h)，层序遍历的队列空间是 O(w)；如果把保存遍历结果的列表也计入，总空间通常是 O(n)。

## 滑动窗口是什么？为什么有些嵌套循环仍然是 O(n)？

滑动窗口适合处理数组、字符串中的**连续区间**。通过左右两个指针维护一个区间，右指针扩大窗口，左指针在条件不满足时缩小窗口，避免每次都从头统计。

比如求字符串中最长的无重复子串，可以用哈希表记录每个字符最后一次出现的位置：

```java
public int lengthOfLongestSubstring(String s) {
    Map<Character, Integer> lastIndex = new HashMap<>();
    int left = 0, maxLength = 0;
    for (int right = 0; right < s.length(); right++) {
        char c = s.charAt(right);
        Integer prev = lastIndex.put(c, right);
        if (prev != null) {
            left = Math.max(left, prev + 1); // left 不能往回走
        }
        maxLength = Math.max(maxLength, right - left + 1);
    }
    return maxLength;
}
```

比如字符串 `abba`，扫描到最后的 `a` 时，它之前出现在下标 0，但窗口左边界已经移动到 2，不能重新退回 1，否则窗口又会包含重复的 `b`。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/data/ef0d1939_sliding-window-abba.png)

在哈希表操作平均为 O(1) 的前提下，时间复杂度是 O(n)，空间复杂度是 O(min(n, 字符集大小))。这里按 Java 的 `char` 处理字符；如果题目要求按 Unicode 码点处理，需要调整字符遍历方式。

另一类写法会在外层循环中用 while 不断移动左指针，看起来有两层循环，但**每个指针在整个过程中最多前进 n 次**，所以总时间仍然是 O(n)。

滑动窗口不能套到所有连续区间问题上。例如求和至少为 target 的最短子数组，元素都是正数时，可以根据窗口和扩大、缩小窗口；如果包含负数，加入元素不一定使和增大，删除元素也不一定使和减小，就不能直接使用同一套判断逻辑。

## 单调栈是什么？适合解决什么问题？

单调栈是在普通栈的基础上，要求栈内元素按某种规则保持单调。常用来求**某个元素左边或右边第一个更大、更小的元素**，例如每日温度、下一个更大元素、柱状图中的最大矩形。

以「找数组中每个元素右边第一个更大元素的下标」为例，从左到右遍历，栈中保存还没有找到答案的元素下标，对应的值从栈底到栈顶保持非递增。

```java
public int[] nextGreaterIndex(int[] nums) {
    int[] result = new int[nums.length];
    Arrays.fill(result, -1);
    Deque<Integer> stack = new ArrayDeque<>();
    for (int i = 0; i < nums.length; i++) {
        while (!stack.isEmpty() && nums[i] > nums[stack.peek()]) {
            result[stack.pop()] = i;
        }
        stack.push(i);
    }
    return result;
}
```

比如 `[2, 1, 3]`，遍历到 3 时，栈顶的 1 和后面的 2 都找到了右边第一个更大元素，因此依次弹出并记录下标 2，最终结果是 `[2, 2, -1]`。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/data/5f8f6eaf_monotonic-stack-next-greater.png)

这里保存下标，既能比较元素值，也能计算距离。如果题目问还要等几天才升温，就用答案下标减去当前下标。

虽然循环里有 while，但每个元素只会入栈一次、出栈一次，所以时间复杂度是 O(n)，辅助空间复杂度是 O(n)。还要注意严格大于和大于等于的区别，相等元素是否弹出，会影响答案。

## 拓扑排序是什么？怎么判断任务依赖中是否有环？

拓扑排序是对**有向无环图（DAG）** 的顶点进行排序，使得对每条边 `u → v`，u 都出现在 v 前面。比如「先编译依赖模块，再编译当前模块」就可以用拓扑排序确定顺序。

常用的 Kahn 算法依靠入度和队列实现：

1. 统计每个顶点的入度，也就是指向它的边数。
2. 把所有入度为 0 的顶点加入队列，它们没有尚未完成的前置依赖。
3. 取出一个顶点加入结果，对它的每个后继顶点，把入度减 1。
4. 如果某个后继的入度变成 0，就把它加入队列。
5. 队列为空后，如果结果包含所有顶点，说明得到了一种拓扑顺序；否则说明图中有环。

为什么能判断有环？环中的每个顶点都依赖环内的另一个顶点，无法通过移除入度为 0 的顶点，把环里的依赖全部解除，因此这些顶点无法被完整处理。未处理的顶点可能还包括依赖这个环的后续顶点，并不一定全部都在环上。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/data/604ec6d7_topological-sort-cycle-blocking.png)

使用邻接表时，时间复杂度是 O(V + E)，辅助空间是 O(V)，不计图本身的存储。拓扑顺序不一定唯一，如果同时有多个入度为 0 的顶点，选择它们的先后顺序可能不同。

## 并查集是什么？路径压缩和按大小合并有什么作用？

并查集用来维护元素所属的集合，主要支持两个操作：

- **find**：找到某个元素所在集合的代表，也就是根节点。
- **union**：把两个元素所在的集合合并。

判断两个元素是否连通，只需要比较它们的根节点是否相同。常用于无向图的连通性判断、连通分量统计，以及 Kruskal 最小生成树算法。

如果随意把一棵树挂到另一棵树下面，可能形成很长的链，find 就会变慢，所以常用两种优化：

- **路径压缩**：查找根节点时，把路径上的节点直接指向根，后续查询就能跳过中间节点。
- **按大小合并**：把节点数较少的树挂到较大的树下面，避免树高增长过快。也可以按秩合并，秩用于控制树高增长。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/data/54d5abbf_union-find-merge-by-size.png)

Java 实现如下，元素编号为 `[0, n)`：

```java
class UnionFind {
    private final int[] parent;
    private final int[] size;

    public UnionFind(int n) {
        parent = new int[n];
        size = new int[n];
        for (int i = 0; i < n; i++) {
            parent[i] = i;
            size[i] = 1;
        }
    }

    public int find(int x) {
        int root = x;
        while (root != parent[root]) root = parent[root];
        while (x != root) {
            int next = parent[x];
            parent[x] = root;
            x = next;
        }
        return root;
    }

    public boolean union(int a, int b) {
        int rootA = find(a), rootB = find(b);
        if (rootA == rootB) return false; // 已经在同一集合
        if (size[rootA] < size[rootB]) {
            int temp = rootA;
            rootA = rootB;
            rootB = temp;
        }
        parent[rootB] = rootA;
        size[rootA] += size[rootB];
        return true;
    }
}
```

同时使用路径压缩和按大小合并时，find、union 的均摊时间复杂度是 O(α(n))，α 是反阿克曼函数，增长极慢，实际中可以近似看作常数，但不是每一次操作都严格为 O(1)。初始化时间和空间复杂度都是 O(n)。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/data/d3a567e9_union-find-path-compression.png)

对无向图，逐条加入边时，如果一条边的两个端点已经属于同一集合，说明加入这条边会形成环；但**有向图不能直接用这个规则判断有向环**。普通并查集也不适合直接处理删除边后的连通性，因为它擅长合并集合，不能直接拆分集合。

## 什么是动态规划？典型的动态规划问题有哪些？

**动态规划（Dynamic Programming，DP）** 是一种把大问题拆解为**重叠子问题**、通过记录子问题的解来避免重复计算的算法思想。

求最优解的问题使用 DP，通常要关注以下特征。DP 也可以用于计数、判断可行性，不局限于求最优解：

1. **最优子结构**：原问题的最优解可以由子问题的最优解组合而来
2. **重叠子问题**：递归求解时会反复计算相同的子问题，通过保存结果避免重复计算。
3. **状态能够描述后续决策需要的信息**：给定状态后，不需要再关心到达该状态的完整历史，也就是常说的「无后效性」。如果历史会影响后续选择，就需要把必要的历史信息加入状态。

**DP 的核心是写出"状态转移方程"**，解题套路：

- **定义状态**：`dp[i]` 或 `dp[i][j]` 表示什么
- **状态转移方程**：`dp[i]` 如何从之前的状态推导出来
- **初始化**：边界状态如何给值
- **遍历顺序**：从前往后 / 从后往前 / 按某种维度

**典型题目**：

- **斐波那契 / 爬楼梯**：`dp[i] = dp[i-1] + dp[i-2]`，最入门的 DP
- **0-1 背包**：`dp[i][j]` = 前 i 个物品装进容量 j 的背包能得到的最大价值
- **完全背包**：物品可以重复选，经典的"零钱兑换"就是完全背包
- **最长公共子序列（LCS）**：两个字符串的最长公共子序列
- **最长递增子序列（LIS）**：一个数组里最长的递增子序列
- **最长回文子串**：`dp[i][j]` 表示 `s[i..j]` 是否是回文
- **编辑距离**：把字符串 s1 改成 s2 最少需要多少步（增删改）
- **打家劫舍**：每间房偷/不偷的选择题
- **零钱兑换**：凑出目标金额的最少硬币数

**进阶技巧**：先想暴力递归 → 发现重叠子问题 → 用数组/哈希表做**记忆化搜索** → 改写成自底向上的迭代 DP → 最后用**滚动数组**优化空间。关键还是先把状态含义和转移条件定义清楚，滚动数组也只有在依赖关系允许时才能使用。

## 0-1 背包和完全背包有什么区别？为什么一维 DP 的遍历方向不同？

两者的区别是物品能使用多少次：

- **0-1 背包**：每个物品最多使用一次。
- **完全背包**：每个物品可以使用多次。

以最大化总价值、总重量不超过容量为例，定义 `dp[j]` 表示容量为 j 时能获得的最大价值，初始都为 0。物品重量 w 必须为正数，价值为 v。

依次遍历每个物品，对于当前物品的重量 w、价值 v，0-1 背包按容量**从大到小**更新：

```java
for (int j = capacity; j >= w; j--) {
    dp[j] = Math.max(dp[j], dp[j - w] + v);
}
```

这样 `dp[j - w]` 还是没有加入当前物品时的结果，当前物品不会被重复使用。如果反过来从小到大遍历，`dp[j - w]` 可能已经用了当前物品，再加一次就变成重复选取。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/data/2933487d_zero-one-knapsack-reverse-update.png)

完全背包允许重复选，所以容量**从小到大**更新：

```java
for (int j = w; j <= capacity; j++) {
    dp[j] = Math.max(dp[j], dp[j - w] + v);
}
```

比如只有一件重量为 2、价值为 3 的物品，背包容量为 4：

- 0-1 背包只能选一次，最大价值为 3。
- 完全背包可以选两次，最大价值为 6。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/data/5f49aa46_complete-knapsack-forward-update.png)

物品数为 n、容量为 C 时，这两种写法的时间复杂度都是 O(n × C)，空间复杂度都是 O(C)。这里讨论的是「重量不超过容量」；如果要求恰好装满，除 `dp[0]` 外，其余状态需要初始化为不可达，再从可达状态转移，不能仍然全设为 0。

## 时间复杂度和空间复杂度怎么分析？

**时间复杂度** 描述的是**算法运行时间随输入规模增长的趋势**；**空间复杂度** 描述的是**算法占用的额外空间随输入规模增长的趋势**。通常用**大 O 记法（Big O）** 描述渐进上界，忽略常数和低阶项。大 O 并不只用于最坏情况，也可以描述最好、平均、期望或均摊复杂度，回答时要说明分析的是哪一种。这里空间复杂度主要讨论不计输入存储的辅助空间；是否计入输出空间，也要说明口径。

**常见复杂度等级**（从快到慢）：

```
O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(n³) < O(2ⁿ) < O(n!)
```

**分析时间复杂度的几条基本规则**：

1. **只关注最高阶项**：`3n² + 2n + 5 = O(n²)`
2. **忽略常数系数**：`5n = O(n)`
3. **加法原则**：顺序执行的两段代码取较大的：`O(n) + O(n²) = O(n²)`
4. **嵌套循环要看总执行次数**：如果外层执行 n 次，每次内层也执行 n 次，则是 O(n²)。但如果两个指针在整个过程中各自最多移动 n 次，即使代码里有嵌套循环，也可能只有 O(n)，不能只看循环层数。

**常见代码模式对应的复杂度**：

- 单层循环遍历 n 个元素：O(n)
- 两层循环分别完整遍历 n 个元素：O(n²)
- 每次规模减半（如二分查找）：O(log n)
- 归并排序：每次递归产生两个规模减半的子问题，各层合并总工作量为 O(n)，一共 O(log n) 层，所以总时间为 O(n log n)
- 暴力斐波那契递归：每次递归求 `f(n-1)` 和 `f(n-2)`，会大量重复计算，常用 O(2ⁿ) 表示其指数级上界；带记忆化后只需计算 O(n) 个状态

**空间复杂度分析**关注两部分：

- **额外开辟的数据结构大小**：比如归并排序的临时数组是 O(n)
- **递归调用栈深度**：比如对 n 个元素快速排序的平均递归栈深度是 O(log n)，最坏 O(n)

典型对照：

- 冒泡排序：时间 O(n²)，空间 O(1)
- 快速排序：时间平均 O(n log n)、最坏 O(n²)，递归栈空间平均 O(log n)、最坏 O(n)
- 归并排序：时间 O(n log n)，空间 O(n)
- 堆排序：时间 O(n log n)，空间 O(1)

## 贪心算法和动态规划有什么区别？

两者都可以用于求最优解，但决策方式不同：**贪心每一步按某个规则直接选择，通常不再重新考虑已经做出的选择；动态规划保存不同状态的结果，通过状态转移比较候选方案**。

| 维度 | 贪心算法 | 动态规划 |
| --- | --- | --- |
| **决策方式** | 选择当前符合贪心规则的方案 | 比较到达某个状态的不同方案，保存所需结果 |
| **正确性条件** | 需要证明贪心选择可以导向全局最优 | 状态要完整，转移、边界和计算顺序要正确 |
| **时间复杂度** | 取决于具体算法，比如活动选择排序后为 O(n log n) | 通常看状态数量 × 每个状态的转移成本 |
| **空间复杂度** | 取决于需要维护的数据结构 | 取决于状态存储和能否压缩空间 |

**贪心并不是「当前选择不影响未来」**。当前选择通常会影响后续可选方案，只是能证明按这个规则选择，不会损失得到最优解的机会。也不能笼统说动态规划一定比贪心慢，或者只要用了 DP 就一定正确。

比如面值为 `[1, 3, 4]` 的硬币，凑出 6：

- 贪心如果每次选最大的面值，得到 `4 + 1 + 1`，需要 3 枚。
- 最优解是 `3 + 3`，只需要 2 枚。

这说明「优先选最大面值」对这组面值不成立。如果硬币可以无限使用，可以定义 `dp[x]` 为凑出金额 x 的最少硬币数，枚举最后选的一枚硬币：

```text
dp[0] = 0
dp[x] = min(dp[x - coin] + 1)，要求 x >= coin，且 dp[x - coin] 可达
```

不可达的状态先初始化为无穷大。如果 `dp[6]` 可达，它就是最少硬币数；否则说明无法凑出目标金额。金额为 A、硬币种类数为 C 时，这种做法的时间复杂度是 O(A × C)，空间复杂度是 O(A)。

常见的贪心场景：

- **活动选择**：在最大化不重叠活动数量时，按结束时间排序，优先选最早结束且不冲突的活动。若活动带有不同收益，要最大化总收益，就不能直接套这个规则。
- **霍夫曼编码**：每次合并频率最小的两个节点，用最小堆维护候选项。
- **跳跃游戏的可达性判断**：扫描当前位置能到达的范围，持续更新最远可达位置。不是每次实际跳到最远的下标，因为那个位置的下一步跳跃能力可能很差。

常见的动态规划场景有背包问题、最长公共子序列、编辑距离、打家劫舍、零钱兑换等。

面试时，如果采用贪心，需要说明为什么当前选择不会破坏全局最优，常用交换论证来证明；如果采用动态规划，则要讲清楚状态含义、转移方程、初始化和遍历顺序。
