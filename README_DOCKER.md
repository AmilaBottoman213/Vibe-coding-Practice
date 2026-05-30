Run the Next.js app inside Node.js (Docker) — quick guide

Prerequisites:
- Docker Desktop installed and running: https://www.docker.com/get-started

Commands:

Unix / macOS:
```bash
./run-dev.sh
```

Windows (PowerShell):
```powershell
.\run-dev.ps1
```

What these do:
- Build and run a `node:24-slim` container
- Mount your project into `/usr/src/app`
- Install Node dependencies inside the container
- Start the dev server bound to `0.0.0.0:3000`

Open http://localhost:3000 in your browser.

Notes:
- If you already have Node.js installed locally, you can still run `npm install` and `npm run dev` locally.
- Do not run `node .\layout.tsx` or `node app/layout.tsx`; `app/layout.tsx` is a Next.js layout file, not a direct Node entry point.
- The docker setup allows you to run the app even if Node/npm are not installed on your host machine.
