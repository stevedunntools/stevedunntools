/**
 * The "closing the gap" logo as JSX for ImageResponse icon routes, scalable to
 * any square size: three bars narrowing to a green dot, on navy. It matches
 * the phone app's icon (mobile/scripts/make-icons.py); keep the two in step.
 */
export function AppIcon({ size }: { size: number }) {
  const u = size / 32; // scale factor relative to the 32px favicon design
  const bar = (height: number, opacity: number) => (
    <div
      style={{
        width: 3.875 * u,
        height: height * u,
        borderRadius: 1.9375 * u,
        backgroundColor: "#4A90D9",
        opacity,
      }}
    />
  );
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 1.8 * u,
        backgroundImage: "linear-gradient(to bottom, #3A3F5C, #23263A)",
        borderRadius: 6 * u,
      }}
    >
      {bar(18.75, 0.5)}
      {bar(12.8, 0.75)}
      {bar(6.875, 1)}
      <div style={{ width: 4.375 * u, height: 4.375 * u, borderRadius: 2.1875 * u, backgroundColor: "#34C77B" }} />
    </div>
  );
}
