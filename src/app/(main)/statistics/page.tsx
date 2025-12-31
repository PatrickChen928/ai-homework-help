import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart3, Clock, CheckCircle, BookOpen, TrendingUp } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function StatisticsPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return null
  }

  // 获取学习会话统计 (最近30天)
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  const { data: sessions } = await supabase
    .from('learning_sessions')
    .select('*')
    .eq('user_id', user.id)
    .gte('date', thirtyDaysAgo.toISOString().split('T')[0])
    .order('date', { ascending: false })

  // 获取知识点掌握情况
  const { data: learningRecords } = await supabase
    .from('learning_records')
    .select('*')
    .eq('user_id', user.id)
    .order('mastery_level', { ascending: false })
    .limit(10)

  // 获取对话统计
  const { data: conversations } = await supabase
    .from('conversations')
    .select('id, problem_solved, subject')
    .eq('user_id', user.id)

  // 计算统计数据
  const totalSessions = sessions?.length || 0
  const totalProblems = sessions?.reduce((sum, s) => sum + s.problems_attempted, 0) || 0
  const solvedProblems = sessions?.reduce((sum, s) => sum + s.problems_solved, 0) || 0
  const totalTime = sessions?.reduce((sum, s) => sum + s.total_time_seconds, 0) || 0

  // 学科分布
  const subjectCounts: Record<string, number> = {}
  conversations?.forEach((c) => {
    if (c.subject) {
      subjectCounts[c.subject] = (subjectCounts[c.subject] || 0) + 1
    }
  })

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

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    if (hours > 0) {
      return `${hours}小时${minutes}分钟`
    }
    return `${minutes}分钟`
  }

  return (
    <div className="container max-w-4xl py-8 px-4">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-2">学习统计</h1>
        <p className="text-muted-foreground">查看你的学习进度和成就</p>
      </div>

      {/* 概览卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              学习时长
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatTime(totalTime)}</div>
            <p className="text-xs text-muted-foreground">近30天</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <BookOpen className="w-4 h-4" />
              尝试题目
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProblems}</div>
            <p className="text-xs text-muted-foreground">近30天</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <CheckCircle className="w-4 h-4" />
              解决题目
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{solvedProblems}</div>
            <p className="text-xs text-muted-foreground">
              正确率 {totalProblems > 0 ? Math.round((solvedProblems / totalProblems) * 100) : 0}%
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <TrendingUp className="w-4 h-4" />
              学习天数
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalSessions}</div>
            <p className="text-xs text-muted-foreground">近30天</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* 知识点掌握 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              知识点掌握
            </CardTitle>
            <CardDescription>你掌握最好的知识点</CardDescription>
          </CardHeader>
          <CardContent>
            {!learningRecords || learningRecords.length === 0 ? (
              <p className="text-muted-foreground text-sm">暂无数据，开始学习后这里会显示你的知识掌握情况</p>
            ) : (
              <div className="space-y-3">
                {learningRecords.map((record) => (
                  <div key={record.id} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="truncate">{record.knowledge_point}</span>
                      <span className="text-muted-foreground">
                        {Math.round(record.mastery_level * 100)}%
                      </span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all"
                        style={{ width: `${record.mastery_level * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 学科分布 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              学科分布
            </CardTitle>
            <CardDescription>你学习最多的学科</CardDescription>
          </CardHeader>
          <CardContent>
            {Object.keys(subjectCounts).length === 0 ? (
              <p className="text-muted-foreground text-sm">暂无数据，开始学习后这里会显示你的学科分布</p>
            ) : (
              <div className="space-y-3">
                {Object.entries(subjectCounts)
                  .sort(([, a], [, b]) => b - a)
                  .slice(0, 5)
                  .map(([subject, count]) => {
                    const total = Object.values(subjectCounts).reduce((a, b) => a + b, 0)
                    const percentage = Math.round((count / total) * 100)
                    return (
                      <div key={subject} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span>{subjectLabels[subject] || subject}</span>
                          <span className="text-muted-foreground">{count} 次</span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-500 rounded-full transition-all"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
