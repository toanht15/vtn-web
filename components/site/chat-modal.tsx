"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

import { onDemandDialog, useIdlePreload } from "@/components/site/on-demand-dialog"

// Mở Trợ lý từ mọi trang. Khung chat (kèm bộ dựng Markdown) ở chat-dialog.tsx, tải sau khi trang đã xong.

const chatDialog = onDemandDialog<{ initialMessage?: string; onClose: () => void }>(() => import("@/components/site/chat-dialog").then((m) => m.ChatDialog))

type ChatModalContextType = { openChat: (initialMessage?: string) => void }
const ChatModalContext = createContext<ChatModalContextType>({ openChat: () => {} })

export function useChatModal() {
  return useContext(ChatModalContext)
}

export function ChatModalProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [initialMessage, setInitialMessage] = useState<string | undefined>(undefined)

  useIdlePreload(chatDialog.preload)

  function openChat(message?: string) {
    setInitialMessage(message)
    setOpen(true)
  }

  return (
    <ChatModalContext.Provider value={{ openChat }}>
      {children}
      {open && <chatDialog.Dialog initialMessage={initialMessage} onClose={() => setOpen(false)} />}
    </ChatModalContext.Provider>
  )
}
