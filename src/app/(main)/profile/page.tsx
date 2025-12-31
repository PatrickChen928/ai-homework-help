'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { User, GraduationCap, Loader2, Check } from 'lucide-react'

export const dynamic = 'force-dynamic'

const gradeOptions = [
  { value: 'primary_1', label: '小学一年级' },
  { value: 'primary_2', label: '小学二年级' },
  { value: 'primary_3', label: '小学三年级' },
  { value: 'primary_4', label: '小学四年级' },
  { value: 'primary_5', label: '小学五年级' },
  { value: 'primary_6', label: '小学六年级' },
  { value: 'middle_1', label: '初中一年级' },
  { value: 'middle_2', label: '初中二年级' },
  { value: 'middle_3', label: '初中三年级' },
  { value: 'high_1', label: '高中一年级' },
  { value: 'high_2', label: '高中二年级' },
  { value: 'high_3', label: '高中三年级' },
]

const learningStyleOptions = [
  { value: 'visual', label: '视觉型', description: '喜欢通过图表、图像学习' },
  { value: 'auditory', label: '听觉型', description: '喜欢通过讲解、讨论学习' },
  { value: 'kinesthetic', label: '动觉型', description: '喜欢动手实践、做题学习' },
  { value: 'balanced', label: '综合型', description: '综合多种学习方式' },
]

export default function ProfilePage() {
  const [profile, setProfile] = useState<{
    full_name: string
    grade_level: string
    school_name: string
    learning_style: string
  }>({
    full_name: '',
    grade_level: '',
    school_name: '',
    learning_style: 'balanced',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const supabase = createClient()

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('profiles')
      .select('full_name, grade_level, school_name, learning_style')
      .eq('id', user.id)
      .single()

    if (data) {
      setProfile({
        full_name: data.full_name || '',
        grade_level: data.grade_level || '',
        school_name: data.school_name || '',
        learning_style: data.learning_style || 'balanced',
      })
    }
    setLoading(false)
  }

  const handleSave = async () => {
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: profile.full_name,
        grade_level: profile.grade_level,
        school_name: profile.school_name,
        learning_style: profile.learning_style,
      })
      .eq('id', user.id)

    setSaving(false)
    if (!error) {
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="container max-w-2xl py-8 px-4">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-2">个人中心</h1>
        <p className="text-muted-foreground">管理你的个人信息和学习偏好</p>
      </div>

      <div className="space-y-6">
        {/* 基本信息 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <User className="w-5 h-5" />
              基本信息
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">姓名</Label>
              <Input
                id="fullName"
                value={profile.full_name}
                onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                placeholder="请输入姓名"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="schoolName">学校</Label>
              <Input
                id="schoolName"
                value={profile.school_name}
                onChange={(e) => setProfile({ ...profile, school_name: e.target.value })}
                placeholder="请输入学校名称"
              />
            </div>
          </CardContent>
        </Card>

        {/* 学习信息 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <GraduationCap className="w-5 h-5" />
              学习信息
            </CardTitle>
            <CardDescription>这些信息将帮助AI更好地辅导你</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>年级</Label>
              <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
                {gradeOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setProfile({ ...profile, grade_level: option.value })}
                    className={`px-3 py-2 text-sm rounded-lg border transition-colors ${
                      profile.grade_level === option.value
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-background hover:bg-muted border-input'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>学习风格</Label>
              <div className="grid grid-cols-2 gap-2">
                {learningStyleOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setProfile({ ...profile, learning_style: option.value })}
                    className={`p-3 text-left rounded-lg border transition-colors ${
                      profile.learning_style === option.value
                        ? 'bg-primary/10 border-primary'
                        : 'bg-background hover:bg-muted border-input'
                    }`}
                  >
                    <div className="font-medium text-sm">{option.label}</div>
                    <div className="text-xs text-muted-foreground">{option.description}</div>
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 保存按钮 */}
        <Button onClick={handleSave} disabled={saving} className="w-full">
          {saving ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : saved ? (
            <Check className="w-4 h-4 mr-2" />
          ) : null}
          {saved ? '已保存' : '保存设置'}
        </Button>
      </div>
    </div>
  )
}
