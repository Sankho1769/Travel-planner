import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import { useCreateTrip } from "../hooks/useTrips.js";
import { useToast } from "../context/ToastContext.jsx";
import { tripFormSchema } from "../utils/validationSchemas.js";
import { TRANSPORT_OPTIONS } from "../utils/tripOptions.js";
import { Button } from "../components/ui/Button.jsx";
import { Input } from "../components/ui/Input.jsx";
import { Label } from "../components/ui/Label.jsx";
import { Select } from "../components/ui/Select.jsx";
import { FieldError } from "../components/ui/FieldError.jsx";
import { InterestPicker } from "../components/trip/InterestPicker.jsx";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "../components/ui/Card.jsx";

export default function TripPlanner() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const createTrip = useCreateTrip();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(tripFormSchema),
    defaultValues: { travelers: 1, interests: [] },
  });

  async function onSubmit(values) {
    try {
      const { data } = await createTrip.mutateAsync(values);
      toast({ title: "Trip saved", description: `${values.destination} is on your list.` });
      navigate(`/trips/${data.data.trip.id}`);
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Couldn't save trip",
        description: err?.response?.data?.message || "Please try again",
      });
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Card>
        <CardHeader>
          <CardTitle>Plan a new trip</CardTitle>
          <CardDescription>
            Tell us the basics — AI itinerary generation arrives in the next phase.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="space-y-5">
            <div>
              <Label htmlFor="destination">Destination</Label>
              <Input id="destination" placeholder="Kyoto, Japan" {...register("destination")} />
              <FieldError message={errors.destination?.message} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="startDate">Start date</Label>
                <Input id="startDate" type="date" {...register("startDate")} />
                <FieldError message={errors.startDate?.message} />
              </div>
              <div>
                <Label htmlFor="endDate">End date</Label>
                <Input id="endDate" type="date" {...register("endDate")} />
                <FieldError message={errors.endDate?.message} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="budget">Budget (USD, optional)</Label>
                <Input id="budget" type="number" min="0" placeholder="2000" {...register("budget")} />
                <FieldError message={errors.budget?.message} />
              </div>
              <div>
                <Label htmlFor="travelers">Travelers</Label>
                <Input id="travelers" type="number" min="1" {...register("travelers")} />
                <FieldError message={errors.travelers?.message} />
              </div>
            </div>

            <div>
              <Label htmlFor="transportPreference">Transportation preference</Label>
              <Select id="transportPreference" defaultValue="" {...register("transportPreference")}>
                <option value="">No preference</option>
                {TRANSPORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <Label>Interests</Label>
              <Controller
                control={control}
                name="interests"
                render={({ field }) => (
                  <div className="mt-2">
                    <InterestPicker value={field.value} onChange={field.onChange} />
                  </div>
                )}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" isLoading={isSubmitting}>
              Save trip
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
