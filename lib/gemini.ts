import type { ChatRequest } from "@/lib/chat-prompt"

// Adapter provider cho Trợ lý tư vấn AI (PRD #75, ADR-0003).
// Gọi Google Gemini (free tier) qua REST để không thêm dependency và giữ
// provider sau MỘT boundary — đổi nhà cung cấp về sau chỉ đụng file này.
// Server-only: đọc GEMINI_API_KEY từ env (không prefix NEXT_PUBLIC_).

const DEFAULT_MODEL = "gemini-2.0-flash"

type GeminiResponse = {
  candidates?: { content?: { parts?: { text?: string }[] } }[]
}

/** Gọi model và trả về text trả lời. Ném lỗi để route map sang fallback (#79). */
export async function generateReply(request: ChatRequest): Promise<string> {
  // Trim để không dính newline/space khi dán env trên Vercel; dùng || (không phải ??)
  // để GEMINI_MODEL rỗng cũng rơi về default thay vì tạo URL models/:generateContent → 404.
  const apiKey = process.env.GEMINI_API_KEY?.trim()
  if (!apiKey) throw new Error("GEMINI_API_KEY chưa được cấu hình")
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`
  const response = await fetch(`${endpoint}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: request.system }] },
      contents: request.turns.map((turn) => ({ role: turn.role, parts: [{ text: turn.text }] })),
    }),
  })

  if (!response.ok) {
    throw new Error(`Gemini(${model}) trả về ${response.status}: ${await response.text()}`)
  }

  const data = (await response.json()) as GeminiResponse
  const reply = data.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? ""

  if (!reply.trim()) throw new Error("Gemini trả về phản hồi rỗng")
  return reply
}
