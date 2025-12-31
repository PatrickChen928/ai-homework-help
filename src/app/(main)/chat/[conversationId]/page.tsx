import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { ChatContainer } from '@/components/chat/chat-container'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ conversationId: string }>
}

export default async function ConversationPage({ params }: PageProps) {
  const { conversationId } = await params
  const supabase = await createClient()

  // 获取对话信息
  const { data: conversation, error: convError } = await supabase
    .from('conversations')
    .select('*')
    .eq('id', conversationId)
    .single()

  if (convError || !conversation) {
    notFound()
  }

  // 获取消息历史
  const { data: messages } = await supabase
    .from('messages')
    .select('id, role, content, created_at')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true })

  // 转换消息格式
  const initialMessages = (messages ?? []).map((msg) => ({
    id: msg.id,
    role: msg.role as 'user' | 'assistant' | 'system',
    content: msg.content,
  }))

  return (
    <div className="h-[calc(100vh-3.5rem)] md:h-screen">
      <ChatContainer
        conversationId={conversationId}
        initialMessages={initialMessages}
      />
    </div>
  )
}
