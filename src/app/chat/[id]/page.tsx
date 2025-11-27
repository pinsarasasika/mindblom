'use client';

import { continueAIChatAction, startAiChatAction } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ArrowLeft, Loader2, Send, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import React, { useState, useEffect, useRef } from 'react';

type Message = {
  role: 'user' | 'model';
  content: string;
};

export default function ChatPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const journalEntryContent = searchParams.get('entry');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!journalEntryContent) {
      router.push('/');
      return;
    }

    const startChat = async () => {
      setIsLoading(true);
      const result = await startAiChatAction(journalEntryContent);
      if (result && 'aiResponse' in result) {
        setMessages([
          {
            role: 'model',
            content: result.aiResponse,
          },
        ]);
      } else {
        setMessages([
          {
            role: 'model',
            content: 'Sorry, I had trouble starting our chat. Please try again later.',
          },
        ]);
      }
      setIsLoading(false);
    };

    startChat();
  }, [journalEntryContent, router]);
  
  useEffect(() => {
    if (scrollAreaRef.current) {
        // A hack to make the scroll area scroll to the bottom.
        // It seems like the ref is not getting the scrollHeight immediately.
        setTimeout(() => {
            const viewport = scrollAreaRef.current?.querySelector('div[data-radix-scroll-area-viewport]');
            if (viewport) {
                viewport.scrollTop = viewport.scrollHeight;
            }
        }, 100);
    }
  }, [messages]);

  const handleSend = async () => {
    if (input.trim() === '') return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    
    // Get the last 10 messages to keep the context size manageable
    const history = messages.slice(-10);

    const result = await continueAIChatAction(history, input);

    if (result && 'aiResponse' in result) {
      setMessages(prev => [...prev, { role: 'model', content: result.aiResponse }]);
    } else {
      setMessages(prev => [
        ...prev,
        {
          role: 'model',
          content: 'Sorry, something went wrong. Please try again.',
        },
      ]);
    }
    setIsLoading(false);
  };

  return (
    <div className="flex h-screen flex-col bg-background">
       <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-card px-4">
        <Button variant="ghost" size="icon" asChild>
            <Link href="/">
                <ArrowLeft />
                <span className="sr-only">Back to Dashboard</span>
            </Link>
        </Button>
        <div className="flex items-center gap-2">
            <Sparkles className="text-primary-foreground fill-primary" />
            <h1 className="font-headline text-xl font-semibold">AI Friend</h1>
        </div>
        <div className="w-8" />
      </header>

      <main className="flex-1 overflow-hidden">
        <ScrollArea className="h-full" ref={scrollAreaRef}>
          <div className="p-4 md:p-6 space-y-6">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex items-end gap-3 ${
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {message.role === 'model' && (
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                    <Sparkles className="text-primary-foreground w-5 h-5" />
                  </div>
                )}
                <div
                  className={`max-w-md rounded-2xl p-3 shadow-sm ${
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground rounded-br-none'
                      : 'bg-secondary rounded-bl-none'
                  }`}
                >
                  <p className="font-body text-sm">{message.content}</p>
                </div>
                 {message.role === 'user' && (
                   <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                     <span className="font-semibold text-muted-foreground text-sm">You</span>
                   </div>
                 )}
              </div>
            ))}
            {isLoading && (
              <div className="flex items-end gap-3 justify-start">
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                    <Sparkles className="text-primary-foreground w-5 h-5" />
                  </div>
                   <div className="max-w-md rounded-2xl p-3 shadow-sm bg-secondary rounded-bl-none">
                     <Loader2 className="animate-spin text-muted-foreground" />
                   </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </main>

      <footer className="sticky bottom-0 border-t bg-card p-4">
        <div className="relative">
          <Input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !isLoading && handleSend()}
            placeholder="Type your message..."
            className="pr-12 h-12 text-base"
            disabled={isLoading}
          />
          <Button
            type="submit"
            size="icon"
            className="absolute right-2 top-1/2 -translate-y-1/2"
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
          >
            <Send className="h-5 w-5"/>
            <span className="sr-only">Send</span>
          </Button>
        </div>
      </footer>
    </div>
  );
}
