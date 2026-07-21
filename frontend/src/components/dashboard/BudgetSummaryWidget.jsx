import { Wallet } from "lucide-react";
import { useTrips } from "../../hooks/useTrips.js";
import { WidgetCard, EmptyState } from "./WidgetCard.jsx";
import { Skeleton } from "../ui/Skeleton.jsx";

export function BudgetSummaryWidget() {
  const { data: trips, isLoading } = useTrips({ filter: "all", limit: 20 });
  const withBudget = trips?.filter((t) => t.budget_breakdown) || [];

  const total = withBudget.reduce((sum, t) => {
    const b = t.budget_breakdown || {};
    return sum + Object.values(b).reduce((s, v) => s + (Number(v) || 0), 0);
  }, 0);

  return (
    <WidgetCard title="Budget Summary" icon={Wallet}>
      {isLoading && <Skeleton className="h-16 w-full" />}

      {!isLoading && withBudget.length === 0 && (
        <EmptyState message="Generate an itinerary to see an estimated budget here." />
      )}

      {!isLoading && withBudget.length > 0 && (
        <div>
          <p className="text-2xl font-semibold">${total.toLocaleString()}</p>
          <p className="text-sm text-muted-foreground">
            Estimated across {withBudget.length} trip{withBudget.length > 1 ? "s" : ""}
          </p>
        </div>
      )}
    </WidgetCard>
  );
}
