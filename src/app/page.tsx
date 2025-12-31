import Link from 'next/link'
import { Button } from '@/components/ui/button'
import {
  GraduationCap,
  MessageSquare,
  Brain,
  Lightbulb,
  ArrowRight,
  CheckCircle,
} from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800">
      {/* 导航栏 */}
      <header className="container mx-auto px-4 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-primary-foreground" />
          </div>
          <span className="font-bold text-xl">AI学习助手</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/login">
            <Button variant="ghost">登录</Button>
          </Link>
          <Link href="/register">
            <Button>免费注册</Button>
          </Link>
        </div>
      </header>

      {/* Hero区域 */}
      <main className="container mx-auto px-4 pt-16 pb-24">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            让学习变得更智能
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            采用苏格拉底式教学法，我们不直接给答案，而是引导你一步步思考，
            <br className="hidden md:block" />
            真正理解和掌握知识，培养独立解决问题的能力。
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link href="/register">
              <Button size="lg" className="gap-2">
                开始学习
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline">
                已有账号？登录
              </Button>
            </Link>
          </div>
        </div>

        {/* 特色功能 */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <div className="bg-card p-6 rounded-xl border shadow-sm">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center mb-4">
              <MessageSquare className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="font-semibold text-lg mb-2">对话式学习</h3>
            <p className="text-muted-foreground text-sm">
              通过自然对话的方式提问，AI会像一位耐心的老师一样，通过提问引导你思考。
            </p>
          </div>

          <div className="bg-card p-6 rounded-xl border shadow-sm">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center mb-4">
              <Brain className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="font-semibold text-lg mb-2">智能记忆</h3>
            <p className="text-muted-foreground text-sm">
              系统会记住你的学习进度和薄弱点，提供个性化的辅导和复习建议。
            </p>
          </div>

          <div className="bg-card p-6 rounded-xl border shadow-sm">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center mb-4">
              <Lightbulb className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="font-semibold text-lg mb-2">渐进式引导</h3>
            <p className="text-muted-foreground text-sm">
              不直接给答案，而是通过提示和问题，引导你自己找到解决方案。
            </p>
          </div>
        </div>

        {/* 支持的学科 */}
        <div className="text-center mb-16">
          <h2 className="text-2xl font-bold mb-6">支持多学科辅导</h2>
          <div className="flex flex-wrap justify-center gap-3">
            {['数学', '语文', '英语', '物理', '化学', '生物', '历史', '地理'].map((subject) => (
              <span
                key={subject}
                className="px-4 py-2 bg-muted rounded-full text-sm font-medium"
              >
                {subject}
              </span>
            ))}
          </div>
        </div>

        {/* 特点列表 */}
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8">为什么选择我们？</h2>
          <div className="space-y-4">
            {[
              '苏格拉底式教学 - 引导思考，而非灌输答案',
              '拍照识题 - 支持拍照上传题目，自动识别',
              '学习追踪 - 记录学习进度，分析薄弱环节',
              '知识检索 - 智能检索相关知识点，精准辅导',
              '多AI支持 - 支持GPT-4和Claude，选择最适合的AI',
            ].map((feature, index) => (
              <div key={index} className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
                <span>{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* 页脚 */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>AI学习助手 - 让每个孩子都能享受优质教育</p>
        </div>
      </footer>
    </div>
  )
}
