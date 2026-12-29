import type { Portfolio } from "@/types/portfolio";

/** Last section of every design: initials, name and copyright side by side. */
export function Copyright({ data }: { data: Portfolio }) {
  return (
    <footer className="copyright">
      <div className="panel">
        <span className="mark" aria-hidden="true">
          {data.initials}
        </span>
        <p className="part">
          <b>{data.name}</b>
          <span>{data.designation}</span>
        </p>
        <p className="part">
          <b>© {data.year}</b>
          <span>All rights reserved.</span>
        </p>
      </div>
    </footer>
  );
}
