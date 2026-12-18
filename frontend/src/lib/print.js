// Print one element by copying it into a top-level container, so dialog
// transforms / scroll clipping can't blank the printed page.
export function printElement(id, padding = "12mm") {
  const src = document.getElementById(id);
  if (!src) return;
  const portal = document.createElement("div");
  portal.id = "print-portal";
  portal.style.padding = padding;
  portal.appendChild(src.cloneNode(true));
  document.body.appendChild(portal);
  document.body.classList.add("printing-portal");
  const cleanup = () => {
    document.body.classList.remove("printing-portal");
    portal.remove();
    window.removeEventListener("afterprint", cleanup);
  };
  window.addEventListener("afterprint", cleanup);
  setTimeout(() => window.print(), 100);
}
