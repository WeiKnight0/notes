---
title: Hello Agents 教材目录
date: 2026-12-06
lang: zh-cn
parent: AI/Agent/
---

本组笔记按 Hello-Agents 的五个部分、十六章组织。基础部分定义智能体与语言模型；构建部分依次介绍手写范式、低代码平台、现有框架和自建框架；高级部分在自建框架上增加记忆、上下文、协议、训练与评估；最后通过三个综合案例和毕业设计整合这些组件。

## 第一部分：智能体与语言模型基础

1. [第一章 初识智能体](agent-foundations.md)：智能体定义与分类，PEAS 任务环境，感知—思考—行动循环，首个旅行助手，人机协作与工作流。
2. [第二章 智能体发展史](agent-history.md)：物理符号系统假说、专家系统、SHRDLU，ELIZA，心智社会，从联结主义到强化学习和预训练。
3. [第三章 大语言模型基础](language-model-foundations.md)：N-gram、RNN、Transformer 与 Decoder-Only，提示与采样、分词、本地调用和模型选型，缩放法则与幻觉。

## 第二部分：构建你的大语言模型智能体

4. [第四章 智能体经典范式构建](classic-agent-patterns.md)：模型与工具准备，ReAct，Plan-and-Solve，Reflection，各自的执行过程与局限。
5. [第五章 基于低代码平台的智能体搭建](low-code-platforms.md)：Coze 每日 AI 简报，Dify 个人助手，FastGPT 智能投顾案例，n8n 邮件助手。
6. [第六章 框架开发实践](framework-practice.md)：AutoGen 软件开发团队，AgentScope 三国狼人杀，CAMEL 科普电子书，LangGraph 三步问答。
7. [第七章 构建你的 Agent 框架](agent-framework.md)：HelloAgents 架构与模型适配，Message、Config、Agent 接口，五种 Agent 实现，工具抽象与高级执行。

## 第三部分：高级知识扩展

8. [第八章 记忆与检索](03-retrieval-and-memory.md)：记忆生命周期与四种记忆，MemoryTool 和 MemoryManager，RAG、查询扩展与文档问答。
9. [第九章 上下文工程](02-context-engineering.md)：有效上下文与长程任务，ContextBuilder 的 GSSC 流水线，NoteTool、TerminalTool，代码库维护助手。
10. [第十章 智能体通信协议](agent-communication-protocols.md)：MCP、A2A、ANP 的对象与分工，客户端和工具接入，传输方式，自定义 MCP 服务器。
11. [第十一章 Agentic RL](agentic-rl.md)：训练全景，GSM8K 与奖励，准确率、长度与步骤奖励，LoRA 和 SFT，PPO 与 GRPO，评估、调优和完整训练流程。
12. [第十二章 智能体性能评估](05-evaluation-and-iteration.md)：评估对象与指标，BFCL 工具调用评估，GAIA 通用助手评估，AIME 生成数据质量评估。

## 第四部分：综合案例进阶

13. [第十三章 智能旅行助手](travel-assistant.md)：数据模型，四个 Agent 的分工，共享地图 MCP，前后端数据流，预算、编辑与导出。
14. [第十四章 自动化深度研究智能体](notes-research-project.md)：TODO 驱动研究，规划、总结和报告 Agent，搜索与笔记工具，服务调度与流式进度。
15. [第十五章 构建赛博小镇](cyber-town.md)：NPC 角色与记忆，批量背景对话，好感度，FastAPI 状态服务，Godot 场景与异步通信。

## 第五部分：毕业设计及未来展望

16. [第十六章 毕业设计](graduation-project.md)：选题与交付范围，环境及项目组织，文档与演示，验证和资源管理，开源提交，代码审查助手示例。

## 补充笔记

- [最小 Agent 与工具调用](01-agent-loop.md)：补充结构化工具请求、调用标识与执行循环，可在第一章实践或第七章接口设计时阅读。
- [工具扩展与 Agent Harness](04-tools-and-harness.md)：补充权限、沙箱、钩子和任务恢复，可在第七章工具系统之后阅读。

## 教材来源

- [Hello-Agents 在线教材](https://datawhalechina.github.io/hello-agents/#/)
- [官方目录](https://github.com/datawhalechina/hello-agents/blob/main/docs/_sidebar.md)

正文以教材主干为范围，安装命令、逐屏操作和完整项目代码保留在各章末尾的教材链接中。补充笔记单独列出，不替代教材章节。
