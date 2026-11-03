export function StudioPanel({
  title,
  children,
  className = "",
}: {
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`hub-glass rounded-2xl p-5 ${className}`}
    >
      {title ? <h2 className="mb-3 text-sm font-semibold text-zinc-200">{title}</h2> : null}
      {children}
    </section>
  );
}
