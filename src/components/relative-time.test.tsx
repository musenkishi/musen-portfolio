import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import RelativeTime from "./relative-time"

vi.mock("@github/relative-time-element", () => ({}))

describe("RelativeTime", () => {
  it("renders nothing for an invalid date", () => {
    expect(renderToStaticMarkup(<RelativeTime date={new Date("nope")} />)).toBe(
      ""
    )
  })

  it("renders a past date with a readable fallback", () => {
    const html = renderToStaticMarkup(
      <RelativeTime date={new Date("2024-05-01T10:30:00Z")} />
    )

    expect(html).toContain('tense="past"')
    expect(html).toContain('datetime="2024-05-01T10:30:00.000Z"')
    expect(html).toContain("2024")
  })

  it("renders a future date with future tense", () => {
    const html = renderToStaticMarkup(
      <RelativeTime date={new Date(Date.now() + 24 * 60 * 60 * 1000)} />
    )

    expect(html).toContain('tense="future"')
  })
})
