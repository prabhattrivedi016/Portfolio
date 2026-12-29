import type { ReactNode } from "react";

const range = (count: number) => Array.from({ length: count }, (_, index) => index);

/** Drawn screens; colours come from the design (classes c0 to c3 and cl). */
const screens: { match: RegExp; screen: ReactNode }[] = [
  {
    match: /leave|calendar|attendance|booking|event/i,
    screen: (
      <>
        <rect className="c1" x="24" y="46" width="112" height="20" rx="6" /><rect className="cl" x="352" y="50" width="104" height="12" rx="6" />
        {range(28).map((i) => (
          <rect key={i} className={[9, 10, 11].includes(i) ? "c1 pop" : i === 19 || i === 20 ? "c3 pop" : i % 7 > 4 ? "cl" : "c2"} style={{ animationDelay: `${i * 90}ms` }} x={24 + (i % 7) * 44} y={82 + Math.floor(i / 7) * 48} width="38" height="42" rx="7" />
        ))}
        {range(3).map((i) => (
          <g key={i}><rect className="c2" x="344" y={82 + i * 64} width="112" height="54" rx="9" /><circle className={i === 1 ? "c3" : "c1"} cx="366" cy={109 + i * 64} r="12" /><rect className="cl" x="386" y={98 + i * 64} width="56" height="8" rx="4" /><rect className="cl" x="386" y={112 + i * 64} width="36" height="8" rx="4" /></g>
        ))}
      </>
    ),
  },
  {
    match: /store|shop|grocery|commerce|cart|food/i,
    screen: (
      <>
        <rect className="c2" x="24" y="44" width="330" height="26" rx="13" /><circle className="cl" cx="42" cy="57" r="6" />
        <g className="bounce"><circle className="c1" cx="432" cy="57" r="19" /><path className="stroke" d="M422 50h4l3 12h11l3-8h-15M430 67h.1M439 67h.1" /></g>
        {range(6).map((i) => {
          const x = 24 + (i % 3) * 148, y = 84 + Math.floor(i / 3) * 100;
          return (
            <g key={i}>
              <rect className="c2" x={x} y={y} width="136" height="90" rx="10" />
              {i % 3 === 0 ? <circle className="c3" cx={x + 40} cy={y + 38} r="22" /> : i % 3 === 1 ? <path className="c1" d={`M${x + 20} ${y + 56}q4-42 20-42t20 42z`} /> : <rect className="c1" x={x + 22} y={y + 14} width="34" height="44" rx="8" />}
              <rect className="cl" x={x + 76} y={y + 20} width="46" height="8" rx="4" /><rect className="cl" x={x + 76} y={y + 34} width="30" height="8" rx="4" /><rect className={i === 4 ? "c3 pop" : "c1"} x={x + 76} y={y + 60} width="46" height="16" rx="8" />
            </g>
          );
        })}
      </>
    ),
  },
  {
    match: /task|board|kanban|project track|todo/i,
    screen: (
      <>
        {range(3).map((i) => <g key={i}><rect className="c2" x={24 + i * 148} y="44" width="136" height="232" rx="12" /><rect className={["cl", "c3", "c1"][i]} x={38 + i * 148} y="58" width={[54, 72, 44][i]} height="10" rx="5" /></g>)}
        {[[0, 80, 54], [0, 142, 40], [1, 80, 42], [1, 130, 62], [2, 80, 48]].map(([col, y, h]) => (
          <g key={`${col}${y}`}><rect className="c0" x={34 + col * 148} y={y} width="116" height={h} rx="8" /><rect className="cl" x={44 + col * 148} y={y + 10} width="74" height="7" rx="3" /><rect className="cl" x={44 + col * 148} y={y + 22} width="48" height="7" rx="3" /></g>
        ))}
        <g className="drag"><rect className="c1" x="34" y="196" width="116" height="52" rx="8" /><rect className="c0" x="44" y="208" width="70" height="7" rx="3" /><rect className="c0" x="44" y="222" width="44" height="7" rx="3" /></g>
      </>
    ),
  },
  {
    match: /./,
    screen: (
      <>
        <rect className="c1" x="12" y="34" width="104" height="254" />
        {range(6).map((i) => <rect key={i} className="c0" opacity={i === 1 ? 1 : 0.5} x="28" y={56 + i * 26} width={[60, 72, 50, 66, 56, 70][i]} height="9" rx="4" />)}
        {range(3).map((i) => <g key={i}><rect className="c2" x={132 + i * 112} y="48" width="100" height="58" rx="9" /><rect className={i === 1 ? "c3" : "c1"} x={144 + i * 112} y="60" width="26" height="14" rx="5" /><rect className="cl" x={144 + i * 112} y="84" width="60" height="8" rx="4" /></g>)}
        <rect className="c2" x="132" y="118" width="324" height="156" rx="10" />
        {[64, 96, 48, 112, 80, 126, 92].map((h, i) => <rect key={i} className={`${i === 5 ? "c3" : "c1"} grow`} style={{ animationDelay: `${i * 120}ms` }} x={152 + i * 42} y={262 - h} width="26" height={h} rx="5" />)}
      </>
    ),
  },
];

/** Drawn preview of a project, picked by words in its name. */
export function Cover({ title }: { title: string }) {
  return (
    <div className="cover" aria-hidden="true">
      <svg viewBox="0 0 480 300">
        <rect className="c0" x="12" y="10" width="456" height="278" rx="14" />
        <circle className="c3" cx="30" cy="24" r="4" /><circle className="cl" cx="43" cy="24" r="4" /><circle className="c1" cx="56" cy="24" r="4" />
        {screens.find(({ match }) => match.test(title))?.screen}
      </svg>
    </div>
  );
}
