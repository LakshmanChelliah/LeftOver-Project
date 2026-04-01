# LeftOver Project

**LeftOver** is a Canadian take-home pay and budget calculator (static Next.js app). It estimates net income after federal and provincial income tax and CPP/EI for **provinces and territories outside Quebec**, then shows how take-home splits across your expenses—weekly, monthly, and yearly.

> **Disclaimer:** Educational estimates only—not tax, legal, or financial advice. Quebec is not supported.

## Stack

- Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui, Zod
- Static export (`output: 'export'`) for **GitHub Pages**
- Vitest for unit tests (`npm test`)

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build   # produces ./out
npm run lint
npm test
```

## GitHub Pages

1. In the repo **Settings → Pages**: set **Source** to **GitHub Actions** (not `gh-pages` branch unless you change the workflow).
2. Push to `main` (or `master`). The workflow [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) builds with  
   `NEXT_PUBLIC_BASE_PATH=/<repository-name>` so assets work on `https://<user>.github.io/<repo>/`.
3. For a **user/org site** at `https://<user>.github.io/` (no repo path), build with an **empty** `NEXT_PUBLIC_BASE_PATH` (see [`.env.example`](.env.example)).

## Publishing the repo (first time)

Repository name on GitHub: **LeftOver-Project** (display name: LeftOver Project).

```powershell
gh auth login
cd "path\to\NetWorth"
gh repo create LeftOver-Project --public --source=. --remote=origin --description "LeftOver Project — Canadian take-home pay and budget calculator (estimate)" --push
```

If `LeftOver-Project` is taken, pick another name and set `NEXT_PUBLIC_BASE_PATH` (see [`.env.example`](.env.example)) to match that repo name for GitHub Pages asset paths.

## License

Private / TBD.
