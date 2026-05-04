export type PlayerDirection = "up" | "down" | "left" | "right";

interface PlayerProps {
  direction: PlayerDirection;
  walkFrame: 0 | 1;
  isWalking: boolean;
}

const COLORS = {
  skin: "#f2c98e",
  hair: "#6d3e2d",
  shirt: "#4da7d8",
  vest: "#266d91",
  pants: "#27456f",
  shoes: "#1a2435",
  backpack: "#2a3842"
};

function DownSprite({ walkFrame }: { walkFrame: 0 | 1 }) {
  const armShift = walkFrame === 0 ? 0 : 1;
  const legShift = walkFrame === 0 ? 0 : 1;

  return (
    <g>
      <rect x="4" y="13" width="8" height="2" fill="#000000" opacity="0.35" />

      <rect x="5" y="1" width="6" height="4" fill={COLORS.skin} />
      <rect x="5" y="1" width="6" height="1" fill={COLORS.hair} />
      <rect x="6" y="3" width="1" height="1" fill="#1d0f0a" />
      <rect x="9" y="3" width="1" height="1" fill="#1d0f0a" />

      <rect x="5" y="5" width="6" height="5" fill={COLORS.shirt} />
      <rect x="6" y="5" width="4" height="2" fill={COLORS.vest} />

      <rect x="3" y={5 + armShift} width="2" height="4" fill={COLORS.skin} />
      <rect x="11" y={6 - armShift} width="2" height="4" fill={COLORS.skin} />

      <rect x={5 - legShift} y="10" width="2" height="3" fill={COLORS.pants} />
      <rect x={9 + legShift} y="10" width="2" height="3" fill={COLORS.pants} />
      <rect x={5 - legShift} y="13" width="2" height="1" fill={COLORS.shoes} />
      <rect x={9 + legShift} y="13" width="2" height="1" fill={COLORS.shoes} />
    </g>
  );
}

function UpSprite({ walkFrame }: { walkFrame: 0 | 1 }) {
  const armShift = walkFrame === 0 ? 0 : 1;
  const legShift = walkFrame === 0 ? 0 : 1;

  return (
    <g>
      <rect x="4" y="13" width="8" height="2" fill="#000000" opacity="0.35" />

      <rect x="5" y="1" width="6" height="4" fill={COLORS.hair} />
      <rect x="5" y="2" width="6" height="3" fill={COLORS.skin} opacity="0.9" />

      <rect x="5" y="5" width="6" height="5" fill={COLORS.shirt} />
      <rect x="6" y="5" width="4" height="3" fill={COLORS.backpack} />

      <rect x="3" y={6 - armShift} width="2" height="4" fill={COLORS.skin} />
      <rect x="11" y={5 + armShift} width="2" height="4" fill={COLORS.skin} />

      <rect x={5 + legShift} y="10" width="2" height="3" fill={COLORS.pants} />
      <rect x={9 - legShift} y="10" width="2" height="3" fill={COLORS.pants} />
      <rect x={5 + legShift} y="13" width="2" height="1" fill={COLORS.shoes} />
      <rect x={9 - legShift} y="13" width="2" height="1" fill={COLORS.shoes} />
    </g>
  );
}

function SideSprite({ walkFrame }: { walkFrame: 0 | 1 }) {
  const legShift = walkFrame === 0 ? 0 : 1;
  const armShift = walkFrame === 0 ? 0 : 1;

  return (
    <g>
      <rect x="4" y="13" width="8" height="2" fill="#000000" opacity="0.35" />

      <rect x="4" y="1" width="5" height="4" fill={COLORS.hair} />
      <rect x="4" y="2" width="4" height="3" fill={COLORS.skin} />
      <rect x="6" y="3" width="1" height="1" fill="#1d0f0a" />

      <rect x="4" y="5" width="5" height="5" fill={COLORS.shirt} />
      <rect x="3" y="5" width="1" height="5" fill={COLORS.backpack} />
      <rect x="8" y={6 + armShift} width="2" height="3" fill={COLORS.skin} />
      <rect x="3" y={6 - armShift} width="1" height="3" fill={COLORS.skin} />

      <rect x={5 - legShift} y="10" width="2" height="3" fill={COLORS.pants} />
      <rect x={7 + legShift} y="10" width="2" height="3" fill={COLORS.pants} />
      <rect x={5 - legShift} y="13" width="2" height="1" fill={COLORS.shoes} />
      <rect x={7 + legShift} y="13" width="2" height="1" fill={COLORS.shoes} />
    </g>
  );
}

export function Player({ direction, walkFrame, isWalking }: PlayerProps) {
  const className = `player-sprite${isWalking ? " player-sprite-walking" : ""}`;
  const spriteId = `${direction}-${walkFrame}`;

  return (
    <span aria-label="Player" className={className} data-direction={direction}>
      <svg
        viewBox="0 0 16 16"
        role="img"
        aria-hidden="true"
        shapeRendering="crispEdges"
      >
        {direction === "down" ? <DownSprite walkFrame={walkFrame} /> : null}
        {direction === "up" ? <UpSprite walkFrame={walkFrame} /> : null}
        {direction === "left" ? <SideSprite walkFrame={walkFrame} /> : null}
        {direction === "right" ? (
          <g transform="translate(16, 0) scale(-1, 1)">
            <SideSprite walkFrame={walkFrame} />
          </g>
        ) : null}
        <title>{`Player ${spriteId}`}</title>
      </svg>
    </span>
  );
}
