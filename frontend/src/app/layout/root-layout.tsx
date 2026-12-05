import { Outlet } from "@tanstack/react-router";
import { Toaster } from "@/shared/ui/sonner";
import { Header } from "./header";
import { OfflineBanner } from "./offline-banner";

export function RootLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="focus:bg-primary focus:text-primary-foreground sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <Header />
      <OfflineBanner />
      <div id="main" className="flex flex-1 flex-col">
        <Outlet />
      </div>
      <Toaster position="bottom-right" />
    </div>
  );
}
