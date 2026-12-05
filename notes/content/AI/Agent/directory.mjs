export default {
  "route": "AI/Agent",
  "parent": "AI",
  "title": "Agent",
  "date": "2026-12-05T00:00:00",
  "label": "LANGUAGE MODEL AGENTS",
  "description": "从模型调用和工具循环出发，学习上下文、检索、记忆、运行机制与评估。",
  "art": "network",
  "color": "#77885c",
  "introHtml": "<p>五章沿《深入理解 AI Agent》的顺序展开，配合 Hello-Agents 的手写示例与 Learn Claude Code 的运行机制。各章练习逐步完善同一个课程笔记 Agent，最终用固定任务检查检索、引用、生成草稿和恢复进度的表现。</p>",
  "groups": [
    {
      "id": "learning-path",
      "title": "Agent 原理与实践",
      "entries": [
        {
          "title": "01 最小 Agent 与工具调用",
          "route": "AI/Agent/01-agent-loop"
        },
        {
          "title": "02 上下文工程",
          "route": "AI/Agent/02-context-engineering"
        },
        {
          "title": "03 知识检索与跨会话记忆",
          "route": "AI/Agent/03-retrieval-and-memory"
        },
        {
          "title": "04 工具扩展与 Agent Harness",
          "route": "AI/Agent/04-tools-and-harness"
        },
        {
          "title": "05 Agent 评估与迭代",
          "route": "AI/Agent/05-evaluation-and-iteration"
        }
      ]
    }
  ]
};
