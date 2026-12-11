import type { ReactNode } from "react";

/** Paragraphs with even spacing for the body of a legal section. */
export default function Paragraphs({ items }: { items: ReactNode[] }) {
  return (
    <>
      {items.map((item, i) => (
        <p key={i} className={i < items.length - 1 ? "mb-4" : ""}>
          {item}
        </p>
      ))}
    </>
  );
}
