"use client"

import { createContext, useContext, useRef, useEffect, useState, type ReactNode, type KeyboardEvent } from "react"
import { Send, X } from "lucide-react"

import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { useDialogFocus } from "@/components/site/use-dialog-focus"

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
  const inputRef = useRef<HTMLInputElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const dialogRef = useDialogFocus<HTMLDivElement>(true, onClose, { initialFocusRef: inputRef })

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
      <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm" onClick={onClose} />
      <div
        ref={dialogRef}
        className="surface-panel relative flex h-[520px] w-full max-w-2xl flex-col overflow-hidden rounded-2xl"
        role="dialog"
        aria-modal="true"
        aria-label="Chat tư vấn"
        tabIndex={-1}
      >
        <button
          className="has-tooltip absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full border border-vtn-purple/25 bg-white/85 text-vtn-purple transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onClick={onClose}
          aria-label="Đóng"
          title="Đóng chat"
          data-tooltip="Đóng chat"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex-1 space-y-4 overflow-y-auto p-6 pt-14">
          {messages.map((msg, i) => (
            <div key={i} className={cn("flex", msg.role === "bot" ? "justify-end" : "justify-start")}>
              <p
                className={cn(
                  "max-w-[72%] rounded-2xl px-4 py-3 text-sm leading-6 shadow-sm",
                  msg.role === "bot"
                    ? "bg-white/95 text-vtn-dark shadow-[0_8px_22px_rgba(30,64,175,.08)]"
                    : "blue-panel text-white",
                )}
              >
                {msg.text}
              </p>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        <div className="p-4 pt-0">
          <div className="flex items-center gap-2 rounded-full border border-vtn-purple/20 bg-white/95 px-4 py-2 shadow-[0_10px_28px_rgba(30,64,175,.1)]">
            <Input
              ref={inputRef}
              className="border-0 bg-transparent px-0 text-sm shadow-none placeholder:text-vtn-dark/45 focus-visible:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
              placeholder="Nhập thông tin bạn muốn hỏi"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
            />
            <button onClick={send} className="has-tooltip grid h-9 w-9 shrink-0 place-items-center rounded-full bg-vtn-lime text-vtn-dark transition hover:bg-vtn-lime-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Gửi tin nhắn" title="Gửi tin nhắn" data-tooltip="Gửi tin nhắn">
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
