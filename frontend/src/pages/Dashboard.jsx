import { useAuth } from "../context/AuthContext.jsx";
import { ProfileWidget } from "../components/dashboard/ProfileWidget.jsx";
import { UpcomingTripsWidget } from "../components/dashboard/UpcomingTripsWidget.jsx";
import { SavedTripsWidget } from "../components/dashboard/SavedTripsWidget.jsx";
import { BudgetSummaryWidget } from "../components/dashboard/BudgetSummaryWidget.jsx";
import { WeatherWidget } from "../components/dashboard/WeatherWidget.jsx";
import { AISuggestionsWidget } from "../components/dashboard/AISuggestionsWidget.jsx";
import { RecentSearchesWidget } from "../components/dashboard/RecentSearchesWidget.jsx";

export default function Dashboard() {
  const { user } = useAuth();
  const firstName = user?.full_name?.split(" ")[0];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-semibold">
        {firstName ? `Welcome back, ${firstName}` : "Welcome back"}
      </h1>
      <p className="mt-1 text-muted-foreground">Here's what's happening with your trips.</p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <ProfileWidget />
        <UpcomingTripsWidget />
        <SavedTripsWidget />
        <BudgetSummaryWidget />
        <WeatherWidget />
        <AISuggestionsWidget />
        <RecentSearchesWidget />
      </div>
    </div>
  );
}
