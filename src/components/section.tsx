import type { ReactNode } from "react";

export function Section({
  id,
  eyebrow,
  title,
  children,
  fitViewport = false,
}: {
  id: string;
  eyebrow: string;
  title: string;
  children: ReactNode;
  fitViewport?: boolean;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20 ${
        fitViewport ? "flex min-h-dvh flex-col justify-center" : ""
      }`}
    >
      <p className="font-mono text-xs tracking-widest text-accent uppercase">{eyebrow}</p>
      <h2 id={`${id}-title`} className="mt-3 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
        {title}
      </h2>
      <div className="mt-8">{children}</div>
    </section>
  );
}
