import { CloudSun, Droplets, AlertTriangle } from "lucide-react";
import { useTripWeather } from "../../hooks/useWeather.js";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/Card.jsx";
import { Skeleton } from "../ui/Skeleton.jsx";

function iconUrl(icon) {
  return icon ? `https://openweathermap.org/img/wn/${icon}@2x.png` : null;
}

function dayLabel(dateStr) {
  return new Date(dateStr).toLocaleDateString(undefined, { weekday: "short" });
}

export function TripWeatherCard({ tripId }) {
  const { data: weather, isLoading, isError, error } = useTripWeather(tripId);

  if (isLoading) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <CloudSun className="h-4 w-4 text-muted-foreground" /> Weather
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-24 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <CloudSun className="h-4 w-4 text-muted-foreground" /> Weather
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {error?.response?.data?.message || "Weather isn't available for this destination right now."}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <CloudSun className="h-4 w-4 text-muted-foreground" /> Weather in {weather.resolvedName}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {weather.rainAlert && (
          <div className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            {weather.rainAlert.message}
          </div>
        )}

        <div className="flex items-center gap-4">
          {iconUrl(weather.current.icon) && (
            <img src={iconUrl(weather.current.icon)} alt="" className="h-14 w-14" />
          )}
          <div>
            <p className="text-3xl font-semibold">{weather.current.temp}°C</p>
            <p className="text-sm capitalize text-muted-foreground">
              {weather.current.condition} · feels like {weather.current.feelsLike}°C
            </p>
            <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
              <Droplets className="h-3 w-3" /> {weather.current.humidity}% humidity
            </p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
          {weather.forecast.map((day) => (
            <div key={day.date} className="flex flex-col items-center rounded-md border p-2 text-center">
              <p className="text-xs font-medium text-muted-foreground">{dayLabel(day.date)}</p>
              {iconUrl(day.icon) && <img src={iconUrl(day.icon)} alt="" className="h-8 w-8" />}
              <p className="text-xs">
                {day.tempMax}° / {day.tempMin}°
              </p>
              {day.pop >= 0.5 && (
                <p className="flex items-center gap-0.5 text-[10px] text-primary">
                  <Droplets className="h-2.5 w-2.5" /> {Math.round(day.pop * 100)}%
                </p>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
