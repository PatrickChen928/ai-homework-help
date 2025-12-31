import { createClient } from '@/lib/supabase/server'
import { embed } from 'ai'
import { getEmbeddingModel } from '@/lib/ai/providers'

interface RetrieveOptions {
  gradeLevel?: string
  subject?: string
  limit?: number
}

export async function retrieveRelevantKnowledge(
  query: string,
  options: RetrieveOptions = {}
): Promise<string[]> {
  const { gradeLevel, subject, limit = 5 } = options

  try {
    const supabase = await createClient()

    // 生成查询向量
    const { embedding } = await embed({
      model: getEmbeddingModel(),
      value: query,
    })

    // 调用向量搜索函数
    const { data: matches, error } = await supabase.rpc('match_knowledge', {
      query_embedding: embedding,
      match_threshold: 0.7,
      match_count: limit,
      filter_subject: subject || null,
      filter_grade: gradeLevel || null,
    })

    if (error) {
      console.error('Knowledge retrieval error:', error)
      return []
    }

    if (!matches || matches.length === 0) {
      return []
    }

    // 返回相关知识文本
    return matches.map((m: { subject: string; topic: string; chunk_text: string }) =>
      `[${m.subject} - ${m.topic}]\n${m.chunk_text}`
    )
  } catch (error) {
    console.error('RAG retrieval error:', error)
    return []
  }
}

// 文本分块函数
export function chunkText(text: string, chunkSize: number = 500, overlap: number = 50): string[] {
  const chunks: string[] = []
  const sentences = text.split(/[。！？\n]/)

  let currentChunk = ''

  for (const sentence of sentences) {
    if ((currentChunk + sentence).length > chunkSize && currentChunk) {
      chunks.push(currentChunk.trim())
      // 保留overlap
      const words = currentChunk.split('')
      currentChunk = words.slice(-overlap).join('') + sentence
    } else {
      currentChunk += sentence + '。'
    }
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim())
  }

  return chunks
}

// 添加知识文档到向量库
export async function addKnowledgeDocument(document: {
  subject: string
  gradeLevel: string
  chapter: string
  topic: string
  content: string
  source?: string
  difficultyLevel?: number
}) {
  const supabase = await createClient()

  // 1. 保存文档
  const { data: doc, error: docError } = await supabase
    .from('knowledge_documents')
    .insert({
      subject: document.subject,
      grade_level: document.gradeLevel,
      chapter: document.chapter,
      topic: document.topic,
      content: document.content,
      source: document.source,
      difficulty_level: document.difficultyLevel || 1,
    })
    .select()
    .single()

  if (docError || !doc) {
    throw new Error('Failed to save document: ' + docError?.message)
  }

  // 2. 分块处理
  const chunks = chunkText(document.content, 500, 50)

  // 3. 生成嵌入并保存
  for (let i = 0; i < chunks.length; i++) {
    const { embedding } = await embed({
      model: getEmbeddingModel(),
      value: chunks[i],
    })

    await supabase.from('knowledge_embeddings').insert({
      document_id: doc.id,
      chunk_index: i,
      chunk_text: chunks[i],
      embedding: embedding,
      metadata: {
        subject: document.subject,
        topic: document.topic,
      },
    })
  }

  return doc
}
