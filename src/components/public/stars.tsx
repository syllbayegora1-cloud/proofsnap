export function Stars({
  rating,
  className = "stars"
}: {
  rating: number;
  className?: string;
}) {
  const rounded = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <span className={className} aria-label={`${rounded} étoiles sur 5`}>
      {"★".repeat(rounded)}
      <span>{"★".repeat(5 - rounded)}</span>
    </span>
  );
}
