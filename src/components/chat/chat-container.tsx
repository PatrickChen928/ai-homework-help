'use client'

import { useChat } from 'ai/react'
import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ChatMessageList } from './chat-message-list'
import { ChatInput } from './chat-input'
import { createClient } from '@/lib/supabase/client'
import { Loader2, Sparkles } from 'lucide-react'

interface ChatContainerProps {
  conversationId?: string
  initialMessages?: Array<{
    id: string
    role: 'user' | 'assistant' | 'system'
    content: string
  }>
}

export function ChatContainer({ conversationId, initialMessages = [] }: ChatContainerProps) {
  const [currentConversationId, setCurrentConversationId] = useState(conversationId)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const supabase = createClient()

  const {
    messages,
    input,
    setInput,
    handleSubmit,
    isLoading,
    error,
    reload,
    stop,
  } = useChat({
    api: '/api/chat',
    id: currentConversationId,
    initialMessages,
    body: {
      conversationId: currentConversationId,
      provider: 'openai',
    },
    onError: (error) => {
      console.error('Chat error:', error)
    },
  })

  // 创建新对话
  const createConversation = async (firstMessage: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null

    const title = firstMessage.slice(0, 50) + (firstMessage.length > 50 ? '...' : '')

    const { data, error } = await supabase
      .from('conversations')
      .insert({
        user_id: user.id,
        title,
        status: 'active',
      })
      .select()
      .single()

    if (error) {
      console.error('Failed to create conversation:', error)
      return null
    }

    // 保存用户消息
    await supabase.from('messages').insert({
      conversation_id: data.id,
      role: 'user',
      content: firstMessage,
    })

    return data
  }

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // 处理表单提交
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // 如果是新对话，先创建
    if (!currentConversationId) {
      const newConversation = await createConversation(input)
      if (newConversation) {
        setCurrentConversationId(newConversation.id)
        router.replace(`/chat/${newConversation.id}`)
      }
    } else {
      // 保存用户消息
      await supabase.from('messages').insert({
        conversation_id: currentConversationId,
        role: 'user',
        content: input,
      })
    }

    handleSubmit(e)
  }

  return (
    <div className="flex flex-col h-full bg-background">
      {/* 消息列表区域 */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 mb-4 rounded-full bg-primary/10 flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-xl font-semibold mb-2">你好！我是你的AI学习助手</h2>
            <p className="text-muted-foreground max-w-md mb-6">
              描述你的问题或者拍照上传题目，我会引导你一步步思考，帮助你真正理解和掌握知识点。
            </p>
            <div className="grid grid-cols-2 gap-3 max-w-md">
              <button
                onClick={() => setInput('这道数学题怎么解？2x + 5 = 13')}
                className="p-3 text-left text-sm bg-muted hover:bg-muted/80 rounded-lg transition-colors"
              >
                <span className="font-medium">数学方程</span>
                <p className="text-muted-foreground text-xs mt-1">2x + 5 = 13</p>
              </button>
              <button
                onClick={() => setInput('请帮我理解什么是光合作用？')}
                className="p-3 text-left text-sm bg-muted hover:bg-muted/80 rounded-lg transition-colors"
              >
                <span className="font-medium">生物概念</span>
                <p className="text-muted-foreground text-xs mt-1">光合作用</p>
              </button>
              <button
                onClick={() => setInput('如何分析这篇文章的中心思想？')}
                className="p-3 text-left text-sm bg-muted hover:bg-muted/80 rounded-lg transition-colors"
              >
                <span className="font-medium">语文阅读</span>
                <p className="text-muted-foreground text-xs mt-1">文章分析</p>
              </button>
              <button
                onClick={() => setInput('牛顿第一定律是什么意思？')}
                className="p-3 text-left text-sm bg-muted hover:bg-muted/80 rounded-lg transition-colors"
              >
                <span className="font-medium">物理定律</span>
                <p className="text-muted-foreground text-xs mt-1">牛顿定律</p>
              </button>
            </div>
          </div>
        ) : (
          <ChatMessageList messages={messages} />
        )}

        {/* 思考中指示器 */}
        {isLoading && (
          <div className="flex items-center gap-2 p-4 text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm">正在思考中...</span>
          </div>
        )}

        {/* 错误提示 */}
        {error && (
          <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-lg mt-4">
            <span>出了点问题</span>
            <button
              onClick={() => reload()}
              className="underline"
            >
              重试
            </button>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 输入区域 */}
      <div className="border-t p-4">
        <ChatInput
          input={input}
          setInput={setInput}
          onSubmit={handleFormSubmit}
          isLoading={isLoading}
          onStop={stop}
        />
      </div>
    </div>
  )
}
