/**
 * @file defaults
 * @description AI 服务商与默认模型配置
 */
import type { AIProvider } from 'types/ai';

export const DEFAULT_PROVIDERS: AIProvider[] = [
  {
    id: 'alibaba',
    name: '阿里云',
    description: '提供通义千问系列模型，支持中文优化、多模态处理与企业级应用。',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    type: 'alibaba',
    isEnabled: false,
    readonly: true,
    models: [
      {
        id: 'qwen4-max',
        name: 'Qwen4 Max',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1000000,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: true
      },
      {
        id: 'qwen3.8-flash',
        name: 'Qwen3.8 Flash',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1000000,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: true
      },
      {
        id: 'qwen3.7-max',
        name: 'Qwen3.7 Max',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1000000,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: true
      },
      {
        id: 'qwen3.7-plus',
        name: 'Qwen3.7 Plus',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1000000,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: true
      },
      {
        id: 'qwen-image-3.0-pro',
        name: 'Qwen Image 3.0 Pro',
        type: 'image',
        isEnabled: true,
        supportsTools: false,
        supportsVision: false,
        supportsDeepThought: false,
        supportsWebSearch: false,
        supportsImageGeneration: true,
        supportsVideoRecognition: false
      }
    ]
  },
  {
    id: 'anthropic',
    name: 'Anthropic',
    description: '提供 Claude 系列模型，擅长长文本理解、分析推理和高质量写作。',
    baseUrl: 'https://api.anthropic.com',
    type: 'anthropic',
    isEnabled: false,
    readonly: true,
    models: [
      {
        id: 'claude-fable-5',
        name: 'Claude Fable 5',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1000000,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: false
      },
      {
        id: 'claude-opus-5',
        name: 'Claude Opus 5',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1000000,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: false
      },
      {
        id: 'claude-sonnet-5',
        name: 'Claude Sonnet 5',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1000000,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: false
      },
      {
        id: 'claude-haiku-4-5',
        name: 'Claude Haiku 4.5',
        type: 'chat',
        isEnabled: true,
        contextWindow: 200000,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: false
      }
    ]
  },
  {
    id: 'baidu',
    name: '百度智能云',
    description: '提供文心一言系列模型，深耕中文场景，支持知识增强、多模态理解与智能体应用。',
    baseUrl: 'https://qianfan.baidubce.com/v2',
    type: 'openai',
    isEnabled: false,
    readonly: true,
    models: [
      {
        id: 'ernie-5.5-flash-preview',
        name: 'ERNIE 5.5 Flash Preview',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1000000,
        supportsTools: false,
        supportsVision: false,
        supportsDeepThought: true,
        supportsWebSearch: false,
        supportsImageGeneration: false,
        supportsVideoRecognition: false
      },
      {
        id: 'ernie-x1.1',
        name: 'ERNIE X1.1',
        type: 'chat',
        isEnabled: true,
        contextWindow: 64000,
        supportsTools: true,
        supportsVision: false,
        supportsDeepThought: true,
        supportsWebSearch: false,
        supportsImageGeneration: false,
        supportsVideoRecognition: false
      },
      {
        id: 'ernie-5.1',
        name: 'ERNIE 5.1',
        type: 'chat',
        isEnabled: true,
        contextWindow: 128000,
        supportsTools: true,
        supportsVision: false,
        supportsDeepThought: false,
        supportsWebSearch: false,
        supportsImageGeneration: false,
        supportsVideoRecognition: false
      },
      {
        id: 'ernie-4.5-turbo-128k',
        name: 'ERNIE 4.5 Turbo 128K',
        type: 'chat',
        isEnabled: true,
        contextWindow: 128000,
        supportsTools: true,
        supportsVision: false,
        supportsDeepThought: false,
        supportsWebSearch: false,
        supportsImageGeneration: false,
        supportsVideoRecognition: false
      },
      {
        id: 'ernie-4.5-turbo-vl',
        name: 'ERNIE 4.5 Turbo VL',
        type: 'chat',
        isEnabled: true,
        contextWindow: 32000,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: false,
        supportsWebSearch: false,
        supportsImageGeneration: false,
        supportsVideoRecognition: true
      }
    ]
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    description: '提供高性能推理与代码生成模型，适用于编程辅助和复杂逻辑任务。',
    baseUrl: 'https://api.deepseek.com/v1',
    type: 'deepseek',
    isEnabled: false,
    readonly: true,
    models: [
      {
        id: 'deepseek-v4-pro',
        name: 'DeepSeek V4 Pro',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1048576,
        supportsTools: true,
        supportsVision: false,
        supportsDeepThought: true,
        supportsWebSearch: false,
        supportsImageGeneration: false,
        supportsVideoRecognition: false
      },
      {
        id: 'deepseek-flash',
        name: 'DeepSeek V4.1 Flash',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1048576,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: true
      }
    ]
  },
  {
    id: 'google',
    name: 'Google AI',
    description: '提供 Gemini 系列模型，支持多模态处理、搜索增强与高效推理能力。',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    type: 'openai',
    isEnabled: false,
    readonly: true,
    models: [
      {
        id: 'gemini-4-argon',
        name: 'Gemini 4 Argon',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1048576,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: true
      },
      {
        id: 'gemini-3.8-flash',
        name: 'Gemini 3.8 Flash',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1048576,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: true
      },
      {
        id: 'gemini-3.6-flash',
        name: 'Gemini 3.6 Flash',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1048576,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: true
      },
      {
        id: 'gemini-3.5-flash-lite',
        name: 'Gemini 3.5 Flash-Lite',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1048576,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: true
      },
      {
        id: 'gemini-3-pro-image',
        name: 'Nano Banana Pro',
        type: 'image',
        isEnabled: true,
        supportsTools: false,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: true,
        supportsVideoRecognition: false
      },
      {
        id: 'gemini-3.1-flash-image',
        name: 'Nano Banana 2',
        type: 'image',
        isEnabled: true,
        contextWindow: 131072,
        supportsTools: false,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: true,
        supportsVideoRecognition: false
      }
    ]
  },
  {
    id: 'longcat',
    name: 'LongCat',
    description: '美团自研 AI 大模型，LongCat-2.5 原生多模态，支持 1M 上下文，擅长代码生成、智能体与长文本处理。',
    baseUrl: 'https://api.longcat.chat/openai/v1',
    type: 'openai',
    isEnabled: false,
    readonly: true,
    models: [
      {
        id: 'LongCat-2.5',
        name: 'LongCat 2.5',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1048576,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: false,
        supportsImageGeneration: false,
        supportsVideoRecognition: true
      },
      {
        id: 'LongCat-2.0',
        name: 'LongCat 2.0',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1048576,
        supportsTools: true,
        supportsVision: false,
        supportsDeepThought: true,
        supportsWebSearch: false,
        supportsImageGeneration: false,
        supportsVideoRecognition: false
      }
    ]
  },
  {
    id: 'minimax',
    name: 'MiniMax',
    description: '提供 MiniMax 系列模型，支持超长上下文、原生多模态与 Agent 能力。',
    baseUrl: 'https://api.minimaxi.com/v1',
    type: 'minimax',
    isEnabled: false,
    readonly: true,
    models: [
      {
        id: 'MiniMax-M3',
        name: 'MiniMax M3',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1000000,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: true
      },
      {
        id: 'MiniMax-M2.7',
        name: 'MiniMax M2.7',
        type: 'chat',
        isEnabled: true,
        contextWindow: 204800,
        supportsTools: true,
        supportsVision: false,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: false
      },
      {
        id: 'MiniMax-M2.7-highspeed',
        name: 'MiniMax M2.7 Highspeed',
        type: 'chat',
        isEnabled: true,
        contextWindow: 204800,
        supportsTools: true,
        supportsVision: false,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: false
      },
      {
        id: 'image-01',
        name: 'MiniMax Image 01',
        type: 'image',
        isEnabled: true,
        supportsTools: false,
        supportsVision: false,
        supportsDeepThought: false,
        supportsWebSearch: false,
        supportsImageGeneration: true,
        supportsVideoRecognition: false
      }
    ]
  },
  {
    id: 'moonshot',
    name: 'Moonshot',
    description: '提供 Kimi 系列大模型，擅长长上下文处理、Agent 协作与代码生成。',
    baseUrl: 'https://api.moonshot.cn/v1',
    type: 'moonshot',
    isEnabled: false,
    readonly: true,
    models: [
      {
        id: 'kimi-k3.1-pro',
        name: 'Kimi K3.1 Pro',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1000000,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: true
      },
      {
        id: 'kimi-k3.1-pro-highspeed',
        name: 'Kimi K3.1 Pro Highspeed',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1000000,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: true
      },
      {
        id: 'kimi-k3',
        name: 'Kimi K3',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1000000,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: false,
        supportsImageGeneration: false,
        supportsVideoRecognition: true
      }
    ]
  },
  {
    id: 'ollama',
    name: 'Ollama',
    description: '提供本地部署的 AI 模型，支持自定义训练与推理。',
    baseUrl: 'http://localhost:11434/v1',
    type: 'openai',
    isEnabled: false,
    readonly: true,
    models: []
  },
  {
    id: 'openai',
    name: 'OpenAI',
    description: '提供 GPT 系列模型，适用于通用对话、内容生成、代码辅助与多模态能力。',
    baseUrl: 'https://api.openai.com/v1',
    type: 'openai',
    isEnabled: false,
    readonly: true,
    models: [
      {
        id: 'gpt-6.2-astra',
        name: 'GPT-6.2 Astra',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1050000,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: false
      },
      {
        id: 'gpt-6.2-sol',
        name: 'GPT-6.2 Sol',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1050000,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: false
      },
      {
        id: 'gpt-6.1-terra',
        name: 'GPT-6.1 Terra',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1050000,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: false
      },
      {
        id: 'gpt-6.1-sol',
        name: 'GPT-6.1 Sol',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1050000,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: false
      },
      {
        id: 'gpt-image-2',
        name: 'GPT Image 2',
        type: 'image',
        isEnabled: true,
        supportsTools: false,
        supportsVision: true,
        supportsDeepThought: false,
        supportsWebSearch: false,
        supportsImageGeneration: true,
        supportsVideoRecognition: false
      }
    ]
  },
  {
    id: 'sensenova',
    name: '商汤科技',
    description: '日日新 SenseNova 大模型平台，提供原生多模态理解生成统一模型，擅长图文创作、智能体与复杂工作流任务。',
    baseUrl: 'https://api.sensenova.cn/v1',
    type: 'openai',
    isEnabled: false,
    readonly: true,
    models: [
      {
        id: 'sensenova-6.8-flash',
        name: 'SenseNova 6.8 Flash',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1000000,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: false,
        supportsImageGeneration: false,
        supportsVideoRecognition: true
      },
      {
        id: 'sensenova-6.8-flash-lite',
        name: 'SenseNova 6.8 Flash Lite',
        type: 'chat',
        isEnabled: true,
        contextWindow: 262144,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: false,
        supportsImageGeneration: false,
        supportsVideoRecognition: true
      },
      {
        id: 'sensenova-u1.5-lite',
        name: 'SenseNova U1.5 Lite',
        type: 'image',
        isEnabled: true,
        supportsTools: false,
        supportsVision: false,
        supportsDeepThought: false,
        supportsWebSearch: false,
        supportsImageGeneration: true,
        supportsVideoRecognition: false
      }
    ]
  },
  {
    id: 'tencentcloud',
    name: '腾讯云',
    description: '提供混元系列大模型，擅长对话、创作、代码、Agent 任务与企业级智能服务。',
    baseUrl: 'https://tokenhub.tencentmaas.com/v1',
    type: 'openai',
    isEnabled: false,
    readonly: true,
    models: [
      {
        id: 'hy4',
        name: 'Hy4',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1000000,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: true
      },
      {
        id: 'hy4-flash',
        name: 'Hy4 Flash',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1000000,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: true
      },
      {
        id: 'hy3',
        name: 'Hy3',
        type: 'chat',
        isEnabled: true,
        contextWindow: 256000,
        supportsTools: true,
        supportsVision: false,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: false
      },
      {
        id: 'hy-image-v3.5-preview',
        name: 'Hunyuan Image 3.5',
        type: 'image',
        isEnabled: true,
        supportsTools: false,
        supportsVision: false,
        supportsDeepThought: false,
        supportsWebSearch: false,
        supportsImageGeneration: true,
        supportsVideoRecognition: false
      }
    ]
  },
  {
    id: 'xiaomi',
    name: '小米',
    description: '提供小米 MiMo 系列大模型，原生全模态 Agent 模型，支持超长上下文与智能体能力。',
    baseUrl: 'https://api.xiaomimimo.com/v1',
    type: 'mimo',
    isEnabled: false,
    readonly: true,
    models: [
      {
        id: 'mimo-v2.6-pro',
        name: 'MiMo V2.6 Pro',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1048576,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: true
      },
      {
        id: 'mimo-v2.6-pro-ultraspeed',
        name: 'MiMo V2.6 Pro Ultraspeed',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1048576,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: true
      },
      {
        id: 'mimo-v2.6-flash',
        name: 'MiMo V2.6 Flash',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1048576,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: true
      },
      {
        id: 'mimo-v2.5-pro',
        name: 'MiMo V2.5 Pro',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1048576,
        supportsTools: true,
        supportsVision: false,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: false
      }
    ]
  },
  {
    id: 'zhipu',
    name: '智谱 AI',
    description: '提供 GLM 系列模型，支持中文场景优化、对话生成与智能问答。',
    baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
    type: 'glm',
    isEnabled: false,
    readonly: true,
    models: [
      {
        id: 'glm-5.4',
        name: 'GLM-5.4',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1000000,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: true
      },
      {
        id: 'glm-5.3',
        name: 'GLM-5.3',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1000000,
        supportsTools: true,
        supportsVision: false,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: false
      },
      {
        id: 'glm-5.3-flash',
        name: 'GLM-5.3 Flash',
        type: 'chat',
        isEnabled: true,
        contextWindow: 1000000,
        supportsTools: true,
        supportsVision: true,
        supportsDeepThought: true,
        supportsWebSearch: true,
        supportsImageGeneration: false,
        supportsVideoRecognition: true
      },
      {
        id: 'glm-image',
        name: 'GLM Image',
        type: 'image',
        isEnabled: true,
        supportsTools: false,
        supportsVision: false,
        supportsDeepThought: false,
        supportsWebSearch: false,
        supportsImageGeneration: true,
        supportsVideoRecognition: false
      },
      {
        id: 'cogvideox-3',
        name: 'CogVideoX-3',
        type: 'video',
        isEnabled: true,
        supportsTools: false,
        supportsVision: false,
        supportsDeepThought: false,
        supportsWebSearch: false,
        supportsImageGeneration: false,
        supportsVideoRecognition: false
      }
    ]
  }
];
