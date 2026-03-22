import { FormEvent, useState } from "react";
import { Search, X } from "lucide-react";

interface SearchBarProps {
  initialValue?: string;
  onSearch: (value: string) => void;
}

export default function SearchBar({
  initialValue = "",
  onSearch,
}: SearchBarProps) {
  const [value, setValue] = useState(initialValue);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSearch(value.trim());
  }

  function handleClear() {
    setValue("");
    onSearch("");
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-3">
      <div className="relative flex-1">
        <Search
          size={20}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="搜索商家名称..."
          className="w-full pl-12 pr-11 py-3.5 text-sm bg-slate-50 border border-slate-200 rounded-2xl
                     focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent
                     hover:border-slate-300 transition-all duration-200 text-slate-900 placeholder:text-slate-400"
        />
        {value && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400
                       hover:text-slate-600 transition-colors duration-200 cursor-pointer
                       flex items-center justify-center"
          >
            <X size={20} />
          </button>
        )}
      </div>
      <button
        type="submit"
        className="px-7 py-3.5 bg-slate-900 text-white text-sm font-medium rounded-2xl
                   hover:bg-orange-500 transition-colors duration-200 cursor-pointer
                   whitespace-nowrap flex-shrink-0"
      >
        搜索
      </button>
    </form>
  );
}
