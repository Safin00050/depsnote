export function PrimusTick({
  tone = "live",
  size = 22,
}: {
  tone?: "live" | "demo" | "fail";
  size?: number;
}) {
  return (
    <span className={`primus-tick ${tone}`} style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 32 32" focusable="false">
        {tone === "live" ? <circle className="tick-halo" cx="16" cy="16" r="14.2" /> : null}
        <circle className="tick-disc" cx="16" cy="16" r="11.2" />
        {tone === "fail" ? (
          <path className="tick-mark" d="M11.2 11.2 L20.8 20.8 M20.8 11.2 L11.2 20.8" />
        ) : (
          <path className="tick-mark" d="M9.4 16.5 L13.7 20.7 L22.7 11.3" />
        )}
      </svg>
    </span>
  );
}
