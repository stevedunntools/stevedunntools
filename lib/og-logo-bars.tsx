/** The logo drawn at the top of every share image: three bars narrowing to a green dot. */
const BARS: Array<[height: number, opacity: number]> = [
  [100, 0.5],
  [68, 0.75],
  [37, 1],
];

export function OgLogoBars({ marginBottom }: { marginBottom: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: `${marginBottom}px` }}>
      {BARS.map(([height, opacity]) => (
        <div
          key={height}
          style={{ width: "21px", height: `${height}px`, borderRadius: "10.5px", backgroundColor: "#4A90D9", opacity }}
        />
      ))}
      <div style={{ width: "24px", height: "24px", borderRadius: "12px", backgroundColor: "#34C77B" }} />
    </div>
  );
}
