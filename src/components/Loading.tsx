import type { ReactNode } from "react";
import Spinner from "./Spinner";

/** A loading message: spinner for sighted users, role="status" text for screen readers. */
export default function Loading({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="flex items-center gap-3 text-ink/75">
      <Spinner className="size-5 text-forest" />
      {children}
    </p>
  );
}
