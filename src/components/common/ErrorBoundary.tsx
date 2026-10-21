import React, { Component, type ReactNode } from "react";
import { AlertTriangle, RefreshCw, Trash2 } from "lucide-react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Invoicely App Error caught by boundary:", error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleHardReset = async () => {
    try {
      // Clear service workers and cache without clearing indexeddb user data
      if ("serviceWorker" in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        for (const registration of registrations) {
          await registration.unregister();
        }
      }
      if ("caches" in window) {
        const keys = await caches.keys();
        for (const key of keys) {
          await caches.delete(key);
        }
      }
    } catch (e) {
      console.warn("Reset error:", e);
    }
    // Hard reload
    window.location.href = window.location.origin + window.location.pathname;
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#0F1011] text-[#18181B] dark:text-[#F4F4F5] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white dark:bg-[#18191B] border border-[#E4E4E7] dark:border-[#27272A] rounded-2xl p-6 sm:p-8 shadow-lg text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#FEF3C7] dark:bg-[#382F17] text-[#D97706] flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <h2 className="font-serif font-medium text-xl text-[#18181B] dark:text-[#F4F4F5]">
                Something went wrong
              </h2>
              <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                कोई समस्या आई। आपकी इनवॉइस और डेटा पूरी तरह सुरक्षित है।
              </p>
            </div>

            {this.state.error?.message && (
              <p className="p-3 bg-[#FAF8F5] dark:bg-[#111214] rounded-lg text-xs font-mono text-[#EF4444] text-left overflow-x-auto">
                {this.state.error.message}
              </p>
            )}

            <div className="space-y-2 pt-2">
              <button
                onClick={this.handleReload}
                className="w-full py-2.5 px-4 rounded-xl bg-[#2E6B57] dark:bg-[#52B788] text-white dark:text-[#0F1011] font-medium text-sm flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Refresh Page / पेज रीफ़्रेश करें</span>
              </button>

              <button
                onClick={this.handleHardReset}
                className="w-full py-2 px-4 rounded-xl border border-[#E4E4E7] dark:border-[#27272A] hover:bg-[#FAF8F5] dark:hover:bg-[#27272A] text-xs text-[#71717A] dark:text-[#A1A1AA] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Cache & Reload (Fix Stale Update)</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
