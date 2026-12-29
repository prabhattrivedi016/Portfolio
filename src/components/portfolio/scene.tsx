import type { CSSProperties, ReactNode } from "react";
import { Cover } from "@/components/portfolio/cover";
import { TopicIcon } from "@/components/portfolio/icons";
import type { AnimatedDesignId } from "@/config/portfolio";
import type { SectionKey } from "@/config/sections";
import type { Portfolio } from "@/types/portfolio";

const itemsOf = (data: Portfolio, key: SectionKey) =>
  data.sections.find((section) => section.key === key)?.items ?? [];
const range = (count: number) => Array.from({ length: count }, (_, index) => index);
const vars = (values: Record<string, string | number>) => values as CSSProperties;

/** Skill logos; repeats short lists so a scene is never empty. */
function logos(data: Portfolio, count: number) {
  const skills = itemsOf(data, "skills");
  if (!skills.length) return [];
  return range(count).map((index) => {
    const { title, group } = skills[index % skills.length];
    return { title, icon: <TopicIcon name={title} group={group} /> };
  });
}

/** Outline of a gear around 0,0 */
function gear(teeth: number, radius: number) {
  const step = (Math.PI * 2) / teeth;
  const point = (angle: number, r: number) => `${(Math.cos(angle) * r).toFixed(1)} ${(Math.sin(angle) * r).toFixed(1)}`;
  return `M${range(teeth)
    .map((i) => [[0, 0.84], [0.2, 0.84], [0.3, 1], [0.6, 1], [0.7, 0.84]].map(([part, r]) => point((i + part) * step, radius * r)).join("L"))
    .join("L")}Z`;
}

/** Box drawn from above; x and y are its front bottom corner. */
function Box({ x, y, w, h, n }: { x: number; y: number; w: number; h: number; n: number }) {
  const d = w / 2;
  return (
    <g className={`box k${n % 4}`} style={vars({ "--i": n })}>
      <path className="left" d={`M${x} ${y}l${-w} ${-d}v${-h}l${w} ${d}z`} />
      <path className="right" d={`M${x} ${y}l${w} ${-d}v${-h}l${-w} ${d}z`} />
      <path className="top" d={`M${x} ${y - h}l${-w} ${-d}l${w} ${-d}l${w} ${d}z`} />
    </g>
  );
}

/** Animated picture of each design. Names and logos in it come from the saved details. */
const scenes: Record<AnimatedDesignId, (data: Portfolio) => ReactNode> = {
  showcase: (data) => (
    <div className="stage">
      {itemsOf(data, "work").slice(0, 3).map(({ id, title }, i) => (
        <div key={id} className="screen" style={vars({ "--i": i })}><Cover title={title} /></div>
      ))}
      {logos(data, 5).map(({ title, icon }, i) => <span key={i} className="chip" style={vars({ "--i": i })} title={title}>{icon}</span>)}
    </div>
  ),

  // Every skill once, shared evenly between two rings
  orbit: (data) => {
    const planets = logos(data, Math.min(itemsOf(data, "skills").length, 8));
    const inner = Math.floor(planets.length / 2);
    return (
      <div className="system">
        <b>{data.initials}</b>
        {[planets.slice(0, inner), planets.slice(inner)].map((group, ring) => (
          <div key={ring} className="ring">
            {group.map(({ icon }, i) => <span key={i} style={vars({ "--a": `${(360 / group.length) * (i + ring / 2)}deg` })}><i>{icon}</i></span>)}
          </div>
        ))}
      </div>
    );
  },

  cube: (data) => (
    <div className="room">
      <div className="tilt"><div className="solid">{logos(data, 6).map(({ title, icon }, i) => <div key={i} className={`face f${i}`}>{icon}<span>{title}</span></div>)}</div></div>
      {range(6).map((i) => <i key={i} className="mini" style={vars({ "--i": i })} />)}
    </div>
  ),

  coast: () => (
    <>
      <span className="sun" />
      {range(3).map((i) => <svg key={i} className="bird" style={vars({ "--i": i })} viewBox="0 0 60 24"><path d="M2 14Q16-2 30 14 44-2 58 14" /></svg>)}
      {range(4).map((i) => (
        <div key={i} className="wave" style={vars({ "--i": i })}>
          <svg viewBox="0 0 2400 200" preserveAspectRatio="none"><path d="M0 60Q150 0 300 60T600 60T900 60T1200 60T1500 60T1800 60T2100 60T2400 60V200H0Z" /></svg>
        </div>
      ))}
      <svg className="boat" viewBox="0 0 160 170"><path fill="#fff" d="M78 8v108H14z" /><path fill="#ffd6c4" d="M88 24v92h54z" /><path fill="#5b2333" d="M80 4h5v124h-5z" /><path fill="#e2483d" d="M6 124h148l-24 36H34z" /><path fill="#b9332d" d="M20 145h120l-10 15H34z" /></svg>
    </>
  ),

  network: () => <canvas />,

  spotlight: () => <><i className="beam" /><i className="beam two" /><span className="floor" /></>,

  city: () => (
    <>
      <span className="moon" />
      {range(3).map((layer) => (
        <svg key={layer} className={`skyline l${layer}`} viewBox="0 0 1400 400" preserveAspectRatio="xMidYMax slice">
          {range(20).map((i) => {
            const w = 52 + ((i * 37 + layer * 19) % 40), h = 90 + ((i * 83 + layer * 61) % 150) + (2 - layer) * 70, x = i * 72 - 10;
            return (
              <g key={i}>
                <path d={`M${x} 400V${400 - h}h${w}V400z${i % 4 === 1 ? `M${x + w / 2 - 2} ${400 - h - 34}h4v36h-4z` : ""}`} />
                {layer > 0 && range(10).map((n) => (i * 7 + n * 5 + layer) % 3 ? <rect key={n} className="window" style={vars({ "--i": (i * 5 + n * 3) % 11 })} x={x + 11 + (n % 2) * (w / 2 - 4)} y={416 - h + Math.floor(n / 2) * 26} width="11" height="13" /> : null)}
              </g>
            );
          })}
        </svg>
      ))}
      <div className="road">{range(5).map((i) => <i key={i} style={vars({ "--i": i })} />)}</div>
    </>
  ),

  isometric: () => (
    <svg viewBox="0 0 600 560">
      <path className="ground" d="M300 540 30 405 300 270 570 405z" />
      <path className="flow" d="M165 405 300 337 435 405 300 472zM300 337V270M300 472v66" />
      <Box x={300} y={330} w={62} h={150} n={0} />
      <Box x={165} y={425} w={62} h={86} n={1} />
      <Box x={435} y={425} w={62} h={116} n={2} />
      <Box x={300} y={495} w={62} h={50} n={3} />
      <Box x={300} y={148} w={34} h={34} n={5} />
      <Box x={165} y={300} w={30} h={30} n={6} />
      <Box x={435} y={268} w={26} h={26} n={7} />
      <Box x={300} y={410} w={28} h={28} n={8} />
    </svg>
  ),

  liquid: (data) => (
    <div className="lab">
      <span className="blob b1" /><span className="blob b2" /><b className="blob b3">{data.initials}</b>
      {logos(data, 6).map(({ icon }, i) => <span key={i} className="drop" style={vars({ "--i": i })}>{icon}</span>)}
    </div>
  ),

  kinetic: (data) =>
    range(6).map((row) => {
      const words = row % 2 ? itemsOf(data, "skills").map(({ title }) => title) : [data.name, data.designation];
      return <p key={row} style={vars({ "--i": row })}>{range(4).map((copy) => <span key={copy}>{words.join(" ")}{" "}</span>)}</p>;
    }),

  glass: (data) => (
    <div className="stage">
      <i className="ball o1" /><i className="ball o2" /><i className="ball o3" />
      <div className="pane"><Cover title={itemsOf(data, "work")[0]?.title ?? "Project"} /></div>
      <div className="pane small">{logos(data, 4).map(({ icon }, i) => <span key={i}>{icon}</span>)}</div>
      <div className="pane tag"><b>{data.initials}</b>{data.designation}</div>
    </div>
  ),

  arcade: (data) => (
    <>
      {range(3).map((i) => <svg key={i} className="cloud" style={vars({ "--i": i })} viewBox="0 0 16 7" shapeRendering="crispEdges"><path d="M4 1h4V0h4v2h2v2h2v3H0V4h2V2h2z" /></svg>)}
      <svg className="hills" viewBox="0 0 160 30" preserveAspectRatio="none" shapeRendering="crispEdges"><path d="M0 30V20h6v-4h6v-4h8v4h6v4h10v-6h6V8h6V4h12v4h6v6h8v6h12v-4h8v-4h10v4h8v-6h8v-4h10v4h8v6h6v6h10v6z" /></svg>
      <div className="coins">{range(2).map((copy) => logos(data, 8).map(({ icon }, i) => <span key={`${copy}${i}`} style={vars({ "--i": i })}>{icon}</span>))}</div>
      <svg className="hero-man" viewBox="0 0 12 16" shapeRendering="crispEdges">
        <path fill="#2b1a3d" d="M3 0h7v2H4v3H2V1h1z" /><path fill="#d99a6c" d="M4 2h6v4H4z" /><path fill="#fff" d="M6 3h4v1H6z" /><path fill="#1a1c2c" d="M7 3h1v1H7zM9 3h1v1H9zM5 3h1v1H5z" /><path fill="#ff5fa8" d="M3 2h2v3H3z" />
        <path fill="#fff" d="M3 6h6v7H3z" /><path fill="#8a5be0" d="M1 7h2v4H1zM9 7h2v4H9zM3 6h1v7H3zM8 6h1v7H8z" /><path fill="#1a1c2c" d="M5 9h2v1H5z" /><path className="leg a" fill="#1a1c2c" d="M2 13h3v3H1v-1h1z" /><path className="leg b" fill="#1a1c2c" d="M7 13h3v2h1v1H7z" />
      </svg>
      <div className="ground" />
    </>
  ),

  papercut: () => (
    <>
      <svg className="rays" viewBox="-100 -100 200 200">{range(16).map((i) => <path key={i} d="M-7-46 0-94 7-46z" transform={`rotate(${i * 22.5})`} />)}<circle r="40" /></svg>
      {range(4).map((i) => <svg key={i} className="cloud" style={vars({ "--i": i })} viewBox="0 0 200 80"><path d="M30 74a26 26 0 0 1 4-52 38 38 0 0 1 70-8 30 30 0 0 1 50 16 23 23 0 0 1 14 44z" /></svg>)}
      {range(2).map((i) => <svg key={i} className="balloon" style={vars({ "--i": i })} viewBox="0 0 100 140"><path className="p1" d="M50 4a44 44 0 0 1 44 44c0 26-26 44-32 56H38C32 92 6 74 6 48A44 44 0 0 1 50 4z" /><path className="p2" d="M50 4c22 0 24 78 12 100H38C26 82 28 4 50 4z" /><path className="p3" d="M38 104l3 14M62 104l-3 14" /><path className="p4" d="M38 118h24l-3 18H41z" /></svg>)}
      {["M0 150Q180 10 380 120T760 90T1100 110T1400 60V400H0Z", "M0 200Q200 110 420 190T820 150T1180 200T1400 140V400H0Z", "M0 260Q260 170 520 250T980 220T1400 250V400H0Z", "M0 320Q320 250 640 315T1400 300V400H0Z"].map((d, i) => (
        <svg key={d} className={`hill h${i}`} viewBox="0 0 1400 400" preserveAspectRatio="none"><path d={d} transform="translate(0 -10)" className="edge" /><path d={d} /></svg>
      ))}
    </>
  ),

  machine: (data) => (
    <div className="works">
      <svg viewBox="0 0 600 380">
        {[[190, 190, 16, 150, 0], [420, 130, 10, 94, 1], [428, 300, 8, 76, 2]].map(([x, y, teeth, radius, n]) => (
          <g key={n} transform={`translate(${x} ${y})`}><g className={`gear g${n}`}><path d={gear(teeth, radius)} /><circle className="hub" r={radius * 0.6} />{range(5).map((i) => <circle key={i} className="hole" r={radius * 0.13} cx={radius * 0.38} transform={`rotate(${i * 72})`} />)}<circle className="pin" r={radius * 0.13} /></g></g>
        ))}
      </svg>
      <div className="belt"><div>{range(2).map((copy) => logos(data, 8).map(({ title, icon }, i) => <span key={`${copy}${i}`}>{icon}{title}</span>))}</div></div>
      <div className="wheels">{range(8).map((i) => <i key={i} />)}</div>
    </div>
  ),

  neon: () => (
    <>
      <span className="glow" />
      <svg className="tube t1" viewBox="0 0 200 140"><path d="M60 20 14 70l46 50M140 20l46 50-46 50M118 10 82 130" /></svg>
      <svg className="tube t2" viewBox="0 0 160 170"><path d="M24 66h92v54q0 34-34 34H58q-34 0-34-34zM116 80h12q20 0 20 20t-20 20h-12" /><path className="steam" d="M50 48q-12-12 0-22t0-20M78 48q-12-12 0-22t0-20" /></svg>
      <svg className="tube t3" viewBox="0 0 120 180"><path d="M72 8 18 98h38l-10 74 58-98H64z" /></svg>
    </>
  ),

  circuit: (data) => (
    <div className="pcb">
      <svg viewBox="0 0 600 560">
        {[
          "M230 230H150V80H70", "M270 210V120H230V50", "M330 210V130H380V50", "M370 230H450V90H530", "M210 280H70", "M390 280H530",
          "M230 330H150V470H70", "M270 350V440H230V510", "M330 350V430H380V510", "M370 330H450V460H530",
        ].map((d, i) => <g key={d}><path className="trace" d={d} /><path className="pulse" pathLength="100" style={vars({ "--i": i })} d={d} /></g>)}
        {range(9).map((i) => <path key={i} className="pin" d={`M${222 + i * 19} 196v-14M${222 + i * 19} 364v14M206 ${212 + i * 17}h-14M394 ${212 + i * 17}h14`} />)}
        <rect className="chip" x="206" y="196" width="188" height="168" rx="12" /><circle className="dot" cx="226" cy="216" r="6" />
        <text x="300" y="304" textAnchor="middle">{data.initials}</text>
      </svg>
      {logos(data, 10).map(({ icon }, i) => {
        const [x, y] = [[70, 80], [230, 50], [380, 50], [530, 90], [70, 280], [530, 280], [70, 470], [230, 510], [380, 510], [530, 460]][i];
        return <span key={i} style={vars({ left: `${x / 6}%`, top: `${y / 5.6}%`, "--i": i })}>{icon}</span>;
      })}
    </div>
  ),

  launch: () => (
    <div className="sky">
      {range(16).map((i) => <i key={i} className="streak" style={vars({ "--i": i, left: `${(i * 37) % 100}%` })} />)}
      <svg className="planet" viewBox="0 0 120 120"><circle cx="60" cy="60" r="38" /><path d="M31 85A38 38 0 0 0 98 60 48 48 0 0 1 31 85z" /><ellipse cx="60" cy="60" rx="58" ry="14" transform="rotate(-18 60 60)" /></svg>
      <svg className="rocket" viewBox="0 0 220 440">
        <g className="flame"><path fill="#ff6b3d" d="M74 296h72q8 60-36 136-44-76-36-136z" /><path fill="#ffc93d" d="M86 296h48q4 44-24 94-28-50-24-94z" /><path fill="#fff" d="M98 296h24q0 26-12 48-12-22-12-48z" /></g>
        <path fill="#e23b4e" d="M56 180Q10 214 14 292l50-30zM164 180q46 34 42 112l-50-30z" /><path fill="#b8263c" d="M164 180q46 34 42 112l-50-30z" />
        <path fill="#fff" d="M110 8Q176 80 166 220 162 262 146 286H74Q58 262 54 220 44 80 110 8z" /><path fill="#d5dcea" d="M110 8Q176 80 166 220 162 262 146 286H118Q146 160 110 8z" />
        <path fill="#e23b4e" d="M110 8q34 38 48 88H62Q76 46 110 8z" /><path fill="#b8263c" d="M110 8q34 38 48 88h-26Q126 46 110 8z" />
        <circle cx="110" cy="146" r="30" fill="#26315e" /><circle cx="110" cy="146" r="21" fill="#7fd6f5" /><path fill="#fff" opacity=".7" d="M96 138q6-12 18-10-10 4-12 14z" /><path fill="#26315e" d="M78 286h64l6 14H72z" /><path fill="#e23b4e" d="M103 216h14v80h-14z" />
      </svg>
      {range(9).map((i) => <i key={i} className="puff" style={vars({ "--i": i })} />)}
    </div>
  ),

  deepsea: (data) => (
    <>
      {range(4).map((i) => <i key={i} className="ray" style={vars({ "--i": i })} />)}
      {range(5).map((i) => (
        <svg key={i} className="fish" style={vars({ "--i": i })} viewBox="0 0 120 70"><path className="tail" d="M22 35 0 10Q8 35 0 60z" /><path className="fin" d="M52 14q14-16 34-8l-8 16z" /><ellipse cx="66" cy="35" rx="48" ry="25" /><path className="band" d="M56 11q14 24 0 48l14 1q14-25 0-50z" /><circle cx="96" cy="29" r="6" fill="#fff" /><circle cx="98" cy="29" r="3" fill="#111" /></svg>
      ))}
      {logos(data, 10).map(({ icon }, i) => <span key={i} className="bubble" style={vars({ "--i": i, left: `${58 + ((i * 23) % 38)}%` })}>{icon}</span>)}
      <svg className="reef" viewBox="0 0 1400 200" preserveAspectRatio="xMidYMax slice">
        <path className="sand" d="M0 200V150Q240 90 480 140T980 130T1400 120V200z" />
        {range(13).map((i) => <path key={i} className="weed" style={vars({ "--i": i })} d={`M${40 + i * 112} 190q-22-34 0-66t0-${50 + (i % 3) * 22}q18 30 14 ${60 + (i % 3) * 14}t4 58z`} />)}
      </svg>
    </>
  ),

  flip: ({ sections }) => (
    <div className="board">
      {sections.slice(0, 7).map(({ key, label, items }, row) => (
        <p key={key}>
          {[...`${label.slice(0, 20).padEnd(21)}${String(items.length).padStart(2)}`].map((letter, i) => <span key={i} style={vars({ "--i": i + row * 5 })}>{letter}</span>)}
        </p>
      ))}
    </div>
  ),

  spring: (data) => (
    <>
      <span className="sun" />
      {range(14).map((i) => <i key={i} className="petal" style={vars({ "--i": i, left: `${(i * 41) % 100}%` })} />)}
      <div className="garden">
        {logos(data, 9).map(({ icon }, i) => (
          <div key={i} className={`flower k${i % 4}`} style={vars({ "--i": i, "--h": `${[36, 52, 42, 66, 90, 60, 100, 76, 96][i]}%` })}>
            <svg viewBox="-60 -60 120 120">{range(8).map((n) => <ellipse key={n} cx="0" cy="-33" rx="16" ry="25" transform={`rotate(${n * 45})`} />)}<circle r="24" /></svg>
            <b>{icon}</b>
            <svg className="stem" viewBox="0 0 60 200" preserveAspectRatio="none"><path d="M28 0h5v200h-5z" /><path d="M30 120Q2 116 2 80q28 4 28 40zM32 150q26-4 26-38-26 4-26 38z" /></svg>
          </div>
        ))}
      </div>
      <span className="grass" />
    </>
  ),
};

export function Scene({ design, data }: { design: AnimatedDesignId; data: Portfolio }) {
  return scenes[design](data);
}
