import { Wallet } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/Card.jsx";

const LABELS = { hotel: "Hotel", food: "Food", transport: "Transport", activities: "Activities" };

export function BudgetBreakdownCard({ breakdown }) {
  if (!breakdown) return null;
  const total = Object.values(breakdown).reduce((sum, v) => sum + (Number(v) || 0), 0);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Wallet className="h-4 w-4 text-muted-foreground" /> Estimated budget
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {Object.entries(LABELS).map(([key, label]) => (
          <div key={key} className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{label}</span>
            <span>${Number(breakdown[key] || 0).toLocaleString()}</span>
          </div>
        ))}
        <div className="mt-2 flex items-center justify-between border-t pt-2 text-sm font-medium">
          <span>Total</span>
          <span>${total.toLocaleString()}</span>
        </div>
      </CardContent>
    </Card>
  );
}
