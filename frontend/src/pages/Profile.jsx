import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { userApi } from "../api/userApi.js";
import { profileFormSchema } from "../utils/validationSchemas.js";
import { Button } from "../components/ui/Button.jsx";
import { Input } from "../components/ui/Input.jsx";
import { Label } from "../components/ui/Label.jsx";
import { FieldError } from "../components/ui/FieldError.jsx";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "../components/ui/Card.jsx";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      fullName: user?.full_name || "",
      avatarUrl: user?.avatar_url || "",
    },
  });

  async function onSubmit(values) {
    try {
      const payload = {
        fullName: values.fullName,
        ...(values.avatarUrl ? { avatarUrl: values.avatarUrl } : {}),
      };
      const { data } = await userApi.updateMe(payload);
      updateUser(data.data.user);
      toast({ title: "Profile updated" });
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Update failed",
        description: err?.response?.data?.message || "Please try again",
      });
    }
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <Link to="/dashboard" className="text-sm text-primary hover:underline">
        &larr; Back to dashboard
      </Link>
      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Edit profile</CardTitle>
          <CardDescription>Update your name and avatar.</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" value={user?.email || ""} disabled />
            </div>
            <div>
              <Label htmlFor="fullName">Full name</Label>
              <Input id="fullName" {...register("fullName")} />
              <FieldError message={errors.fullName?.message} />
            </div>
            <div>
              <Label htmlFor="avatarUrl">Avatar URL</Label>
              <Input id="avatarUrl" placeholder="https://..." {...register("avatarUrl")} />
              <FieldError message={errors.avatarUrl?.message} />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" isLoading={isSubmitting} disabled={!isDirty}>
              Save changes
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
