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
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  useEffect(() => {
    document.body.style.overflow = "hidden"
    return () => { document.body.style.overflow = "" }
  }, [])

  useEffect(() => {
    const el = dialogRef.current
    if (!el) return
    const focusables = el.querySelectorAll<HTMLElement>(
      'button, input, [tabindex]:not([tabindex="-1"])',
    )
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    first?.focus()

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") { onClose(); return }
      if (e.key !== "Tab") return
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last?.focus() }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first?.focus() }
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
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

  function handleKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") send()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
        aria-label="Đóng trợ lý tư vấn"
      />
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label="Trợ lý tư vấn" className="relative flex h-[520px] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-vtn-lavender shadow-2xl">
        <button
          className="absolute right-4 top-4 z-10 grid h-8 w-8 place-items-center rounded-full border-2 border-vtn-purple text-vtn-purple hover:bg-vtn-purple/10"
          onClick={onClose}
          aria-label="Đóng"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex-1 space-y-4 overflow-y-auto p-6 pt-14">
          {messages.map((msg, i) => (
            <div key={i} className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}>
              <p
                className={cn(
                  "max-w-[72%] rounded-2xl px-4 py-3 text-sm leading-6",
                  msg.role === "user"
                    ? "bg-vtn-purple text-white"
                    : "bg-[#e0daf5] text-vtn-dark",
                )}
              >
                {msg.text}
              </p>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        <div className="p-4 pt-0">
          <div className="flex items-center gap-2 rounded-full border-2 border-vtn-purple/30 bg-white px-4 py-2">
            <Input
              className="border-0 bg-transparent px-0 text-sm focus-visible:ring-0 placeholder:text-vtn-dark/40"
              placeholder="Nhập thông tin bạn muốn hỏi"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
            />
            <button onClick={send} className="shrink-0 text-vtn-purple hover:text-vtn-purple/70">
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
