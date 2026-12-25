import { expect, test } from "./fixtures"

test.describe("home page", () => {
  test("renders the profile and sections", async ({ page }) => {
    await page.goto("/")

    await expect(page).toHaveTitle("Freddie Lust-Hed")
    await expect(
      page.getByText("Hej! I'm a frontend/app developer in Sweden!")
    ).toBeVisible()
    for (const section of ["Me", "Skills", "Timeline", "On the web"]) {
      await expect(
        page.getByRole("heading", { name: section, exact: true })
      ).toBeVisible()
    }
    await expect(page.getByRole("link", { name: "@musenkishi" })).toHaveAttribute(
      "href",
      "https://github.com/musenkishi"
    )
    await expect(page.locator("footer")).toContainText(
      `© ${new Date().getFullYear()} Freddie Lust-Hed`
    )
  })

  test("renders the 3D model", async ({ page }) => {
    const model = page.waitForResponse("**/assets/dude.glb")
    await page.goto("/")

    expect((await model).ok()).toBe(true)
    await expect(page.locator("canvas")).toBeVisible()
  })

  test("links to the portfolio", async ({ page }) => {
    await page.goto("/")
    await page.getByRole("link", { name: "My portfolio" }).click()

    await expect(page).toHaveURL("/projects")
    await expect(
      page.getByRole("heading", { name: "Android", exact: true })
    ).toBeVisible()
  })
})

test.describe("navigation bar", () => {
  test("navigates between pages", async ({ page }) => {
    await page.goto("/")
    const nav = page.getByRole("navigation").first()

    await nav.getByRole("link", { name: "Projects" }).click()
    await expect(page).toHaveURL("/projects")

    await nav.getByRole("link", { name: "Freddie Lust-Hed" }).click()
    await expect(page).toHaveURL("/")
  })

  test("links to the source code", async ({ page }) => {
    await page.goto("/")

    await expect(
      page.getByRole("navigation").first().getByRole("link", { name: "View source" })
    ).toHaveAttribute("href", "https://github.com/musenkishi/musen-portfolio")
  })
})

test("shows a 404 page for unknown routes", async ({ page }) => {
  const response = await page.goto("/this-page-does-not-exist")

  expect(response?.status()).toBe(404)
  await expect(page.getByText("This page could not be found.")).toBeVisible()
})

test("renders the Tale Traveler privacy policy", async ({ page }) => {
  await page.goto("/tale-traveler/privacy-policy")

  await expect(
    page.getByRole("heading", { name: "Tale Traveler - Privacy Policy" })
  ).toBeVisible()
  await expect(
    page.getByRole("heading", { name: "Information We Collect" })
  ).toBeVisible()
})
