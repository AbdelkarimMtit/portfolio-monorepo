/** Three columns that fill up, the same idea as the rings on the board. */
export function BrandMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7 shrink-0">
      <rect width="24" height="24" rx="7" className="fill-accent" />
      <g className="fill-on-accent">
        <rect x="5.5" y="13" width="3.5" height="5.5" rx="1.25" opacity="0.55" />
        <rect x="10.25" y="9.5" width="3.5" height="9" rx="1.25" opacity="0.8" />
        <rect x="15" y="5.5" width="3.5" height="13" rx="1.25" />
      </g>
    </svg>
  );
}
