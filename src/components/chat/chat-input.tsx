'use client'

import { useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Send, Square, ImagePlus } from 'lucide-react'

interface ChatInputProps {
  input: string
  setInput: (value: string) => void
  onSubmit: (e: React.FormEvent) => void
  isLoading: boolean
  onStop: () => void
}

export function ChatInput({
  input,
  setInput,
  onSubmit,
  isLoading,
  onStop,
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // 自动调整高度
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`
    }
  }, [input])

  // 处理键盘事件
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (input.trim() && !isLoading) {
        onSubmit(e)
      }
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex items-end gap-2">
      <div className="flex-1 relative">
        <Textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="输入你的问题..."
          disabled={isLoading}
          className="min-h-[44px] max-h-[200px] resize-none pr-12"
          rows={1}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute right-2 bottom-1.5 h-8 w-8 opacity-70 hover:opacity-100"
          disabled={isLoading}
        >
          <ImagePlus className="h-4 w-4" />
          <span className="sr-only">上传图片</span>
        </Button>
      </div>
      {isLoading ? (
        <Button type="button" variant="destructive" size="icon" onClick={onStop}>
          <Square className="h-4 w-4" />
          <span className="sr-only">停止</span>
        </Button>
      ) : (
        <Button type="submit" size="icon" disabled={!input.trim()}>
          <Send className="h-4 w-4" />
          <span className="sr-only">发送</span>
        </Button>
      )}
    </form>
  )
}
