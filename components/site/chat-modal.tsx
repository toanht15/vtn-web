"use client"

import { createContext, useContext, useRef, useEffect, useState, type ReactNode, type KeyboardEvent } from "react"
import { Send, X } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

type Message = { role: "bot" | "user"; text: string }

const WELCOME: Message = {
  role: "bot",
  text: "Xin chào! Tôi có thể giúp bạn tìm hiểu thông tin khoá học, lịch học, học phí và hồ sơ. Bạn muốn kiểm tra nội dung nào trước?",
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
        {
          role: "bot",
          text: "Cảm ơn bạn đã liên hệ. Tư vấn viên sẽ phản hồi và xác nhận thông tin trước khi bạn cần đưa ra quyết định đăng ký.",
        },
      ])
    }, 800)
  }

  function handleKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") send()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-vtn-dark/45 backdrop-blur-sm" onClick={onClose} />
      <div className="modal-panel relative flex h-[min(520px,_88vh)] w-full max-w-2xl flex-col overflow-hidden rounded-[10px] bg-vtn-lavender shadow-[0_24px_70px_rgba(15,23,42,.18)]">
        <button
          className="icon-button absolute right-4 top-4 z-10 grid h-8 w-8 place-items-center rounded-full border border-vtn-blue/30 bg-white/80 text-vtn-blue hover:bg-vtn-blue/10"
          onClick={onClose}
          aria-label="Đóng"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="border-b border-slate-200 bg-white px-6 py-4">
          <h2 className="pr-10 text-base font-black text-vtn-dark">Hỏi thông tin khóa học</h2>
          <p className="mt-1 text-xs leading-5 text-slate-600">
            Bạn có thể hỏi trước, kiểm tra kỹ và không cần đăng ký ngay.
          </p>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          {messages.map((msg, i) => (
            <div key={i} className={cn("flex", msg.role === "bot" ? "justify-start" : "justify-end")}>
              <p
                className={cn(
                  "max-w-[78%] rounded-[10px] px-4 py-3 text-sm leading-6",
                  msg.role === "bot"
                    ? "bg-white text-vtn-dark shadow-sm"
                    : "bg-vtn-blue text-white",
                )}
              >
                {msg.text}
              </p>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        <div className="p-4 pt-0">
          <div className="flex items-end gap-2 rounded-[10px] border border-vtn-blue/20 bg-white px-4 py-3 shadow-sm">
            <div className="min-w-0 flex-1">
              <Label htmlFor="chat-message" className="sr-only">Nội dung câu hỏi</Label>
              <Input
                id="chat-message"
                className="border-0 bg-transparent px-0 text-sm text-vtn-dark focus-visible:ring-0"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKey}
              />
            </div>
            <button
              type="button"
              onClick={send}
              className="icon-button shrink-0 rounded-full bg-vtn-blue p-2 text-white hover:bg-blue-700"
              aria-label="Gửi tin nhắn"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
