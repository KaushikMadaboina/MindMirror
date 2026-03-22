import React from "react";
import ReactDOM from "react-dom/client";
import { AppErrorBoundary } from "./components/ui/AppErrorBoundary.tsx";
import "./index.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element not found");
}

const appRoot = rootElement;
const root = ReactDOM.createRoot(appRoot);

async function bootstrap() {
  try {
    const { default: App } = await import("./App.tsx");
    root.render(
      <React.StrictMode>
        <AppErrorBoundary>
          <App />
        </AppErrorBoundary>
      </React.StrictMode>,
    );
  } catch (error) {
    console.error("App bootstrap failed", error);
    appRoot.innerHTML = `
      <div style="min-height:100vh;display:grid;place-items:center;background:#0b1120;color:#e5e7eb;padding:16px;font-family:Segoe UI,sans-serif;">
        <div style="max-width:760px;width:100%;border:1px solid rgba(239,68,68,0.45);background:#111827;border-radius:16px;padding:20px;">
          <h1 style="margin:0 0 10px 0;font-size:24px;">MindMirror failed to load</h1>
          <p style="margin:0 0 12px 0;opacity:0.85;">A startup error occurred before the app could render.</p>
          <pre style="white-space:pre-wrap;word-break:break-word;background:#020617;border:1px solid #334155;border-radius:10px;padding:12px;font-size:12px;">${String(error)}</pre>
          <button onclick="location.reload()" style="margin-top:12px;background:#6366f1;color:#020617;border:0;border-radius:10px;padding:10px 14px;font-weight:700;cursor:pointer;">Reload</button>
        </div>
      </div>
    `;
  }
}

bootstrap();
