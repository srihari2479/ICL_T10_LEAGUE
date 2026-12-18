import React from 'react';
import { useApp } from '../../context/AppContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full px-3 pointer-events-none">
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';
        const isInfo = toast.type === 'info';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto p-3.5 rounded-none border shadow-xl backdrop-blur-md flex items-start justify-between gap-3 animate-in slide-in-from-bottom-3 duration-200 ${
              isSuccess
                ? 'bg-success/90 border-success/40 text-success'
                : isError
                ? 'bg-danger/90 border-danger/40 text-danger'
                : 'bg-[#10192A]/90 border-accent/40 text-slate-100'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {isSuccess && <CheckCircle2 className="w-4 h-4 text-success mt-0.5 flex-shrink-0" />}
              {isError && <AlertCircle className="w-4 h-4 text-danger mt-0.5 flex-shrink-0" />}
              {isInfo && <Info className="w-4 h-4 text-accent-ink mt-0.5 flex-shrink-0" />}

              <div>
                <div className="font-bold text-xs">{toast.title}</div>
                {toast.description && (
                  <div className="text-[11px] opacity-80 mt-0.5 leading-snug">
                    {toast.description}
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={() => removeToast(toast.id)}
              className="text-white/60 hover:text-white p-0.5 transition"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
