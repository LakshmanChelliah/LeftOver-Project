# LeftOver

**LeftOver** is a Canadian take-home pay and budget calculator (static web app). It estimates net income after federal and provincial tax and CPP/EI (excluding Quebec in v1), then helps you see what’s left after your expenses—weekly, monthly, and yearly.

> **Disclaimer:** Educational estimates only—not tax, legal, or financial advice.

## Status

Repository initialized; app implementation is in progress. Planned stack: Next.js (static export) or Vite + React, deployed to **GitHub Pages**.

## Publishing to GitHub

Git is initialized with an initial commit. **GitHub CLI** (`gh`) must be logged in once on this machine:

1. Run: `gh auth login` (choose GitHub.com, HTTPS, and authenticate in the browser).
2. Create the remote repository and push (pick a **unique repo name** if `leftover` is taken):

```powershell
cd "c:\Users\laksh\OneDrive\Documents\NetWorth"
gh repo create leftover --public --source=. --remote=origin --description "LeftOver — Canadian take-home pay and budget calculator (estimate)" --push
```

If the repo name is unavailable, use e.g. `gh repo create leftover-ca --public ...` instead.

### GitHub Project (board)

After the repo exists on GitHub: open the repo → **Projects** → **New project** (or use an organization-level project and link this repository). **GitHub Projects** is separate from the git repo; it is optional for tracking tasks.

## Local development

Instructions will be added after the project is scaffolded (`package.json` scripts).

## License

TBD.
