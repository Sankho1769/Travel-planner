import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import { authApi } from "../api/authApi.js";
import { useToast } from "../context/ToastContext.jsx";
import { forgotPasswordFormSchema } from "../utils/validationSchemas.js";
import { Button } from "../components/ui/Button.jsx";
import { Input } from "../components/ui/Input.jsx";
import { Label } from "../components/ui/Label.jsx";
import { FieldError } from "../components/ui/FieldError.jsx";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "../components/ui/Card.jsx";

export default function ForgotPassword() {
  const { toast } = useToast();
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(forgotPasswordFormSchema) });

  async function onSubmit(values) {
    try {
      await authApi.forgotPassword(values);
      setSent(true);
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Something went wrong",
        description: err?.response?.data?.message || "Please try again",
      });
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Reset your password</CardTitle>
        <CardDescription>
          {sent
            ? "If that email is registered, a reset link is on its way."
            : "Enter your email and we'll send you a reset link."}
        </CardDescription>
      </CardHeader>
      {!sent && (
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" placeholder="you@example.com" {...register("email")} />
            <FieldError message={errors.email?.message} />
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" className="w-full" isLoading={isSubmitting}>
              Send reset link
            </Button>
            <Link to="/login" className="text-center text-sm text-primary hover:underline">
              Back to login
            </Link>
          </CardFooter>
        </form>
      )}
    </Card>
  );
}
