import { getStatus } from "@/lib/quest-game";
const pixelPaths = {
  bolt: "M13 1H7v8H3v4h7v10h3v-8h4v-5h-6z",
  strength: "M1 8h3V5h4v5h8V5h4v3h3v8h-3v3h-4v-5H8v5H4v-3H1z",
  water: "M10 1h4v4h3v4h3v9h-3v3H7v-3H4V9h3V5h3z",
  moon: "M10 1h5v3h-5v4H7v7h3v3h7v-3h4v5h-4v3H7v-3H3v-4H1V8h3V4h6z",
};
export function PixelIcon({
  type,
  className = "",
}: {
  type: keyof typeof pixelPaths;
  className?: string;
}) {
  return (
    <svg
      className={`pixel-icon ${className}`}
      viewBox="0 0 24 24"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <path d={pixelPaths[type]} fill="currentColor" />
      <path d="M8 10h3v3H8z" className="pixel-highlight" />
    </svg>
  );
}
export function Avatar({
  status,
  scene = true,
  sleepy = false,
}: {
  status: ReturnType<typeof getStatus>;
  scene?: boolean;
  sleepy?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 96 100"
      className={`avatar-art ${status}`}
      role="img"
      aria-label={`PEDRO, aventureiro pixelado, ${status === "buff" ? "com aura esmeralda" : status === "debuff" ? "com sinais de fadiga" : "em equilíbrio"}`}
      shapeRendering="crispEdges"
    >
      {scene && (
        <>
          <path className="avatar-scene" d="M0 0h96v100H0z" />
          <path
            className="avatar-mountains"
            d="M0 65h8v-8h8v-8h8v8h12v8h16v-8h8v-8h8v-8h8v16h8v8h12v35H0z"
          />
          <path
            className="avatar-stars"
            d="M12 15h3v3h-3zM72 12h3v3h-3zM81 31h3v3h-3zM24 28h2v2h-2z"
          />
        </>
      )}
      <path className="avatar-aura" d="M28 25h40v8h8v47H20V33h8z" />
      <ellipse className="avatar-ground" cx="48" cy="92" rx="27" ry="4" />
      <path
        className="avatar-outline"
        d="M34 17h25v4h7v9h4v23h-7v5h8v7h5v17h-9v13H51V82h-7v13H28V80H18V65h7v-7h9V47h-6V28h6z"
      />
      <path className="avatar-hair" d="M35 20h23v4h6v17h-7V31H40v8h-9V29h4z" />
      <path className="avatar-hair-light" d="M36 22h17v4H36zM32 30h6v6h-6z" />
      <path
        className="avatar-skin"
        d="M38 32h20v9h5v7h-5v7H40v-7h-6v-7h4zM24 66h7v13h-7zM64 68h7v12h-7z"
      />
      <path className="avatar-skin-shadow" d="M40 49h18v6H40zM57 34h3v11h-3z" />
      <path className="avatar-outline" d="M40 39h5v4h-5zM53 39h5v4h-5z" />
      <path className={status === "debuff" ? "avatar-tired" : "avatar-smile"} d="M45 47h8v3h-8z" />
      {sleepy && <path className="avatar-tired" d="M39 44h7v2h-7zM52 44h7v2h-7zM46 46h6v5h-6z" />}
      <path className="avatar-coat" d="M33 56h10v5h10v-5h10v7h5v15H28V63h5z" />
      <path className="avatar-coat-light" d="M33 58h8v19h-8zM58 59h5v18h-5z" />
      <path
        className="avatar-gold"
        d="M41 57h3v19h-3zM53 57h3v19h-3zM29 76h37v5H29zM45 76h8v6h-8z"
      />
      <path className="avatar-boots" d="M31 82h11v10H30v-5h1zM54 82h10v5h3v5H54z" />
      <path
        className="avatar-leather"
        d="M26 63h8v10h-8zM60 64h8v10h-8zM32 84h8v4h-8zM56 84h7v4h-7z"
      />
      <path className="avatar-metal" d="M72 48h4v34h-4zM66 48h15v5H66zM69 44h9v4h-9z" />
      <path className="avatar-gold" d="M72 53h4v5h-4zM72 78h4v7h-4z" />
      <path className="avatar-goggles" d="M35 27h10v7H35zM49 27h11v7H49zM45 29h4v3h-4z" />
      <path className="avatar-lens" d="M38 29h5v3h-5zM51 29h6v3h-6z" />
      {status === "buff" && (
        <path
          className="avatar-spark"
          d="M13 36h3v-3h3v3h3v3h-3v3h-3v-3h-3zM76 17h3v-3h3v3h3v3h-3v3h-3v-3h-3z"
        />
      )}
    </svg>
  );
}
export function Segments({ value, tone }: { value: number; tone: string }) {
  return (
    <div
      className={`segments ${tone}`}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`${tone} XP`}
    >
      {Array.from({ length: 20 }, (_, i) => (
        <span key={i} className={value >= (i + 1) * 5 ? "filled" : ""} />
      ))}
    </div>
  );
}
export function pretty(n: number) {
  return n.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}
