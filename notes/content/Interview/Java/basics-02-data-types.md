---
title: Java 基础：数据类型
date: 2026-10-04
lang: zh-cn
parent: Interview/Java/
---

> 原文来源：[小林coding — Java 基础面试题（数据类型）](https://www.xiaolincoding.com/interview/java.html)

## 八种基本的数据类型

Java支持数据类型分为两类： 基本数据类型和引用数据类型。

基本数据类型共有8种，可以分为三类：

- 数值型：整数类型（byte、short、int、long）和浮点类型（float、double）
- 字符型：char
- 布尔型：boolean

![](https://cdn.xiaolincoding.com/picgo/1715930632378-7f03a5ae-3364-41d4-88a8-428997d543dd.png)

8种基本数据类型的默认值、位数、取值范围，如下表所示：

| 数据类型 | 占用大小（字节） | 位数 | 取值范围 | 默认值 | 描述 |
| --- | --- | --- | --- | --- | --- |
| `byte` | 1 | 8 | -128（-2^7） 到 127（2^7 - 1） | 0 | 是最小的整数类型，适合用于节省内存，例如在处理文件或网络流时存储小范围整数数据。 |
| `short` | 2 | 16 | -32768（-2^15） 到 32767（2^15 - 1） | 0 | 较少使用，通常用于在需要节省内存且数值范围在该区间的场景。 |
| `int` | 4 | 32 | -2147483648（-2^31） 到 2147483647（2^31 - 1） | 0 | 最常用的整数类型，可满足大多数日常编程中整数计算的需求。 |
| `long` | 8 | 64 | -9223372036854775808（-2^63） 到 9223372036854775807（2^63 - 1） | 0L | 用于表示非常大的整数，当 `int` 类型无法满足需求时使用，定义时数值后需加 `L` 或 `l`。 |
| `float` | 4 | 32 | -3.4028235E38 到 3.4028235E38 | 0.0f | 单精度浮点数，用于表示小数，精度相对较低，定义时数值后需加 `F` 或 `f`。 |
| `double` | 8 | 64 | -1.7976931348623157E308 到 1.7976931348623157E308 | 0.0d | 双精度浮点数，精度比 `float` 高，是 Java 中表示小数的默认类型。 |
| `char` | 2 | 16 | '\u0000'（0） 到 '\uffff'（65535） | '\u0000' | 用于表示单个字符，采用 Unicode 编码，可表示各种语言的字符。 |
| `boolean` | 无明确字节大小（理论上 1 位） | 无明确位数 | `true` 或 `false` | `false` | 用于逻辑判断，只有两个取值，常用于条件判断和循环控制等逻辑场景。 |

Float 和 Double 的最大值都是以科学记数法的形式输出的，结尾的"E+数字"表示 E 之前的数字要乘以 10 的多少倍。比如 3.14E3 就是 3.14×1000=3140，3.14E-3 就是 3.14/1000=0.00314。注意：`Float.MIN_VALUE` / `Double.MIN_VALUE` 表示的是**最小正非零值**（如 `1.4E-45`），并不是负的最小值；浮点类型的最小负值是 `-MAX_VALUE`。

注意一下几点：

- Java八种基本数据类型的字节数：1字节(byte、boolean)、 2字节(short、char)、4字节(int、float)、8字节(long、double)
- 浮点数的默认类型为double（如果需要声明一个常量为float型，则必须要在末尾加上f或F）
- 整数的默认类型为int（声明Long型在末尾加上l或者L）
- 八种基本数据类型的包装类：除了char的是Character、int类型的是Integer，其他都是首字母大写
- char类型是无符号的，不能为负，所以是0开始的

## int和long是多少位，多少字节的？

- `int`类型是 32 位（bit），占 4 个字节（byte），int 是有符号整数类型，其取值范围是从 -2^31 到 2^31-1 。例如，在一个简单的计数器程序中，如果使用`int`类型来存储计数值，它可以表示的最大正数是 2,147,483,647。如果计数值超过这个范围，就会发生溢出，导致结果不符合预期。
- `long`类型是 64 位，占 8 个字节，`long`类型也是有符号整数类型，它的取值范围是从 -2^63 到  2^63 -1 ，在处理较大的整数数值时，如果`int`类型的取值范围不够，就需要使用`long`类型。例如，在一个文件传输程序中，文件的大小可能会很大，使用`int`类型可能无法准确表示，而`long`类型就可以很好地处理这种情况。

## long和int可以互转吗 ？

可以的，Java中的`long`和`int`可以相互转换。由于`long`类型的范围比`int`类型大，因此将`int`转换为`long`是安全的，而将`long`转换为`int`可能会导致数据丢失或溢出。

将`int`转换为`long`可以通过直接赋值或强制类型转换来实现。例如：

```
int intValue = 10;
long longValue = intValue; // 自动转换，安全的
```

将`long`转换为`int`需要使用强制类型转换，但需要注意潜在的数据丢失或溢出问题。

![](https://cdn.xiaolincoding.com/picgo/image-20240726003850183.png)

例如：

```
long longValue = 100L;
int intValue = (int) longValue; // 强制类型转换，可能会有数据丢失或溢出
```

在将`long`转换为`int`时，如果`longValue`的值超出了`int`类型的范围，转换结果将是截断后的低位部分。因此，在进行转换之前，建议先检查`longValue`的值是否在`int`类型的范围内，以避免数据丢失或溢出的问题。

## 数据类型转换方式你知道哪些？

- 自动类型转换（隐式转换）：当目标类型的范围大于源类型时，Java会自动将源类型转换为目标类型，不需要显式的类型转换。例如，将`int`转换为`long`、将`float`转换为`double`等。
- 强制类型转换（显式转换）：当目标类型的范围小于源类型时，需要使用强制类型转换将源类型转换为目标类型。这可能导致数据丢失或溢出。例如，将`long`转换为`int`、将`double`转换为`int`等。语法为：目标类型 变量名 = (目标类型) 源类型。
- 字符串转换：Java提供了将字符串表示的数据转换为其他类型数据的方法。例如，将字符串转换为整型`int`，可以使用`Integer.parseInt()`方法；将字符串转换为浮点型`double`，可以使用`Double.parseDouble()`方法等。
- 数值之间的转换：Java提供了一些数值类型之间的转换方法，如将整型转换为字符型、将字符型转换为整型等。这些转换方式可以通过类型的包装类来实现，例如`Character`类、`Integer`类等提供了相应的转换方法。

## 类型互转会出现什么问题吗？

> 基本数据类型转换的问题

当把小范围数据类型赋值给大范围数据类型时，Java 会自动进行类型转换，这种转换一般是安全的。

```
int num = 100;
long bigNum = num; // 自动将int转换为long
```

但是大范围数据类型赋值给小范围数据类型时，会发生数据数据溢出或者精度损失的问题。

- 数据溢出：如果大范围数据类型赋值给小范围数据类型时，当目标类型无法容纳原数据时，就会发生数据溢出。比如下面，byte 类型的取值范围是 - 128 到 127。300 的二进制表示为`00000001 00101100`，强制转换为 byte 类型时，会丢弃高位字节，只保留低位的 8 位`00101100`，其十进制值为 44。

```
int largeNum = 300;
byte b = (byte) largeNum; // b的值为44
```

- 精度损失：在进行浮点数类型的转换时，可能会发生精度损失。由于浮点数的表示方式不同，将一个单精度浮点数(`float`)转换为双精度浮点数(`double`)时，精度可能会损失，如果 double 转换为 int 也会发生精度损失的问题，如下：

```
double d = 3.14;
int i = (int) d; // i的值为3，小数部分0.14被舍弃
```

> 对象引用转换的问题

向上转型是自动进行的，而且是安全的，如下：

```
class Animal {}
class Dog extends Animal {}

Dog dog = new Dog();
Animal animal = dog; // 自动向上转型
```

但是向下转型需要手动进行，并且存在风险。如果父类对象实际上并不是目标子类的实例，在转型时就会抛出异常：

```
Animal animal = new Animal();
Dog dog = (Dog) animal; // 运行时抛出ClassCastException
```

原因是Java 的对象在运行时会记录其真实类型，当进行向下转型时，Java 会检查对象的实际类型是否与目标类型兼容。如果不兼容，就会抛出`ClassCastException`。

解决方式是需要使用 `instanceof` 检查：

```
if (animal instanceof Dog) {
    Dog dog = (Dog) animal; // 只有确认animal是Dog的实例时才进行转型
}
```

## 为什么用bigDecimal 不用double ？

**对于金额这类要求十进制计算准确的场景，一般使用BigDecimal，因为double不能精确表示很多十进制小数。**

double使用二进制浮点数表示数值。就像十进制无法用有限位数准确表示1/3一样，二进制也无法用有限位数准确表示0.1、0.2这些数，只能保存它们的近似值，计算时就可能出现误差。

```java
System.out.println(0.1 + 0.2); // 0.30000000000000004

BigDecimal a = new BigDecimal("0.1");
BigDecimal b = new BigDecimal("0.2");
System.out.println(a.add(b)); // 0.3
```

![为什么 0.1 + 0.2 不等于 0.3？](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/java/8ebf2995_decimal-precision.png)

BigDecimal可以理解为用一个任意精度整数和一个scale来表示十进制数，比如1.23可以表示为123乘以10的-2次方。这样可以准确保存十进制数值，并按指定规则进行运算。

不过，用BigDecimal也有几个需要注意的地方：

> 创建对象时避免直接传double

`new BigDecimal(0.1)`会把double已经存在的近似值转换成BigDecimal，不能得到我们想要的精确十进制0.1。一般使用字符串构造；如果数据本来就是double，可以使用BigDecimal.valueOf，它会通过double的字符串表示来构造。

```java
BigDecimal price = new BigDecimal("0.1");
BigDecimal value = BigDecimal.valueOf(0.1);
```

但valueOf不能修复之前浮点运算产生的误差，比如先算`0.1 + 0.2`再传进去，得到的仍然是0.30000000000000004。所以金额最好从输入和存储环节就使用明确的十进制表示。

> 除法需要考虑舍入规则

BigDecimal并不代表所有计算都能得到有限位数的精确结果。比如1除以3，如果要求精确结果，又没有指定舍入规则，就会抛出ArithmeticException。

```java
BigDecimal result = BigDecimal.ONE.divide(
    new BigDecimal("3"), 2, RoundingMode.HALF_UP
);
System.out.println(result); // 0.33，保留两位小数，按HALF_UP舍入
```

保留几位小数、采用哪种舍入规则，需要根据业务约定，不能随便设置。

> 比较数值时区分equals和compareTo

equals会同时比较数值和scale，而compareTo只比较数值大小：

```java
BigDecimal x = new BigDecimal("1.0");
BigDecimal y = new BigDecimal("1.00");

System.out.println(x.equals(y));       // false，scale不同
System.out.println(x.compareTo(y));   // 0，数值相等
```

所以，如果只是判断金额数值是否相等，一般使用`compareTo(...) == 0`。另外，BigDecimal是不可变对象，add、subtract等方法返回的是计算结果，需要接住返回值。

double也不是不能用，它适合允许一定误差的浮点计算。是否使用BigDecimal，主要看业务对精度和舍入的要求。

## 装箱和拆箱是什么？

装箱（Boxing）和拆箱（Unboxing）是将基本数据类型和对应的包装类之间进行转换的过程。

```
Integer i = 10;  //装箱
int n = i;   //拆箱
```

自动装箱主要发生在两种情况，一种是赋值时，另一种是在方法调用的时候。

> 赋值时

这是最常见的一种情况，在Java 1.5以前我们需要手动地进行转换才行，而现在所有的转换都是由编译器来完成。

```
//before autoboxing
Integer iObject = Integer.valueOf(3);
int iPrimitive = iObject.intValue();

//after java5
Integer iObject = 3; //autoboxing - primitive to wrapper conversion
int iPrimitive = iObject; //unboxing - object to primitive conversion
```

> 方法调用时

当我们在方法调用时，我们可以传入原始数据值或者对象，同样编译器会帮我们进行转换。

```java
public static Integer show(Integer iParam){
   System.out.println("autoboxing example - method invocation i: " + iParam);
   return iParam;
}

//autoboxing and unboxing in method invocation
show(3); //autoboxing
int result = show(3); //unboxing because return type of method is Integer
```

show方法接受Integer对象作为参数，当调用`show(3)`时，会将int值转换成对应的Integer对象，这就是所谓的自动装箱，show方法返回Integer对象，而`int result = show(3);`中result为int类型，所以这时候发生自动拆箱操作，将show方法的返回的Integer对象转换成int值。

> 自动装箱的弊端

自动装箱有一个问题，那就是在一个循环中进行自动装箱操作的情况，如下面的例子就会创建多余的对象，影响程序的性能。

```java
Integer sum = 0; for(int i=1000; i<5000; i++){   sum+=i; } 
```

上面的代码`sum+=i`可以看成`sum = sum + i`，但是`+`这个操作符不适用于Integer对象，首先sum进行自动拆箱操作，进行数值相加操作，最后发生自动装箱操作转换成Integer对象。其内部变化如下

```java
int result = sum.intValue() + i; Integer sum = Integer.valueOf(result); 
```

由于我们这里声明的 sum 为 Integer 类型，自动装箱实际上由编译器替换为 `Integer.valueOf(...)` 调用，命中 `IntegerCache`（默认 -128~127）时会复用缓存对象，但本例中循环值都已超出缓存范围，因此会创建将近 4000 个 Integer 对象，降低程序性能并加重 GC 负担。因此在编程时需要注意：正确声明变量类型，避免因为自动装箱引起的性能问题（另外，`new Integer(int)` 自 JDK 9 起已被 `@Deprecated`，应统一使用 `Integer.valueOf(int)` 或直接自动装箱）。

## Java为什么要有Integer？

Integer是int类型的包装类，就是把一个int值包装成对象。**它最主要的作用，是让整数也能用在需要对象的地方。**

> 泛型和集合中的应用

Java中的泛型类型参数不能直接使用基本数据类型，比如不能写`List<int>`，但可以写`List<Integer>`。所以，当我们想把整数放进ArrayList、HashMap这些集合里时，就需要用到Integer。

```java
List<Integer> list = new ArrayList<>();
list.add(10); // 自动装箱，相当于Integer.valueOf(10)

int num = list.get(0); // 自动拆箱，相当于调用intValue()
```

这里虽然写的是`list.add(10)`，看起来直接把int放进了集合，但编译器实际上会帮我们完成装箱，集合中保存的仍然是Integer对象。

> 表示没有值的情况

Integer还有一个作用，就是可以用`null`表示“没有值”，而int不能。

比如一个用户的年龄还没有填写，如果用int存储，单靠一个0，就很难区分“没有填写”和“年龄就是0”；如果用Integer，就可以用`null`表示没有填写。

不过，**Integer为null时不能自动拆箱，否则会抛出NullPointerException**。

```java
Integer age = null;
int num = age; // 自动拆箱时抛出NullPointerException
```

> 提供处理整数的方法

Integer还提供了很多处理整数的工具方法，比如字符串转整数、整数转字符串、进制转换等。

```java
int num = Integer.parseInt("123");       // 字符串转int
String str = Integer.toString(123);      // int转字符串
String hex = Integer.toHexString(255);   // 转十六进制，结果为"ff"
```

注意，这些是静态方法，**调用它们不需要先创建Integer对象**。比如int转String，直接用`Integer.toString(123)`或者`String.valueOf(123)`就可以了。

所以，Integer主要是为了适配集合、泛型这些需要引用类型的场景，以及表达空值。如果只是普通的数值计算、循环计数，一般优先使用int，避免不必要的装箱和拆箱。

## Integer相比int有什么优点？

int是Java中的原始数据类型，而Integer是int的包装类。

Integer和 int 的区别：

- 基本类型和引用类型：首先，int是一种基本数据类型，而Integer是一种引用类型。基本数据类型是Java中最基本的数据类型，它们是预定义的，不需要实例化就可以使用。而引用类型则需要通过实例化对象来使用。这意味着，使用int来存储一个整数时，不需要任何额外的内存分配，而使用Integer时，必须为对象分配内存。在性能方面，基本数据类型的操作通常比相应的引用类型快。
- 自动装箱和拆箱：其次，Integer作为int的包装类，它可以实现自动装箱和拆箱。自动装箱是指将基本类型转化为相应的包装类类型，而自动拆箱则是将包装类类型转化为相应的基本类型。这使得Java程序员更加方便地进行数据类型转换。例如，当我们需要将int类型的值赋给Integer变量时，Java可以自动地将int类型转换为Integer类型。同样地，当我们需要将Integer类型的值赋给int变量时，Java可以自动地将Integer类型转换为int类型。
- 空指针异常：另外，int 变量默认值为 0，而 Integer 作为引用类型默认值为 null。如果对一个值为 null 的 Integer（如未显式赋值的成员变量）执行自动拆箱操作，就会抛出空指针异常，因为 null 无法被拆箱为基本类型。

## 那为什么还要保留int类型？

包装类是引用类型，对象的引用和对象本身是分开存储的，而对于基本类型数据，变量对应的内存块直接存储数据本身。

因此，基本类型数据在读写效率方面，要比包装类高效。除此之外，在64位JVM上，在开启引用压缩的情况下，一个Integer对象占用16个字节的内存空间，而一个int类型数据只占用4字节的内存空间，前者对空间的占用是后者的4倍。

也就是说，不管是读写效率，还是存储效率，基本类型都比包装类高效。

## 说一下 integer的缓存

Integer内部有一个IntegerCache，用来缓存一部分常用整数对应的Integer对象。**当我们通过Integer.valueOf创建这些数值的对象时，会直接复用缓存，而不是每次都创建新对象。**

Integer.valueOf至少会缓存-128到127。HotSpot默认的缓存范围也是-128到127，缓存上限可以通过JVM参数调整，所以不能把所有超出这个范围的值都当成一定不缓存。

自动装箱会调用Integer.valueOf，所以也会用到缓存：

```java
Integer a = 127;
Integer b = 127;
System.out.println(a == b); // true，复用了同一个缓存对象

Integer c = 128;
Integer d = 128;
System.out.println(c == d); // 默认缓存范围下为false
System.out.println(c.equals(d)); // true，比较的是整数值
```

![Integer 缓存：值相同，对象未必相同](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/java/6cf9032f_integer-cache-identity.png)

这里的关键是，**两个Integer用==比较时，比较的是不是同一个对象，而不是数值是否相等**。缓存只是让一部分相同数值恰好指向了同一个对象，不能因此认为Integer可以统一用==比较数值。

如果显式使用`new Integer(...)`，则会创建新对象，不会复用IntegerCache。这个构造方法从Java 9开始已经被标记为过时，正常使用Integer.valueOf或者自动装箱即可。

还有一个容易混淆的情况，就是Integer和int比较：

```java
Integer num = 128;
System.out.println(num == 128); // true，num先拆箱，再比较int值
```

不过，如果num是null，这个比较就会在自动拆箱时抛出NullPointerException。实际开发中，比较两个Integer的数值一般使用equals，需要兼容null时可以使用Objects.equals。

Integer缓存的目的主要是减少常用小整数的重复对象分配，节省内存，不能把它当作业务代码判断数值相等的依据。
