// Shows a timed, dismissible feedback message for success, errors, or information.
import { useEffect } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

function ToastNotification({ type = "info", message, onClose, duration = 4000 }) {
  useEffect(() => {
    if (!message || !duration) return;
    const timer = setTimeout(() => {
      onClose?.();
    }, duration);
    return () => clearTimeout(timer);
  }, [message, duration, onClose]);

  if (!message) return null;

  const styles = {
    success: "bg-white border-[#16A34A] text-slate-800",
    error: "bg-white border-[#DC2626] text-slate-800",
    info: "bg-white border-[#2563EB] text-slate-800",
  };

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />,
    error: <AlertCircle className="w-5 h-5 text-[#DC2626] shrink-0" />,
    info: <Info className="w-5 h-5 text-[#2563EB] shrink-0" />,
  };

  return (
    <div className="fixed top-5 right-5 z-50 max-w-sm w-full">
      <div
        className={`flex items-start gap-3 p-4 rounded-lg border-l-4 shadow-md border border-slate-200 ${styles[type] || styles.info}`}
        role="alert"
      >
        {icons[type] || icons.info}
        <p className="text-sm font-medium flex-1">{message}</p>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
            aria-label="Close notification"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

export default ToastNotification;
