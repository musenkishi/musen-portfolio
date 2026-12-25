import { describe, expect, it } from "vitest"
import { ProjectID } from "./paths"
import projectsMap from "./projects-all"
import { projectsItems } from "./projects-overview"

const projectIds = Object.values(ProjectID)
const overviewItems = projectsItems.flatMap((section) => section.projects)

describe("project data", () => {
  it("has a project page for every project ID", () => {
    expect([...projectsMap.keys()].sort()).toEqual([...projectIds].sort())
  })

  it.each([...projectsMap])("stores %s under its own ID", (key, project) => {
    expect(project.id).toBe(key)
  })

  it("lists every project exactly once in the overview", () => {
    expect(overviewItems.map((item) => item.path).sort()).toEqual(
      [...projectIds].sort()
    )
  })

  it.each(overviewItems)(
    "uses the project page title for overview item $path",
    (item) => {
      expect(projectsMap.get(item.path)?.title).toBe(item.title)
    }
  )

  it.each([...projectsMap.values()])(
    "has valid metadata links for $id",
    (project) => {
      const { source = [], download = [], link = [] } = project.metadata
      for (const metaLink of [...source, ...download, ...link]) {
        expect(new URL(metaLink.href).protocol).toBe("https:")
        expect(metaLink.label.trim()).not.toBe("")
      }
    }
  )

  it.each([...projectsMap.values()])("has content for $id", (project) => {
    expect(project.metadata.stack.length).toBeGreaterThan(0)
    expect(project.description.length).toBeGreaterThan(0)
    for (const section of project.description) {
      expect(section.title.trim()).not.toBe("")
      expect(section.markdown.trim()).not.toBe("")
    }
  })
})
