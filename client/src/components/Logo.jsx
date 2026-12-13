import { Link } from 'react-router-dom';

export default function Logo({ className = '', linkTo = '/' }) {
  const wordmark = (
    <span className={`inline-flex items-center select-none ${className}`}>
      <span className="font-logo text-xl sm:text-2xl tracking-[0.08em] text-[#f5f5f4]">
        CORE
      </span>
    </span>
  );

  if (!linkTo) return wordmark;

  return (
    <Link
      to={linkTo}
      aria-label="CORE home"
      className="inline-flex items-center rounded-full px-1 py-0.5 focus-visible:outline-2 focus-visible:outline-[#f5f5f4]"
    >
      {wordmark}
    </Link>
  );
}
