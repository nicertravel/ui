/**
 * A copy of an element as it looks now, for something carried over the page
 * (a dragged card, a row being reordered): every element with its computed
 * styles written on it, so it keeps its look away from the styles that drew
 * it in its place. It never takes the pointer, nothing in it animates, and a
 * row drawn on its list's background gets its own, to be lifted on.
 */
export const snapshot = (source: HTMLElement): HTMLElement => {
  const copy = source.cloneNode(true) as HTMLElement;

  const paint = (from: Element, to: Element) => {
    if (!(to instanceof HTMLElement || to instanceof SVGElement)) {
      return;
    }

    const computed = getComputedStyle(from);

    for (const property of computed) {
      to.style.setProperty(
        property,
        computed.getPropertyValue(property),
        computed.getPropertyPriority(property)
      );
    }

    // Still, and never in the way: under the pointer it must leave the
    // pointer's events to what it passes over.
    to.style.setProperty("transition", "none");
    to.style.setProperty("animation", "none");
    to.style.setProperty("pointer-events", "none");

    for (const [index, child] of [...from.children].entries()) {
      const twin = to.children[index];

      if (twin) {
        paint(child, twin);
      }
    }
  };

  paint(source, copy);
  copy.style.setProperty("margin", "0");
  copy.style.setProperty("opacity", "1");
  copy.style.setProperty("transform", "none");

  if (getComputedStyle(source).backgroundColor === "rgba(0, 0, 0, 0)") {
    copy.style.setProperty("background", "var(--bgPrimary)");
    copy.style.setProperty("border-radius", "8px");
  }

  // Nothing that finds the original (its id, its `data-row`, `data-flip`,
  // `data-held-key`) finds the copy too: its looks are written on it.
  for (const each of [copy, ...copy.querySelectorAll("*")]) {
    each.removeAttribute("id");

    // Read first: the attributes are live, and drop out as they go.
    for (const name of Array.from(
      each.attributes,
      (attribute) => attribute.name
    )) {
      if (name.startsWith("data-")) {
        each.removeAttribute(name);
      }
    }
  }

  copy.setAttribute("aria-hidden", "true");

  return copy;
};
