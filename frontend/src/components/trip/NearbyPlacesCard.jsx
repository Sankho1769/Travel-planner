import { useState } from "react";
import { Star, MapPin } from "lucide-react";
import { useTripPlaces } from "../../hooks/usePlaces.js";
import { NEARBY_CATEGORIES, CATEGORY_META } from "../../utils/placeCategories.js";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/Card.jsx";
import { Skeleton } from "../ui/Skeleton.jsx";
import { cn } from "../../utils/cn.js";

export function NearbyPlacesCard({ tripId }) {
  const [activeTab, setActiveTab] = useState(NEARBY_CATEGORIES[0]);
  const { data, isLoading, isError, error } = useTripPlaces(tripId, NEARBY_CATEGORIES);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <MapPin className="h-4 w-4 text-muted-foreground" /> Nearby Places
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading && <Skeleton className="h-24 w-full" />}

        {isError && (
          <p className="text-sm text-muted-foreground">
            {error?.response?.data?.message || "Couldn't load nearby places."}
          </p>
        )}

        {data && (
          <>
            <div className="flex flex-wrap gap-1 border-b pb-2">
              {NEARBY_CATEGORIES.map((key) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-medium",
                    activeTab === key
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-accent"
                  )}
                >
                  {CATEGORY_META[key].label} ({data.categories[key]?.length ?? 0})
                </button>
              ))}
            </div>

            <ul className="mt-3 divide-y">
              {(data.categories[activeTab] || []).length === 0 && (
                <p className="py-3 text-sm text-muted-foreground">Nothing found nearby.</p>
              )}
              {(data.categories[activeTab] || []).map((place) => (
                <li key={place.placeId} className="flex items-center justify-between py-2 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{place.name}</p>
                    {place.address && <p className="truncate text-xs text-muted-foreground">{place.address}</p>}
                  </div>
                  {place.rating && (
                    <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                      <Star className="h-3 w-3 fill-current text-amber-500" /> {place.rating}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
      </CardContent>
    </Card>
  );
}
