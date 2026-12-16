import { describe, expect, it } from "vitest"

import { SENTRY_DATA_COLLECTION, environmentForHost, sentryClientOptions, sentryServerOptions } from "@/lib/sentry-config"

const DSN = "https://public@o0.ingest.sentry.io/0"

describe("sentryServerOptions", () => {
  it("không có DSN (thiếu hoặc để trống như .env.example) → null: tắt hẳn", () => {
    expect(sentryServerOptions({})).toBeNull()
    expect(sentryServerOptions({ SENTRY_DSN: "", NEXT_PUBLIC_SENTRY_DSN: "  " })).toBeNull()
  })

  it("có DSN → môi trường và commit", () => {
    expect(
      sentryServerOptions({ SENTRY_DSN: DSN, SENTRY_ENVIRONMENT: "staging", SENTRY_RELEASE: "abc123", NODE_ENV: "production" }),
    ).toEqual({ dsn: DSN, environment: "staging", release: "abc123" })
  })

  it("dùng chung DSN và commit gắn lúc build của client; môi trường mặc định theo NODE_ENV", () => {
    expect(
      sentryServerOptions({ NEXT_PUBLIC_SENTRY_DSN: DSN, NEXT_PUBLIC_SENTRY_RELEASE: "def456", NODE_ENV: "production" }),
    ).toEqual({ dsn: DSN, environment: "production", release: "def456" })
    expect(sentryServerOptions({ SENTRY_DSN: DSN, NODE_ENV: "development" })).toEqual({
      dsn: DSN,
      environment: "development",
      release: undefined,
    })
  })
})

describe("sentryClientOptions", () => {
  it("không có DSN lúc build → null: không tải SDK", () => {
    expect(sentryClientOptions({ dsn: undefined }, "vtn.edu.vn")).toBeNull()
    expect(sentryClientOptions({ dsn: "" }, "vtn.edu.vn")).toBeNull()
  })

  it("có DSN → môi trường theo hostname, commit theo bản build", () => {
    expect(sentryClientOptions({ dsn: DSN, release: "abc123" }, "staging.vtn.edu.vn")).toEqual({
      dsn: DSN,
      environment: "staging",
      release: "abc123",
    })
  })
})

describe("environmentForHost", () => {
  it.each([
    ["localhost", "development"],
    ["127.0.0.1", "development"],
    ["app.localhost", "development"],
    ["staging.vtn.edu.vn", "staging"],
    ["vtn.edu.vn", "production"],
    ["www.vtn.edu.vn", "production"],
    ["notstaging.vtn.edu.vn", "production"],
  ])("%s → %s", (host, environment) => {
    expect(environmentForHost(host)).toBe(environment)
  })
})

describe("SENTRY_DATA_COLLECTION", () => {
  it("SDK không tự thu body request (Lead, chat), cookie, người dùng, query hay biến cục bộ", () => {
    expect(SENTRY_DATA_COLLECTION).toMatchObject({
      userInfo: false,
      cookies: false,
      httpBodies: [],
      urlQueryParams: false,
      stackFrameVariables: false,
      genAI: { inputs: false, outputs: false },
      httpHeaders: { response: false },
    })
    for (const header of ["cookie", "authorization", "x-forwarded-for", "x-real-ip"]) {
      expect(SENTRY_DATA_COLLECTION.httpHeaders.request.allow).not.toContain(header)
    }
  })
})
