import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";
import { PiggyBank } from "lucide-react";
import { useExpenses } from "../../hooks/useExpenses.js";
import { EXPENSE_CATEGORIES } from "../../utils/expenseCategories.js";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/Card.jsx";
import { Skeleton } from "../ui/Skeleton.jsx";
import { cn } from "../../utils/cn.js";

export function ExpenseChart({ tripId }) {
  const { data, isLoading } = useExpenses(tripId);

  if (isLoading) return <Skeleton className="h-64 w-full" />;
  if (!data) return null;

  const { expenses, trip } = data;
  const estimated = trip.budgetBreakdown || {};

  const actualByCategory = expenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + Number(e.amount);
    return acc;
  }, {});

  const chartData = EXPENSE_CATEGORIES.filter((c) => c.value !== "other").map((c) => ({
    name: c.label,
    Estimated: Number(estimated[c.value] || 0),
    Actual: Number(actualByCategory[c.value] || 0),
  }));
  const otherActual = actualByCategory.other || 0;
  if (otherActual > 0) chartData.push({ name: "Other", Estimated: 0, Actual: otherActual });

  const totalSpent = Object.values(actualByCategory).reduce((sum, v) => sum + v, 0);
  const budget = trip.budget != null ? Number(trip.budget) : null;
  const remaining = budget != null ? budget - totalSpent : null;
  const pctUsed = budget ? Math.min(100, Math.round((totalSpent / budget) * 100)) : null;

  return (
    <div className="space-y-4">
      {budget != null && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <PiggyBank className="h-4 w-4 text-muted-foreground" /> Remaining budget
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline justify-between">
              <p className={cn("text-2xl font-semibold", remaining < 0 && "text-destructive")}>
                ${remaining.toLocaleString()}
              </p>
              <p className="text-sm text-muted-foreground">
                ${totalSpent.toLocaleString()} of ${budget.toLocaleString()} spent
              </p>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className={cn("h-full rounded-full", pctUsed >= 100 ? "bg-destructive" : "bg-primary")}
                style={{ width: `${pctUsed}%` }}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {chartData.some((d) => d.Estimated > 0 || d.Actual > 0) && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Estimated vs. actual spend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(value) => `$${Number(value).toLocaleString()}`} />
                  <Legend />
                  <Bar dataKey="Estimated" fill="hsl(var(--muted-foreground))" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Actual" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
