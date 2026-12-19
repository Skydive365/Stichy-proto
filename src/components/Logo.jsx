// Beadwish logo (Dan, 2026-12-19): the "Ribbon b" icon plus the wordmark, with the name in primary hot pink #D12F7A.
// Source files: /mnt/project-files/brand/ (copied to public/brand/). height = icon size; the wordmark scales with it.
export function Logo({ height = 44, gap, style, ...props }) {
  const wmH = Math.round(height * 33 / 56), wmW = Math.round(wmH * 462 / 80);
  return (
    <span role="img" aria-label="beadwish" style={{ display: 'inline-flex', alignItems: 'center', gap: gap ?? Math.round(height / 4), ...style }} {...props}>
      <img src="brand/icon.svg" alt="" width={height} height={height} style={{ display: 'block' }} />
      <img src="brand/wordmark.svg" alt="" width={wmW} height={wmH} style={{ display: 'block' }} />
    </span>
  );
}
