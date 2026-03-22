export default function LoadingSpinner() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="bg-white border border-slate-100 rounded-2xl overflow-hidden"
        >
          {/* 图片骨架 */}
          <div className="h-44 bg-slate-100 animate-pulse" />
          <div className="p-4 space-y-3">
            {/* 标题 */}
            <div className="h-5 bg-slate-100 rounded-lg animate-pulse w-3/4" />
            {/* 元信息 */}
            <div className="flex gap-3">
              <div className="h-4 bg-slate-100 rounded-lg animate-pulse w-12" />
              <div className="h-4 bg-slate-100 rounded-lg animate-pulse w-16" />
              <div className="h-4 bg-slate-100 rounded-lg animate-pulse w-14" />
            </div>
            {/* 地址 */}
            <div className="h-3.5 bg-slate-100 rounded-lg animate-pulse w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}
