import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { MessageSquare, Calendar, BookOpen } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function HistoryPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return null
  }

  // 获取对话历史
  const { data: conversations } = await supabase
    .from('conversations')
    .select(`
      id,
      title,
      subject,
      problem_solved,
      updated_at,
      messages(count)
    `)
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false })
    .limit(50)

  const subjectLabels: Record<string, string> = {
    math: '数学',
    chinese: '语文',
    english: '英语',
    physics: '物理',
    chemistry: '化学',
    biology: '生物',
    history: '历史',
    geography: '地理',
  }

  return (
    <div className="container max-w-4xl py-8 px-4">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-2">历史记录</h1>
        <p className="text-muted-foreground">查看和继续之前的学习对话</p>
      </div>

      {!conversations || conversations.length === 0 ? (
        <div className="text-center py-12">
          <MessageSquare className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
          <h3 className="text-lg font-medium mb-2">暂无历史记录</h3>
          <p className="text-muted-foreground mb-4">开始你的第一次学习对话吧</p>
          <Link
            href="/chat"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            开始学习
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {conversations.map((conversation) => (
            <Link key={conversation.id} href={`/chat/${conversation.id}`}>
              <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-4">
                    <CardTitle className="text-base font-medium line-clamp-1">
                      {conversation.title || '未命名对话'}
                    </CardTitle>
                    <div className="flex items-center gap-2 shrink-0">
                      {conversation.subject && (
                        <Badge variant="secondary">
                          <BookOpen className="w-3 h-3 mr-1" />
                          {subjectLabels[conversation.subject] || conversation.subject}
                        </Badge>
                      )}
                      {conversation.problem_solved && (
                        <Badge variant="default" className="bg-green-500">
                          已解决
                        </Badge>
                      )}
                    </div>
                  </div>
                  <CardDescription className="flex items-center gap-4 text-xs">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(conversation.updated_at).toLocaleDateString('zh-CN', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageSquare className="w-3 h-3" />
                      {(conversation.messages as { count: number }[])?.[0]?.count || 0} 条消息
                    </span>
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
