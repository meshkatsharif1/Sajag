export function SajagLogoMark({
  className = "h-7 w-7",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M3.5 16C6.8 10.2 11.2 7.5 16 7.5C20.8 7.5 25.2 10.2 28.5 16C25.2 21.8 20.8 24.5 16 24.5C11.2 24.5 6.8 21.8 3.5 16Z"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="16" r="4.25" fill="#0F766E" />
      <circle cx="17.2" cy="14.8" r="1.2" fill="#FFFFFF" />
    </svg>
  );
}
