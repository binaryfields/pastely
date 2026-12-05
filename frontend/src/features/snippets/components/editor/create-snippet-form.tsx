import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { describeError, isApiError } from "@/shared/api/errors";
import { useIsMobile } from "@/shared/hooks/use-media-query";
import { useOnline } from "@/shared/hooks/use-online";
import { expiryDate, formatBytes, formatCount, formatInDays, formatWeekdayDate } from "@/shared/lib/format";
import { languageInfo } from "@/shared/lib/languages";
import { codePointLength, lineCount, slugify, utf8ByteLength } from "@/shared/lib/text";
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
import { Segmented } from "@/shared/ui/segmented";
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
  const isMobile = useIsMobile();
  const online = useOnline();
  const [problem, setProblem] = useState<Problem | null>(null);
  const values = useWatch({ control: form.control });
  const content = values.content ?? "";
  const contentLength = codePointLength(content);
  const days = values.expiresInDays ?? 7;
  const language = languageInfo(values.language ?? "plaintext");
  const fileName = `${(values.title ?? "").trim() ? slugify(values.title ?? "") : "untitled"}.${language.ext}`;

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

  const problemAlert = problem && (
    <div role="alert" className="bg-muted mt-5 rounded-xl p-4 text-sm">
      {problem.kind === "limit" && (
        <p>
          You've reached the limit of 1,000 snippets. Expired snippets still count toward it and can't be
          removed yet. See {mySnippetsLink}.
        </p>
      )}
      {problem.kind === "uncertain" && (
        <p>We couldn't confirm your snippet was published. Check {mySnippetsLink} before trying again.</p>
      )}
      {problem.kind === "other" && <p>{problem.message}</p>}
    </div>
  );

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
        className={cn(
          "grid items-start gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1fr)_320px]",
          isMobile && "pb-28",
        )}
      >
        <div className="flex min-w-0 flex-col gap-6">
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
                  <FormLabel asChild>
                    <span>Expires after</span>
                  </FormLabel>
                  <FormControl>
                    <Segmented
                      aria-label="Expires after"
                      value={String(field.value)}
                      onValueChange={(value) => field.onChange(Number(value))}
                      options={EXPIRY_OPTIONS.map((option) => ({
                        value: String(option.days),
                        label: option.label,
                      }))}
                    />
                  </FormControl>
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
                    className={cn(
                      "font-mono text-[13px]",
                      contentLength > MAX_CONTENT ? "text-destructive" : "text-muted-foreground",
                    )}
                    aria-live="polite"
                  >
                    {formatCount(contentLength)} / {formatCount(MAX_CONTENT)}
                  </span>
                </div>
                <div className="bg-code focus-within:ring-ring/50 overflow-hidden rounded-2xl border focus-within:ring-[3px]">
                  <div className="border-hairline-soft text-muted-foreground flex min-h-11 items-center gap-4 border-b px-4 text-[13px]">
                    <span className="text-foreground truncate font-mono">{fileName}</span>
                    <FormDescription className="ml-auto shrink-0 text-[13px] max-sm:sr-only">
                      Tab indents · Esc, then Tab, leaves
                    </FormDescription>
                  </div>
                  <FormControl>
                    <CodeTextarea
                      placeholder="Paste your code or text…"
                      className="rounded-none border-0 bg-transparent shadow-none focus-visible:ring-0"
                      {...field}
                    />
                  </FormControl>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {isMobile && problemAlert}

        {isMobile ? (
          // Mobile (PRD C-17): a fixed bar keeps the expiry and Publish in reach while typing.
          <div className="bg-card border-hairline-soft fixed inset-x-0 bottom-0 z-20 flex items-center gap-3 border-t px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <div className="min-w-0 flex-1 text-[13px] leading-[18px]">
              <div>Expires {formatWeekdayDate(expiryDate(new Date(), days)).replace(/ \d{4}$/, "")}</div>
              <div className="text-muted-foreground">Public · {formatBytes(utf8ByteLength(content))}</div>
            </div>
            <Button type="submit" className="px-6" disabled={mutation.isPending || !online}>
              {mutation.isPending
                ? "Publishing…"
                : problem?.kind === "uncertain"
                  ? "Publish anyway"
                  : "Publish"}
            </Button>
          </div>
        ) : (
          <aside aria-label="Publish" className="bg-card rounded-2xl border p-6 lg:sticky lg:top-6">
            <h2 className="text-lg font-medium">Publish</h2>
            <dl className="mt-5 flex flex-col gap-4">
              <div>
                <dt className="text-muted-foreground text-[13px]">Visibility</dt>
                <dd className="mt-1">Public — anyone with the link</dd>
              </div>
              <div>
                <dt className="text-muted-foreground text-[13px]">Expires</dt>
                <dd className="mt-1">
                  {formatWeekdayDate(expiryDate(new Date(), days))}{" "}
                  <span className="text-muted-foreground">· {formatInDays(days)}</span>
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground text-[13px]">Size</dt>
                <dd className="mt-1 font-mono text-sm">
                  {formatBytes(utf8ByteLength(content))} · {formatCount(lineCount(content))}{" "}
                  {lineCount(content) === 1 ? "line" : "lines"}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground text-[13px]">Draft</dt>
                <dd className="mt-1 flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={cn("size-2 rounded-full", dirty ? "bg-online" : "bg-input")}
                  />
                  {dirty ? "Saved in this tab" : "Nothing to save yet"}
                </dd>
              </div>
            </dl>

            {!isMobile && problemAlert}

            <Button type="submit" className="mt-6 w-full" disabled={mutation.isPending || !online}>
              {mutation.isPending
                ? "Publishing…"
                : problem?.kind === "uncertain"
                  ? "Publish anyway"
                  : "Publish"}
            </Button>
            <p className="text-muted-foreground mt-3 text-center text-[13px]">
              or press <span className="text-foreground font-mono">Ctrl/⌘ Enter</span>
            </p>
          </aside>
        )}
      </form>
    </Form>
  );
}

function toExpiry(days: number): CreateSnippetValues["expiresInDays"] {
  const match = EXPIRY_OPTIONS.find((option) => option.days === days);
  return match ? match.days : 7;
}
