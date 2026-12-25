import { ProjectID } from "../src/data/paths"
import { expect, test } from "./fixtures"

const projects: Record<ProjectID, { title: string }> = {
  [ProjectID.TALE_TRAVELER]: { title: "Tale Traveler" },
  [ProjectID.BACKSPACE]: { title: "Backspace" },
  [ProjectID.WALLY]: { title: "Wally" },
  [ProjectID.SMS_BOX]: { title: "SMS Box" },
  [ProjectID.BLOCK_ENGINE_BUILDER]: { title: "Block Engine Builder" },
  [ProjectID.TABSCAPE]: { title: "Tabscape" },
  [ProjectID.BAHNHOF_WATCHDOG]: { title: "Bahnhof Watchdog" },
}

test("lists every project on the overview", async ({ page }) => {
  await page.goto("/projects")

  for (const [id, { title }] of Object.entries(projects)) {
    const card = page.locator(`a[href="/projects/${id}"]`)
    await expect(card).toContainText(title)
    await expect(
      card.getByRole("img", { name: `${title} thumbnail` })
    ).toBeVisible()
  }
})

test("opens a project from the overview and returns via the breadcrumb", async ({
  page,
}) => {
  await page.goto("/projects")
  await page.locator('a[href="/projects/backspace"]').click()

  await expect(page).toHaveURL("/projects/backspace")
  await expect(
    page.getByRole("heading", { name: "Backspace", exact: true })
  ).toBeVisible()

  await page
    .getByRole("navigation", { name: "breadcrumb" })
    .getByRole("link", { name: "Projects" })
    .click()
  await expect(page).toHaveURL("/projects")
})

for (const [id, { title }] of Object.entries(projects)) {
  test(`renders the ${title} project page`, async ({ page }) => {
    const response = await page.goto(`/projects/${id}`)

    expect(response?.status()).toBe(200)
    await expect(
      page.getByRole("navigation", { name: "breadcrumb" })
    ).toContainText(title)
    await expect(page.getByText("Platform", { exact: true })).toBeVisible()
    await expect(page.getByText("Stack", { exact: true })).toBeVisible()
  })
}

test("zooms into a screenshot", async ({ page }) => {
  await page.goto("/projects/backspace")
  await page.getByRole("img", { name: "Screenshot 1" }).click()

  const dialog = page.getByRole("dialog", { name: "Screenshot 1" })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole("img", { name: "Screenshot 1" })).toBeVisible()

  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()
})

test("shows a 404 page for unknown projects", async ({ page }) => {
  const response = await page.goto("/projects/does-not-exist")

  expect(response?.status()).toBe(404)
  await expect(page.getByText("This page could not be found.")).toBeVisible()
})
