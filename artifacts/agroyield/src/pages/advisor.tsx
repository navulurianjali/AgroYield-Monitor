import React, { useState, useEffect, useRef } from "react";
import { 
  useListAnthropicConversations, getListAnthropicConversationsQueryKey,
  useGetAnthropicConversation, getGetAnthropicConversationQueryKey,
  useListAnthropicMessages, getListAnthropicMessagesQueryKey,
  useCreateAnthropicConversation
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import { MessageCircle, Send, Plus, Loader2, Sprout, Bot } from "lucide-react";

export default function Advisor() {
  const queryClient = useQueryClient();
  const [activeId, setActiveId] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [streamingContent, setStreamingContent] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data: conversations, isLoading: loadingConvs } = useListAnthropicConversations({
    query: { queryKey: getListAnthropicConversationsQueryKey() }
  });

  const { data: messages, isLoading: loadingMsgs } = useListAnthropicMessages(activeId!, {
    query: { enabled: !!activeId, queryKey: getListAnthropicMessagesQueryKey(activeId!) }
  });

  const createConv = useCreateAnthropicConversation();

  useEffect(() => {
    if (conversations?.length && !activeId) {
      setActiveId(conversations[0].id);
    }
  }, [conversations, activeId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamingContent]);

  const handleNewChat = () => {
    createConv.mutate({ data: { title: "New Conversation" } }, {
      onSuccess: (newConv) => {
        queryClient.invalidateQueries({ queryKey: getListAnthropicConversationsQueryKey() });
        setActiveId(newConv.id);
      }
    });
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !activeId || isStreaming) return;

    const userText = input;
    setInput("");
    
    // Optimistically update UI could go here, but let's stick to simple stream append
    setIsStreaming(true);
    setStreamingContent("");

    try {
      const base = (import.meta.env.BASE_URL || "/").replace(/\/$/, "");
      const res = await fetch(`${base}/api/anthropic/conversations/${activeId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: userText }),
      });
      
      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const events = buf.split("\n\n");
        buf = events.pop() ?? "";
        for (const evt of events) {
          if (!evt.startsWith("data:")) continue;
          try {
            const json = JSON.parse(evt.slice(5).trim());
            if (json.content) {
              setStreamingContent(prev => prev + json.content);
            }
            if (json.done) {
              break;
            }
          } catch(e) {}
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsStreaming(false);
      setStreamingContent("");
      queryClient.invalidateQueries({ queryKey: getListAnthropicMessagesQueryKey(activeId) });
    }
  };

  return (
    <div className="flex h-[calc(100dvh-64px)] md:h-[calc(100dvh-64px)] w-full">
      {/* Sidebar (Desktop) */}
      <div className="hidden md:flex flex-col w-72 border-r border-border bg-white">
        <div className="p-4 border-b border-border">
          <Button onClick={handleNewChat} className="w-full bg-primary/10 text-primary hover:bg-primary/20 border-none">
            <Plus className="w-4 h-4 mr-2" /> New Chat
          </Button>
        </div>
        <ScrollArea className="flex-1">
          {loadingConvs ? (
            <div className="p-4 flex justify-center"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>
          ) : (
            <div className="p-2 space-y-1">
              {conversations?.map(c => (
                <button
                  key={c.id}
                  onClick={() => setActiveId(c.id)}
                  className={`w-full text-left px-3 py-3 rounded-lg text-sm truncate transition-colors ${activeId === c.id ? 'bg-primary text-primary-foreground font-medium shadow-sm' : 'text-foreground hover:bg-muted'}`}
                >
                  {c.title || "Conversation"}
                </button>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-background/50">
        <div className="flex-1 overflow-y-auto p-4 md:p-6" ref={scrollRef}>
          {activeId ? (
            <div className="max-w-3xl mx-auto space-y-6">
              {messages?.length === 0 && !isStreaming ? (
                <div className="flex flex-col items-center justify-center h-64 text-center">
                  <div className="bg-primary/10 p-4 rounded-full mb-4">
                    <Bot className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">Crop Advisor AI</h3>
                  <p className="text-muted-foreground max-w-sm">Ask about pests, diseases, fertilizers, or general farming advice.</p>
                </div>
              ) : (
                messages?.map((m, i) => (
                  <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] rounded-2xl px-5 py-3.5 shadow-sm ${m.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-white border border-border text-foreground'}`}>
                      <p className="whitespace-pre-wrap leading-relaxed text-[15px]">{m.content}</p>
                    </div>
                  </div>
                ))
              )}
              {isStreaming && (
                <div className="flex justify-start">
                  <div className="max-w-[85%] rounded-2xl px-5 py-3.5 shadow-sm bg-white border border-border text-foreground">
                    <p className="whitespace-pre-wrap leading-relaxed text-[15px]">{streamingContent}<span className="inline-block w-2 h-4 bg-primary animate-pulse ml-1 align-middle" /></p>
                  </div>
                </div>
              )}
              {/* Dummy element to scroll to */}
              <div className="h-4" />
            </div>
          ) : (
             <div className="flex items-center justify-center h-full text-muted-foreground">
                {loadingConvs ? <Loader2 className="animate-spin w-6 h-6" /> : "Select or create a conversation"}
             </div>
          )}
        </div>
        
        {/* Input Area */}
        <div className="p-4 bg-white border-t border-border shrink-0">
          <form onSubmit={handleSend} className="max-w-3xl mx-auto relative flex items-center">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about your crops..."
              className="pr-14 h-14 rounded-full bg-background border-border shadow-sm text-base focus-visible:ring-primary"
              disabled={!activeId || isStreaming}
            />
            <Button 
              type="submit" 
              size="icon" 
              disabled={!activeId || isStreaming || !input.trim()}
              className="absolute right-2 rounded-full w-10 h-10 bg-primary hover:bg-primary/90 text-white"
            >
              {isStreaming ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5 ml-0.5" />}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
