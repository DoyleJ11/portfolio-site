# Jackson Doyle’s portfolio

Read [PORTFOLIO_HANDOFF.md](./PORTFOLIO_HANDOFF.md) for the portfolio scope, design references, and build checkpoints.

## Local development

Use Node.js 22.22 or later and npm. From this folder, run:

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [the landing page](http://localhost:5173) and follow **Enter Workbench** and **Read case study** to Pulse. You can also open [Workbench](http://localhost:5173/workbench) or [Pulse](http://localhost:5173/projects/pulse) directly. In shells without PowerShell’s script execution restrictions, `npm` works in place of `npm.cmd`.

## Type check and production build

```powershell
npm.cmd run typecheck
npm.cmd run build
npm.cmd run preview
```

`typecheck` generates React Router’s route types and checks the project with TypeScript. The production build pre-renders static routes into `build/client`. The preview serves their HTML directly, including the [Pulse case study](http://127.0.0.1:4173/projects/pulse) on a fresh visit or refresh.
