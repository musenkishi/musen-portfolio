import { afterEach, describe, expect, it, vi } from "vitest"
import { getRepoLastUpdate, tryGetRepoLastUpdate } from "./github"

describe("getRepoLastUpdate", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  const mockFetch = (response: Partial<Response>) => {
    const fetchMock = vi.fn().mockResolvedValue(response)
    vi.stubGlobal("fetch", fetchMock)
    return fetchMock
  }

  it("returns the date of the latest commit as an ISO string", async () => {
    const fetchMock = mockFetch({
      ok: true,
      json: async () => [
        { commit: { author: { date: "2024-05-01T12:30:00+02:00" } } },
        { commit: { author: { date: "2020-01-01T00:00:00Z" } } },
      ],
    })

    await expect(
      getRepoLastUpdate({ owner: "musenkishi", repository: "wally" })
    ).resolves.toBe("2024-05-01T10:30:00.000Z")

    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe("https://api.github.com/repos/musenkishi/wally/commits")
    expect(init.headers).not.toHaveProperty("Authorization")
    expect(init.next).toEqual({ revalidate: 3600 })
  })

  it("sends the token as a bearer authorization header", async () => {
    const fetchMock = mockFetch({
      ok: true,
      json: async () => [{ commit: { author: { date: "2024-05-01T00:00:00Z" } } }],
    })

    await getRepoLastUpdate({
      owner: "musenkishi",
      repository: "tale-traveler",
      token: "secret",
    })

    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe(
      "Bearer secret"
    )
  })

  it("throws when GitHub responds with an error", async () => {
    mockFetch({ ok: false, status: 403 })

    await expect(
      getRepoLastUpdate({ owner: "musenkishi", repository: "wally" })
    ).rejects.toThrow("GitHub API responded with status: 403")
  })

  it("tryGetRepoLastUpdate logs and returns undefined when GitHub fails", async () => {
    mockFetch({ ok: false, status: 404 })
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {})

    await expect(
      tryGetRepoLastUpdate({ owner: "musenkishi", repository: "private" })
    ).resolves.toBeUndefined()
    expect(consoleError).toHaveBeenCalledWith(
      "Could not get last update for musenkishi/private",
      expect.any(Error)
    )
  })
})
