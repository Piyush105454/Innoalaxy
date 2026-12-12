// Integration marks from SVG Logos (gilbarbara/logos, CC0), except Sheets.
export const tools = [
  "WhatsApp",
  "Sheets",
  "Gmail",
  "Slack",
  "Notion",
  "HubSpot",
];
const nodes = [
  [94, 126, "M94 126H165Q181 126 181 142V177Q181 193 197 193H287"],
  [505, 124, "M505 124H439Q423 124 423 140V175Q423 191 407 191H320"],
  [57, 274, "M57 274H128Q143 274 143 259V250Q143 235 158 235H235"],
  [549, 265, "M549 265H473Q458 265 458 250V248Q458 233 443 233H380"],
  [142, 407, "M142 407H213Q229 407 229 391V320"],
  [457, 406, "M457 406H389Q373 406 373 390V320"],
] as const;

export function AutomationGraphic() {
  return (
    <svg className="machine" viewBox="0 0 610 510" aria-hidden="true">
      <defs>
        <linearGradient id="porcelain" x2=".35" y2="1">
          <stop stopColor="white" />
          <stop offset="1" stopColor="#f4f2ef" />
        </linearGradient>
        <linearGradient id="edge">
          <stop stopColor="#bfbcb7" />
          <stop offset=".07" stopColor="#f7f5f0" />
          <stop offset=".46" stopColor="#e9e6e2" />
          <stop offset=".54" stopColor="#c8c5c0" />
          <stop offset=".92" stopColor="#eceae7" />
          <stop offset="1" stopColor="#b9b5b0" />
        </linearGradient>
        <linearGradient id="fire">
          <stop stopColor="#ff4800" />
          <stop offset=".36" stopColor="#ff9c47" />
          <stop offset=".54" stopColor="#ff5b16" />
          <stop offset="1" stopColor="#ee3700" />
        </linearGradient>
        <filter id="lift" x="-60%" y="-60%" width="220%" height="240%">
          <feDropShadow
            dy="10"
            stdDeviation="9"
            floodColor="#452817"
            floodOpacity=".16"
          />
        </filter>
        <filter id="glow" x="-50%" y="-60%" width="200%" height="250%">
          <feDropShadow
            dy="12"
            stdDeviation="14"
            floodColor="#ff6000"
            floodOpacity=".72"
          />
        </filter>
        <path
          id="plate"
          d="M-126 -12L-24 -68Q0 -81 24 -68L126 -12Q148 0 126 12L24 68Q0 81 -24 68L-126 12Q-148 0 -126 -12Z"
        />
      </defs>
      {nodes.map(([x, y, d], i) => (
        <g key={x}>
          <path
            d={d}
            fill="none"
            stroke="#b8b1a7"
            strokeWidth="1.6"
            strokeDasharray="5 5"
          />
          <circle fill="#ff591c" r="4" stroke="#fff" strokeWidth="1.5">
            <animateMotion
              path={d}
              dur="4s"
              begin={`-${i * 0.63 + 1}s`}
              repeatCount="indefinite"
            />
          </circle>
          <g transform={`translate(${x} ${y})`} filter="url(#lift)">
            <rect
              x="-37"
              y="-34"
              width="74"
              height="74"
              rx="20"
              fill="url(#edge)"
              stroke="#d8d5cf"
            />
            <rect
              x="-37"
              y="-38"
              width="74"
              height="74"
              rx="20"
              fill="url(#porcelain)"
              stroke="#e5e2db"
            />
            <rect
              x="-35"
              y="-36"
              width="70"
              height="70"
              rx="18"
              fill="none"
              stroke="white"
              strokeWidth="2"
            />
            <image
              href={`/tools/${tools[i]}.svg`}
              x="-20"
              y="-21"
              width="40"
              height="40"
            />
          </g>
        </g>
      ))}
      {[305, 251, 193].map((y, i) => (
        <g
          key={y}
          transform={`translate(303 ${y})`}
          filter={i === 1 ? "url(#glow)" : "url(#lift)"}
        >
          <use href="#plate" y="22" fill={i === 1 ? "#ff5000" : "#c7c3bd"} />
          <path
            d="M-137 0V22Q-137 28 -126 34L-24 90Q0 103 24 90L126 34Q137 28 137 22V0Z"
            fill={i === 1 ? "url(#fire)" : "url(#edge)"}
          />
          <use
            href="#plate"
            fill={i === 1 ? "#ff8438" : "url(#porcelain)"}
            stroke={i === 1 ? "#ffce96" : "#dedad3"}
          />
          <use
            href="#plate"
            transform="scale(.98 .97)"
            fill="none"
            stroke="white"
            strokeOpacity=".85"
            strokeWidth="2"
          />
          {i === 2 && (
            <>
              <image
                href="/favicon.svg"
                transform="matrix(1.07 .59 -1.07 .59 0 -59)"
                width="100"
                height="100"
              />
              {[0, 1, 2].map((j) => (
                <circle
                  key={j}
                  cx={89 + j * 9}
                  cy={44 - j * 5}
                  r="2.3"
                  fill={j === 2 ? "#ff5712" : "#88847f"}
                />
              ))}
            </>
          )}
        </g>
      ))}
    </svg>
  );
}
