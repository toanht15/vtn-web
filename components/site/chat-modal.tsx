"use client"

import { createContext, useContext, useRef, useEffect, useState, type ReactNode, type KeyboardEvent } from "react"
import { Send, X } from "lucide-react"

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

  function handleKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") send()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-vtn-blue-deep/50 backdrop-blur-sm" onClick={onClose} />
      <div className="bezel relative h-[540px] w-full max-w-2xl">
        <div className="bezel-core flex h-full flex-col overflow-hidden">
          <button
            className="absolute right-5 top-5 z-10 grid h-9 w-9 place-items-center rounded-full bg-vtn-lavender text-vtn-blue motion-smooth hover:bg-vtn-blue hover:text-white"
            onClick={onClose}
            aria-label="Đóng"
          >
            <X className="h-4 w-4" strokeWidth={1.45} />
          </button>

        <div className="flex-1 space-y-4 overflow-y-auto p-6 pt-16">
          {messages.map((msg, i) => (
            <div key={i} className={cn("flex", msg.role === "bot" ? "justify-end" : "justify-start")}>
              <p
                className={cn(
                  "max-w-[72%] rounded-[1.25rem] px-4 py-3 text-sm leading-6",
                  msg.role === "bot"
                    ? "bg-vtn-lavender text-vtn-dark"
                    : "italic text-vtn-dark/75",
                )}
              >
                {msg.text}
              </p>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        <div className="p-4 pt-0">
          <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2 ring-1 ring-vtn-blue/15">
            <Input
              className="border-0 bg-transparent px-0 text-sm ring-0 placeholder:text-vtn-dark/40 focus-visible:ring-0"
              placeholder="Nhập thông tin bạn muốn hỏi"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
            />
            <button onClick={send} className="shrink-0 text-vtn-blue motion-smooth hover:text-vtn-blue-deep">
              <Send className="h-4 w-4" strokeWidth={1.45} />
            </button>
          </div>
        </div>
        </div>
      </div>
    </div>
  )
}
