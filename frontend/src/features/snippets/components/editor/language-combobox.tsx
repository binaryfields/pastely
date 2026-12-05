import { Check, ChevronsUpDown } from "lucide-react";
import { useState } from "react";
import { LANGUAGES, languageInfo } from "@/shared/lib/languages";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/shared/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover";

interface LanguageComboboxProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}

/** Searchable language picker (PRD C-2). Screen-reader behavior is verified in M3 (PRD §7.1.2). */
export function LanguageCombobox({ id, value, onChange, ...aria }: LanguageComboboxProps) {
  const [open, setOpen] = useState(false);
  const selected = languageInfo(value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-normal sm:w-64"
          {...aria}
        >
          <span className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="size-2.5 rounded-full"
              style={{ background: selected.color }}
            />
            {selected.label}
          </span>
          <ChevronsUpDown className="text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-0" align="start">
        <Command>
          <CommandInput placeholder="Search languages…" />
          <CommandList>
            <CommandEmpty>No language found.</CommandEmpty>
            <CommandGroup>
              {LANGUAGES.map((language) => (
                <CommandItem
                  key={language.id}
                  value={`${language.label} ${language.id}`}
                  onSelect={() => {
                    onChange(language.id);
                    setOpen(false);
                  }}
                  className="min-h-9"
                >
                  <span
                    aria-hidden="true"
                    className="size-2.5 rounded-full"
                    style={{ background: language.color }}
                  />
                  {language.label}
                  <Check
                    className={cn("ml-auto", language.id === selected.id ? "opacity-100" : "opacity-0")}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
