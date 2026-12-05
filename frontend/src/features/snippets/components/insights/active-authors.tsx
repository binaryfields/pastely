import { Link } from "@tanstack/react-router";
import { Avatar } from "@/shared/components/avatar";
import { plural } from "@/shared/lib/format";

interface ActiveAuthorsProps {
  authors: { username: string; count: number }[];
  sampleSize: number;
}

export function ActiveAuthors({ authors, sampleSize }: ActiveAuthorsProps) {
  return (
    <section aria-labelledby="active-authors-heading">
      <div className="flex items-baseline gap-2">
        <h2 id="active-authors-heading" className="text-sm font-medium">
          Active authors
        </h2>
        <span className="text-muted-foreground text-[13px]">last {sampleSize}</span>
      </div>
      <ul className="mt-2.5 flex flex-col">
        {authors.map(({ username, count }) => (
          <li key={username}>
            <Link
              to="/u/$username"
              params={{ username }}
              className="text-foreground flex min-h-12 items-center gap-3 rounded-md text-sm no-underline hover:underline"
            >
              <Avatar name={username} />
              <span className="flex-1 truncate">@{username}</span>
              <span className="text-muted-foreground font-mono text-[13px]">
                {count}
                <span className="sr-only"> {plural("snippet", count)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
