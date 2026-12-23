"use client"

import { createContext, useContext, useRef, useEffect, useState, type ReactNode, type KeyboardEvent } from "react"
import { Send } from "lucide-react"

import Link from "next/link"
import { useDialogFocus } from "@/components/site/use-dialog-focus"
import { useVisibleViewport } from "@/components/site/use-visible-viewport"
import { useConsultModal } from "@/components/site/consult-modal"
import { Markdown } from "@/components/site/markdown"
import { useTurnstile } from "@/components/site/turnstile"
import { fallbackText, MAX_CHAT_TURNS, MAX_MESSAGE_CHARS, WELCOME_TEXT, type ChatMessage } from "@/lib/chat-prompt"
import { useSearchIndex } from "@/components/site/search-index"
import { useSiteSettings } from "@/components/site/site-settings"
import { coursePath } from "@/lib/course-catalog"
import { searchSite } from "@/lib/site-search"
import { TURNSTILE_FIELD } from "@/lib/turnstile-shared"

type Message = ChatMessage

const WELCOME: Message = { role: "bot", text: WELCOME_TEXT }

/**
 * Trợ lý kiểm Turnstile một lần mỗi phiên (#131): qua kiểm thì server gắn cookie vtn_chat_pass (HttpOnly,
 * JS không đọc được), còn client ghi cờ này để lần mở sau trong phiên khỏi chạy widget. Server trả
 * `challenge` (cookie hết hạn/mất) → xoá cờ, chạy widget lại.
 */
const CHAT_VERIFIED_KEY = "vtn-chat-verified"

function readVerified(): boolean {
  try {
    return window.sessionStorage.getItem(CHAT_VERIFIED_KEY) === "1"
  } catch {
    return false
  }
}

function writeVerified(verified: boolean) {
  try {
    if (verified) window.sessionStorage.setItem(CHAT_VERIFIED_KEY, "1")
    else window.sessionStorage.removeItem(CHAT_VERIFIED_KEY)
  } catch {
    // Trình duyệt chặn sessionStorage: chỉ mất phần tiết kiệm, server vẫn nhận cookie.
  }
}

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

const SUGGESTED_QUESTIONS = [
  "Học phí khoá Văn thư lưu trữ bao nhiêu?",
  "Khoá NVSP có học online được không?",
  "Chứng chỉ do trường nào cấp, có giá trị toàn quốc không?",
  "Khi nào khai giảng đợt tới?",
]

/** Avatar trợ lý theo bản dựng v0.3: tròn nền lime, icon bot tím. */
function BotAvatar({ size = 32 }: { size?: number }) {
  return (
    <span className="chat-bot-ava" style={{ width: size, height: size }} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/common/bot.svg" alt="" style={{ width: size * 0.62, height: size * 0.62 }} />
    </span>
  )
}

/** Nút đóng theo bản dựng v0.3: vòng tròn viền tím + dấu X. */
export function CloseCircleIcon({ color = "#5246f2" }: { color?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className="h-full w-full">
      <circle cx="14" cy="14" r="12.5" stroke={color} strokeWidth="2" />
      <path d="M10 10l8 8M18 10l-8 8" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

function ChatModalUI({ initialMessage, onClose }: { initialMessage?: string; onClose: () => void }) {
  const { openModal: openConsultForm } = useConsultModal()
  // Câu fallback khi mạng lỗi: hotline từ Thông tin công ty (#198), cùng câu /api/chat trả khi lỗi.
  const fallback = fallbackText(useSiteSettings().companyInfo.hotline)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [pending, setPending] = useState(false)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const pendingRef = useRef(false)
  const restoreFocusRef = useRef(true)
  const dialogRef = useDialogFocus<HTMLDivElement>(true, onClose, { initialFocusRef: inputRef, restoreFocusRef })
  // Bàn phím ảo bật → khung chat co lại vừa phần màn hình còn thấy, ô nhập luôn ở trên bàn phím (feedback Hiệp #3).
  const viewport = useVisibleViewport()
  // Khung chat chỉ mount khi mở → widget chạy ngay lúc mở Trợ lý, token sẵn sàng trước khi khách gõ xong.
  const [verified, setVerified] = useState(readVerified)
  const turnstile = useTurnstile("chat", !verified)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, pending])

  // Ô nhập tự cao theo nội dung (tối đa ~6 dòng).
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = "auto"
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`
  }, [input])

  async function sendText(raw: string) {
    const text = raw.trim()
    if (!text || pendingRef.current) return
    pendingRef.current = true
    const history: Message[] = [...messages, { role: "user", text }]
    setMessages(history)
    setInput("")
    setPending(true)
    try {
      const token = verified ? undefined : await turnstile.getToken()
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Chỉ gửi phần server dùng (MAX_CHAT_TURNS lượt cuối, mỗi tin ≤ MAX_MESSAGE_CHARS) để body
        // của hội thoại dài vẫn dưới trần byte của /api/chat. Server vẫn tự lọc lại.
        body: JSON.stringify({
          messages: [WELCOME, ...history]
            .slice(-MAX_CHAT_TURNS)
            .map((message) => ({ role: message.role, text: message.text.slice(0, MAX_MESSAGE_CHARS) })),
          [TURNSTILE_FIELD]: token,
        }),
      })
      const data = (await res.json()) as { reply?: string; challenge?: boolean }
      if (token !== undefined || data.challenge) {
        // Token đã dùng (một lần). Qua kiểm → khỏi chạy widget nữa; chưa qua → widget xin token mới.
        const passed = !data.challenge
        writeVerified(passed)
        setVerified(passed)
        turnstile.reset()
      }
      setMessages((prev) => [...prev, { role: "bot", text: data.reply ?? fallback }])
    } catch {
      setMessages((prev) => [...prev, { role: "bot", text: fallback }])
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  // Ô tìm kiếm chuyển thẳng chuỗi đã gõ sang đây: tự gửi 1 lần khi mở.
  const seededRef = useRef(false)
  useEffect(() => {
    if (initialMessage && !seededRef.current) {
      seededRef.current = true
      void sendText(initialMessage)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialMessage])

  function handleKey(event: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter gửi · Shift+Enter xuống dòng · bỏ qua khi đang gõ bộ gõ tiếng Việt (IME).
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      void sendText(input)
    }
  }

  /** Khách sang trang khoá: đóng khung chat để thấy trang. Không trả focus về Ô tìm kiếm, nếu không gợi ý của nó bật ra. */
  function closeForNavigation() {
    restoreFocusRef.current = false
    onClose()
  }

  /** Câu hỏi người dùng ngay trước câu trả lời thứ `index` — để gợi ý khoá liên quan. */
  const questionBefore = (index: number) => [...messages.slice(0, index)].reverse().find((msg) => msg.role === "user")?.text ?? ""

  return (
    <div
      className="fixed inset-x-0 top-0 z-50 flex h-dvh items-center justify-center p-4 max-[600px]:p-2"
      style={viewport ? { top: viewport.visibleTop, height: viewport.visibleHeight } : undefined}
    >
      <div className="consult-modal-backdrop absolute inset-0 bg-black/55" onClick={onClose} />
      <div
        ref={dialogRef}
        className="consult-modal-box relative flex h-[min(720px,100%)] w-full max-w-[940px] flex-col overflow-hidden rounded-[25px] bg-white max-[600px]:h-full"
        role="dialog"
        aria-modal="true"
        aria-labelledby="chat-title"
        tabIndex={-1}
      >
        {/* Đầu khung theo bản dựng v0.3 — tên không xuống dòng (feedback Hiệp #4). */}
        <header className="chat-head flex items-center gap-[10px] border-b border-vtn-primary/10 px-5 py-4">
          <BotAvatar />
          <h2 id="chat-title" className="chat-title font-bold text-vtn-ink">
            Trợ lý Việt Tinh Nguyên
          </h2>
          <span className="chat-ai-tag">AI</span>
          <button
            className="chat-close ml-auto"
            onClick={onClose}
            aria-label="Đóng"
          >
            <CloseCircleIcon />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-10" aria-live="polite">
          {messages.length === 0 && !pending ? (
            <div className="mx-auto flex h-full max-w-[640px] flex-col justify-center">
              <p className="text-[28px] font-bold leading-tight text-vtn-ink sm:text-[34px]">
                Xin chào! <span className="text-vtn-primary">Mình có thể giúp gì cho bạn?</span>
              </p>
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                {SUGGESTED_QUESTIONS.map((question) => (
                  <button
                    key={question}
                    type="button"
                    className="rounded-[18px] bg-vtn-bg px-4 py-3 text-left text-[16px] text-vtn-ink transition hover:bg-vtn-primary/10"
                    onClick={() => void sendText(question)}
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-[760px] space-y-6">
              {messages.map((msg, index) =>
                msg.role === "user" ? (
                  <div key={index} className="flex justify-end">
                    <p className="max-w-[80%] whitespace-pre-wrap rounded-[20px] bg-vtn-bg px-4 py-3 text-[16px] leading-6 text-vtn-ink">{msg.text}</p>
                  </div>
                ) : (
                  <div key={index} className="flex gap-3">
                    <BotAvatar size={28} />
                    <div className="min-w-0 flex-1 text-[16px] leading-7 text-vtn-ink">
                      <Markdown source={msg.text} className="space-y-2 [&_ol]:space-y-1 [&_ul]:space-y-1" />
                      <BotActions
                        question={questionBefore(index)}
                        onNavigate={closeForNavigation}
                        onConsult={(course) => openConsultForm({ course, position: "Trợ lý AI" })}
                      />
                    </div>
                  </div>
                ),
              )}
              {pending ? (
                <div className="flex gap-3">
                  <BotAvatar size={28} />
                  <p className="text-[16px] italic text-vtn-ink/60">Đang trả lời…</p>
                </div>
              ) : null}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        <div className="px-4 pb-3 sm:px-10">
          <div className="mx-auto flex max-w-[760px] items-end gap-2 rounded-[20px] border border-vtn-primary/20 bg-white px-4 py-2 shadow-[0_10px_28px_rgba(82,70,242,.1)] focus-within:border-vtn-primary">
            <textarea
              ref={inputRef}
              rows={1}
              className="max-h-40 min-h-[40px] flex-1 resize-none bg-transparent py-2 text-[16px] text-vtn-ink outline-none placeholder:text-vtn-ink/45"
              placeholder="Hỏi trợ lý Việt Tinh Nguyên"
              aria-label="Nhập câu hỏi"
              aria-describedby="chat-privacy-note"
              maxLength={MAX_MESSAGE_CHARS}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKey}
            />
            <button
              type="button"
              onClick={() => void sendText(input)}
              disabled={pending || !input.trim()}
              className="mb-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full bg-vtn-primary text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:bg-vtn-ink/20"
              aria-label="Gửi"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
          {/* D10: chat gửi tới Google Gemini (free tier) → nhắc khách không nhập thông tin cá nhân.
              ink/75 (≈ #666 trên nền trắng, 5.7:1) để chữ caption 13px vẫn đạt AA. */}
          <div className="mt-2 space-y-0.5 text-center text-[13px] leading-[1.45] text-vtn-ink/75">
            <p id="chat-privacy-note">
              Đừng nhập số điện thoại hay thông tin cá nhân vào khung chat — để được tư vấn viên gọi lại, hãy dùng{" "}
              <button
                type="button"
                className="tap-target font-bold text-vtn-primary underline underline-offset-2 hover:no-underline"
                onClick={() => openConsultForm({ position: "Trợ lý AI" })}
              >
                form Nhận tư vấn
              </button>
              .
            </p>
            <p>Trợ lý AI có thể nhầm lẫn. Vui lòng kiểm tra lại thông tin quan trọng với tư vấn viên.</p>
          </div>
          {turnstile.slot}
        </div>
      </div>
    </div>
  )
}

/** Dưới mỗi câu trả lời: khoá liên quan tới câu hỏi + nút NHẬN TƯ VẤN NGAY. */
function BotActions({ question, onNavigate, onConsult }: { question: string; onNavigate: () => void; onConsult: (course?: string) => void }) {
  const { courses } = useSearchIndex()
  // Chỉ gợi ý khoá học dưới câu trả lời, nên bỏ phần bài viết của chỉ mục.
  const suggestions = question ? searchSite(question, { courses, articles: [] }).courses.slice(0, 3) : []
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      {suggestions.map((course) => (
        <Link
          key={course.slug}
          href={coursePath(course.slug)}
          // onNavigate, không phải onClick: Ctrl/Cmd + bấm mở tab mới thì khung chat vẫn mở.
          onNavigate={onNavigate}
          className="rounded-full border border-vtn-primary/30 px-3 py-1.5 text-[14px] font-bold text-vtn-primary transition hover:bg-vtn-primary hover:text-white"
        >
          {course.title}
        </Link>
      ))}
      <button
        type="button"
        className="rounded-full bg-vtn-secondary px-4 py-1.5 text-[14px] font-black text-vtn-ink transition hover:brightness-[.92]"
        onClick={() => onConsult(suggestions[0]?.title)}
      >
        NHẬN TƯ VẤN NGAY
      </button>
    </div>
  )
}
