import { Toaster } from "sonner";
import { useTheme } from "@/shared/hooks/useTheme";

/** Sonner toaster wired to the app theme and the shared design tokens. */
export function ThemedToaster() {
  const { theme } = useTheme();

  return (
    <Toaster
      position="bottom-right"
      theme={theme}
      toastOptions={{
        classNames: {
          toast:
            "!bg-popover !text-popover-foreground !border-border !rounded-lg !font-sans",
          description: "!text-muted-foreground",
        },
      }}
    />
  );
}
