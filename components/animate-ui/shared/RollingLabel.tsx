/** A whole-label roll keeps the text accessible and preserves natural kerning. */
export default function RollingLabel({ children }: { children: string }) {
  return (
    <span className="inline-block overflow-hidden">
      <span className="motion-roll relative block">
        {children}
        <span aria-hidden className="absolute inset-x-0 top-full select-none">
          {children}
        </span>
      </span>
    </span>
  );
}
