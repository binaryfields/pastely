import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { describeError, isApiError } from "@/shared/api/errors";
import { useOnline } from "@/shared/hooks/use-online";
import { formatCount } from "@/shared/lib/format";
import { codePointLength } from "@/shared/lib/text";
import { Button } from "@/shared/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/shared/ui/form";
import { Input } from "@/shared/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import { clearDraft, type Draft, saveDraft } from "../../draft";
import type { SnippetDetail } from "../../model";
import { useCreateSnippet } from "../../queries";
import { type CreateSnippetValues, createSnippetSchema, EXPIRY_OPTIONS, MAX_CONTENT } from "../../schemas";
import { CodeTextarea } from "./code-textarea";
import { LanguageCombobox } from "./language-combobox";

interface CreateSnippetFormProps {
  initial: Draft | null;
  /** Called with the chosen lifetime, so the page can show the expiry date (PRD C-12). */
  onPublished: (snippet: SnippetDetail, expiresInDays: number) => void;
  /** The session ended; the draft is already saved (PRD A-8). */
  onSessionExpired: () => void;
  /** Link target for "My snippets" in the limit and uncertain-publish messages. */
  mySnippetsLink: React.ReactNode;
  /** Reports whether the form holds unpublished text (PRD C-8a). */
  onDirtyChange?: (dirty: boolean) => void;
}

type Problem = { kind: "limit" } | { kind: "uncertain" } | { kind: "other"; message: string };

const DEFAULTS: CreateSnippetValues = { title: "", language: "plaintext", expiresInDays: 7, content: "" };

export function CreateSnippetForm({
  initial,
  onPublished,
  onSessionExpired,
  mySnippetsLink,
  onDirtyChange,
}: CreateSnippetFormProps) {
  const form = useForm<CreateSnippetValues>({
    resolver: zodResolver(createSnippetSchema),
    defaultValues: initial
      ? { ...DEFAULTS, ...initial, expiresInDays: toExpiry(initial.expiresInDays) }
      : DEFAULTS,
  });
  const mutation = useCreateSnippet();
  const online = useOnline();
  const [problem, setProblem] = useState<Problem | null>(null);
  const values = useWatch({ control: form.control });
  const contentLength = codePointLength(values.content ?? "");

  const dirty = (values.title ?? "").trim() !== "" || (values.content ?? "").trim() !== "";
  useEffect(() => {
    onDirtyChange?.(dirty);
  }, [dirty, onDirtyChange]);

  // Keep the draft in sessionStorage so it survives sign-in redirects and reloads (PRD C-8).
  useEffect(() => {
    const id = window.setTimeout(() => {
      saveDraft({
        title: values.title ?? "",
        language: values.language ?? "plaintext",
        expiresInDays: values.expiresInDays ?? 7,
        content: values.content ?? "",
      });
    }, 300);
    return () => window.clearTimeout(id);
  }, [values.title, values.language, values.expiresInDays, values.content]);

  function publish(data: CreateSnippetValues) {
    setProblem(null);
    mutation.mutate(data, {
      onSuccess: (snippet) => {
        clearDraft();
        onPublished(snippet, data.expiresInDays);
      },
      onError: (error) => {
        if (isApiError(error, "unauthorized")) onSessionExpired();
        else if (isApiError(error, "conflict")) setProblem({ kind: "limit" });
        else if (isApiError(error, "network") || isApiError(error, "timeout") || isApiError(error, "server"))
          setProblem({ kind: "uncertain" });
        else setProblem({ kind: "other", message: describeError(error) });
      },
    });
  }

  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit(publish)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
            event.preventDefault();
            void form.handleSubmit(publish)();
          }
        }}
        className="flex flex-col gap-6"
      >
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input
                  className="h-11 text-base"
                  placeholder="What is this snippet?"
                  autoComplete="off"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex flex-wrap gap-6">
          <FormField
            control={form.control}
            name="language"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Language</FormLabel>
                <FormControl>
                  <LanguageCombobox value={field.value} onChange={field.onChange} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="expiresInDays"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Expires after</FormLabel>
                <Select value={String(field.value)} onValueChange={(value) => field.onChange(Number(value))}>
                  <FormControl>
                    <SelectTrigger className="h-11 w-full sm:w-48">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {EXPIRY_OPTIONS.map((option) => (
                      <SelectItem key={option.days} value={String(option.days)}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-baseline justify-between gap-4">
                <FormLabel>Content</FormLabel>
                <span
                  className={
                    contentLength > MAX_CONTENT ? "text-destructive text-sm" : "text-muted-foreground text-sm"
                  }
                  aria-live="polite"
                >
                  {formatCount(contentLength)} / {formatCount(MAX_CONTENT)}
                </span>
              </div>
              <FormControl>
                <CodeTextarea placeholder="Paste your code or text…" {...field} />
              </FormControl>
              <p className="text-muted-foreground text-xs">
                Tab indents. Press Esc, then Tab, to leave the field.
              </p>
              <FormMessage />
            </FormItem>
          )}
        />

        {problem && (
          <div role="alert" className="border-border bg-card rounded-xl border p-4 text-sm">
            {problem.kind === "limit" && (
              <p>
                You've reached the limit of 1,000 snippets. Expired snippets still count toward it and can't
                be removed yet. See {mySnippetsLink}.
              </p>
            )}
            {problem.kind === "uncertain" && (
              <p>
                We couldn't confirm your snippet was published. Check {mySnippetsLink} before trying again.
              </p>
            )}
            {problem.kind === "other" && <p>{problem.message}</p>}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" disabled={mutation.isPending || !online}>
            {mutation.isPending
              ? "Publishing…"
              : problem?.kind === "uncertain"
                ? "Publish anyway"
                : "Publish"}
          </Button>
          <span className="text-muted-foreground text-sm">Ctrl or ⌘ + Enter</span>
        </div>
      </form>
    </Form>
  );
}

function toExpiry(days: number): CreateSnippetValues["expiresInDays"] {
  const match = EXPIRY_OPTIONS.find((option) => option.days === days);
  return match ? match.days : 7;
}
