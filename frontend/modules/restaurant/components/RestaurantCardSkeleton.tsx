import { restaurantCardSurface } from "@/shared/ui/restaurantCardParts";

export function RestaurantCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className={`${restaurantCardSurface} animate-pulse`}
    >
      <div className="aspect-4/3 bg-eco-100/60" />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="h-6 w-3/4 rounded-sm bg-ink/10" />
        <div className="h-4 w-1/2 rounded-sm bg-ink/10" />
        <div className="h-4 w-2/3 rounded-sm bg-ink/10" />
        <div className="h-6 w-36 rounded-pill bg-ink/10" />
      </div>
    </div>
  );
}
