"use client";

import { useState, useRef, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Send, Trash2, Bot, User, Loader2 } from "lucide-react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";

export default function ChatPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [isFetchingHistory, setIsFetchingHistory] = useState(true);
  const messagesEndRef = useRef(null);

  // Custom dialog state to replace native window.confirm for a cleaner UI
  const [showClearModal, setShowClearModal] = useState(false);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load chat history on mount
  useEffect(() => {
    async function loadHistory() {
      try {
        const res = await fetch("/api/chat");
        if (res.ok) {
          const data = await res.json();
          setMessages(data.messages || []);
        } else {
          toast.error("Failed to load chat history");
        }
      } catch (e) {
        toast.error("Network error loading history");
      } finally {
        setIsFetchingHistory(false);
      }
    }
    loadHistory();
  }, []);

  const handleClearHistory = async () => {
    setShowClearModal(false);
    setIsClearing(true);
    try {
      const res = await fetch("/api/chat/history", { method: "DELETE" });
      if (res.ok) {
        setMessages([]);
        toast.success("Chat history cleared");
      } else {
        toast.error("Failed to clear history");
      }
    } catch (e) {
      toast.error("Network error clearing history");
    } finally {
      setIsClearing(false);
    }
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");

    // Add user message to UI immediately for optimistic rendering
    const newMessage = { role: "user", message: userMessage, id: Date.now() };
    setMessages(prev => [...prev, newMessage]);
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage })
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        toast.error(errorData.error || "Failed to communicate with AI");
        setIsLoading(false);
        return;
      }

      // Add a placeholder assistant message that we will stream into
      setMessages(prev => [...prev, { role: "assistant", message: "", id: "streaming" }]);

      // Reading the streamed response chunks
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let streamedResponse = "";

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;

        if (value) {
          const chunk = decoder.decode(value, { stream: true });
          // Extract text from Gemini's JSON stream chunks manually
          try {
            // Gemini stream format contains many text fields inside JSON arrays.
            // We use Regex to pull just the raw text strings out of each chunk.
            const textMatches = Array.from(chunk.matchAll(/"text":\s*"([^"\\]*(?:\\.[^"\\]*)*)"/g));
            if (textMatches.length > 0) {
              const extractedText = textMatches.map(m => m[1].replace(/\\n/g, '\n').replace(/\\"/g, '"')).join('');
              streamedResponse += extractedText;

              // Update the streaming message in the UI sequentially
              setMessages(prev => {
                const newMessages = [...prev];
                const targetIndex = newMessages.findIndex(m => m.id === "streaming");
                if (targetIndex !== -1) {
                  newMessages[targetIndex] = { ...newMessages[targetIndex], message: streamedResponse };
                }
                return newMessages;
              });
            }
          } catch (e) {
            console.error("Stream parse error during chunk append", e);
          }
        }
      }

      // Finalize the message ID so it's not "streaming" anymore
      setMessages(prev => {
        const newMessages = [...prev];
        const targetIndex = newMessages.findIndex(m => m.id === "streaming");
        if (targetIndex !== -1) {
          newMessages[targetIndex] = { ...newMessages[targetIndex], id: Date.now() };
        }
        return newMessages;
      });

    } catch (error) {
      console.error("Chat error:", error);
      toast.error("Network error while communicating with AI");
      // Remove the streaming placeholder if it failed
      setMessages(prev => prev.filter(m => m.id !== "streaming"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto h-[calc(100vh-2rem)] flex flex-col bg-white dark:bg-[#1E1E1E] rounded-2xl shadow-sm border border-[#E0E0E0] dark:border-[#404040] overflow-hidden">

        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E0E0E0] dark:border-[#404040] flex justify-between items-center bg-white dark:bg-[#1E1E1E] z-10">
          <div>
            <h1 className="text-xl font-bold text-[#0D0D0D] dark:text-white flex items-center gap-2">
              <Bot className="text-[#8B70F6]" size={24} />
              AI Study Assistant
            </h1>
            <p className="text-sm text-[#6F6E6B] dark:text-[#B0B0B0]">
              Ask questions or get help with your subjects
            </p>
          </div>

          <button
            onClick={() => setShowClearModal(true)}
            disabled={messages.length === 0 || isFetchingHistory}
            className="p-2 text-[#6F6E6B] hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Clear Chat History"
          >
            <Trash2 size={20} />
          </button>
        </div>

        {/* Chat Messages Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {isFetchingHistory ? (
            <div className="flex flex-col items-center justify-center h-full text-[#6F6E6B] dark:text-[#B0B0B0]">
              <Loader2 className="animate-spin mb-4" size={32} />
              <p>Loading your conversation...</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center max-w-sm mx-auto">
              <div className="w-16 h-16 bg-[#F5F4F0] dark:bg-[#262626] rounded-full flex items-center justify-center mb-4">
                <Bot size={32} className="text-[#8B70F6]" />
              </div>
              <h3 className="text-lg font-semibold text-[#0D0D0D] dark:text-white mb-2">How can I help you study today?</h3>
              <p className="text-[#6F6E6B] dark:text-[#B0B0B0] text-sm leading-relaxed">
                I can explain complex topics, help organize your study plan, or test your knowledge on specific subjects.
              </p>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div
                key={msg.id || idx}
                className={`flex gap-4 ${msg.role === "assistant" ? "justify-start" : "justify-end"}`}
              >
                {msg.role === "assistant" && (
                  <div className="w-8 h-8 rounded-full bg-[#8B70F6] flex items-center justify-center flex-shrink-0 mt-1">
                    <Bot size={18} className="text-white" />
                  </div>
                )}

                <div
                  className={`max-w-[80%] rounded-2xl px-5 py-3.5 prose prose-sm dark:prose-invert ${msg.role === "assistant"
                      ? "bg-[#F5F4F0] dark:bg-[#262626] text-[#0D0D0D] dark:text-white border border-[#E0E0E0] dark:border-[#404040]"
                      : "bg-[#8B70F6] text-white"
                    }`}
                >
                  {/* Streaming indicator or message content */}
                  {msg.id === "streaming" && msg.message === "" ? (
                    <div className="flex items-center gap-1.5 h-5">
                      <span className="w-1.5 h-1.5 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce"></span>
                      <span className="w-1.5 h-1.5 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                      <span className="w-1.5 h-1.5 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                    </div>
                  ) : (
                    <ReactMarkdown
                      components={{
                        p: ({ node, ...props }) => <p className="mb-2 last:mb-0 leading-relaxed" {...props} />,
                        ul: ({ node, ...props }) => <ul className="list-disc pl-4 mb-2" {...props} />,
                        ol: ({ node, ...props }) => <ol className="list-decimal pl-4 mb-2" {...props} />,
                        code: ({ node, inline, ...props }) =>
                          inline ?
                            <code className="bg-black/10 dark:bg-white/10 px-1 py-0.5 rounded text-sm font-mono" {...props} /> :
                            <pre className="bg-[#1E1E1E] text-white p-3 rounded-xl overflow-x-auto text-sm my-2"><code {...props} /></pre>
                      }}
                    >
                      {msg.message}
                    </ReactMarkdown>
                  )}
                </div>

                {msg.role === "user" && (
                  <div className="w-8 h-8 rounded-full bg-[#E0E0E0] dark:bg-[#404040] flex items-center justify-center flex-shrink-0 mt-1">
                    <User size={18} className="text-[#6F6E6B] dark:text-[#B0B0B0]" />
                  </div>
                )}
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white dark:bg-[#1E1E1E] border-t border-[#E0E0E0] dark:border-[#404040]">
          <form onSubmit={handleSubmit} className="relative max-w-3xl mx-auto flex items-end gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me anything about your studies..."
              className="flex-1 max-h-32 min-h-[56px] resize-none bg-[#F5F4F0] dark:bg-[#262626] border border-[#E0E0E0] dark:border-[#404040] rounded-2xl px-5 py-4 text-[15px] text-[#0D0D0D] dark:text-white placeholder:text-[#6F6E6B]/70 dark:placeholder:text-[#B0B0B0]/70 focus:outline-none focus:ring-2 focus:ring-[#8B70F6]/50 transition-shadow"
              disabled={isLoading}
              rows={1}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="h-[56px] w-[56px] flex items-center justify-center bg-[#8B70F6] hover:bg-[#7A5CE6] text-white rounded-2xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
            >
              {isLoading ? <Loader2 size={24} className="animate-spin" /> : <Send size={24} className="ml-1" />}
            </button>
          </form>
          <p className="text-center text-xs text-[#6F6E6B] dark:text-[#B0B0B0] mt-3 pb-1">
            AI responses may occasionally be inaccurate. Shift + Enter for a new line.
          </p>
        </div>

        {/* Validation Modal */}
        {showClearModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#1E1E1E] rounded-2xl max-w-sm w-full p-6 shadow-xl border border-[#E0E0E0] dark:border-[#404040]">
              <h3 className="text-lg font-semibold text-[#0D0D0D] dark:text-white mb-2">Clear History?</h3>
              <p className="text-[#6F6E6B] dark:text-[#B0B0B0] text-sm mb-6">
                Are you sure you want to delete your entire chat conversation? This action cannot be undone.
              </p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setShowClearModal(false)}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-[#6F6E6B] hover:bg-[#F5F4F0] dark:hover:bg-[#262626]"
                >
                  Cancel
                </button>
                <button
                  onClick={handleClearHistory}
                  disabled={isClearing}
                  className="px-4 py-2 rounded-xl text-sm font-medium bg-red-500 hover:bg-red-600 text-white flex items-center gap-2"
                >
                  {isClearing ? <Loader2 size={16} className="animate-spin" /> : "Delete"}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
}
