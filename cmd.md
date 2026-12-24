# SK Store — Windows Commands

Run these commands from PowerShell.

The Vite scripts launch Vite through Node directly. Keep this in place: the
Windows project path contains `&`, which can break npm's generated command shim.

## Start the frontend

```powershell
Set-Location 'D:\Development\MERN-Projects\S&K'
npm install
npm run dev -- --host 127.0.0.1
```

Open the local URL printed by Vite (currently `http://127.0.0.1:5173/`).
Keep the terminal open while using the development server. Press `Ctrl+C` in
that terminal to stop it.

Open `/admin/appearance` to choose the global light/dark theme and per-category
visual presets. These demo settings are saved only in the current browser; the
page is not an authenticated admin service.

## Build and preview

```powershell
Set-Location 'D:\Development\MERN-Projects\S&K'
npm run build
npm run preview -- --host 127.0.0.1
```

The preview server prints its local URL after it starts. This project is
frontend-only; cart and checkout details are not sent to or stored by a backend.
