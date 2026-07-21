import { useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/shared/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/ui/form";
import { Input } from "@/shared/ui/input";
import { Textarea } from "@/shared/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";
import { Separator } from "@/shared/ui/separator";
import { formatBytes } from "@/shared/lib/format";
import { useCreateSnippet } from "../hooks";
import { takeDraft } from "../draft";
import type { Snippet } from "../api";

const MAX_BYTES = 65536;

const LANGUAGES = [
  { value: "plaintext", label: "Plain Text" },
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "python", label: "Python" },
  { value: "go", label: "Go" },
  { value: "rust", label: "Rust" },
  { value: "java", label: "Java" },
  { value: "c", label: "C" },
  { value: "cpp", label: "C++" },
  { value: "csharp", label: "C#" },
  { value: "ruby", label: "Ruby" },
  { value: "php", label: "PHP" },
  { value: "swift", label: "Swift" },
  { value: "kotlin", label: "Kotlin" },
  { value: "html", label: "HTML" },
  { value: "css", label: "CSS" },
  { value: "json", label: "JSON" },
  { value: "yaml", label: "YAML" },
  { value: "sql", label: "SQL" },
  { value: "bash", label: "Bash" },
  { value: "markdown", label: "Markdown" },
];

const EXPIRATION_OPTIONS = [
  { value: 1, label: "1 day" },
  { value: 7, label: "7 days" },
  { value: 30, label: "30 days" },
  { value: 90, label: "90 days" },
  { value: 365, label: "1 year" },
];

const snippetSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(100, "Title must be less than 100 characters"),
  content: z
    .string()
    .min(1, "Content is required")
    .max(65536, "Content must be less than 64KB"),
  language: z.string().optional(),
  expires_at: z.number().min(1).max(365),
});

type SnippetFormData = z.infer<typeof snippetSchema>;

interface CreateSnippetFormProps {
  onSuccess: (snippet: Snippet) => void;
}

export function CreateSnippetForm({ onSuccess }: CreateSnippetFormProps) {
  const createSnippet = useCreateSnippet();
  // Pick up any draft handed off from the home hero (once, on mount).
  const draft = useMemo(() => takeDraft(), []);
  const form = useForm<SnippetFormData>({
    resolver: zodResolver(snippetSchema),
    defaultValues: {
      title: draft?.title ?? "",
      content: draft?.content ?? "",
      language: draft?.language ?? "plaintext",
      expires_at: 30,
    },
  });

  const content = useWatch({ control: form.control, name: "content" });
  const bytes = useMemo(() => new Blob([content ?? ""]).size, [content]);

  const handleSubmit = (data: SnippetFormData) => {
    createSnippet.mutate(data, { onSuccess });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      form.handleSubmit(handleSubmit)();
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input placeholder="My awesome snippet" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-center justify-between">
                <FormLabel>Code</FormLabel>
                <span
                  className={
                    "font-mono text-xs " +
                    (bytes > MAX_BYTES
                      ? "text-destructive"
                      : "text-muted-foreground")
                  }
                >
                  {formatBytes(bytes)} / 64 KB
                </span>
              </div>
              <div className="overflow-hidden rounded-lg border bg-muted/20 focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/40">
                <div className="flex items-center gap-2 border-b bg-muted/30 px-3 py-2">
                  <span className="size-2.5 rounded-full bg-primary/70" />
                  <span className="font-mono text-xs text-muted-foreground">
                    editor
                  </span>
                </div>
                <FormControl>
                  <Textarea
                    placeholder="Paste your code here…"
                    spellCheck={false}
                    onKeyDown={handleKeyDown}
                    className="min-h-[340px] resize-y rounded-none border-0 bg-transparent p-3 font-mono text-sm leading-relaxed shadow-none focus-visible:ring-0"
                    {...field}
                  />
                </FormControl>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        <Separator />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="language"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Language</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a language" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {LANGUAGES.map((lang) => (
                      <SelectItem key={lang.value} value={lang.value}>
                        {lang.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="expires_at"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Expires in</FormLabel>
                <Select
                  value={String(field.value)}
                  onValueChange={(v) => field.onChange(Number(v))}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select expiration" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {EXPIRATION_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={String(opt.value)}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex items-center justify-end gap-3">
          <span className="hidden font-mono text-xs text-muted-foreground sm:inline">
            ⌘↵ to create
          </span>
          <Button type="submit" size="lg" disabled={createSnippet.isPending}>
            {createSnippet.isPending ? "Creating…" : "Create snippet"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
