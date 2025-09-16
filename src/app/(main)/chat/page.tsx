import { ChatClient } from "@/components/chat/chat-client";

export default function ChatPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight mb-4">AI Chat Assistant</h1>
      <p className="text-muted-foreground mb-8">
        Your personal assistant for study help, productivity coaching, and daily reflections.
      </p>
      <ChatClient />
    </div>
  );
}
