"use client";

import { useEffect } from "react";

/**
 * Stops a form being submitted before the page's JavaScript has loaded.
 *
 * On a slow phone someone can tap "Send" before the form's own handler exists.
 * The browser then does a plain form submit, which reloads the page and puts
 * what they typed (name, email, phone) into the address bar. This marks the
 * page as ready once scripts are running; an inline script in the layout blocks
 * submits until then.
 */
export default function HydrationGuard() {
  useEffect(() => {
    (window as unknown as { __ready?: boolean }).__ready = true;
  }, []);
  return null;
}
