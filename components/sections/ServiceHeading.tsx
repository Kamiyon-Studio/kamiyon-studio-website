/** The design accents the final word without requiring markup in the editor. */
export function ServiceHeading({ text }: { text: string }) {
  const title = text.trim();
  const split = title.lastIndexOf(" ") + 1;
  return <>{title.slice(0, split)}<span className="hand">{title.slice(split)}</span></>;
}
