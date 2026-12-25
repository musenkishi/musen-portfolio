import { FC, Suspense } from "react"
import { tryGetRepoLastUpdate } from "../external/github"
import RelativeTime from "./relative-time"

const Footer: FC = async () => {
  const lastUpdated = await tryGetRepoLastUpdate({
    owner: "musenkishi",
    repository: "musen-portfolio",
  })

  return (
    <footer className="text-sm opacity-40 text-center py-8">
      <div>
        &copy; {new Date().getFullYear()} Freddie Lust-Hed. All Rights Reserved.
      </div>
      {lastUpdated && (
        <div className="text-xs">
          Latest update:{" "}
          <Suspense fallback="">
            <RelativeTime date={new Date(lastUpdated)} />
          </Suspense>
        </div>
      )}
    </footer>
  )
}

export default Footer
