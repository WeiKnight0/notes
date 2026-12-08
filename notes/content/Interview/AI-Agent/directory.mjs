export default {
  "route": "Interview/AI-Agent",
  "title": "AI Agent 与大模型",
  "date": "2026-10-13",
  "label": "AI AGENT & LLM",
  "description": "Agent、RAG、LLM 工具调用、大模型工程、LangChain 与 AI 编程面试题整理（来源：小林面试笔记）。",
  "groups": [
    {
      "id": "Agent",
      "title": "Agent 面试题",
      "entries": [
        {
          "title": "1. 什么是 Agent？与大模型有什么本质不同？",
          "route": "Interview/AI-Agent/agent-01-1_whatisagent"
        },
        {
          "title": "2. Agent 的基本架构由哪些核心组件构成？",
          "route": "Interview/AI-Agent/agent-02-2_components"
        },
        {
          "title": "3. Workflow，Agent，Tools 这三个的概念和区别介绍一下？",
          "route": "Interview/AI-Agent/agent-03-3_workflow_tools"
        },
        {
          "title": "4. 了解哪些其他的 Agent 设计范式？Agent 和 Workflow的区别是什么？",
          "route": "Interview/AI-Agent/agent-04-4_patterns"
        },
        {
          "title": "5. Agent 推理模式有哪些？ReAct 是啥？具体是怎么实现的？",
          "route": "Interview/AI-Agent/agent-05-5_react"
        },
        {
          "title": "6. ReAct、Plan-and-Execute、Reflection 三种范式有什么核心区别？实际项目中该如何选型？",
          "route": "Interview/AI-Agent/agent-06-6_three_patterns"
        },
        {
          "title": "7. 复杂任务怎么做的任务拆分？为什么要拆分？效果如何提升？",
          "route": "Interview/AI-Agent/agent-07-7_tasksplit"
        },
        {
          "title": "8. 请你介绍一下 AI Agent 的记忆机制，并说明在实际开发中应该如何设计记忆模块？",
          "route": "Interview/AI-Agent/agent-08-8_memory"
        },
        {
          "title": "9. Agent 的长短期记忆系统怎么做的？记忆是怎么存的？粒度是多少？怎么用的？",
          "route": "Interview/AI-Agent/agent-09-9_memory_storage"
        },
        {
          "title": "10. 什么是 Multi-Agent？",
          "route": "Interview/AI-Agent/agent-10-10_multiagent"
        },
        {
          "title": "11. 说说 Single-Agent 和 Multi-Agent 的设计方案？",
          "route": "Interview/AI-Agent/agent-11-11_single_multi"
        },
        {
          "title": "12. Agent 记忆压缩通常有哪些方法？",
          "route": "Interview/AI-Agent/agent-12-12_memcompress"
        },
        {
          "title": "13. 在工程实践中，为什么有时候选择「手搓」Agent，而不是直接用成熟框架？",
          "route": "Interview/AI-Agent/agent-13-13_handcode"
        },
        {
          "title": "14. 如何赋予 LLM 规划能力？",
          "route": "Interview/AI-Agent/agent-14-14_planning"
        },
        {
          "title": "15. 讲讲 Agent 的反思机制？为什么要用反思？具体怎么实现？",
          "route": "Interview/AI-Agent/agent-15-15_reflection"
        },
        {
          "title": "16. 如何设计多 Agent 的协作与动态切换机制？",
          "route": "Interview/AI-Agent/agent-16-16_collab"
        },
        {
          "title": "17. Agent 的上下文工程怎么设计？",
          "route": "Interview/AI-Agent/agent-17-17_context_engineering"
        },
        {
          "title": "18. Agent 的多轮对话状态如何管理？如何防止跑偏并支持中断恢复？",
          "route": "Interview/AI-Agent/agent-18-18_session_state"
        },
        {
          "title": "19. 如何评估一个 Agent 的效果？评测集和指标怎么设计？",
          "route": "Interview/AI-Agent/agent-19-19_evaluation"
        },
        {
          "title": "20. Agent 为什么会出现路径震荡、重复调用和死循环？怎么检测和治理？",
          "route": "Interview/AI-Agent/agent-20-20_loop_stability"
        },
        {
          "title": "21. 线上 Agent 延迟明显升高时，如何通过 Trace 定位和优化？",
          "route": "Interview/AI-Agent/agent-21-21_agent_latency_trace"
        },
        {
          "title": "22. Multi-Agent 系统如何处理子 Agent 超时、失联和并发修改冲突？",
          "route": "Interview/AI-Agent/agent-22-22_multi_agent_resilience"
        },
        {
          "title": "23. Agent 的「任务幻觉」是什么？如何避免没有执行工具却声称任务已经完成？",
          "route": "Interview/AI-Agent/agent-23-23_task_hallucination"
        },
        {
          "title": "24. 大模型或 Agent 连接数据库时，如何防止越权、敏感数据泄漏和查询幻觉？",
          "route": "Interview/AI-Agent/agent-24-24_database_security"
        },
        {
          "title": "25. Agent Harness 是什么？",
          "route": "Interview/AI-Agent/agent-25-25_harness"
        },
        {
          "title": "26. 如何设计一个完整的 Agent Harness？",
          "route": "Interview/AI-Agent/agent-26-26_harness_design"
        },
        {
          "title": "27. Agent 的自进化机制如何实现？",
          "route": "Interview/AI-Agent/agent-27-27_self_evolution"
        },
        {
          "title": "28. Agent 应该在什么情况下请求人工确认？",
          "route": "Interview/AI-Agent/agent-28-28_human_confirmation"
        },
        {
          "title": "29. Agent 的上下文压缩阈值应该如何确定？",
          "route": "Interview/AI-Agent/agent-29-29_context_compression_threshold"
        },
        {
          "title": "30. 相同输入为什么会得到不同的 Agent 执行结果？",
          "route": "Interview/AI-Agent/agent-30-30_execution_variance"
        }
      ]
    },
    {
      "id": "RAG",
      "title": "RAG 面试题",
      "entries": [
        {
          "title": "1. 什么是 RAG？详细描述一个完整 RAG 系统的详细工作流程？",
          "route": "Interview/AI-Agent/rag-01-1_whatisrag"
        },
        {
          "title": "2. 大模型的 RAG 主要用来解决什么问题？",
          "route": "Interview/AI-Agent/rag-02-2_rag_problems"
        },
        {
          "title": "3. 相比直接微调 LLM，RAG 解决了什么问题？微调和 RAG 各自的优劣势是什么？",
          "route": "Interview/AI-Agent/rag-03-3_rag_vs_finetune"
        },
        {
          "title": "4. RAG 中的文档是怎么存的？粒度是多大？详细说说文档切割（Chunking）策略？",
          "route": "Interview/AI-Agent/rag-04-4_chunking"
        },
        {
          "title": "5. 怎么规避语义被切割掉的问题？",
          "route": "Interview/AI-Agent/rag-05-5_semantic_cuts"
        },
        {
          "title": "6. 在 RAG 中 Embedding 究竟是什么？如何选择和评估一个 Embedding 模型？",
          "route": "Interview/AI-Agent/rag-06-6_embedding"
        },
        {
          "title": "7. Embedding 有哪几种算法你了解过吗？",
          "route": "Interview/AI-Agent/rag-07-7_embedding_algos"
        },
        {
          "title": "8. 什么是向量数据库？有没有做过向量数据库的对比选型？",
          "route": "Interview/AI-Agent/rag-08-8_vectordb"
        },
        {
          "title": "9. 讲讲你用的向量数据库？数据量级是多大？性能如何？遇到过性能瓶颈吗？",
          "route": "Interview/AI-Agent/rag-09-9_vectordb_practice"
        },
        {
          "title": "10. 你使用 RAG 给大模型一个输入，系统是怎样的工作流程？",
          "route": "Interview/AI-Agent/rag-10-10_online_workflow"
        },
        {
          "title": "11. 请你介绍一下向量检索和关键词检索的区别？",
          "route": "Interview/AI-Agent/rag-11-11_retrieval_types"
        },
        {
          "title": "12. 如何润色用户的 Query（Query Rewrite）？目的是什么？",
          "route": "Interview/AI-Agent/rag-12-12_query_rewrite"
        },
        {
          "title": "13. 什么是多路召回？具体怎么做？",
          "route": "Interview/AI-Agent/rag-13-13_multi_retrieval"
        },
        {
          "title": "14. RAG 检索优化策略有哪些？",
          "route": "Interview/AI-Agent/rag-14-14_retrieval_opt"
        },
        {
          "title": "15. 了解哪些更复杂的 RAG 范式？",
          "route": "Interview/AI-Agent/rag-15-15_advanced_paradigms"
        },
        {
          "title": "16. 在什么场景下，你会选择使用图数据库来增强传统的向量检索？",
          "route": "Interview/AI-Agent/rag-16-16_graph_db"
        },
        {
          "title": "17. 如何规避 RAG 系统中大模型的幻觉？",
          "route": "Interview/AI-Agent/rag-17-17_hallucination"
        },
        {
          "title": "18. 怎么量化你的 RAG 效果？",
          "route": "Interview/AI-Agent/rag-18-18_evaluation"
        },
        {
          "title": "19. RAG 知识库如何实现动态与持续更新？",
          "route": "Interview/AI-Agent/rag-19-19_dynamic_update"
        },
        {
          "title": "20. 在实际落地中，你觉得 RAG 最难的地方是哪里？",
          "route": "Interview/AI-Agent/rag-20-20_hardest_parts"
        },
        {
          "title": "21. 不同来源的文档发生知识冲突时，RAG 应该信谁？",
          "route": "Interview/AI-Agent/rag-21-21_knowledge_conflict"
        },
        {
          "title": "22. 上下文窗口很大时为什么还需要 RAG？",
          "route": "Interview/AI-Agent/rag-22-22_rag_long_context"
        },
        {
          "title": "23. RAG 与 Agent 自主文件检索应该如何选型？",
          "route": "Interview/AI-Agent/rag-23-23_rag_vs_file_search"
        }
      ]
    },
    {
      "id": "LLM工具调用",
      "title": "LLM 工具调用面试题",
      "entries": [
        {
          "title": "1. 什么是 Function Calling ？原理是什么？",
          "route": "Interview/AI-Agent/tools-01-1_function_calling"
        },
        {
          "title": "2. LLM 是如何学会调用外部工具的？",
          "route": "Interview/AI-Agent/tools-02-2_llm_tool_learning"
        },
        {
          "title": "3. 大模型的 Function Call 能力是怎么训练出来的？",
          "route": "Interview/AI-Agent/tools-03-3_fc_training"
        },
        {
          "title": "4. 什么是 MCP（模型上下文协议）？讲讲它的核心内容？",
          "route": "Interview/AI-Agent/tools-04-4_what_is_mcp"
        },
        {
          "title": "5. MCP 由哪几部分组成？",
          "route": "Interview/AI-Agent/tools-05-5_mcp_components"
        },
        {
          "title": "6. MCP 和 Function Calling 有什么区别？有没有实际跑过 MCP？",
          "route": "Interview/AI-Agent/tools-06-6_mcp_vs_fc"
        },
        {
          "title": "7. Function Calling 也属于工具调用，请问什么场景下使用 Function Calling，什么场景下使用 MCP？",
          "route": "Interview/AI-Agent/tools-07-7_fc_vs_mcp_usage"
        },
        {
          "title": "8. 为什么有些特定的推理模型不支持 MCP 协议？",
          "route": "Interview/AI-Agent/tools-08-8_reasoning_no_mcp"
        },
        {
          "title": "9. Skill 是什么？",
          "route": "Interview/AI-Agent/tools-09-9_skill"
        },
        {
          "title": "10. MCP 和 Agent Skill 的区别是什么？",
          "route": "Interview/AI-Agent/tools-10-10_mcp_vs_skill"
        },
        {
          "title": "11. Function Calling、Skill、MCP 这三个有什么区别？",
          "route": "Interview/AI-Agent/tools-11-11_fc_skill_mcp"
        },
        {
          "title": "12. 什么是 A2A 协议？它和 MCP 协议的区别是什么？",
          "route": "Interview/AI-Agent/tools-12-12_a2a_protocol"
        },
        {
          "title": "13. MCP 协议通常采用什么通信方式？",
          "route": "Interview/AI-Agent/tools-13-13_mcp_transport"
        },
        {
          "title": "14. 说说 WebSocket 和 SSE 通信的区别及局限性？",
          "route": "Interview/AI-Agent/tools-14-14_sse_vs_websocket"
        },
        {
          "title": "15. 为什么要用 WebRTC 协议？它和 WebSocket（WS）在 AI 对话流中的核心差异是什么？",
          "route": "Interview/AI-Agent/tools-15-15_webrtc_vs_ws"
        },
        {
          "title": "16. 有没有用过大模型的网关框架？网关层解决了什么问题？",
          "route": "Interview/AI-Agent/tools-16-16_llm_gateway"
        },
        {
          "title": "17. 工具很多时，Agent 如何做 Tool Routing，减少 Token 并避免选错工具？",
          "route": "Interview/AI-Agent/tools-17-17_tool_routing"
        },
        {
          "title": "18. 工具调用格式非法、参数错误、超时或失败时，Agent 如何容错？",
          "route": "Interview/AI-Agent/tools-18-18_tool_reliability"
        },
        {
          "title": "19. 为什么要把 Agent 的工具执行流程封装成 CLI？",
          "route": "Interview/AI-Agent/tools-19-19_cli_packaging"
        },
        {
          "title": "20. Agent 接入工具时应该如何选择 CLI 或 MCP？",
          "route": "Interview/AI-Agent/tools-20-20_cli_vs_mcp"
        },
        {
          "title": "21. Agent 的代码执行沙箱应该如何设计？",
          "route": "Interview/AI-Agent/tools-21-21_execution_sandbox"
        },
        {
          "title": "22. Agent 的 Skill 加载机制是如何实现的？",
          "route": "Interview/AI-Agent/tools-22-22_skill_loading"
        }
      ]
    },
    {
      "id": "大模型工程",
      "title": "大模型工程面试题",
      "entries": [
        {
          "title": "1. 什么是大语言模型？和传统 NLP 模型有什么区别？",
          "route": "Interview/AI-Agent/llm-01-what_is_llm"
        },
        {
          "title": "2. 讲讲 Transformer 架构基本原理？Encoder 和 Decoder 是什么？",
          "route": "Interview/AI-Agent/llm-02-transformer_architecture"
        },
        {
          "title": "3. 多头注意力（MHA）有哪些局限？MQA、GQA、Flash Attention 怎么解决？",
          "route": "Interview/AI-Agent/llm-03-mha_mqa_gqa_flash_attention"
        },
        {
          "title": "4. 大模型的位置编码是干什么用的？sin/cos、RoPE、ALiBi 有什么区别？",
          "route": "Interview/AI-Agent/llm-04-position_encoding"
        },
        {
          "title": "5. 什么是大模型项目的分词器？原理是什么？",
          "route": "Interview/AI-Agent/llm-05-tokenizer"
        },
        {
          "title": "6. 大模型是怎么训练出来的？",
          "route": "Interview/AI-Agent/llm-06-llm_training"
        },
        {
          "title": "7. 什么是 Scaling Law？大模型的「涌现能力」是怎么回事？",
          "route": "Interview/AI-Agent/llm-07-scaling_law_emergence"
        },
        {
          "title": "8. 大模型微调的方案有哪些？",
          "route": "Interview/AI-Agent/llm-08-finetuning"
        },
        {
          "title": "9. 请讲一下 LoRA 技术，除了减少参数量，它还有哪些优点？",
          "route": "Interview/AI-Agent/llm-09-lora"
        },
        {
          "title": "10. SFT 之后还有哪些 Post-Training？RLHF、DPO、GRPO、拒绝采样什么关系？",
          "route": "Interview/AI-Agent/llm-10-post_training"
        },
        {
          "title": "11. 大模型的 DPO 和 PPO 的区别是什么？",
          "route": "Interview/AI-Agent/llm-11-dpo_vs_ppo"
        },
        {
          "title": "12. 大模型生成文本时的解码策略有哪些？贪心、Beam Search、采样分别什么时候用？",
          "route": "Interview/AI-Agent/llm-12-decoding_strategies"
        },
        {
          "title": "13. 大模型的参数：温度值、Top-P、Top-K 分别是什么？各个场景下的最佳设置是什么？",
          "route": "Interview/AI-Agent/llm-13-temperature_top_p_top_k"
        },
        {
          "title": "14. KV Cache 是什么？Prompt Caching 的原理是什么？",
          "route": "Interview/AI-Agent/llm-14-kv_cache_prompt_caching"
        },
        {
          "title": "15. 大模型量化是什么？INT8/INT4/AWQ/GPTQ 怎么选？",
          "route": "Interview/AI-Agent/llm-15-quantization"
        },
        {
          "title": "16. 如何写好 Prompt？分享下 Prompt 工程实践经验？",
          "route": "Interview/AI-Agent/llm-16-prompt_engineering"
        },
        {
          "title": "17. 什么是 CoT？为啥效果好？它有什么缺点或局限性？",
          "route": "Interview/AI-Agent/llm-17-cot"
        },
        {
          "title": "18. 大模型为什么会出现幻觉？怎么缓解？",
          "route": "Interview/AI-Agent/llm-18-hallucination"
        },
        {
          "title": "19. MoE 混合专家模型是什么？DeepSeek V3、Qwen 为什么用 MoE？",
          "route": "Interview/AI-Agent/llm-19-moe"
        },
        {
          "title": "20. 大模型部署有哪些主流方案？vLLM、TGI、llama.cpp、SGLang 实际项目里怎么选？",
          "route": "Interview/AI-Agent/llm-20-deployment_frameworks"
        },
        {
          "title": "21. 大模型能力评测指标有哪些？",
          "route": "Interview/AI-Agent/llm-21-evaluation_metrics"
        },
        {
          "title": "22. 对比使用过哪些主流大模型？你们项目中最终选用了哪个模型？为什么？",
          "route": "Interview/AI-Agent/llm-22-model_selection"
        },
        {
          "title": "23. 为什么长上下文会出现 Lost in the Middle？上下文窗口越大越好吗？",
          "route": "Interview/AI-Agent/llm-23-23_long_context_lost_middle"
        }
      ]
    },
    {
      "id": "LangChain",
      "title": "LangChain 面试题",
      "entries": [
        {
          "title": "1. 你了解过哪些 AI Agent 开发框架？",
          "route": "Interview/AI-Agent/langchain-01-agent_frameworks"
        },
        {
          "title": "2. 请你谈谈对 LangChain 中核心概念「Chain」的理解，以及它的核心作用与设计理念。",
          "route": "Interview/AI-Agent/langchain-02-chain"
        },
        {
          "title": "3. LangChain 的底层架构与实现原理是什么？",
          "route": "Interview/AI-Agent/langchain-03-langchain_architecture"
        },
        {
          "title": "4. 使用 LangChain 构建 Agent 的核心步骤是什么？",
          "route": "Interview/AI-Agent/langchain-04-build_agent"
        },
        {
          "title": "5. 在 LangChain 中，如何为 Agent 注册工具？",
          "route": "Interview/AI-Agent/langchain-05-tool_registration"
        },
        {
          "title": "6. LangChain 如何实现短期记忆和长期记忆？",
          "route": "Interview/AI-Agent/langchain-06-memory"
        },
        {
          "title": "7. LangChain 和 LlamaIndex 有什么区别？",
          "route": "Interview/AI-Agent/langchain-07-langchain_vs_llamaindex"
        },
        {
          "title": "8. 请你谈谈 LangChain4j 这类 Java 生态的 LangChain 衍生框架，主要帮开发者解决了哪些核心问题？它的核心适用场景是什么？",
          "route": "Interview/AI-Agent/langchain-08-langchain4j"
        },
        {
          "title": "9. 请你详细说说 LangChain 和 LangGraph 的核心区别是什么？",
          "route": "Interview/AI-Agent/langchain-09-langchain_vs_langgraph"
        },
        {
          "title": "10. LangGraph 相比于 LangChain 有哪些核心优势？更适配哪些 Agent 场景？",
          "route": "Interview/AI-Agent/langchain-10-langgraph_advantages"
        },
        {
          "title": "11. LangChain 大版本升级有哪些核心变化？",
          "route": "Interview/AI-Agent/langchain-11-version_evolution"
        },
        {
          "title": "12. Deep Research 的实现逻辑和适用场景是什么？",
          "route": "Interview/AI-Agent/langchain-12-deep_research"
        }
      ]
    },
    {
      "id": "AI编程",
      "title": "AI 编程面试题",
      "entries": [
        {
          "title": "1. AI 编程有哪些常见方式？代码补全、对话生成和 Agent 编程有什么区别？",
          "route": "Interview/AI-Agent/coding-01-ai_programming_modes"
        },
        {
          "title": "2. 如何向 AI 描述开发需求、约束条件和验收标准？",
          "route": "Interview/AI-Agent/coding-02-task_specification"
        },
        {
          "title": "3. 使用 AI 编程时，应该提供哪些代码上下文？",
          "route": "Interview/AI-Agent/coding-03-code_context"
        },
        {
          "title": "4. Coding Agent 如何在大型代码仓库中定位相关代码？",
          "route": "Interview/AI-Agent/coding-04-code_localization"
        },
        {
          "title": "5. Vibe Coding 和 Spec 驱动开发有什么区别？分别适合什么场景？",
          "route": "Interview/AI-Agent/coding-05-vibe_coding_vs_spec_driven"
        },
        {
          "title": "6. 复杂开发需求如何拆分，才能让 AI 更可靠地完成？",
          "route": "Interview/AI-Agent/coding-06-task_decomposition"
        },
        {
          "title": "7. 如何保证 AI 生成代码的质量？",
          "route": "Interview/AI-Agent/coding-07-generated_code_quality"
        },
        {
          "title": "8. 如何审查 AI 生成的代码，发现看起来合理但实际错误的实现？",
          "route": "Interview/AI-Agent/coding-08-ai_code_review"
        },
        {
          "title": "9. 如何利用报错、日志和测试结果，让 AI 排查并修复问题？",
          "route": "Interview/AI-Agent/coding-09-ai_debugging"
        },
        {
          "title": "10. 如何保证 AI 生成的测试用例覆盖关键业务场景？",
          "route": "Interview/AI-Agent/coding-10-generated_test_coverage"
        },
        {
          "title": "11. AI 编程的上下文越来越长时，如何保留关键信息？",
          "route": "Interview/AI-Agent/coding-11-context_management"
        },
        {
          "title": "12. Coding Agent 如何避免被过期的代码描述误导？",
          "route": "Interview/AI-Agent/coding-12-stale_code_description"
        },
        {
          "title": "13. 跨会话继续开发时，如何让 AI 接续需求、代码状态和任务进度？",
          "route": "Interview/AI-Agent/coding-13-session_handoff"
        },
        {
          "title": "14. AI 修改文件、执行命令和读取外部内容时，应该如何控制权限与风险？",
          "route": "Interview/AI-Agent/coding-14-permission_boundaries"
        }
      ]
    }
  ]
};
