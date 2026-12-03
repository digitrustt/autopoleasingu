import { TEXT, TEXT_FAINT } from "./palette";

/**
 * Logo slowne, jak w stopce obrazka OG: "autopoleasingu" jasne, ".pl"
 * przygaszone. Bez znaku graficznego, bo serwis go nie ma.
 */
export function Logo({ size = 44 }: { size?: number }) {
  return (
    <div style={{ display: "flex", fontSize: size, fontWeight: 800, letterSpacing: -0.5 }}>
      <span style={{ color: TEXT }}>auto</span>
      <span style={{ color: TEXT }}>poleasingu</span>
      <span style={{ color: TEXT_FAINT }}>.pl</span>
    </div>
  );
}
