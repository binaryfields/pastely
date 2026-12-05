import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { describeError, isApiError } from "@/shared/api/errors";
import { Button } from "@/shared/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/ui/form";
import { Input } from "@/shared/ui/input";
import { register } from "../api";
import { type RegisterValues, registerSchema } from "../schemas";
import { PasswordInput } from "./password-input";

export function RegisterForm({ onSuccess }: { onSuccess: () => void }) {
  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: "", username: "", password: "" },
  });
  const mutation = useMutation({ mutationFn: register });

  return (
    <Form {...form}>
      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={form.handleSubmit((values) => {
          if (mutation.isPending) return;
          mutation.mutate(values, {
            onSuccess,
            onError: (error) => {
              // The two 409 cases differ only in message text (PRD A-3, B-4).
              if (isApiError(error, "conflict") && /email/i.test(error.message)) {
                form.setError("email", { message: "This email is already registered." });
              } else if (isApiError(error, "conflict") && /username/i.test(error.message)) {
                form.setError("username", { message: "This username is taken." });
              } else {
                form.setError("root", { message: describeError(error) });
              }
            },
          });
        })}
      >
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input type="email" autoComplete="email" className="h-11 text-base" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="username"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Username</FormLabel>
              <FormControl>
                <Input autoComplete="username" className="h-11 text-base" {...field} />
              </FormControl>
              <FormDescription>
                3–30 letters, digits, dashes or underscores. Shown on your snippets.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <PasswordInput autoComplete="new-password" {...field} />
              </FormControl>
              <FormDescription>At least 8 characters.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        {form.formState.errors.root && (
          <p role="alert" className="text-destructive text-sm">
            {form.formState.errors.root.message}
          </p>
        )}
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Creating account…" : "Create account"}
        </Button>
      </form>
    </Form>
  );
}
