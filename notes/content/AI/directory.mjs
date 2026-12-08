import cs224n from './CS224N/directory.mjs';

export const aiSubjects = [
  {
    "route": "AI/machine-learning",
    "parent": "AI",
    "title": "机器学习基础",
    "date": "2026-09-10T00:00:00",
    "label": "MACHINE LEARNING",
    "description": "机器学习理论、学习范式、线性回归与分类。",
    "art": "graph",
    "tags": [],
    "groups": [
      {
        "id": "机器学习基础",
        "title": "机器学习基础",
        "art": "neural",
        "entries": [
          {
            "title": "机器学习理论",
            "route": "AI/machine-learning-theory"
          },
          {
            "title": "学习范式",
            "route": "AI/learning-paradigms"
          },
          {
            "title": "线性回归与分类",
            "route": "AI/linear-models"
          }
        ]
      }
    ]
  },
  {
    "route": "AI/neural-networks",
    "parent": "AI",
    "title": "神经网络",
    "date": "2026-09-10T00:00:00",
    "label": "NEURAL NETWORKS",
    "description": "神经网络训练、视觉模型、序列建模与 Transformer。",
    "art": "neural",
    "tags": [],
    "groups": [
      {
        "id": "神经网络",
        "title": "神经网络",
        "art": "neural",
        "entries": [
          {
            "title": "神经网络基础与训练机制",
            "route": "AI/neural-network-fundamentals"
          },
          {
            "title": "卷积网络与视觉模型",
            "route": "AI/vision-models"
          },
          {
            "title": "循环网络与序列建模",
            "route": "AI/recurrent-networks-and-seq2seq"
          },
          {
            "title": "Attention 与 Transformer",
            "route": "AI/attention-and-transformer"
          }
        ]
      }
    ]
  },
  {
    "route": "AI/CS224N",
    "parent": "AI",
    "title": "自然语言处理（CS224N）",
    "date": "2026-09-10T00:00:00",
    "label": "NATURAL LANGUAGE PROCESSING",
    "description": "CS224N 自然语言处理课程笔记。",
    "art": "language",
    "tags": [],
    "groups": [cs224n]
  },
  {
    "route": "AI/multimodal",
    "parent": "AI",
    "title": "多模态学习",
    "date": "2026-09-10T00:00:00",
    "label": "MULTIMODAL LEARNING",
    "description": "图文对齐、跨模态融合与视觉语言模型。",
    "art": "layers",
    "tags": [],
    "groups": [
      {
        "id": "多模态学习",
        "title": "多模态学习",
        "art": "neural",
        "entries": [
          {
            "title": "多模态任务与评价",
            "route": "AI/multimodal-tasks-and-evaluation"
          },
          {
            "title": "CLIP 与图文对齐",
            "route": "AI/clip"
          },
          {
            "title": "图文融合与视觉语言模型",
            "route": "AI/vision-language-models"
          }
        ]
      }
    ]
  },
  {
    "route": "AI/reinforcement-learning",
    "parent": "AI",
    "title": "强化学习",
    "date": "2026-09-10T00:00:00",
    "label": "REINFORCEMENT LEARNING",
    "description": "从多臂老虎机、价值估计到深度强化学习与策略梯度。",
    "art": "network",
    "tags": [],
    "groups": [
      {
        "id": "强化学习",
        "title": "强化学习",
        "art": "neural",
        "entries": [
          {
            "title": "强化学习基础",
            "route": "AI/reinforcement-learning-fundamentals"
          },
          {
            "title": "多臂老虎机",
            "route": "AI/multi-armed-bandits"
          },
          {
            "title": "价值估计与表格型控制",
            "route": "AI/value-estimation-and-tabular-control"
          },
          {
            "title": "DQN",
            "route": "AI/dqn"
          },
          {
            "title": "策略梯度与 Actor–Critic",
            "route": "AI/policy-gradient-and-actor-critic"
          }
        ]
      }
    ]
  },
  {
    "route": "AI/tools-and-projects",
    "parent": "AI",
    "title": "工具与项目",
    "date": "2026-09-10T00:00:00",
    "label": "TOOLS & PROJECTS",
    "description": "NumPy、PyTorch 与多模态模型项目实践。",
    "art": "code",
    "tags": [],
    "groups": [
      {
        "id": "工具与项目",
        "title": "工具与项目",
        "art": "neural",
        "entries": [
          {
            "title": "NumPy 与 PyTorch",
            "route": "AI/numpy-and-pytorch"
          },
          {
            "title": "CLIP 图文检索实践",
            "route": "AI/clip-retrieval-project"
          },
          {
            "title": "视觉语言模型微调实践",
            "route": "AI/vlm-finetuning-project"
          }
        ]
      }
    ]
  }
];

export default {
  "route": "AI",
  "title": "人工智能",
  "date": "2026-09-10T00:00:00",
  "label": "ARTIFICIAL INTELLIGENCE",
  "description": "机器学习基础、神经网络、语言模型、多模态与强化学习。",
  "art": "neural",
  "color": "#77885c",
  "tags": [],
  "groups": [],
  "supplements": [
    {
      "id": "阅读路线",
      "title": "阅读路线",
      "html": "<ul>\n<li><strong>共同基础</strong>：机器学习理论 → 线性回归与分类 → 神经网络基础与训练机制；NumPy 与 PyTorch 可配合模型实现阅读。</li>\n<li><strong>语言模型</strong>：循环网络与序列建模 → Attention 与 Transformer → CS224N 各讲笔记。</li>\n<li><strong>多模态</strong>：卷积网络与视觉模型、Attention 与 Transformer → 学习范式中的对比学习 → CLIP 与图文对齐 → 图文融合与视觉语言模型；结合多模态任务与评价及项目实践。</li>\n<li><strong>强化学习</strong>：强化学习基础 → 多臂老虎机 → 价值估计与表格型控制 → DQN → 策略梯度与 Actor–Critic。</li>\n</ul>"
    }
  ],
  "layout": "cards"
};
