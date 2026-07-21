import { Link, useParams } from "react-router-dom";
import { Map } from "lucide-react";
import { useTrip } from "../hooks/useTrips.js";
import { useTripPlaces } from "../hooks/usePlaces.js";
import { MAP_CATEGORIES } from "../utils/placeCategories.js";
import { TripMap } from "../components/map/TripMap.jsx";
import { Skeleton } from "../components/ui/Skeleton.jsx";

export default function TripMapPage() {
  const { id } = useParams();
  const { data: trip } = useTrip(id);
  const { data, isLoading, isError, error } = useTripPlaces(id, MAP_CATEGORIES);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Link to={`/trips/${id}`} className="text-sm text-primary hover:underline">
        &larr; Back to trip
      </Link>
      <h1 className="mt-2 flex items-center gap-2 text-2xl font-semibold">
        <Map className="h-5 w-5" /> {trip ? `Map of ${trip.destination}` : "Trip map"}
      </h1>

      <div className="mt-4">
        {isLoading && <Skeleton className="h-[500px] w-full" />}
        {isError && (
          <p className="text-sm text-destructive">
            {error?.response?.data?.message || "Couldn't load the map for this destination."}
          </p>
        )}
        {data && <TripMap center={data.center} categories={data.categories} />}
      </div>
    </div>
  );
}
