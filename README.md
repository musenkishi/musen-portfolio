# Musen Portfolio

This is the source code for [musen.dev](https://www.musen.dev), my personal portfolio website built with [Next.js](https://nextjs.org).

## Prerequisites

- Node.js 18.x or later
- npm, yarn, pnpm, or bun
- Docker and Docker Compose (optional, for containerized deployment)

## Running Locally

1. Clone the repository:

```bash
git clone https://github.com/musenkishi/musen-portfolio.git
cd musen-portfolio
```

2. Install dependencies:

```bash
npm install
# or
yarn install
# or
pnpm install
# or
bun install
```

3. Start the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser to view the site.

## Running with Docker Compose

1. Create a `docker-compose.yml` file:

```yaml
services:
  portfolio:
    container_name: portfolio
    image: ghcr.io/musenkishi/musen-portfolio:main
    ports:
      - ${HOST_PORT}:3000
    restart: unless-stopped
    env_file:
      - stack.env
```

2. Start the container:

```bash
docker compose up -d
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser to view the site.

## Development

The site will auto-update as you make changes to the files. The main page can be edited at `app/page.tsx`.

This project uses:

- [Next.js](https://nextjs.org)
- [Tailwind CSS v4](https://tailwindcss.com)
- [shadcn/ui](https://ui.shadcn.com)
- [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) with [Geist](https://vercel.com/font)
- GitHub Actions for CI/CD
- GitHub Container Registry for Docker images

## Testing

Unit tests use [Vitest](https://vitest.dev) and live next to the code they test (`*.test.ts(x)`). End-to-end tests use [Playwright](https://playwright.dev) and live in `e2e/`. Both need Node.js.

```bash
bun run test        # unit tests
bun run test:watch  # unit tests in watch mode
```

The end-to-end tests run against the production build in Chromium on desktop and mobile viewports:

```bash
bunx playwright install chromium  # first time only
bun run build
bun run test:e2e
```

To test an already running site instead (e.g. `bun dev`), set `PLAYWRIGHT_BASE_URL=http://localhost:3000`.

## Pull Request Checks

The **Tests** workflow runs the Vitest unit tests and Playwright end-to-end tests on pull requests to `main` that change the website (source, assets, dependencies, or build and test configuration). On failure, the Playwright report and traces are uploaded as a workflow artifact.

Bun and Docker smoke checks run on every pull request to `main`, including Dependabot PRs:

- **Bun build** installs dependencies from the frozen Bun lockfile, runs `bun run build`, and starts the standalone Next.js server with Bun.
- **Docker smoke tests** builds and starts the production image with its default command.

Both workflows check rendered pages, a 404 response, generated CSS and JavaScript, and the public 3D model without runtime secrets.

PRs that change GitHub Actions or Dependabot configuration also test registry login and image signing locally, without publishing to GHCR.

To run the Docker smoke tests locally (requires Docker, Bash, and curl):

```bash
docker build -t portfolio:smoke .
bash tests/docker-smoke.sh portfolio:smoke
```

Dependabot checks Bun packages, Docker base images, and GitHub Actions weekly.

## Deployment

The site is automatically deployed to production when changes are pushed to the main branch. GitHub Actions pushes the tested Docker image to GitHub Container Registry only after the smoke tests pass.

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Learn Next.js](https://nextjs.org/learn)

## License

[MIT License](LICENSE)
