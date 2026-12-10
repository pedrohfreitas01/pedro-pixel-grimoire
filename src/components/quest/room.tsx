import { Avatar, PixelIcon } from "./art";
import { getStatus, type Action, type GameState } from "@/lib/quest-game";

export function Plumbob({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`plumbob ${className}`}
      viewBox="0 0 24 40"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path
        d="M10 0h4v4h4v4h3v8h3v8h-3v8h-3v4h-4v4h-4v-4H6v-4H3v-8H0v-8h3V8h3V4h4z"
        fill="currentColor"
      />
      <path className="crystal-light" d="M10 4h3v15H4v-3h3V8h3z" />
      <path className="crystal-shadow" d="M13 20h7v4h-3v8h-4v4h-3V20z" />
    </svg>
  );
}
export function PixelRoom({
  game,
  action,
  sequence,
}: {
  game: GameState;
  action: Action | null;
  sequence: number;
}) {
  const thirsty = game.water < 2000;
  const sleepy = game.sleep < 7.5;
  const optimized = getStatus(game) === "buff";
  return (
    <div className="pixel-room">
      <svg
        className="room-art"
        viewBox="0 0 320 250"
        role="img"
        aria-label={`Quarto pixelado de PEDRO. ${optimized ? "Aura otimizada ativa." : ""} ${thirsty ? "Está com sede." : ""} ${sleepy ? "Está com sono." : ""}`}
        shapeRendering="crispEdges"
      >
        <defs>
          <pattern
            id="floorboards"
            width="32"
            height="16"
            patternUnits="userSpaceOnUse"
            patternTransform="matrix(1 .5 -1 .5 160 100)"
          >
            <rect width="32" height="16" className="room-floor" />
            <path d="M0 0h32M0 0v16M16 5h8M3 11h6" className="room-floor-lines" fill="none" />
          </pattern>
        </defs>
        <path className="room-shadow" d="M10 174l150 75 150-75-150-75z" />
        <path className="room-wall-left" d="M16 92L160 20v80L16 172z" />
        <path className="room-wall-right" d="M160 20l144 72v80l-144-72z" />
        <path
          className="room-wall-trim"
          d="M16 92l144-72 144 72v5L160 25 16 97zM16 160l144-72 144 72v12l-144-72-144 72z"
        />
        <path d="M16 172l144-72 144 72-144 72z" fill="url(#floorboards)" />
        <path className="room-edge" d="M16 172l144 72 144-72v5l-144 72-144-72z" />
        {/* Window and its light on the floor. */}
        <path className="room-window-frame" d="M49 85l52-26v48l-52 26z" />
        <path className="room-sky" d="M54 87l42-21v36l-42 21z" />
        <path className="room-cloud" d="M62 91l9-4v3l12-6v6l-21 10z" />
        <path className="room-hills" d="M54 111l8-10 9 4 12-15 13 7v5l-42 21z" />
        <path className="room-window-frame" d="M74 73l4-2v40l-4 2zM53 104l45-22v4l-45 22z" />
        <path className="room-window-sill" d="M47 132l55-27 7 4-56 28z" />
        <path className="room-sunlight" d="M53 181l39-20 39 19-39 20z" />
        {/* Wall shelf, books and small pot. */}
        <path className="room-shelf" d="M201 77l60 30v7l-60-30zM200 77l6-3 60 30-5 3z" />
        <path className="room-book-red" d="M209 58l7 4v18l-7-4z" />
        <path className="room-book-green" d="M218 59l7 4v22l-7-4z" />
        <path className="room-book-gold" d="M227 68l6 3v19l-6-3z" />
        <path className="room-pot" d="M245 79l10 5v15l-10-5z" />
        <path className="room-plant" d="M246 75v-7l5 3v8l5-3 4 3-8 6z" />
        {/* Bed with raised pixel pillows and blanket. */}
        <path className="room-bed-shadow" d="M211 133l58 29-40 20-58-29z" />
        <path
          className="room-bed-frame"
          d="M211 116l55 28v15l-38 19-55-28v-15zM174 149v12l5 3v-13zM229 175v12l5-3v-12zM262 156v12l5-3v-12z"
        />
        <path className="room-bed-sheet" d="M210 112l54 27-38 19-54-27z" />
        <path className="room-blanket" d="M190 123l54 27-18 9-54-28zM172 131l54 27v9l-54-27z" />
        <path className="room-blanket-light" d="M189 126l47 24-5 3-47-24z" />
        <path className="room-pillow" d="M211 115l19 9-11 6-19-10zM234 127l18 9-10 5-18-9z" />
        {/* Rug and little training corner. */}
        <path className="room-rug-border" d="M108 182l57-29 57 29-57 29z" />
        <path className="room-rug" d="M118 182l47-23 47 23-47 23z" />
        <path className="room-rug-pattern" d="M141 182l24-12 24 12-24 12z" />
        <path
          className="room-weight"
          d="M51 187l7-4 8 4v7l-7 4-8-4zM75 198l7-4 8 4v7l-7 4-8-4zM62 190l18 9v4l-18-9z"
        />
        <path className="room-pot" d="M267 185l12 6 12-6v14l-12 6-12-6z" />
        <path
          className="room-plant"
          d="M277 186v-20h4v20zM277 174l-12-6v-7l12 6zM281 179l13-7v-7l-13 7zM278 168l-5-8v-9h5l4 11v6z"
        />
        {/* Desk with a glowing flask. */}
        <path
          className="room-desk"
          d="M24 153l37-18 36 18-37 19zM27 156v23l5 3v-24zM59 172v23l5-2v-23zM91 156v20l5-3v-20z"
        />
        <path className="room-desk-top" d="M24 150l37-18 36 18-37 19z" />
        <path className="room-book-pages" d="M39 148l17-8 11 6-17 8z" />
        <path className="room-flask" d="M75 135h6v5h3v10h-3v3h-6v-3h-3v-10h3z" />
        <path className="room-flask-light" d="M74 143h7v4h-7z" />
        <g key={sequence} className={`room-character ${action ? `react-${action}` : ""}`}>
          {optimized && (
            <>
              <path className="hero-aura" d="M131 104h8v-8h40v8h8v16h8v54h-8v8h-56v-8h-8v-54h8z" />
              <path
                className="hero-spark"
                d="M120 132h3v-3h3v3h3v3h-3v3h-3v-3h-3zM189 99h3v-3h3v3h3v3h-3v3h-3v-3h-3z"
              />
            </>
          )}
          <svg x="102" y="77" width="112" height="117" viewBox="0 0 96 100">
            <Avatar status={getStatus(game)} scene={false} sleepy={sleepy} />
          </svg>
          {action === "water" && (
            <g className="drink-prop">
              <path className="room-flask" d="M158 121h7v5h4v12h-14v-12h3z" />
              <path className="room-flask-light" d="M158 130h8v4h-8z" />
            </g>
          )}
          {action === "strength" && (
            <g className="lift-prop">
              <path
                className="room-weight"
                d="M124 112h7v-5h8v5h34v-5h8v5h7v14h-7v5h-8v-5h-34v5h-8v-5h-7z"
              />
              <path className="room-weight-light" d="M138 117h36v4h-36z" />
            </g>
          )}
          {action === "cardio" && (
            <path className="jump-rope" d="M123 145q-20 62 34 62t35-62" fill="none" />
          )}
        </g>
      </svg>
      {thirsty && (
        <div className="thought-bubble" role="img" aria-label="PEDRO precisa de água">
          <PixelIcon type="water" />
        </div>
      )}
      {sleepy && (
        <span className="sleep-bubbles" role="img" aria-label="PEDRO precisa dormir">
          z<span>Z</span>
          <small>z</small>
        </span>
      )}
      {optimized && <Plumbob className="hero-crystal" />}
    </div>
  );
}
