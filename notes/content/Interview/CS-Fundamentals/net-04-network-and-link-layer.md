---
title: 计算机网络：网络层和链路层
date: 2026-10-04
lang: zh-cn
parent: Interview/CS-Fundamentals/
---

> 原文来源：[小林coding — 计算机网络面试题（网络层和链路层）](https://www.xiaolincoding.com/interview/network.html)

## IP 地址和 MAC 地址有什么区别？

**IP 地址主要负责跨网络的寻址和路由，MAC 地址主要用于当前链路上的帧传输。**

比如你访问一个外网服务器，IP 包的目标地址写的是服务器 IP，但从电脑发出的以太网帧，目标 MAC 通常写的是网关 MAC，不是远端服务器的 MAC。

路由器收到帧，取出 IP 包，根据路由表选择下一跳，再为下一段链路重新封装帧。因此，**MAC 地址会随着经过的链路变化；没有 NAT 等地址转换时，源和目的 IP 通常保持不变**，TTL 则逐跳减少。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/network/e43ddcf2_ip-mac-hop-by-hop.png)

MAC 也不是绝对不能修改，更不能拿它作为跨互联网识别用户身份的可靠依据。

## ARP 是什么？访问外网时查询谁的 MAC 地址？

ARP 用于在 IPv4 的本地链路上，**根据 IP 地址查询对应的 MAC 地址**。如果 ARP 缓存里没有记录，主机会广播询问「谁拥有这个 IP」，对应主机再回复自己的 MAC 地址。

访问同一子网的主机时，通常查询目标主机的 MAC；访问外网时，要先看路由表，通常把数据交给默认网关，查询的是**网关的 MAC**。

ARP 广播不会被普通路由器转发到整个互联网，所以你的电脑不会通过 ARP 直接查出百度服务器的 MAC。IPv6 则使用邻居发现机制，不使用 ARP。

## ICMP 是什么？ping 和 traceroute 的原理是什么？

ICMP 用于传递网络错误和控制信息，不使用 TCP、UDP 那样的端口。

- **ping**：通常发送 ICMP Echo Request，收到 Echo Reply 后估算往返时间和丢包情况。
- **traceroute**：从较小的 TTL 开始探测，逐步增加 TTL。路由器发现 TTL 耗尽，通常返回 ICMP Time Exceeded，借此观察经过哪些跳。不同实现可能用 UDP、ICMP 或 TCP 发送探测。

不过，路由器可能限制或不回应探测，所以 traceroute 出现星号不一定表示业务流量在那一跳被丢弃；ping 不通也不等于 TCP 服务一定不可用。

## NAT 是什么？为什么内网多个设备能共用一个公网 IP？

NAT 就是网络地址转换，家用路由器常见的是同时转换地址和端口，也叫 **NAPT/PAT**。

比如两台内网电脑都访问同一个网站，路由器可以把它们的源地址和端口改成同一个公网 IP 下的两个不同端口，并保存映射关系。服务器回包后，路由器再根据映射，把响应转回对应的内网电脑。

![](https://cdn.xiaolincoding.com/xiaolinnote/interview/images/network/e9c75092_nat-port-mapping.png)

所以，多个设备可以共用一个公网 IP，靠的不只是替换 IP，还要通过端口等信息区分会话。

这也解释了为什么**外部通常不能直接主动连接内网服务**：如果没有已有映射、端口转发或其他连通机制，路由器不知道该把请求交给哪台内网设备。
