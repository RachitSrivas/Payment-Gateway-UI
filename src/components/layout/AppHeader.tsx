import { Lock, ShieldCheck } from 'lucide-react';

export function AppHeader() {
  return (
    <header className="border-b border-slate-200/80 bg-white/95 backdrop-blur-sm sticky top-0 z-30">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path
                d="M5 7.5L10.2 18H13.6L8.4 7.5H5Z"
                fill="currentColor"
              />
              <path
                d="M12.2 6L15.8 13.5L19 6H15.6L14.1 9.6L12.2 6Z"
                fill="#34D399"
              />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                VetraPay
              </span>
              <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                <span className="sm:hidden">Sandbox</span>
                <span className="hidden sm:inline">Checkout Sandbox</span>
              </span>
            </div>
            <p className="hidden text-xs text-slate-500 sm:block">
              Simulated payment gateway &amp; settlement console
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50/70 px-3 py-1.5 text-xs font-medium text-emerald-800">
          <Lock className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
          <span className="hidden sm:inline">TLS 1.3 Simulated</span>
          <span className="sm:hidden">Secured</span>
          <ShieldCheck
            className="h-3.5 w-3.5 text-emerald-600"
            aria-hidden="true"
          />
        </div>
      </div>
    </header>
  );
}
