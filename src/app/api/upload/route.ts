import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { nanoid } from 'nanoid'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File
    const conversationId = formData.get('conversationId') as string | null

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // 验证文件类型
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/heic']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: 'Invalid file type' }, { status: 400 })
    }

    // 验证文件大小 (最大 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'File too large' }, { status: 400 })
    }

    // 生成唯一路径
    const fileExt = file.name.split('.').pop()
    const fileName = `${user.id}/${nanoid()}.${fileExt}`

    // 上传到Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from('homework-images')
      .upload(fileName, file, {
        contentType: file.type,
        upsert: false,
      })

    if (uploadError) {
      console.error('Upload error:', uploadError)
      return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
    }

    // 获取公开URL
    const { data: { publicUrl } } = supabase.storage
      .from('homework-images')
      .getPublicUrl(fileName)

    // 执行OCR识别 (使用GPT-4 Vision)
    let ocrText = ''
    let ocrConfidence = 0

    try {
      const ocrResult = await performOCR(publicUrl)
      ocrText = ocrResult.text
      ocrConfidence = ocrResult.confidence
    } catch (error) {
      console.error('OCR error:', error)
      // OCR失败不影响上传
    }

    // 保存记录
    const { data: imageRecord, error: dbError } = await supabase
      .from('uploaded_images')
      .insert({
        user_id: user.id,
        conversation_id: conversationId || null,
        storage_path: fileName,
        original_filename: file.name,
        mime_type: file.type,
        size_bytes: file.size,
        ocr_text: ocrText,
        ocr_confidence: ocrConfidence,
      })
      .select()
      .single()

    if (dbError) {
      console.error('DB error:', dbError)
    }

    return NextResponse.json({
      id: imageRecord?.id,
      url: publicUrl,
      ocrText: ocrText,
      ocrConfidence: ocrConfidence,
    })
  } catch (error) {
    console.error('Upload API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// OCR处理函数 (使用GPT-4 Vision)
async function performOCR(imageUrl: string): Promise<{ text: string; confidence: number }> {
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    throw new Error('OpenAI API key not configured')
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              image_url: { url: imageUrl },
            },
            {
              type: 'text',
              text: `请仔细识别这张图片中的题目内容。

要求：
1. 准确识别所有文字，包括数学公式和符号
2. 保持原有的格式和结构
3. 数学公式使用LaTeX格式表示
4. 如果有选项，保持选项格式

请直接输出识别的题目内容，不要添加其他说明。`,
            },
          ],
        },
      ],
      max_tokens: 1000,
    }),
  })

  if (!response.ok) {
    throw new Error('OCR request failed')
  }

  const data = await response.json()
  const text = data.choices?.[0]?.message?.content || ''

  return {
    text,
    confidence: 0.9, // GPT-4 Vision 通常有较高的准确率
  }
}
