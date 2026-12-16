// `pnpm admin:create --email <email> --name "<tên>"` — tạo Quản trị viên đầu tiên (#155).
//
// Mật khẩu: biến môi trường ADMIN_PASSWORD, không có thì hỏi (gõ không hiện). Không nhận mật khẩu qua
// tham số dòng lệnh để nó không nằm trong lịch sử shell.
// Chạy lại được: email đã có → không làm gì. APP_ENV=production và DB đã có người dùng → từ chối.
// Trong image Docker: `docker compose run --rm -it migrate node db/create-admin.mjs --email … --name …`.
import { parseArgs } from "node:util"
import { createInterface } from "node:readline"

import { BootstrapError, createFirstAdmin } from "@/lib/admin-kit/auth/bootstrap"
import { createDb, databaseUrlFromEnv } from "@/lib/db/client"

import { createVtnAuth } from "../auth-config"
import { ROLE_LABELS } from "../roles"

const USAGE = 'Cách dùng: pnpm admin:create --email <email> --name "<tên hiển thị>"  (mật khẩu: ADMIN_PASSWORD hoặc gõ khi được hỏi)'

/** Hỏi mật khẩu trên terminal, không in ký tự ra màn hình. */
function promptHidden(question: string): Promise<string> {
  if (!process.stdin.isTTY) {
    return Promise.reject(new BootstrapError("Không có terminal để hỏi mật khẩu — đặt biến ADMIN_PASSWORD."))
  }
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true })
    const output = rl as unknown as { _writeToOutput: (text: string) => void }
    let muted = false
    output._writeToOutput = (text) => {
      if (!muted) process.stdout.write(text)
    }
    rl.question(question, (answer) => {
      rl.close()
      process.stdout.write("\n")
      resolve(answer)
    })
    muted = true
  })
}

async function readPassword(): Promise<string> {
  const fromEnv = process.env.ADMIN_PASSWORD
  if (fromEnv) return fromEnv
  const first = await promptHidden("Mật khẩu: ")
  const second = await promptHidden("Nhập lại mật khẩu: ")
  if (first !== second) throw new BootstrapError("Hai lần nhập mật khẩu không khớp")
  return first
}

async function main() {
  // `pnpm admin:create -- --email …` chuyển cả dấu "--" vào argv: bỏ nó đi.
  const args = process.argv.slice(2).filter((arg, index) => !(index === 0 && arg === "--"))
  const { values } = parseArgs({
    args,
    options: { email: { type: "string" }, name: { type: "string" } },
    allowPositionals: false,
  })
  if (!values.email || !values.name) throw new BootstrapError(USAGE)

  const production = process.env.APP_ENV?.trim().toLowerCase() === "production"
  const { db, close } = createDb(databaseUrlFromEnv())
  try {
    const auth = createVtnAuth(db)
    const password = await readPassword()
    const result = await createFirstAdmin(
      auth,
      { email: values.email, name: values.name, password, role: "admin" },
      { production },
    )
    if (result.status === "created") console.log(`✓ Đã tạo ${ROLE_LABELS.admin} ${values.email.trim().toLowerCase()}`)
    else console.log(`✓ ${values.email.trim().toLowerCase()} đã có trong DB — không làm gì (mật khẩu và vai trò giữ nguyên)`)
  } finally {
    await close()
  }
}

main().catch((error: unknown) => {
  if (error instanceof BootstrapError) console.error(`✗ ${error.message}`)
  else console.error(error)
  process.exit(1)
})
