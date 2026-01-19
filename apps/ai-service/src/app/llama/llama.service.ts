import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

export interface LlamaMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LlamaCompletionOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  stream?: boolean;
}

export interface LlamaResponse {
  id: string;
  choices: Array<{
    index: number;
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface OllamaResponse {
  model: string;
  message: {
    role: string;
    content: string;
  };
  done: boolean;
}

@Injectable()
export class LlamaService {
  private readonly logger = new Logger(LlamaService.name);
  private readonly apiUrl: string;
  private readonly apiKey: string;
  private readonly defaultModel: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService
  ) {
    this.apiUrl =
      this.configService.get<string>('LLAMA_API_URL') ||
      'https://api.llama-api.com';
    this.apiKey = this.configService.get<string>('LLAMA_API_KEY') || '';
    this.defaultModel =
      this.configService.get<string>('LLAMA_MODEL') || 'llama3.1-70b';

    this.logger.log(`LlamaService initialized with API URL: ${this.apiUrl}`);
    this.logger.log(`LlamaService using model: ${this.defaultModel}`);
  }

  async chat(
    messages: LlamaMessage[],
    options: LlamaCompletionOptions = {}
  ): Promise<string> {
    const {
      model = this.defaultModel,
      temperature = 0.7,
      maxTokens = 2048,
      topP = 0.9,
    } = options;

    // Detect if using Ollama (localhost or no /v1 in URL) vs OpenAI-compatible API
    const isOllama = this.apiUrl.includes(':11434') || !this.apiUrl.includes('/v1');

    try {
      if (isOllama) {
        // Ollama API format
        this.logger.debug(`Calling Ollama API: ${this.apiUrl}/api/chat with model: ${model}`);
        const startTime = Date.now();

        const response = await firstValueFrom(
          this.httpService.post<OllamaResponse>(
            `${this.apiUrl}/api/chat`,
            {
              model,
              messages,
              stream: false,
              think: false, // Disable reasoning/thinking mode for faster responses
              options: {
                temperature,
                num_predict: maxTokens,
                top_p: topP,
              },
            },
            {
              headers: {
                'Content-Type': 'application/json',
              },
              timeout: 300000, // 5 minute timeout for LLM responses
            }
          )
        );

        const elapsed = Date.now() - startTime;
        this.logger.debug(`Ollama response received in ${elapsed}ms`);

        return response.data.message?.content || '';
      } else {
        // OpenAI-compatible API format
        const response = await firstValueFrom(
          this.httpService.post<LlamaResponse>(
            `${this.apiUrl}/chat/completions`,
            {
              model,
              messages,
              temperature,
              max_tokens: maxTokens,
              top_p: topP,
            },
            {
              headers: {
                Authorization: `Bearer ${this.apiKey}`,
                'Content-Type': 'application/json',
              },
            }
          )
        );

        return response.data.choices[0]?.message?.content || '';
      }
    } catch (error: unknown) {
      const err = error as { response?: { data?: unknown; status?: number }; message?: string };
      this.logger.error(`Llama API error: ${err.message}`);
      this.logger.error(`API URL: ${this.apiUrl}`);
      this.logger.error(`Model: ${model}`);
      if (err.response) {
        this.logger.error(`Response status: ${err.response.status}`);
        this.logger.error(`Response data: ${JSON.stringify(err.response.data)}`);
      }
      throw error;
    }
  }

  async generateTrainingOutline(
    topic: string,
    context: string
  ): Promise<string> {
    const messages: LlamaMessage[] = [
      {
        role: 'system',
        content: `You are an expert instructional designer creating corporate training content.
Generate well-structured, engaging training outlines with clear learning objectives.
Format your response as JSON with the following structure:
{
  "title": "Training Title",
  "description": "Training description",
  "modules": [
    {
      "title": "Module Title",
      "description": "Module description",
      "stickies": [
        {
          "title": "Topic Title",
          "description": "Topic description",
          "tasks": [
            {
              "title": "Task Title",
              "type": "video|document|assessment",
              "content": "Task content or description"
            }
          ]
        }
      ]
    }
  ]
}`,
      },
      {
        role: 'user',
        content: `Create a comprehensive training outline for: "${topic}"

Additional context: ${context || 'None provided'}`,
      },
    ];

    return this.chat(messages, { maxTokens: 4096 });
  }

  async generateContentSuggestion(
    field: string,
    currentValue: string,
    context: Record<string, unknown>
  ): Promise<string> {
    const messages: LlamaMessage[] = [
      {
        role: 'system',
        content: `You are an expert instructional designer helping to improve training content.
Provide concise, actionable suggestions for improving the specified field.
Keep suggestions professional and focused on learning outcomes.`,
      },
      {
        role: 'user',
        content: `Suggest an improvement for the "${field}" field.

Current value: "${currentValue}"

Context:
${JSON.stringify(context, null, 2)}

Provide a single, improved version of the content.`,
      },
    ];

    return this.chat(messages, { temperature: 0.8, maxTokens: 512 });
  }

  async expandContent(content: string, context: string): Promise<string> {
    const messages: LlamaMessage[] = [
      {
        role: 'system',
        content: `You are an expert instructional designer. Expand the given content while maintaining its core message and improving clarity.`,
      },
      {
        role: 'user',
        content: `Expand and elaborate on the following content:

"${content}"

Context: ${context}

Provide an expanded version that is more detailed and comprehensive.`,
      },
    ];

    return this.chat(messages, { temperature: 0.6, maxTokens: 1024 });
  }

  async rewriteContent(
    content: string,
    tone: string,
    context: string
  ): Promise<string> {
    const messages: LlamaMessage[] = [
      {
        role: 'system',
        content: `You are an expert instructional designer. Rewrite content to match the specified tone while preserving the core message.`,
      },
      {
        role: 'user',
        content: `Rewrite the following content in a ${tone} tone:

"${content}"

Context: ${context}

Provide the rewritten version.`,
      },
    ];

    return this.chat(messages, { temperature: 0.7, maxTokens: 1024 });
  }

  async summarizeContent(content: string): Promise<string> {
    const messages: LlamaMessage[] = [
      {
        role: 'system',
        content: `You are an expert at summarizing content. Create concise summaries that capture the key points.`,
      },
      {
        role: 'user',
        content: `Summarize the following content in 2-3 sentences:

"${content}"`,
      },
    ];

    return this.chat(messages, { temperature: 0.3, maxTokens: 256 });
  }

  async generateAssessmentQuestions(
    topic: string,
    content: string,
    count: number,
    types: string[]
  ): Promise<string> {
    const messages: LlamaMessage[] = [
      {
        role: 'system',
        content: `You are an expert assessment designer creating quiz questions for corporate training.
Generate questions in JSON format:
{
  "questions": [
    {
      "type": "multiple_choice|true_false|short_answer",
      "prompt": "Question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": "The correct answer",
      "feedback": "Explanation of the correct answer"
    }
  ]
}`,
      },
      {
        role: 'user',
        content: `Generate ${count} assessment questions about "${topic}".

Content to base questions on:
${content}

Question types to include: ${types.join(', ')}`,
      },
    ];

    return this.chat(messages, { temperature: 0.6, maxTokens: 2048 });
  }
}
