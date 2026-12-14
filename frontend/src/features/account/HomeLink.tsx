import { Link } from 'react-router-dom';

/** The way back to the landing page from the pages a signed-out visitor reaches from it. */
export function HomeLink() {
  return (
    <Link to="/" className="text-sm text-ink-soft underline-offset-2 hover:text-ink hover:underline">
      <span aria-hidden="true">&larr; </span>Back to home
    </Link>
  );
}
