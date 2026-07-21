import { useNavigate, useParams, Link } from "react-router-dom";
import { Copy, Trash2, Share2, Sparkles, Users, Wallet, Calendar, Bus, RefreshCw, Map } from "lucide-react";
import { useTrip, useDeleteTrip, useDuplicateTrip, useShareTrip } from "../hooks/useTrips.js";
import { useItinerary, useGenerateItinerary } from "../hooks/useAi.js";
import { useToast } from "../context/ToastContext.jsx";
import { Button } from "../components/ui/Button.jsx";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card.jsx";
import { Skeleton } from "../components/ui/Skeleton.jsx";
import { ItineraryDayCard } from "../components/trip/ItineraryDayCard.jsx";
import { BudgetBreakdownCard } from "../components/trip/BudgetBreakdownCard.jsx";
import { PackingListCard } from "../components/trip/PackingListCard.jsx";
import { TripWeatherCard } from "../components/trip/TripWeatherCard.jsx";
import { NearbyPlacesCard } from "../components/trip/NearbyPlacesCard.jsx";
import { ExpenseChart } from "../components/trip/ExpenseChart.jsx";
import { ExpenseTracker } from "../components/trip/ExpenseTracker.jsx";

function formatDate(d) {
  return new Date(d).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });
}

export default function TripDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: trip, isLoading, isError } = useTrip(id);
  const { data: itinerary, isLoading: itineraryLoading } = useItinerary(id);
  const generateItinerary = useGenerateItinerary(id);
  const deleteTrip = useDeleteTrip();
  const duplicateTrip = useDuplicateTrip();
  const shareTrip = useShareTrip();

  async function handleGenerate() {
    try {
      await generateItinerary.mutateAsync();
      toast({ title: "Itinerary generated" });
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Couldn't generate itinerary",
        description: err?.response?.data?.message || "Please try again",
      });
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this trip? This can't be undone.")) return;
    try {
      await deleteTrip.mutateAsync(id);
      toast({ title: "Trip deleted" });
      navigate("/trips");
    } catch {
      toast({ variant: "destructive", title: "Couldn't delete trip" });
    }
  }

  async function handleDuplicate() {
    try {
      const { data } = await duplicateTrip.mutateAsync(id);
      toast({ title: "Trip duplicated" });
      navigate(`/trips/${data.data.trip.id}`);
    } catch {
      toast({ variant: "destructive", title: "Couldn't duplicate trip" });
    }
  }

  async function handleShare() {
    try {
      const { data } = await shareTrip.mutateAsync(id);
      await navigator.clipboard?.writeText(data.data.shareUrl);
      toast({ title: "Share link copied", description: data.data.shareUrl });
    } catch {
      toast({ variant: "destructive", title: "Couldn't create share link" });
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="mt-4 h-40 w-full" />
      </div>
    );
  }

  if (isError || !trip) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <p className="text-destructive">Trip not found.</p>
        <Link to="/trips" className="text-primary hover:underline">
          Back to trips
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link to="/trips" className="text-sm text-primary hover:underline">
        &larr; Back to trips
      </Link>

      <div className="mt-4 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{trip.destination}</h1>
          <p className="text-muted-foreground">
            {formatDate(trip.start_date)} – {formatDate(trip.end_date)}
          </p>
        </div>
        <span className="rounded-full bg-secondary px-3 py-1 text-xs capitalize text-secondary-foreground">
          {trip.status}
        </span>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-base">Trip details</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            {formatDate(trip.start_date)} – {formatDate(trip.end_date)}
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            {trip.travelers} traveler{trip.travelers > 1 ? "s" : ""}
          </div>
          {trip.budget != null && (
            <div className="flex items-center gap-2">
              <Wallet className="h-4 w-4 text-muted-foreground" />
              ${Number(trip.budget).toLocaleString()} budget
            </div>
          )}
          {trip.transport_preference && (
            <div className="flex items-center gap-2 capitalize">
              <Bus className="h-4 w-4 text-muted-foreground" />
              {trip.transport_preference}
            </div>
          )}
          {trip.interests?.length > 0 && (
            <div className="col-span-2 flex flex-wrap gap-2 pt-2">
              {trip.interests.map((interest) => (
                <span key={interest} className="rounded-full border px-2 py-0.5 text-xs">
                  {interest}
                </span>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="mt-4">
        <TripWeatherCard tripId={id} />
      </div>

      <div className="mt-4">
        <NearbyPlacesCard tripId={id} />
        <Link to={`/trips/${id}/map`} className="mt-2 inline-flex items-center gap-1 text-sm text-primary hover:underline">
          <Map className="h-3.5 w-3.5" /> View on interactive map
        </Link>
      </div>

      <Card className="mt-4">
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="h-4 w-4 text-muted-foreground" /> AI Itinerary
          </CardTitle>
          {itinerary?.days?.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleGenerate}
              isLoading={generateItinerary.isPending}
            >
              <RefreshCw className="mr-1 h-3.5 w-3.5" /> Regenerate
            </Button>
          )}
        </CardHeader>
        {(!itinerary?.days || itinerary.days.length === 0) && (
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Generate a day-by-day plan, budget estimate, and packing list for this trip.
            </p>
            <Button className="mt-3" onClick={handleGenerate} isLoading={generateItinerary.isPending}>
              <Sparkles className="mr-1 h-4 w-4" /> Generate itinerary
            </Button>
          </CardContent>
        )}
      </Card>

      {itineraryLoading && (
        <div className="mt-4 space-y-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      )}

      {itinerary?.days?.length > 0 && (
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <BudgetBreakdownCard breakdown={trip.budget_breakdown} />
            <PackingListCard items={trip.packing_list} />
          </div>
          <div className="space-y-3">
            {itinerary.days.map((day) => (
              <ItineraryDayCard key={day.id} day={day} />
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 space-y-4">
        <ExpenseChart tripId={id} />
        <ExpenseTracker tripId={id} />
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={handleDuplicate} isLoading={duplicateTrip.isPending}>
          <Copy className="mr-1 h-4 w-4" /> Duplicate
        </Button>
        <Button variant="outline" size="sm" onClick={handleShare} isLoading={shareTrip.isPending}>
          <Share2 className="mr-1 h-4 w-4" /> Share
        </Button>
        <Button variant="destructive" size="sm" onClick={handleDelete} isLoading={deleteTrip.isPending}>
          <Trash2 className="mr-1 h-4 w-4" /> Delete
        </Button>
      </div>
    </div>
  );
}
