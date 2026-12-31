# TBI OS — Campus Technology Business Incubator Platform

A complete multi-portal React + Vite operating system for college Technology Business Incubators (TBIs), built for **GitHub Pages (Cloud Hosting)** and **GitHub Gist (Live Cloud Database Sync)** at zero hosting cost.

## Included Portals (5 Workspaces)

| Portal | Default Username | Default Password | Capabilities |
|---|---|---|---|
| **Founder / Super Admin** | `founder` | `tbi@founder` | Multi-campus tenant registry, ARR tracking, TBI branding/logo upload, login management, JSON backup & demo loader |
| **Management / TBI Head** | `head` | `tbi@head` | Executive KPIs, space occupancy, one-click NAAC Criterion 3 / NIRF / IIC PDF audit report, CSV exports |
| **Incubation Manager** | `manager` | `tbi@manager` | Startup cohort approvals, cabin assignment, lab & zone CRUD, QR check-in verification, grants & events tracking |
| **Startup / Student Team** | `startup` | `tbi@startup` | Submit incubation pitch, book TBI labs/cabins, generate unique QR check-in passes |
| **Mentor & Partner** | `mentor` | `tbi@mentor` | Log verified mentoring hours and actionable startup feedback (auto-synced to audit reports) |

## Quick Local Run

```bash
npm install
npm run dev
```

## Deploy to GitHub Cloud (GitHub Pages)

1. Create a new repository on GitHub (e.g., `tbi-os`).
2. Run `./setup-github.sh` (or push manually to the `main` branch).
3. Go to **Repository Settings -> Pages -> Build and deployment -> Source** and select **GitHub Actions**.
4. The included `.github/workflows/deploy.yml` automatically builds and publishes the live site.

## Connect GitHub Gist Cloud Database

1. Go to GitHub -> **Settings -> Developer settings -> Personal access tokens -> Tokens (classic)**.
2. Click **Generate new token (classic)** and check **only** the `gist` scope.
3. Open your deployed TBI OS app -> click **Cloud Setup / Sync**.
4. Paste your token and click **Create New Cloud Gist**.
5. Share the generated **Gist ID** with authorized staff devices so all portals stay in sync.
