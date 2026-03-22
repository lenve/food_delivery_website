import { AlertTriangle, RotateCw } from "lucide-react";

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

export default function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <div className="flex justify-center items-center py-24">
      <div className="text-center max-w-sm">
        <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-slate-50 flex items-center justify-center">
          <AlertTriangle size={32} className="text-slate-400" />
        </div>
        <p className="text-slate-800 font-medium text-base mb-1">{message}</p>
        <p className="text-slate-400 text-sm mb-5">请检查网络连接后重试</p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-orange-500 transition-colors duration-200 cursor-pointer"
          >
            <RotateCw size={16} />
            重新加载
          </button>
        )}
      </div>
    </div>
  );
}
