export type RepositoryData = {
  owner: string
  repository: string
  token?: string
}

export const getRepoLastUpdate = async (
  repositoryData: RepositoryData
): Promise<string> => {
  const { owner, repository: reposority, token } = repositoryData
  const headers: Record<string, string> = {
    "User-Agent": "Node.js musen.dev token",
    Accept: "application/vnd.github.v3+json",
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(
    `https://api.github.com/repos/${owner}/${reposority}/commits`,
    { headers, next: { revalidate: 3600 } }
  )

  if (!response.ok) {
    throw new Error(`GitHub API responded with status: ${response.status}`)
  }

  const [latestCommit] = await response.json()
  return new Date(latestCommit.commit.author.date).toISOString()
}

export const tryGetRepoLastUpdate = async (
  repositoryData: RepositoryData
): Promise<string | undefined> => {
  try {
    return await getRepoLastUpdate(repositoryData)
  } catch (error) {
    const { owner, repository } = repositoryData
    console.error(`Could not get last update for ${owner}/${repository}`, error)
    return undefined
  }
}
