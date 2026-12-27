import { useStrokeEntrance } from "./Motion";
// Two profiles form a third shape in the space between them.
const profile =
  "M32 407 C96 382 103 355 95 319 C88 285 39 258 37 184 C35 105 91 47 165 46 C233 45 270 91 271 142 C272 155 265 161 269 173 L292 213 Q296 222 284 224 L269 227 Q265 230 270 241 Q274 248 259 251 Q271 255 264 264 L256 270 C253 280 268 300 243 304 L199 301 Q170 300 177 345 Q183 380 227 407 Z";

export default function Frontispiece() {
  const ref = useStrokeEntrance("g[stroke] > path, circle[opacity], svg > path");
  return (
    <svg ref={ref} className="frontispiece" viewBox="0 0 640 460" aria-hidden="true" fill="none">
      <defs>
        <path id="portrait" d={profile} />
        <clipPath id="portrait-cut">
          <use href="#portrait" />
        </clipPath>
        <pattern
          id="hatch"
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(32)"
        >
          <path d="M0 0V5" stroke="#173a30" strokeWidth="1.7" />
        </pattern>
      </defs>
      <g stroke="var(--green)" strokeWidth=".9">
        <circle cx="320" cy="219" r="205" strokeDasharray="3 5" />
        <circle cx="320" cy="219" r="185" opacity=".6" />
        <path d="M9 407H631M320 2V448M12 164H628M72 48H568" opacity=".5" />
        <path d="M68 35v26M55 48h26m479-13v26m-13-13h26M313 428h14M14 400v14m612-14v14" />
      </g>
      <circle cx="320" cy="164" r="108" fill="var(--terracotta)" />
      <use href="#portrait" fill="#102a24" />
      <g clipPath="url(#portrait-cut)" stroke="#bfd0b5" strokeWidth="1.05">
        {Array.from({ length: 43 }, (_, i) => (
          <path
            key={i}
            d={`M${20 + i * 4} 425 C${240 + i * 2} ${348 - i * 3} ${-38 + i * 5} ${240 - i * 4} ${83 + i * 4} ${109 + i * 1.2} S${302 + i} ${246 - i * 3} 310 ${45 + i * 1.8}`}
          />
        ))}
      </g>
      <g transform="translate(640 0) scale(-1 1)">
        <use href="#portrait" fill="#aec0ac" />
        <use href="#portrait" fill="url(#hatch)" />
        <g clipPath="url(#portrait-cut)" stroke="#14392f" strokeWidth="1.1">
          {Array.from({ length: 25 }, (_, i) => (
            <path
              key={i}
              d={`M${12 + i * 6} 408 C${315 - i * 3} 275 ${-110 + i * 8} 86 ${245 + i * 2} ${19 + i * 6}`}
            />
          ))}
        </g>
        <use href="#portrait" stroke="var(--green)" strokeWidth="1.5" />
      </g>
      <g stroke="var(--paper)" strokeWidth="1.5">
        <circle cx="320" cy="164" r="17" />
        <path d="M293 164h54M320 137v54" />
      </g>
      <circle cx="320" cy="164" r="4" fill="var(--paper)" />
      <circle cx="320" cy="407" r="5" fill="var(--terracotta)" />
      <path stroke="var(--green)" d="M103 422h90m254 0h90" />
    </svg>
  );
}

export function DirectionArt({ org }) {
  return (
    <svg viewBox="0 0 150 140" fill="none" stroke="currentColor" aria-hidden="true">
      {Array.from({ length: 14 }, (_, i) =>
        org ? (
          <rect
            key={i}
            width="76"
            height="76"
            x={9 + i * 4}
            y={53 - i * 3.5}
            transform="rotate(-8 75 70)"
          />
        ) : (
          <ellipse key={i} cx="75" cy="70" rx="64" ry="33" transform={`rotate(${i * 9} 75 70)`} />
        ),
      )}
    </svg>
  );
}
