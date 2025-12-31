export interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system' | 'tool'
  content: string
  createdAt?: Date
  toolCalls?: ToolCall[]
  toolResults?: ToolResult[]
  imageUrls?: string[]
}

export interface ToolCall {
  toolCallId: string
  toolName: string
  args: Record<string, unknown>
}

export interface ToolResult {
  toolCallId: string
  toolName: string
  result: unknown
}

export interface ConversationWithMessages {
  id: string
  title: string | null
  subject: string | null
  status: string
  createdAt: string
  messages: ChatMessage[]
}

export type AIProvider = 'openai' | 'anthropic'

export interface ChatRequestBody {
  messages: ChatMessage[]
  conversationId?: string
  provider?: AIProvider
  model?: string
  imageUrl?: string
}

export interface UploadResponse {
  id: string
  url: string
  ocrText: string
  ocrConfidence: number
}
