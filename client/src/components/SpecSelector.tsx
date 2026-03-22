import { DishSpec } from "../types";

interface SpecSelectorProps {
  specName: string;
  options: DishSpec[];
  selectedOptionId: number | null;
  onSelect: (spec: DishSpec) => void;
}

export default function SpecSelector({
  specName,
  options,
  selectedOptionId,
  onSelect,
}: SpecSelectorProps) {
  return (
    <div>
      <p className="text-sm font-semibold text-slate-700 mb-3 tracking-wide uppercase">
        {specName}
      </p>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const isSelected = selectedOptionId === option.id;
          return (
            <button
              key={option.id}
              onClick={() => onSelect(option)}
              className={`px-4 py-2 rounded-xl text-sm border transition-all duration-150 cursor-pointer ${
                isSelected
                  ? "border-orange-500 bg-orange-50 text-orange-600 font-semibold shadow-sm"
                  : "border-slate-200 text-slate-600 hover:border-orange-300 hover:text-slate-900 bg-white"
              }`}
            >
              {option.optionName}
              {option.priceDelta !== 0 && (
                <span
                  className={`ml-1.5 text-xs ${
                    isSelected ? "text-orange-400" : "text-slate-400"
                  }`}
                >
                  {option.priceDelta > 0
                    ? `+¥${option.priceDelta}`
                    : `-¥${Math.abs(option.priceDelta)}`}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
