/** Lift the static boot screen from index.html once React has painted. */
export function bootDone() {
  const el = document.getElementById("boot");
  if (!el) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    el.remove();
    return;
  }
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      el.classList.add("boot-done");
      window.setTimeout(() => el.remove(), 620);
    }),
  );
}
