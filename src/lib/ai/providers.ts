import { openai } from '@ai-sdk/openai'
import { anthropic } from '@ai-sdk/anthropic'

export type AIProvider = 'openai' | 'anthropic'

export function getModel(provider: AIProvider, modelId?: string) {
  if (provider === 'anthropic') {
    return anthropic(modelId || 'claude-sonnet-4-20250514')
  }
  return openai(modelId || 'gpt-4o')
}

export function getEmbeddingModel() {
  return openai.embedding('text-embedding-3-small')
}

export const DEFAULT_PROVIDER: AIProvider = 'openai'
export const DEFAULT_MODEL = 'gpt-4o'
