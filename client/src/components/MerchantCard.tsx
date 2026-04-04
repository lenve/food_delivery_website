import { Link } from "react-router-dom";
import { Clock, Star, MapPin } from "lucide-react";
import { Restaurant } from "../types";

interface MerchantCardProps {
  restaurant: Restaurant;
}

export default function MerchantCard({ restaurant }: MerchantCardProps) {
  const fullStars = Math.floor(restaurant.rating);
  const hasHalf = restaurant.rating - fullStars >= 0.5;

  return (
    <Link to={`/merchant/${restaurant.id}`} className="block group cursor-pointer">
      <div className="bg-white rounded-2xl border border-slate-100 hover:border-orange-300 hover:shadow-lg transition-all duration-200 overflow-hidden">
        {/* 图片 — 4:3 比例 */}
        <div className="aspect-[4/3] overflow-hidden bg-slate-100 relative">
          <img
            src={restaurant.logoUrl}
            alt={restaurant.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
          {/* 配送时间 badge */}
          <div className="absolute bottom-3 right-3 flex items-center gap-1 bg-white/90 backdrop-blur-sm text-slate-700 text-xs font-medium px-2.5 py-1 rounded-full shadow-sm">
            <Clock size={12} className="text-orange-500" />
            {restaurant.deliveryTime} 分钟
          </div>
        </div>

        {/* 信息区 */}
        <div className="p-4">
          <h3 className="font-semibold text-slate-900 text-base truncate leading-snug">
            {restaurant.name}
          </h3>

          {/* 评分 + 起送 */}
          <div className="flex items-center gap-3 mt-2">
            {/* 星级评分 */}
            <div
              className="flex items-center gap-0.5"
              aria-label={`评分 ${restaurant.rating.toFixed(1)}`}
            >
              {Array.from({ length: 5 }).map((_, i) => {
                const filled = i < fullStars;
                const half = !filled && i === fullStars && hasHalf;
                return (
                  <Star
                    key={i}
                    size={14}
                    className={filled || half ? "text-orange-400" : "text-slate-200"}
                    fill={filled || half ? "currentColor" : "none"}
                  />
                );
              })}
              <span className="ml-1 text-xs font-semibold text-slate-700">
                {restaurant.rating.toFixed(1)}
              </span>
            </div>

            <span className="text-slate-200 text-xs">|</span>

            <span className="text-xs text-slate-500">
              ¥{restaurant.minOrderPrice} 起送
            </span>
          </div>

          {/* 地址 */}
          <div className="flex items-start gap-1.5 mt-2">
            <MapPin size={12} className="text-slate-400 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-slate-400 truncate">{restaurant.address}</p>
          </div>
        </div>
      </div>
    </Link>
  );
}
