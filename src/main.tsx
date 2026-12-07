import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { ErrorBoundary } from "./components/common/ErrorBoundary";
import "./index.css";

// Clear stale-asset recovery flag once the bundle boots successfully
try {
  sessionStorage.removeItem("invoicely_asset_recovery_v1");
} catch {
  // ignore
}

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);

// Proactively unregister any legacy Service Workers and clear stale Cache Storage
// so redeployments always serve fresh HTML and hashed Vite assets cleanly.
// (User invoices/customers/settings are stored in IndexedDB and remain untouched.)
if (typeof window !== "undefined") {
  window.addEventListener("load", () => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .getRegistrations()
        .then((registrations) => {
          for (const registration of registrations) {
            registration.unregister().catch(() => {});
          }
        })
        .catch(() => {});
    }

    if ("caches" in window) {
      caches
        .keys()
        .then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
        .catch(() => {});
    }
  });
}
