import { ChatContainer } from '@/components/chat/chat-container'

export const dynamic = 'force-dynamic'

export default function ChatPage() {
  return (
    <div className="h-[calc(100vh-3.5rem)] md:h-screen">
      <ChatContainer />
    </div>
  )
}
