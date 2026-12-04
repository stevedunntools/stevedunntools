/** The five rising logo bars drawn at the top of every share image. */
const BARS: Array<[height: number, opacity: number]> = [
  [40, 0.3],
  [55, 0.45],
  [70, 0.6],
  [85, 0.78],
  [100, 0.95],
];

export function OgLogoBars({ marginBottom }: { marginBottom: number }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: "8px", marginBottom: `${marginBottom}px` }}>
      {BARS.map(([height, opacity]) => (
        <div
          key={height}
          style={{ width: "20px", height: `${height}px`, borderRadius: "4px", backgroundColor: "#4A90D9", opacity }}
        />
      ))}
    </div>
  );
}
