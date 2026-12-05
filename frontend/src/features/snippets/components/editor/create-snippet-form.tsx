import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { isApiError } from "@/shared/api/errors";
import { CodeTextarea } from "@/shared/code/code-textarea";
import { Segmented } from "@/shared/components/segmented";
import { useIsMobile } from "@/shared/hooks/use-media-query";
import { useOnline } from "@/shared/hooks/use-online";
import { formatCount } from "@/shared/lib/format";
import { languageInfo } from "@/shared/lib/languages";
import { codePointLength } from "@/shared/lib/text";
import { cn } from "@/shared/lib/utils";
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
import { fileName } from "../../actions";
import { clearDraft, type Draft } from "../../draft";
import type { SnippetDetail } from "../../model";
import { useCreateSnippet } from "../../queries";
import { type CreateSnippetValues, createSnippetSchema, EXPIRY_OPTIONS, MAX_CONTENT } from "../../schemas";
import { useDraftAutosave } from "../../use-draft-autosave";
import { LanguageCombobox } from "./language-combobox";
import { PublishBar, PublishPanel } from "./publish-panel";
import { type PublishProblem, PublishProblemAlert, toPublishProblem } from "./publish-problem";

interface CreateSnippetFormProps {
  initial: Draft | null;
  /** Called with the chosen lifetime, so the page can show the expiry date (PRD C-12). */
  onPublished: (snippet: SnippetDetail, expiresInDays: number) => void;
  /** The session ended; the draft is already saved (PRD A-8). */
  onRequireSignIn: (reason: "expired") => void;
  /** Link target for "My snippets" in the limit and uncertain-publish messages. */
  mySnippetsLink: React.ReactNode;
  /** Reports whether the form holds unpublished text (PRD C-8a). */
  onDirtyChange?: (dirty: boolean) => void;
}

const DEFAULTS: CreateSnippetValues = { title: "", language: "plaintext", expiresInDays: 7, content: "" };

export function CreateSnippetForm({
  initial,
  onPublished,
  onRequireSignIn,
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
  const [problem, setProblem] = useState<PublishProblem | null>(null);
  const values = useWatch({ control: form.control });
  const draft: Draft = {
    title: values.title ?? "",
    language: values.language ?? "plaintext",
    expiresInDays: values.expiresInDays ?? 7,
    content: values.content ?? "",
  };
  const { content, expiresInDays: days } = draft;
  const contentLength = codePointLength(content);
  const language = languageInfo(draft.language);
  const dirty = draft.title.trim() !== "" || content.trim() !== "";

  useEffect(() => {
    onDirtyChange?.(dirty);
  }, [dirty, onDirtyChange]);
  useDraftAutosave(draft);

  const problemAlert = problem && <PublishProblemAlert problem={problem} mySnippetsLink={mySnippetsLink} />;
  const publishProps = { days, content, pending: mutation.isPending, disabled: !online, problem };

  function publish(data: CreateSnippetValues) {
    setProblem(null);
    mutation.mutate(data, {
      onSuccess: (snippet) => {
        clearDraft();
        onPublished(snippet, data.expiresInDays);
      },
      onError: (error) => {
        if (isApiError(error, "unauthorized")) onRequireSignIn("expired");
        else setProblem(toPublishProblem(error));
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
                    <span className="text-foreground truncate font-mono">
                      {fileName(draft.title, language)}
                    </span>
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
          <PublishBar {...publishProps} />
        ) : (
          <PublishPanel {...publishProps} dirty={dirty} alert={problemAlert} />
        )}
      </form>
    </Form>
  );
}

function toExpiry(days: number): CreateSnippetValues["expiresInDays"] {
  const match = EXPIRY_OPTIONS.find((option) => option.days === days);
  return match ? match.days : 7;
}
