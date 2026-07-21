import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Receipt, Pencil, Trash2, Plus, X } from "lucide-react";
import { useExpenses, useCreateExpense, useUpdateExpense, useDeleteExpense } from "../../hooks/useExpenses.js";
import { useToast } from "../../context/ToastContext.jsx";
import { expenseFormSchema } from "../../utils/validationSchemas.js";
import { EXPENSE_CATEGORIES } from "../../utils/expenseCategories.js";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/Card.jsx";
import { Button } from "../ui/Button.jsx";
import { Input } from "../ui/Input.jsx";
import { Label } from "../ui/Label.jsx";
import { Select } from "../ui/Select.jsx";
import { FieldError } from "../ui/FieldError.jsx";
import { Skeleton } from "../ui/Skeleton.jsx";

const emptyDefaults = {
  category: "other",
  description: "",
  amount: "",
  expenseDate: new Date().toISOString().slice(0, 10),
};

export function ExpenseTracker({ tripId }) {
  const { toast } = useToast();
  const { data, isLoading } = useExpenses(tripId);
  const createExpense = useCreateExpense(tripId);
  const updateExpense = useUpdateExpense(tripId);
  const deleteExpense = useDeleteExpense(tripId);

  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(expenseFormSchema), defaultValues: emptyDefaults });

  function startAdd() {
    setEditingId(null);
    reset(emptyDefaults);
    setShowForm(true);
  }

  function startEdit(expense) {
    setEditingId(expense.id);
    reset({
      category: expense.category,
      description: expense.description || "",
      amount: expense.amount,
      expenseDate: expense.expense_date,
    });
    setShowForm(true);
  }

  async function onSubmit(values) {
    try {
      if (editingId) {
        await updateExpense.mutateAsync({ id: editingId, ...values });
        toast({ title: "Expense updated" });
      } else {
        await createExpense.mutateAsync(values);
        toast({ title: "Expense added" });
      }
      setShowForm(false);
      setEditingId(null);
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Couldn't save expense",
        description: err?.response?.data?.message || "Please try again",
      });
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this expense?")) return;
    try {
      await deleteExpense.mutateAsync(id);
      toast({ title: "Expense deleted" });
    } catch {
      toast({ variant: "destructive", title: "Couldn't delete expense" });
    }
  }

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2 text-base">
          <Receipt className="h-4 w-4 text-muted-foreground" /> Expenses
        </CardTitle>
        {!showForm && (
          <Button size="sm" variant="outline" onClick={startAdd}>
            <Plus className="mr-1 h-3.5 w-3.5" /> Add expense
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {showForm && (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="mb-4 space-y-3 rounded-md border p-3"
          >
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="category">Category</Label>
                <Select id="category" {...register("category")}>
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="amount">Amount (USD)</Label>
                <Input id="amount" type="number" min="0" step="0.01" {...register("amount")} />
                <FieldError message={errors.amount?.message} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="description">Description (optional)</Label>
                <Input id="description" placeholder="Taxi to airport" {...register("description")} />
              </div>
              <div>
                <Label htmlFor="expenseDate">Date</Label>
                <Input id="expenseDate" type="date" {...register("expenseDate")} />
                <FieldError message={errors.expenseDate?.message} />
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="submit" size="sm" isLoading={isSubmitting}>
                {editingId ? "Save changes" : "Add expense"}
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => setShowForm(false)}>
                <X className="mr-1 h-3.5 w-3.5" /> Cancel
              </Button>
            </div>
          </form>
        )}

        {isLoading && <Skeleton className="h-16 w-full" />}

        {!isLoading && data?.expenses.length === 0 && (
          <p className="text-sm text-muted-foreground">No expenses logged yet.</p>
        )}

        {!isLoading && data?.expenses.length > 0 && (
          <ul className="divide-y">
            {data.expenses.map((expense) => (
              <li key={expense.id} className="flex items-center justify-between py-2 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium capitalize">
                    {expense.category}
                    {expense.description ? ` — ${expense.description}` : ""}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(expense.expense_date).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="font-medium">${Number(expense.amount).toLocaleString()}</span>
                  <button onClick={() => startEdit(expense)} className="text-muted-foreground hover:text-foreground">
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => handleDelete(expense.id)} className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
