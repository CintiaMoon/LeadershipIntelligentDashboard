import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost';

const styles: Record<Variant, string> = {
  primary: 'bg-accent text-on-accent shadow-brand hover:bg-accent/90 disabled:opacity-50 disabled:shadow-none',
  secondary: 'border border-line bg-surface text-ink hover:bg-canvas disabled:opacity-50',
  ghost: 'text-ink-soft hover:bg-accent-soft hover:text-accent-ink disabled:opacity-50',
};

export function Button({ variant = 'secondary', className = '', type = 'button', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-9 items-center justify-center gap-2 rounded-lg px-3.5 text-sm font-semibold transition-colors ${styles[variant]} ${className}`}
      {...props}
    />
  );
}

/** A link that looks like the primary button, for a call to action that navigates. */
export const linkButtonClass = 'inline-flex min-h-9 items-center justify-center gap-2 rounded-lg bg-accent px-3.5 text-sm font-semibold text-on-accent shadow-brand hover:bg-accent/90';

/** A link that looks like the secondary button. */
export const secondaryLinkClass = 'inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-line bg-surface px-3.5 text-sm font-semibold text-ink hover:bg-sidebar';
