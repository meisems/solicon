import { useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from "react";

const listeners = new Set<() => void>();
const scrollByKey = new Map<string, number>();
let lastPage = "";

const pageOf = () => window.location.pathname + window.location.search;
const keyOf = () => (window.history.state?.key as string | undefined) ?? "initial";
const emit = () => listeners.forEach((fn) => fn());

if (typeof window !== "undefined") {
  window.history.scrollRestoration = "manual";
  lastPage = pageOf();
  window.addEventListener("scroll", () => scrollByKey.set(keyOf(), window.scrollY), { passive: true });
  window.addEventListener("popstate", () => {
    // An in-page #anchor also fires popstate; leave those to the browser.
    if (pageOf() === lastPage) return;
    lastPage = pageOf();
    const y = scrollByKey.get(keyOf()) ?? 0;
    emit();
    requestAnimationFrame(() => window.scrollTo({ top: y, behavior: "instant" }));
  });
}

/** Go to a page. `replace` updates the address without a new history entry. */
export function navigate(to: string, options: { replace?: boolean } = {}) {
  if (options.replace) {
    window.history.replaceState(window.history.state, "", to);
    lastPage = pageOf();
    emit();
    return;
  }
  if (to !== pageOf()) {
    window.history.pushState({ key: Math.random().toString(36).slice(2) }, "", to);
    lastPage = pageOf();
    emit();
  }
  requestAnimationFrame(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    // Move focus with the page so keyboard and screen-reader users follow it.
    document.querySelector<HTMLElement>("#main-content h1")?.focus({ preventScroll: true });
  });
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Current "pathname?search"; re-renders on navigation. */
export function useLocation(): string {
  return useSyncExternalStore(subscribe, pageOf);
}

/** A real link, so it can be opened in a new tab, copied and crawled. */
export function Link({ href, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return (
    <a
      {...rest}
      href={href}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        navigate(href);
      }}
    />
  );
}
