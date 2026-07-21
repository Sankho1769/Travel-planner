import { CloudSun, Droplets } from "lucide-react";
import { Link } from "react-router-dom";
import { useTrips } from "../../hooks/useTrips.js";
import { useTripWeather } from "../../hooks/useWeather.js";
import { WidgetCard, EmptyState } from "./WidgetCard.jsx";
import { Skeleton } from "../ui/Skeleton.jsx";

function iconUrl(icon) {
  return icon ? `https://openweathermap.org/img/wn/${icon}@2x.png` : null;
}

export function WeatherWidget() {
  const { data: trips, isLoading: tripsLoading } = useTrips({ filter: "upcoming", limit: 1 });
  const nextTrip = trips?.[0];
  const { data: weather, isLoading: weatherLoading, isError } = useTripWeather(nextTrip?.id, {
    enabled: Boolean(nextTrip),
  });

  const isLoading = tripsLoading || (nextTrip && weatherLoading);

  return (
    <WidgetCard title="Weather" icon={CloudSun}>
      {isLoading && <Skeleton className="h-16 w-full" />}

      {!isLoading && !nextTrip && (
        <EmptyState message="Add an upcoming trip to see forecasts here." />
      )}

      {!isLoading && nextTrip && isError && (
        <EmptyState message="Couldn't load weather for this trip's destination." />
      )}

      {!isLoading && nextTrip && weather && (
        <Link to={`/trips/${nextTrip.id}`} className="flex items-center gap-3 hover:opacity-80">
          {iconUrl(weather.current.icon) && (
            <img src={iconUrl(weather.current.icon)} alt="" className="h-10 w-10" />
          )}
          <div>
            <p className="text-xl font-semibold">{weather.current.temp}°C</p>
            <p className="truncate text-xs text-muted-foreground">{weather.resolvedName}</p>
          </div>
          {weather.rainAlert && (
            <span className="ml-auto flex items-center gap-1 text-xs text-primary">
              <Droplets className="h-3 w-3" /> Rain soon
            </span>
          )}
        </Link>
      )}
    </WidgetCard>
  );
}
