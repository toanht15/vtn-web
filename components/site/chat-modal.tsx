"use client"

import { createContext, useContext, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react"
import { Bot, Send, X } from "lucide-react"

import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

type Message = { role: "bot" | "user"; text: string }

const WELCOME: Message = {
  role: "bot",
  text: "Xin chào! Tôi có thể giúp bạn tìm hiểu thông tin về các khoá học tại Việt Tinh Nguyên. Bạn muốn hỏi gì?",
}

type ChatModalContextType = { openChat: () => void }
const ChatModalContext = createContext<ChatModalContextType>({ openChat: () => {} })

export function useChatModal() {
  return useContext(ChatModalContext)
}

export function ChatModalProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <ChatModalContext.Provider value={{ openChat: () => setOpen(true) }}>
      {children}
      {open && <ChatModalUI onClose={() => setOpen(false)} />}
    </ChatModalContext.Provider>
  )
}

function ChatModalUI({ onClose }: { onClose: () => void }) {
  const [messages, setMessages] = useState<Message[]>([WELCOME])
  const [input, setInput] = useState("")
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [onClose])

  function send() {
    const text = input.trim()
    if (!text) return
    setMessages((prev) => [...prev, { role: "user", text }])
    setInput("")
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: "Cảm ơn bạn đã liên hệ! Tư vấn viên sẽ phản hồi sớm nhất có thể. Bạn có thể gọi hotline 038.260.2840 để được hỗ trợ ngay." },
      ])
    }, 800)
  }

  function handleKey(e: ReactKeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") send()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="chat-modal-title"
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="surface-card relative flex h-[560px] w-full max-w-2xl flex-col overflow-hidden bg-white shadow-2xl">
        <button
          className="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-full border border-slate-200 text-slate-500 transition hover:border-vtn-purple/40 hover:text-vtn-purple"
          onClick={onClose}
          aria-label="Đóng"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="border-b border-slate-200 bg-slate-50 px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-lime-100 text-vtn-purple">
              <Bot className="h-5 w-5" />
            </span>
            <div>
              <h2 id="chat-modal-title" className="text-lg font-black text-slate-950">Tư vấn viên Việt Tinh Nguyên</h2>
              <p className="text-xs font-semibold text-slate-500">Phản hồi demo, hotline hỗ trợ ngay: 038.260.2840</p>
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-6" role="log" aria-live="polite" aria-relevant="additions">
          {messages.map((msg, i) => (
            <div key={i} className={cn("flex", msg.role === "bot" ? "justify-start" : "justify-end")}>
              <p
                className={cn(
                  "max-w-[78%] rounded-lg px-4 py-3 text-sm leading-6",
                  msg.role === "bot"
                    ? "bg-slate-100 text-slate-700"
                    : "bg-vtn-purple text-white",
                )}
              >
                {msg.text}
              </p>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        <div className="p-4 pt-0">
          <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2">
            <Input
              className="min-h-0 border-0 bg-transparent px-0 text-sm text-slate-950 placeholder:text-slate-500 focus-visible:ring-0"
              placeholder="Nhập thông tin bạn muốn hỏi"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
            />
            <button
              type="button"
              onClick={send}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-vtn-purple text-white transition hover:bg-[#4338ca]"
              aria-label="Gửi tin nhắn"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
