"use client"

import { createContext, useContext, useRef, useEffect, useState, type ReactNode, type KeyboardEvent } from "react"
import { Send, X } from "lucide-react"

import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { useDialogFocus } from "@/components/site/use-dialog-focus"
import { useConsultModal } from "@/components/site/consult-modal"
import { Markdown } from "@/components/site/markdown"
import { FALLBACK_TEXT, WELCOME_TEXT, type ChatMessage } from "@/lib/chat-prompt"

type Message = ChatMessage

const WELCOME: Message = { role: "bot", text: WELCOME_TEXT }

type ChatModalContextType = { openChat: (initialMessage?: string) => void }
const ChatModalContext = createContext<ChatModalContextType>({ openChat: () => {} })

export function useChatModal() {
  return useContext(ChatModalContext)
}

export function ChatModalProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [initialMessage, setInitialMessage] = useState<string | undefined>(undefined)

  function openChat(message?: string) {
    setInitialMessage(message)
    setOpen(true)
  }

  return (
    <ChatModalContext.Provider value={{ openChat }}>
      {children}
      {open && <ChatModalUI initialMessage={initialMessage} onClose={() => setOpen(false)} />}
    </ChatModalContext.Provider>
  )
}

function ChatModalUI({ initialMessage, onClose }: { initialMessage?: string; onClose: () => void }) {
  const { openModal: openConsultForm } = useConsultModal()
  const [messages, setMessages] = useState<Message[]>([WELCOME])
  const [input, setInput] = useState("")
  const [pending, setPending] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const pendingRef = useRef(false)
  const dialogRef = useDialogFocus<HTMLDivElement>(true, onClose, { initialFocusRef: inputRef })

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, pending])

  async function sendText(raw: string) {
    const text = raw.trim()
    if (!text || pendingRef.current) return
    pendingRef.current = true
    const history: Message[] = [...messages, { role: "user", text }]
    setMessages(history)
    setInput("")
    setPending(true)
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      })
      const data = (await res.json()) as { reply?: string }
      setMessages((prev) => [...prev, { role: "bot", text: data.reply ?? FALLBACK_TEXT }])
    } catch {
      setMessages((prev) => [...prev, { role: "bot", text: FALLBACK_TEXT }])
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  // Course Search không-khớp chuyển thẳng chuỗi đã gõ sang đây: tự gửi 1 lần khi mở.
  const seededRef = useRef(false)
  useEffect(() => {
    if (initialMessage && !seededRef.current) {
      seededRef.current = true
      void sendText(initialMessage)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialMessage])

  function send() {
    void sendText(input)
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
          className="has-tooltip absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full border border-vtn-primary/25 bg-white/85 text-vtn-primary transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
              {msg.role === "bot" ? (
                <div className="max-w-[85%] rounded-2xl bg-white/95 px-4 py-3 text-sm leading-6 text-vtn-ink shadow-sm shadow-[0_8px_22px_rgba(30,64,175,.08)]">
                  <Markdown source={msg.text} className="space-y-2 [&_li]:leading-6 [&_ol]:space-y-1 [&_ul]:space-y-1" />
                </div>
              ) : (
                <p className="primary-panel max-w-[72%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 text-white shadow-sm">
                  {msg.text}
                </p>
              )}
            </div>
          ))}
          {pending && (
            <div className="flex justify-end" aria-live="polite">
              <p className="max-w-[72%] rounded-2xl bg-white/95 px-4 py-3 text-sm italic leading-6 text-vtn-ink/60 shadow-[0_8px_22px_rgba(30,64,175,.08)]">
                Đang trả lời…
              </p>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="p-4 pt-0">
          <p className="mb-2 px-2 text-center text-xs text-vtn-ink/60">
            Cần tư vấn viên gọi lại?{" "}
            <button
              type="button"
              onClick={openConsultForm}
              className="font-semibold text-vtn-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Để lại thông tin tư vấn
            </button>
          </p>
          <div className="flex items-center gap-2 rounded-full border border-vtn-primary/20 bg-white/95 px-4 py-2 shadow-[0_10px_28px_rgba(30,64,175,.1)]">
            <Input
              ref={inputRef}
              className="border-0 bg-transparent px-0 text-sm shadow-none placeholder:text-vtn-ink/45 focus-visible:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
              placeholder="Nhập thông tin bạn muốn hỏi"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              disabled={pending}
            />
            <button onClick={send} disabled={pending} className="has-tooltip grid h-9 w-9 shrink-0 place-items-center rounded-full bg-vtn-secondary text-vtn-ink transition hover:bg-vtn-secondary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50" aria-label="Gửi tin nhắn" title="Gửi tin nhắn" data-tooltip="Gửi tin nhắn">
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
