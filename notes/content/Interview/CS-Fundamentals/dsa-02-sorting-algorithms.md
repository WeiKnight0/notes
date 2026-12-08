---
title: 数据结构与算法：排序算法
date: 2026-10-04
lang: zh-cn
parent: Interview/CS-Fundamentals/
---

> 原文来源：[小林coding — 数据结构与算法面试题（排序算法）](https://www.xiaolincoding.com/interview/data.html)

## 说几个你懂的排序算法，并说明其时间空间复杂度

![](https://cdn.xiaolincoding.com/picgo/image-20240725233717608.png)

- **冒泡排序**：通过相邻元素的比较和交换，每次将最大（或最小）的元素逐步“冒泡”到最后（或最前）。增加「本轮没有交换就提前结束」的判断后，时间复杂度：最好情况下O(n)，最坏情况下O(n^2)，平均情况下O(n^2)，空间复杂度：O(1)。
- **插入排序**：将待排序元素逐个插入到已排序序列的合适位置，形成有序序列。时间复杂度：最好情况下O(n)，最坏情况下O(n^2)，平均情况下O(n^2)，空间复杂度：O(1)。
- **选择排序**（Selection Sort）：通过不断选择未排序部分的最小（或最大）元素，并将其放置在已排序部分的末尾（或开头）。时间复杂度：最好情况下O(n^2)，最坏情况下O(n^2)，平均情况下O(n^2)，空间复杂度：O(1)。
- **快速排序**（Quick Sort）：通过选择一个基准元素，将数组划分为两个子数组，使得左子数组的元素都小于（或等于）基准元素，右子数组的元素都大于（或等于）基准元素，然后对子数组进行递归排序。时间复杂度：最好情况下O(nlogn)，最坏情况下O(n^2)，平均情况下O(nlogn)，空间复杂度：最好情况下O(logn)，最坏情况下O(n)。
- **归并排序**（Merge Sort）：将数组不断分割为更小的子数组，然后将子数组进行合并，合并过程中进行排序。时间复杂度：最好情况下O(nlogn)，最坏情况下O(nlogn)，平均情况下O(nlogn)。空间复杂度：O(n)。
- **堆排序**（Heap Sort）：通过将待排序元素构建成一个最大堆（或最小堆），然后将堆顶元素与末尾元素交换，再重新调整堆，重复该过程直到排序完成。自底向上建堆的时间复杂度是 O(n)，整个排序的平均和最坏时间复杂度是 O(nlogn)，使用迭代堆调整时，空间复杂度是 O(1)。

## 讲一下冒泡排序算法

冒泡排序：通过相邻元素的比较和交换，每次将最大（或最小）的元素逐步“冒泡”到最后（或最前）

- 对于下面的升序排序，已经有序是指前一个元素小于等于后一个元素。**只有增加「一轮没有交换就提前结束」的判断，最好时间复杂度才是 O(n)**；如果仍然固定执行所有轮次，即使数组有序也需要 O(n²) 次比较。
- 冒泡排序的时间复杂度为O(n^2)。因为在排序过程中，需要进行多次遍历和元素交换，而每次遍历都需要比较相邻的元素并决定是否进行交换，这种操作需要花费O(n)的时间。因此，冒泡排序的时间复杂度通常为O(n^2)。

```java
public class BubbleSort {
    // 冒泡排序算法
    public void bubbleSort(int[] arr) {
        int n = arr.length;

        // 外层循环控制比较轮数
        for (int i = 0; i < n - 1; i++) {
            boolean swapped = false;
            // 内层循环进行两两比较并交换
            for (int j = 0; j < n - i - 1; j++) {
                if (arr[j] > arr[j + 1]) {
                    // 交换两个元素
                    int temp = arr[j];
                    arr[j] = arr[j + 1];
                    arr[j + 1] = temp;
                    swapped = true;
                }
            }
            if (!swapped) break; // 本轮没有交换，说明已经有序
        }
    }

    public static void main(String[] args) {
        int[] arr = {64, 34, 25, 12, 22, 11, 90};
        BubbleSort bubbleSort = new BubbleSort();
        bubbleSort.bubbleSort(arr);
        System.out.println("Sorted array:");
        for (int value : arr) {
            System.out.print(value + " ");
        }
    }
}
```

## 讲一下快排原理

快排使用了分治策略的思想，所谓分治，顾名思义，就是分而治之，将一个复杂的问题，分成两个或多个相似的子问题，在把子问题分成更小的子问题，直到更小的子问题可以简单求解，求解子问题，则原问题的解则为子问题解的合并。

快排的过程简单的说只有三步：

- 首先从序列中选取一个数作为基准数
- 通过一次划分（`partition`），把较小的元素放到左边、较大的元素放到右边，等于基准的元素如何处理取决于具体划分方式
- 然后分别对基准的左右两边重复以上的操作，直到数组完全排序

常见的划分方式有双指针划分和单向扫描划分。下面代码使用的是**单向扫描（Lomuto 划分）**，过程如下：

1. 选择最后一个元素作为基准 `pivot`。
2. 用 `i` 表示「小于基准的区域」的最后一个位置，初始为 `low - 1`。
3. 用 `j` 从左到右扫描，不包含最后的基准元素。遇到小于基准的元素，就让 `i` 前进，并把该元素交换到小于基准的区域。
4. 扫描结束后，将基准和 `arr[i + 1]` 交换，此时基准就到了最终位置。
5. 递归排序基准两侧的区间，不再把基准本身包含进去。

注意这里的基准该如何选择？最简单的一种做法是每次都是选择最左边的元素作为基准，但这对几乎已经有序的序列来说，并不是最好的选择，它可能导致每次划分都极不均衡，从而退化到 O(n²)。还有一种做法，就是选择中间的数或通过 `Math.random()` 来随机选取一个数作为基准。

![图片](https://cdn.xiaolincoding.com/picgo/640.gif)

下面保留固定选择末尾元素的基础实现，方便理解划分过程。它在有序数组或大量重复元素上可能退化；实际优化时可以随机选择基准，重复值较多时采用三路划分，把等于基准的一段直接排除在递归之外。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/data/fd224350_quicksort-lomuto-partition.png)

代码实现：

```java
public class QuickSort {
    // 快速排序算法
    public void quickSort(int[] arr, int low, int high) {
        if (low < high) {
            int pi = partition(arr, low, high);

            // 递归排序左半部分
            quickSort(arr, low, pi - 1);
            // 递归排序右半部分
            quickSort(arr, pi + 1, high);
        }
    }

    // 划分函数，用于找到基准元素的正确位置
    int partition(int[] arr, int low, int high) {
        int pivot = arr[high]; // 选择最后一个元素作为基准
        int i = low - 1; // 初始化较小元素的索引

        for (int j = low; j < high; j++) {
            if (arr[j] < pivot) {
                i++;
                // 交换元素
                int temp = arr[i];
                arr[i] = arr[j];
                arr[j] = temp;
            }
        }

        // 将基准元素放到正确的位置
        int temp = arr[i + 1];
        arr[i + 1] = arr[high];
        arr[high] = temp;

        return i + 1; // 返回基准元素的位置
    }

    public static void main(String[] args) {
        int[] arr = {10, 7, 8, 9, 1, 5};
        QuickSort quickSort = new QuickSort();
        quickSort.quickSort(arr, 0, arr.length - 1);
        System.out.println("Sorted array:");
        for (int value : arr) {
            System.out.print(value + " ");
        }
    }
}
```

## 堆排序算法原理，稳定吗？

如果每个节点大于等于子树中的每个节点，我们称之为大顶堆，小于等于子树中的每个节点，我们则称之为小顶堆。

![](https://cdn.xiaolincoding.com/picgo/1719984315347-b887765d-bf9d-4781-9951-a9fc1e10490c.png)

堆的要求：

- 必须是完全二叉树
- 堆中的每一个节点，都必须大于等于（或小于等于）其子树中每个节点的值。

堆通常是使用一维数组进行保存，节省空间，不需要存左右子节点的指针，通过下标就可定位左右节点和父节点。在起始位置为0的数组中：

- 父节点 i 的左子节点在(2i+1)的位置
- 父节点 i 的右子节点在(2i+2)的位置
- 子节点 i 的父节点在(i-1)/2向下取整的位置（i > 0，根节点没有父节点）

![](https://cdn.xiaolincoding.com/picgo/1719985997397-ca423f41-4362-4a18-8611-91b8112d096c.png)

我们可以把堆排序的过程大致分为两大步骤，分别是建堆和排序。

- 建堆：建堆操作就是将一个无序的数组转化为最大堆的操作，首先将数组原地建一个堆。“原地”的含义就是不借助另一个数组，就在原数组上操作。从最后一个非叶子节点 `n / 2 - 1` 开始，依次向前处理，每个节点都通过向下调整恢复堆性质。叶子节点本来就满足堆性质，不需要调整。
- 排序：建堆结束后，数组中的数据已经按照大顶堆的特性进行组织了，数组中的第一个元素就是堆顶，也就是最大的元素。我们把它和最后一个元素交换，最大的元素就放到了下标为 `n - 1` 的位置。然后把堆的有效范围缩小一位，只对新的堆顶向下调整，继续重复这些步骤，直至数组升序排列。已排序的尾部不再参与堆调整。

假设我们有一个数组 [4, 10, 3, 5, 1]，堆排序的过程如下：

1. 构建最大堆：[10, 5, 3, 4, 1]
2. 交换堆顶元素与最后一个元素：[1, 5, 3, 4, 10]
3. 调整剩余元素为堆：[5, 4, 3, 1]
4. 再次交换堆顶元素与最后一个元素：[1, 4, 3, 5]
5. 调整剩余元素为堆：[4, 3, 1]
6. 继续上述过程直到排序完成：[1, 3, 4, 5, 10]

算法实现：

```java
public class HeapSort {
    // 堆排序方法
    public static void heapSort(int[] arr) {
        int n = arr.length;

        // 构建堆（重新排列数组）
        for (int i = n / 2 - 1; i >= 0; i--) {
            heapify(arr, n, i);
        }

        // 依次从堆中提取元素
        for (int i = n - 1; i > 0; i--) {
            // 将当前根节点移动到末尾
            int temp = arr[0];
            arr[0] = arr[i];
            arr[i] = temp;

            // 在堆中调整
            heapify(arr, i, 0);
        }
    }

    // 迭代向下调整，避免递归栈带来的额外空间
    private static void heapify(int[] arr, int n, int i) {
        while (i < n / 2) { // 只有非叶子节点才需要调整
            int largest = i;
            int left = 2 * i + 1;
            int right = left + 1;
            if (arr[left] > arr[largest]) largest = left;
            if (right < n && arr[right] > arr[largest]) largest = right;
            if (largest == i) break;

            int temp = arr[i];
            arr[i] = arr[largest];
            arr[largest] = temp;
            i = largest; // 继续调整受影响的子树
        }
    }

    public static void main(String[] args) {
        int[] arr = {4, 10, 3, 5, 1};
        heapSort(arr);
        
        System.out.println("排序后的数组:");
        for (int i : arr) {
            System.out.print(i + " ");
        }
    }
}
```

现在我们来分析一下堆排序的时间复杂度、空间复杂度以及稳定性。

- 上面的向下调整采用迭代实现，只需要常数个临时变量，**额外空间复杂度是 O(1)，属于原地排序**。如果把向下调整写成递归，还要计入最坏 O(log n) 的调用栈空间。
- 堆排序包括建堆和排序两个操作，建堆的时间复杂度是O(n)，排序过程时间复杂度是O(nlogN)。所以，**堆排序的整个时间复杂度是O(nlogN)**。
- 因为在排序的过程中，存在将堆的最后一个节点跟堆顶互换的操作，所以有可能会改变值相同数据的原始相对顺序，所以**堆排序不是稳定的排序算法**。例如，假设我们有两个相同的元素A和B，且A在B前面。在构建和调整堆的过程中，B可能被移动到A的前面，从而破坏了它们原来的相对顺序。

## **归并排序和快速排序的使用场景**

- **归并排序**：适合需要保持相同关键字相对顺序、要求最坏时间复杂度为 O(n log n) 的场景。对数组排序时通常需要 O(n) 的临时空间；对链表排序时可以通过调整指针合并，也适合外部排序中的有序文件归并。
- **快速排序**：适合内存中的数组排序，通常有较好的数据局部性，平均时间复杂度为 O(n log n)。普通快排不稳定，最坏会退化到 O(n²)，因此通常要结合随机基准、三路划分等优化。

实际选择还要看数据规模、重复值比例、是否要求稳定、可用内存等条件，不能直接说快排在所有场景中都是最快的。

## 什么是排序稳定性？

排序算法的稳定性是指在排序过程中，当有多个具有相同关键字的元素时，这些元素在排序后的序列中保持它们原有的相对顺序。

换句话说，如果两个元素有相同的键值，那么在排序前，如果第一个元素在第二个元素之前，排序后第一个元素也应该在第二个元素之前。

具体来说，对于一个序列中的两个元素A和B，如果A和B的键值相同，且在排序前A在B之前，那么在排序后A仍然应该在B之前，算法才能被称为是稳定的。

例如，考虑一个包含姓名和年龄的列表：

```text
[("Alice", 25), ("Bob", 25), ("Charlie", 20)]
```

如果排序算法是稳定的，那么在按年龄排序后，"Alice"和"Bob"的相对顺序不会改变：

```text
[("Charlie", 20), ("Alice", 25), ("Bob", 25)]
```

但如果排序算法不稳定，"Alice"和"Bob"的相对顺序可能会在排序后改变：

```text
[("Charlie", 20), ("Bob", 25), ("Alice", 25)]
```

在这种情况下，排序算法就被认为是不稳定的。

## **稳定和不稳定排序算法有什么特点？**

稳定排序算法的特点：

- 相同元素的相对位置不会改变，排序后仍然保持原始顺序。
- 适用于需要保持元素间相对顺序关系的场景，例如先按姓名排序，再稳定地按年龄排序，就能得到「年龄优先，同龄时按姓名」的结果。

不稳定排序算法的特点：

- 相同元素的相对位置可能会改变，排序后不保证原始顺序。
- 不保证相同关键字元素的原始顺序；如果业务需要保留这个顺序，通常应选稳定排序。稳定性本身并不能决定快慢，仍要比较具体算法和实现。

## 说说快排流程，时间复杂度

快速排序的流程如下：

- 从数组中选择一个基准元素（通常是数组中间位置的元素）。
- 将数组分成两部分，小于基准元素的放在左边，大于基准元素的放在右边。
- 递归地对左右两部分进行快速排序。

快速排序的时间复杂度为O(n log n)，其中n为数组的长度。最坏情况下时间复杂度为O(n^2)，发生在每次选择的基准元素都是最大或最小值时。平均情况下时间复杂度为O(n log n)，效率较高。

## 快排为什么时间复杂度最差是O（n^2）

主要是因为在每次划分时选择的基准元素不合适导致的。当每次选择的基准元素都是当前子数组中的最大或最小元素时，就会导致每次划分只能减少一个元素，而不是均匀地分成两部分，从而造成时间复杂度达到O(n^2)。

比如固定选择首尾元素作为基准时，已经有序的数组就容易出现这种情况；使用前面的单向扫描划分时，大量重复元素也可能导致退化。各轮划分的工作量为 `(n - 1) + (n - 2) + … + 1`，所以总时间复杂度是 O(n²)，递归栈也会达到 O(n)。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/data/c4fefd46_quicksort-recursion-balance.png)

随机选择基准、三数取中可以降低不均衡划分的风险，但不能保证消除 O(n²) 的最坏情况。大量重复值适合三路划分；如果要求最坏 O(n log n)，可以选择堆排序、归并排序，或者在递归过深时切换到堆排序的混合方案。

## 快排这么强，那冒泡排序还有必要吗？

冒泡排序在一些特定场景下仍然有其优势，比如：

- **实现简单**：适合讲解排序和处理很小的数据量。加上提前结束判断后，对已经有序的数据只需扫描一轮，时间复杂度是 O(n)。但「基本有序」不代表一定很快，比如最小值在数组末尾时，普通冒泡仍可能需要很多轮，不能笼统认为比快排快。
- 冒泡排序是**稳定**排序算法，相对于快速排序的不稳定性，在要求稳定性的场景（比如按多关键字排序时保留原有顺序）更合适。
- 空间复杂度更低：快速排序虽然也是原地排序，但递归调用需要 O(log n)（最坏 O(n)）的栈空间；而冒泡排序只需要 O(1) 额外空间。不过插入排序也能做到稳定、O(1) 额外空间，且对小规模或接近有序的数据通常更实用，不能只凭空间复杂度就优先选冒泡排序。

## 如果要对一个很大的数据集，进行排序，而没办法一次性在内存排序，这时候怎么办？

可以使用外部排序来解决，基本思路分为两个阶段。

> 部分排序阶段。

我们根据内存大小，将待排序的文件拆成多个部分，使得每个部分都是足以存入内存中的。然后选择合适的内排序算法，将多个文件部分排序，并输出到容量可以更大的外存临时文件中，每个临时文件都是有序排列的，我们将其称之为一个“顺段”。

在第一个阶段部分排序中，由于内存可以装下每个顺段的所有元素，可以使用**快速排序**，时间复杂度是O(nlogn)。

> 归并阶段

我们对前面的多个“顺段”进行合并，思想和归并排序其实是一样的。以 2 路归并为例，每次都将两个连续的顺段合并成一个更大的顺段。

因为内存限制，每次可能只能读入两个顺段的部分内容，所以我们需要一部分一部分读入，在内存里将可以确定顺序的部分排列，并输出到外存里的文件中，不断重复这个过程，直至两个顺段被完整遍历。这样经过多层的归并之后，最终会得到一个完整的顺序文件。

![](https://cdn.xiaolincoding.com/picgo/image-20240725233745307.png)

归并阶段有个非常大的时间消耗就是 IO，也就是输入输出。可以通过增加归并路数 k 来减少归并轮数，但要为每一路输入以及输出预留缓冲区。选出 k 路当前元素中的最小值，可以使用最小堆或者**败者树**。败者树负责高效选择下一项，减少归并轮数的是增加路数，两者不要混淆。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/data/8ac631b3_external-sort-buffered-merge.png)

败者树和胜者树是一对概念：胜者树的非终端结点存储的是每次比较中**胜利**的一方（左右孩子相比较，谁最小即为胜者），而**败者树的非终端结点存储的是比较中失败的一方**，真正的"胜者"会被传到上一层继续参加比较。比较过程中都是拿上一轮的胜者去参加下一轮比较，这样当某一路的数据发生变化时，只需要沿着从叶子到根的一条路径重新比较即可，每次更新只需要 O(log k) 次比较。胜者树和最小堆也能做到 O(log k)，败者树的优势主要在比较过程的常数开销，而不是复杂度等级不同。

![](https://cdn.xiaolincoding.com/picgo/image-20240725233754449.png)

现在有了败者树的加持，多路归并排序就可以比较高效地解决外部排序的问题了。

大致思路就是：

- 先用内排序算法（比如快速排序），尽可能多的加载源文件，将其变成 n 个有序顺段。
- 在内存有限的前提下每 k 个文件为一组，每次流式地从各个文件中读取一个单词，借助败者树选出字典序最低的一个，输出到文件中，这样就可以将 k 个顺段合并到一个顺段中了；反复执行这样的操作，直至所有顺段被归并到同一个顺段。

## 数组长度为N，找出最大的前K个值，怎么设计这个算法？时间复杂度是多少

常见的解决方案有几种：

先明确边界：K 必须在 `[0, N]` 内，K 为 0 时返回空数组；这里允许重复值占据多个名额，比如 `[5, 5, 3]` 的前两个最大值是 `[5, 5]`，如果要求不同的值，需要额外去重。还要区分「找出最大的 K 个值」和「把这 K 个值排好序」，后者会增加排序成本。下面的排序法和快速选择会修改原数组，最小堆方法不会；如果需要保留原数组，可以先复制，但还要计入复制时间和空间。

1. **排序法**：对整个数组进行升序排序，然后取最后 K 个元素。比如使用快速排序，时间复杂度是O(N log N)。不过如果K远小于N，这种方法可能效率不高，因为排序整个数组没有必要。代码实现如下：

```java
import java.util.Arrays;

public class TopKBySorting {
    public static int[] topK(int[] arr, int k) {
        if (arr == null || k < 0 || k > arr.length) {
            throw new IllegalArgumentException("Invalid array or k");
        }
        if (k == 0) return new int[0];
        Arrays.sort(arr);
        int n = arr.length;
        int[] result = new int[k];
        for (int i = 0; i < k; i++) {
            result[i] = arr[n - k + i];
        }
        return result;
    }

    public static void main(String[] args) {
        int[] arr = {3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5};
        int k = 3;
        int[] topK = topK(arr, k);
        for (int num : topK) {
            System.out.print(num + " ");
        }
    }
}
```

1. **堆（优先队列）**：使用一个最小堆，维护K个最大的元素。遍历数组，当堆的大小小于K时直接加入，否则比较当前元素和堆顶，如果更大就替换堆顶，并调整堆。扫描并维护堆的时间复杂度是 O(N log K)，K 为 1 时是 O(N)，额外空间是 O(K)。下面代码最后连续出堆，得到降序结果，这一步需要 O(K log K)。这种方法适合处理大数据流的情况，因为不需要一次性加载所有数据到内存。代码实现如下：

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/data/797b39c5_top-k-min-heap.png)

```java
import java.util.PriorityQueue;

public class TopKByMinHeap {
    public static int[] topK(int[] arr, int k) {
        if (arr == null || k < 0 || k > arr.length) {
            throw new IllegalArgumentException("Invalid array or k");
        }
        if (k == 0) return new int[0];
        PriorityQueue<Integer> minHeap = new PriorityQueue<>(k);
        for (int num : arr) {
            if (minHeap.size() < k) {
                minHeap.offer(num);
            } else if (num > minHeap.peek()) {
                minHeap.poll();
                minHeap.offer(num);
            }
        }
        int[] result = new int[k];
        for (int i = k - 1; i >= 0; i--) {
            result[i] = minHeap.poll();
        }
        return result;
    }

    public static void main(String[] args) {
        int[] arr = {3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5};
        int k = 3;
        int[] topK = topK(arr, k);
        for (int num : topK) {
            System.out.print(num + " ");
        }
    }
}
```

1. **快速选择算法**：基于快排的划分思想，找到升序情况下下标为 `N - K` 的位置，右侧的 K 个元素就是所需结果，但它们内部不保证有序。随机选基准时，选择过程的期望时间复杂度是 O(N)，最坏仍是 O(N²)。下面使用三路划分处理重复值，选择过程采用迭代，只需 O(1) 额外空间；复制结果需要 O(K) 空间。如果像下面代码一样继续把结果排序，总时间复杂度就是期望 O(N + K log K)，不能只写 O(N)。代码实现如下：

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/data/c76f3912_quickselect-three-way-partition.png)

```java
import java.util.Arrays;
import java.util.concurrent.ThreadLocalRandom;

public class TopKByQuickSelect {
    public static int[] topK(int[] arr, int k) {
        if (arr == null || k < 0 || k > arr.length) {
            throw new IllegalArgumentException("Invalid array or k");
        }
        if (k == 0) return new int[0];
        quickSelect(arr, 0, arr.length - 1, k);
        int[] result = Arrays.copyOfRange(arr, arr.length - k, arr.length);
        Arrays.sort(result);
        return result;
    }

    private static void quickSelect(int[] arr, int left, int right, int k) {
        int target = arr.length - k;
        while (left < right) {
            int pivot = arr[ThreadLocalRandom.current().nextInt(left, right + 1)];
            int lt = left, i = left, gt = right;
            // [left, lt) 小于 pivot，[lt, i) 等于 pivot，(gt, right] 大于 pivot
            while (i <= gt) {
                if (arr[i] < pivot) {
                    swap(arr, lt++, i++);
                } else if (arr[i] > pivot) {
                    swap(arr, i, gt--); // 换来的元素还没有判断，i 不前进
                } else {
                    i++;
                }
            }
            if (target < lt) right = lt - 1;
            else if (target > gt) left = gt + 1;
            else return; // target 落在等于 pivot 的区域
        }
    }

    private static void swap(int[] arr, int i, int j) {
        int temp = arr[i];
        arr[i] = arr[j];
        arr[j] = temp;
    }

    public static void main(String[] args) {
        int[] arr = {3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5};
        int k = 3;
        int[] topK = topK(arr, k);
        for (int num : topK) {
            System.out.print(num + " ");
        }
    }
}
```

具体怎么选，可以根据具体需求选择合适的方法：

- 如果 *K* 很小，推荐使用 **最小堆** 方法，其时间复杂度为 O(NlogK)。
- 如果数据能放入内存、允许修改原数组，并且只需要无序的 K 个最大值，可以使用 **快速选择**，期望时间复杂度为 O(N)。如果还要有序输出，则需要再考虑 O(K log K) 的排序时间。
- 如果对实现复杂度要求较低且 *K* 接近 *N*，可以直接使用 **排序法** ，时间复杂度为 O(NlogN)。
