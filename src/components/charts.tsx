export function TrackChart({
  title,
  description,
  points,
}: {
  title: string;
  description: string;
  points: { label: string; value: number }[];
}) {
  const max = Math.max(1, ...points.map((point) => point.value));
  return (
    <figure className="card">
      <figcaption>
        <h2 className="text-2xl">{title}</h2>
        <p className="mt-1 text-sm muted">{description}</p>
      </figcaption>
      {points.length === 0 ? (
        <p className="empty mt-4">Nothing to chart yet.</p>
      ) : (
        <div className="mt-4 grid gap-3">
          {points.map((point) => (
            <div key={point.label}>
              <div className="flex justify-between text-sm">
                <span>{point.label}</span>
                <span>{point.value}</span>
              </div>
              <div className="chart-track" role="img" aria-label={`${point.label}: ${point.value}`}>
                <div className="chart-fill" style={{ width: `${Math.round((point.value / max) * 100)}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </figure>
  );
}
