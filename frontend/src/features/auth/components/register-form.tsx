import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import { describeError, isApiError } from "@/shared/api/errors";
import { PasswordInput } from "@/shared/components/password-input";
import { codePointLength, utf8ByteLength } from "@/shared/lib/text";
import { cn } from "@/shared/lib/utils";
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

interface RegisterFormProps {
  onSuccess: () => void;
  /** Rendered after the "already registered" error (PRD A-11). */
  signInLink?: (email: string) => ReactNode;
}

export function RegisterForm({ onSuccess, signInLink }: RegisterFormProps) {
  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: "", username: "", password: "" },
  });
  const mutation = useMutation({ mutationFn: register });
  const password = useWatch({ control: form.control, name: "password" }) ?? "";
  const emailError = form.formState.errors.email;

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
                form.setError("email", { type: "taken", message: "This email is already registered." });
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
              {emailError?.type === "taken" && signInLink && (
                <p className="text-sm">{signInLink(form.getValues("email").trim())}</p>
              )}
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
                3–30 letters, digits, dashes or underscores. Shown on your snippets; case-sensitive.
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
              <PasswordMeter password={password} hasError={!!form.formState.errors.password} />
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

const MIN = 8;
const MAX_BYTES = 72;

/** Live password feedback (PRD A-12): progress toward 8 characters, then the 72-byte limit when near. */
function PasswordMeter({ password, hasError }: { password: string; hasError: boolean }) {
  const length = codePointLength(password);
  const bytes = utf8ByteLength(password);
  const ok = length >= MIN && bytes <= MAX_BYTES;
  const segments = [1, 2, 3].map((i) => length >= (MIN * i) / 3);
  let text = "At least 8 characters.";
  if (length > 0 && length < MIN) text = `Use at least 8 characters (${length} so far).`;
  else if (bytes > MAX_BYTES) text = `Too long: ${bytes} of ${MAX_BYTES} bytes.`;
  else if (bytes > 60) text = `${bytes} of ${MAX_BYTES} bytes used.`;
  else if (length >= MIN) text = "Looks good.";
  return (
    <div className="flex flex-col gap-2">
      <div aria-hidden="true" className="flex gap-1">
        {segments.map((filled, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed segments
            key={i}
            className={cn(
              "h-1 flex-1 rounded-full",
              !filled ? "bg-border" : ok ? "bg-online" : "bg-destructive",
            )}
          />
        ))}
      </div>
      {!hasError && (
        <p
          aria-live="polite"
          className={cn("text-[13px]", length > 0 && !ok ? "text-destructive" : "text-muted-foreground")}
        >
          {text}
        </p>
      )}
    </div>
  );
}
