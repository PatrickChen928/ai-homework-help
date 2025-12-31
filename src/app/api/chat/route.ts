import { streamText } from 'ai'
import { createClient } from '@/lib/supabase/server'
import { getModel, type AIProvider } from '@/lib/ai/providers'
import { getSocraticSystemPrompt } from '@/lib/ai/prompts/system-prompt'
import { aiTools } from '@/lib/ai/tools'
import { retrieveRelevantKnowledge } from '@/lib/ai/rag/retriever'

export const maxDuration = 60

export async function POST(request: Request) {
  try {
    const supabase = await createClient()

    // 验证用户
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return new Response('Unauthorized', { status: 401 })
    }

    const body = await request.json()
    const {
      messages,
      conversationId,
      provider = 'openai' as AIProvider,
      model,
    } = body

    // 获取用户画像
    const { data: profile } = await supabase
      .from('profiles')
      .select('grade_level, learning_style, preferred_subjects')
      .eq('id', user.id)
      .single()

    // 获取最新用户消息用于RAG检索
    const lastUserMessage = messages.filter((m: { role: string }) => m.role === 'user').pop()

    // RAG: 检索相关知识
    let relevantKnowledge: string[] = []
    if (lastUserMessage?.content) {
      try {
        relevantKnowledge = await retrieveRelevantKnowledge(
          lastUserMessage.content,
          {
            gradeLevel: profile?.grade_level || undefined,
            limit: 5,
          }
        )
      } catch (error) {
        console.error('RAG retrieval failed:', error)
      }
    }

    // 获取该学生的学习记录用于个性化
    const { data: learningRecords } = await supabase
      .from('learning_records')
      .select('knowledge_point, mastery_level')
      .eq('user_id', user.id)
      .order('last_practiced_at', { ascending: false })
      .limit(20)

    // 构建系统提示词
    const systemPrompt = getSocraticSystemPrompt({
      gradeLevel: profile?.grade_level || 'middle_1',
      learningStyle: profile?.learning_style || 'balanced',
      relevantKnowledge,
      masteredKnowledge: learningRecords?.filter(r => r.mastery_level > 0.7).map(r => r.knowledge_point) || [],
      weakKnowledge: learningRecords?.filter(r => r.mastery_level < 0.4).map(r => r.knowledge_point) || [],
    })

    // 使用AI SDK流式生成
    const result = streamText({
      model: getModel(provider, model),
      system: systemPrompt,
      messages,
      tools: aiTools,
      onFinish: async ({ text, toolCalls, toolResults, usage }) => {
        // 保存消息到数据库
        if (conversationId && text) {
          try {
            await supabase.from('messages').insert({
              conversation_id: conversationId,
              role: 'assistant',
              content: text,
              tool_calls: toolCalls || null,
              tool_results: toolResults || null,
              metadata: {
                model: model || 'default',
                provider,
                usage,
              },
            })

            // 更新对话的更新时间
            await supabase
              .from('conversations')
              .update({ updated_at: new Date().toISOString() })
              .eq('id', conversationId)
          } catch (error) {
            console.error('Failed to save message:', error)
          }
        }
      },
    })

    return result.toTextStreamResponse()
  } catch (error) {
    console.error('Chat API error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500 }
    )
  }
}
