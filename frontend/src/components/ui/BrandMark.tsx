/** The logo: a four-point spark on the brand gradient. Decorative; the name next to it carries the meaning. */
export function BrandMark({ className = 'size-8' }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`grid place-items-center rounded-lg bg-gradient-to-br from-accent to-brand-end text-on-navy shadow-brand ${className}`}>
      <svg viewBox="0 0 24 24" className="size-[50%]" fill="currentColor">
        <path d="M12 2.5c.4 4.6 2.2 7.1 6.5 9.5-4.3 2.4-6.1 4.9-6.5 9.5-.4-4.6-2.2-7.1-6.5-9.5 4.3-2.4 6.1-4.9 6.5-9.5Z" />
      </svg>
    </span>
  );
}
