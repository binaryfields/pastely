import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="mt-8 border-t">
      <div className="container mx-auto flex flex-col items-center justify-between gap-3 px-4 py-6 text-sm sm:flex-row">
        <div className="flex items-center gap-2.5">
          <span className="grid size-6 place-items-center rounded-md bg-primary font-mono text-[0.65rem] font-bold text-primary-foreground">
            {"{ }"}
          </span>
          <span className="text-muted-foreground">
            <span className="font-display font-semibold text-foreground">
              Pastely
            </span>{" "}
            — paste, link, done.
          </span>
        </div>
        <nav className="flex items-center gap-5 font-mono text-xs text-muted-foreground">
          <Link to="/" className="transition-colors hover:text-foreground">
            Browse
          </Link>
          <Link
            to="/create"
            className="transition-colors hover:text-foreground"
          >
            New snippet
          </Link>
        </nav>
      </div>
    </footer>
  );
}
