"use client";
import { useEffect } from "react";

/**
 * Next.js scrolls the changed segment into view, which leaves it under the sticky
 * navbars. Start each new page at the top instead (unless the link has a #hash).
 */
export default function ScrollToTop() {
  useEffect(() => {
    if (!window.location.hash) window.scrollTo({ top: 0, behavior: "instant" });
  }, []);
  return null;
}
