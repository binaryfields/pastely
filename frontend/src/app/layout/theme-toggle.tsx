import { Moon, Sun } from "lucide-react";
import { setThemePreference, useThemeMode } from "@/shared/theme/theme";
import { Button } from "@/shared/ui/button";

/** Switches between light and dark; the choice persists (PRD G-5). */
export function ThemeToggle() {
  const mode = useThemeMode();
  const next = mode === "dark" ? "light" : "dark";
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={`Switch to ${next} theme`}
      onClick={() => setThemePreference(next)}
      className="text-muted-foreground"
    >
      {mode === "dark" ? <Sun /> : <Moon />}
    </Button>
  );
}
