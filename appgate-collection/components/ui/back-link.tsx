"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Props = {
  /** Where to go if there is no in-app history to go back to. */
  fallbackHref: string;
  /** Optional override for the link label. Defaults to "Back". */
  label?: string;
};

/**
 * "\u2190 Back" link shown at the top of detail/drill-down pages.
 *
 * Behavior:
 *  - If the user navigated here from another page in this app (same-origin
 *    referrer), clicking goes back in history.
 *  - Otherwise (deep link, refresh, opened in a new tab) it navigates to the
 *    provided fallbackHref so the user is never stranded.
 */
export function BackLink({ fallbackHref, label = "Back" }: Props) {
  const router = useRouter();
  const [canGoBack, setCanGoBack] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const ref = document.referrer;
      if (!ref) return;
      const refUrl = new URL(ref);
      if (refUrl.origin === window.location.origin) {
        setCanGoBack(true);
      }
    } catch {
      // ignore parse errors
    }
  }, []);

  const onClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (canGoBack) {
      e.preventDefault();
      router.back();
    }
  };

  return (
    <div className="px-8 pt-4">
      <Link
        href={fallbackHref}
        onClick={onClick}
        className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900 transition-colors"
      >
        <span aria-hidden="true">&#8592;</span>
        <span>{label}</span>
      </Link>
    </div>
  );
}
