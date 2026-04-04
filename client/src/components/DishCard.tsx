import { Link } from "react-router-dom";
import { UtensilsCrossed, ChevronRight } from "lucide-react";
import { MenuItem } from "../types";

interface DishCardProps {
  dish: MenuItem;
}

export default function DishCard({ dish }: DishCardProps) {
  return (
    <Link to={`/dish/${dish.id}`} className="block group cursor-pointer">
      <div className="flex gap-4 py-3.5 px-3 rounded-2xl hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all duration-200">
        {/* 图片 */}
        <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-slate-100">
          {dish.imageUrl ? (
            <img
              src={dish.imageUrl}
              alt={dish.name}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <UtensilsCrossed size={32} className="text-slate-300" />
            </div>
          )}
        </div>

        {/* 文字 */}
        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <div>
            <h4 className="font-semibold text-slate-900 text-sm truncate leading-snug">
              {dish.name}
            </h4>
            {dish.description && (
              <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                {dish.description}
              </p>
            )}
          </div>
          <p className="text-orange-500 font-bold text-sm mt-2">
            ¥{dish.price.toFixed(2)}
          </p>
        </div>

        {/* 右箭头 */}
        <div className="flex-shrink-0 self-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <ChevronRight size={16} className="text-slate-400" />
        </div>
      </div>
    </Link>
  );
}
