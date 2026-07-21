import { Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { useTrips } from "../../hooks/useTrips.js";
import { WidgetCard, EmptyState } from "./WidgetCard.jsx";
import { Button } from "../ui/Button.jsx";
import { Skeleton } from "../ui/Skeleton.jsx";

export function AISuggestionsWidget() {
  const { data: trips, isLoading } = useTrips({ filter: "all", limit: 20 });
  const tripNeedingItinerary = trips?.find((t) => !t.ai_generated_at);

  return (
    <WidgetCard title="AI Suggestions" icon={Sparkles}>
      {isLoading && <Skeleton className="h-16 w-full" />}

      {!isLoading && !tripNeedingItinerary && (
        <EmptyState
          message={
            trips?.length
              ? "All your trips have a generated itinerary."
              : "Plan a trip and AI can build the itinerary for you."
          }
        />
      )}

      {!isLoading && tripNeedingItinerary && (
        <div className="rounded-md border border-dashed p-3 text-sm">
          <p>
            <span className="font-medium">{tripNeedingItinerary.destination}</span> doesn't
            have an itinerary yet.
          </p>
          <Link to={`/trips/${tripNeedingItinerary.id}`}>
            <Button size="sm" className="mt-2 w-full">
              Generate itinerary
            </Button>
          </Link>
        </div>
      )}
    </WidgetCard>
  );
}
