export default {
  "route": "AI/Agent",
  "parent": "AI",
  "title": "Agent",
  "date": "2026-12-05T00:00:00",
  "label": "LANGUAGE MODEL AGENTS",
  "description": "从智能体与任务环境出发，学习经典范式、系统组件、工程评估与模型训练。",
  "art": "network",
  "color": "#77885c",
  "introHtml": "<p>以 <a href=\"https://github.com/datawhalechina/hello-agents#-内容导航\">Hello-Agents</a> 为主教材，从任务环境、模型基础和经典范式讲到系统组件与评估。《深入理解 AI Agent》补充设计原理，Learn Claude Code 补充运行机制。各章练习逐步完善同一个课程笔记 Agent，最终交付可核对来源的研究草稿。</p>",
  "groups": [
    {
      "id": "foundations",
      "title": "智能体与语言模型基础",
      "entries": [
        {
          "title": "智能体与任务环境",
          "route": "AI/Agent/agent-foundations"
        },
        {
          "title": "智能体的发展脉络",
          "route": "AI/Agent/agent-history"
        },
        {
          "title": "Agent 中的大语言模型基础",
          "route": "AI/Agent/language-model-foundations"
        }
      ]
    },
    {
      "id": "patterns-and-implementation",
      "title": "经典范式与手写 Agent",
      "entries": [
        {
          "title": "最小 Agent 与工具调用",
          "route": "AI/Agent/01-agent-loop"
        },
        {
          "title": "ReAct、Plan-and-Solve 与 Reflection",
          "route": "AI/Agent/classic-agent-patterns"
        },
        {
          "title": "Agent 框架的组件与接口",
          "route": "AI/Agent/agent-framework"
        }
      ]
    },
    {
      "id": "system-components",
      "title": "记忆、上下文与运行机制",
      "entries": [
        {
          "title": "知识检索与跨会话记忆",
          "route": "AI/Agent/03-retrieval-and-memory"
        },
        {
          "title": "上下文工程",
          "route": "AI/Agent/02-context-engineering"
        },
        {
          "title": "MCP 与智能体通信协议",
          "route": "AI/Agent/agent-communication-protocols"
        },
        {
          "title": "工具扩展与 Agent Harness",
          "route": "AI/Agent/04-tools-and-harness"
        }
      ]
    },
    {
      "id": "evaluation-and-practice",
      "title": "评估与综合实践",
      "entries": [
        {
          "title": "Agent 评估与迭代",
          "route": "AI/Agent/05-evaluation-and-iteration"
        },
        {
          "title": "课程笔记研究 Agent 综合实践",
          "route": "AI/Agent/notes-research-project"
        }
      ]
    },
    {
      "id": "training",
      "title": "模型训练专题",
      "entries": [
        {
          "title": "Agentic RL 与模型后训练",
          "route": "AI/Agent/agentic-rl"
        }
      ]
    }
  ]
};
