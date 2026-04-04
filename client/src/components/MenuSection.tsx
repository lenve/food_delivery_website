import { MenuCategory } from "../types";
import DishCard from "./DishCard";

interface MenuSectionProps {
  menuCategory: MenuCategory;
  restaurantId: number;
  restaurantName: string;
}

export default function MenuSection({ menuCategory, restaurantId, restaurantName }: MenuSectionProps) {
  return (
    <div id={`category-${menuCategory.category}`}>
      <div className="flex items-center gap-3 mb-3">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
          {menuCategory.category}
        </h3>
        <span className="text-xs text-slate-400 font-medium">
          {menuCategory.items.length} 款
        </span>
      </div>
      <div className="space-y-1">
        {menuCategory.items.map((item) => (
          <DishCard
            key={item.id}
            dish={item}
            restaurantId={restaurantId}
            restaurantName={restaurantName}
          />
        ))}
      </div>
    </div>
  );
}
