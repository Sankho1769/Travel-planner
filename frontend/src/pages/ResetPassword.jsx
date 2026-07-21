import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { authApi } from "../api/authApi.js";
import { useToast } from "../context/ToastContext.jsx";
import { resetPasswordFormSchema } from "../utils/validationSchemas.js";
import { Button } from "../components/ui/Button.jsx";
import { Input } from "../components/ui/Input.jsx";
import { Label } from "../components/ui/Label.jsx";
import { FieldError } from "../components/ui/FieldError.jsx";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "../components/ui/Card.jsx";

export default function ResetPassword() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(resetPasswordFormSchema) });

  async function onSubmit(values) {
    if (!token) {
      toast({ variant: "destructive", title: "Missing or invalid reset link" });
      return;
    }
    try {
      await authApi.resetPassword({ token, password: values.password });
      toast({ title: "Password updated", description: "You can now log in." });
      navigate("/login", { replace: true });
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Reset failed",
        description: err?.response?.data?.message || "This link may have expired",
      });
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Set a new password</CardTitle>
        <CardDescription>Choose a strong password for your account.</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="password">New password</Label>
            <Input id="password" type="password" {...register("password")} />
            <FieldError message={errors.password?.message} />
          </div>
          <div>
            <Label htmlFor="confirmPassword">Confirm password</Label>
            <Input id="confirmPassword" type="password" {...register("confirmPassword")} />
            <FieldError message={errors.confirmPassword?.message} />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <Button type="submit" className="w-full" isLoading={isSubmitting}>
            Update password
          </Button>
          <Link to="/login" className="text-center text-sm text-primary hover:underline">
            Back to login
          </Link>
        </CardFooter>
      </form>
    </Card>
  );
}
