import type { ReactNode } from "react";
import type { ClassicDesignId } from "@/config/portfolio";
import type { SectionKey } from "@/config/sections";
import type { Portfolio } from "@/types/portfolio";

const titles = (data: Portfolio, key: SectionKey) =>
  data.sections.find((section) => section.key === key)?.items.map(({ title }) => title) ?? [];

const svg = (width: number, height: number, children: ReactNode) => (
  <svg viewBox={`0 0 ${width} ${height}`}>{children}</svg>
);

const range = (count: number) => Array.from({ length: count }, (_, index) => index);

/** Main picture of each design. Names and lists in it come from the saved details. */
const artwork: Partial<Record<ClassicDesignId, (data: Portfolio) => ReactNode>> = {
  blueprint: ({ initials }) =>
    svg(520, 400, (
      <g fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="110" y="60" width="300" height="196" rx="10" />
        <rect x="124" y="74" width="272" height="168" />
        <path d="M80 300 110 256H410L440 300ZM80 300v10q0 6 6 6H434q6 0 6-6V300" />
        <path d="M128 268H392M120 278H400M112 288H408M215 300h90l-6 8h-78z" strokeWidth="1.5" />
        <path d="M110 40H410M110 30v20M410 30v20M60 60V316M50 60h20M50 316h20M80 350H440M80 340v20M440 340v20" strokeWidth="1" />
        <path d="M124 74 396 242M396 74 124 242" strokeWidth="1" strokeDasharray="6 6" opacity=".5" />
        <circle cx="260" cy="158" r="54" fill="#1b4a8a" />
        <text x="260" y="176" textAnchor="middle" fontSize="50" fill="currentColor" stroke="none">{initials}</text>
      </g>
    )),

  terminal: (data) => (
    <div className="screen">
      <p className="bar">Terminal</p>
      <p><b>$</b> whoami</p>
      <p>{data.name}</p>
      <p><b>$</b> ls</p>
      <p className="list">{data.sections.map(({ key, label }) => <span key={key}>{label}</span>)}</p>
      <p><b>$</b> cat skills.txt</p>
      <p className="list">{titles(data, "skills").map((title) => <span key={title}>{title}</span>)}</p>
      <p><b>$</b> <i /></p>
    </div>
  ),

  navy: () =>
    svg(560, 420, (
      <>
        <circle cx="300" cy="190" r="185" fill="#1b5390" />
        <path d="M-1400 362H1400V420H-1400z" fill="#0a2a4f" />
        <path d="M250 290h100l12 62H238z" fill="#8fa9c6" /><path d="M300 290h50l12 62h-62z" fill="#6f8cae" />
        <rect x="210" y="348" width="180" height="14" rx="7" fill="#c9d8e8" />
        <rect x="110" y="60" width="380" height="240" rx="14" fill="#07203d" />
        <rect x="122" y="72" width="356" height="216" rx="6" fill="#f4f6fa" />
        <path d="M128 72h72v216h-72a6 6 0 0 1-6-6V78a6 6 0 0 1 6-6z" fill="#0b5394" />
        {range(6).map((i) => <rect key={i} x="134" y={96 + i * 26} width={i % 2 ? 40 : 52} height="8" rx="4" fill={i === 1 ? "#fff" : "#7fb0dd"} />)}
        <path d="M200 72h272a6 6 0 0 1 6 6v18H200z" fill="#fff" />
        {range(4).map((i) => <g key={i}><rect x="214" y={110 + i * 43} width="164" height="34" rx="6" fill="#fff" /><rect x="224" y={119 + i * 43} width={[96, 72, 110, 84][i]} height="7" rx="3" fill="#0f3a6b" /><rect x="224" y={131 + i * 43} width="60" height="5" rx="2" fill="#b9cbe0" /><rect x="342" y={121 + i * 43} width="26" height="12" rx="6" fill={i === 2 ? "#b9cbe0" : "#2f9e6e"} /></g>)}
        <rect x="390" y="110" width="76" height="163" rx="6" fill="#e0ecf8" /><circle cx="428" cy="146" r="18" fill="#0b5394" />
        <path d="M402 178h52v7h-52zM402 194h40v6h-40zM402 210h46v6h-46z" fill="#8fb4d8" />
        <path d="M44 300h52l-8 62H52z" fill="#fff" /><path d="M70 300h26l-8 62H70z" fill="#d3e0ee" />
        <path d="M70 302C64 250 30 236 20 210c34 4 50 34 50 70 0-44 10-80 40-98 6 44-14 84-40 120z" fill="#3fae7c" />
        <path d="M456 322h42v40h-42zM498 330q18 0 18 12t-18 12" fill="#fff" stroke="#fff" /><path d="M478 322h20v40h-20z" fill="#d3e0ee" />
      </>
    )),

  newspaper: (data) => (
    <figure>
      {svg(560, 380, (
        <>
          <defs>
            <pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v5" stroke="#111" strokeWidth="2" /></pattern>
            <pattern id="light" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><path d="M0 0v6" stroke="#111" strokeWidth=".9" /></pattern>
          </defs>
          <rect x="-800" width="2200" height="380" fill="url(#light)" opacity=".45" />
          <path d="M-800 330H1400V380H-800z" fill="url(#hatch)" />
          <g stroke="#111" strokeWidth="3">
            <path d="M180 20H380V150H180z" fill="#fff" />
            <path d="M204 48H350M204 66H356M204 84H330M204 102H352M204 120H290" strokeWidth="4" />
            <rect x="110" y="140" width="340" height="36" rx="18" fill="#111" /><circle cx="98" cy="158" r="17" fill="#fff" /><circle cx="462" cy="158" r="17" fill="#fff" />
            <path d="M136 176H424L470 330H90z" fill="#fff" /><path d="M390 176h34l46 154h-60z" fill="url(#hatch)" />
            <path d="M206 176h148l8 30H198z" fill="#111" />
            {range(27).map((i) => { const row = Math.floor(i / 9); return <circle key={i} cx={160 + (i % 9) * 29 - row * 6 + row * (i % 9)} cy={228 + row * 28} r="10" fill="#fff" />; })}
            <rect x="190" y="304" width="170" height="14" rx="7" fill="#fff" />
          </g>
        </>
      ))}
      <figcaption>In this edition: {titles(data, "work").join(", ")}</figcaption>
    </figure>
  ),

  metro: ({ sections }) => {
    const step = 380 / Math.max(sections.length - 1, 1);
    const at = (i: number) => [70 + [0, 0, 46, 92, 92, 46, 0, 0][i % 8], 30 + i * step];
    return svg(680, 440, (
      <g fill="none" strokeWidth="12" strokeLinejoin="round" strokeLinecap="round">
        <g transform="translate(120 0)"><path d="M440 -10V120L540 220V450" stroke="#00843d" /><path d="M570 60H500L380 180V300L460 380V450" stroke="#ffc72c" />
        {[[440, 60], [540, 300], [380, 240], [460, 410]].map(([x, y]) => <circle key={y} cx={x} cy={y} r="9" fill="#fff" stroke="#111" strokeWidth="4" />)}</g>
        <polyline points={sections.map((_, i) => at(i).join()).join(" ")} stroke="#0057b8" />
        {sections.map(({ key, label }, i) => (
          <g key={key}>
            <circle cx={at(i)[0]} cy={at(i)[1]} r="11" fill="#fff" stroke="#111" strokeWidth="5" />
            <text x={at(i)[0] + 26} y={at(i)[1] + 7} fontSize="21" fontWeight="600" fill="#111">{label}</text>
          </g>
        ))}
      </g>
    ));
  },

  bento: ({ initials, sections }) => (
    <div className="tiles">
      <b className="big">{initials}</b>
      {sections.filter(({ key }) => key !== "basicDetails").slice(0, 6).map(({ key, label, items }) => (
        <p key={key}><b>{items.length}</b>{label}</p>
      ))}
    </div>
  ),

  swiss: () =>
    svg(520, 520, (
      <>
        <circle cx="300" cy="230" r="210" fill="#fff" /><path d="M300 20a210 210 0 0 1 0 420z" fill="#111" />
        <circle cx="300" cy="230" r="105" fill="#e30613" /><path d="M300 125a105 105 0 0 0 0 210z" fill="#111" /><path d="M300 125a105 105 0 0 1 0 210z" fill="#fff" />
        <path d="M0 520 230 290 290 350 120 520z" fill="#111" /><path d="M160 520 330 350 360 380 220 520z" fill="#fff" />
        <circle cx="70" cy="90" r="46" fill="#111" />
      </>
    )),

  kanban: (data) => (
    <div className="notes">{titles(data, "work").slice(0, 3).map((title) => <p key={title}>{title}</p>)}</div>
  ),

  editor: (data) => (
    <div className="code">
      <p className="bar">developer.ts</p>
      <ol>
        <li><b>const</b> developer = {"{"}</li>
        <li>&nbsp; name: <i>{JSON.stringify(data.name)}</i>,</li>
        <li>&nbsp; role: <i>{JSON.stringify(data.designation)}</i>,</li>
        <li>&nbsp; skills: [</li>
        {titles(data, "skills").slice(0, 8).map((title) => <li key={title}>&nbsp; &nbsp; <i>{JSON.stringify(title)}</i>,</li>)}
        <li>&nbsp; ],</li>
        <li>{"}"};</li>
      </ol>
    </div>
  ),

  comic: ({ name }) =>
    svg(560, 440, (
      <>
        <defs><pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="4" fill="#e4002b" /></pattern></defs>
        <polygon fill="#e4002b" stroke="#111" strokeWidth="6" points={range(28).map((i) => { const r = i % 2 ? 150 : 214, a = (i * Math.PI) / 14; return `${(280 + r * 1.22 * Math.cos(a)).toFixed(1)},${(226 + r * Math.sin(a)).toFixed(1)}`; }).join(" ")} />
        <ellipse cx="280" cy="232" rx="168" ry="138" fill="#fff" /><ellipse cx="280" cy="232" rx="168" ry="138" fill="url(#dots)" opacity=".35" />
        <g stroke="#111" strokeWidth="6" strokeLinejoin="round">
          <path d="M176 170H384V312H176z" fill="#0077c8" /><path d="M192 186H368V296H192z" fill="#fff" />
          <path d="M192 296V240L250 186H192z" fill="#7fd3f7" stroke="none" />
          <path d="M150 346 176 312H384L410 346z" fill="#ffd400" />
          <path d="m290 194-38 52h26l-14 42 44-56h-26l20-38z" fill="#ffd400" strokeWidth="5" />
          <path d="M250 18H520q18 0 18 18v52q0 18-18 18H380l-44 40 8-40h-94q-18 0-18-18V36q0-18 18-18z" fill="#fff" />
        </g>
        <text x="385" y="74" textAnchor="middle" fontSize="33" fill="#111">Hi, I&apos;m {name.split(" ")[0]}!</text>
      </>
    )),

  night: () => (
    <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice">
      <defs>
        <linearGradient id="sky" x2="0" y2="1"><stop stopColor="#14163f" /><stop offset="1" stopColor="#6a5aa8" /></linearGradient>
        <linearGradient id="lake" x2="0" y2="1"><stop stopColor="#5b4f9c" /><stop offset="1" stopColor="#1a1b4b" /></linearGradient>
      </defs>
      <rect width="1200" height="700" fill="url(#sky)" />
      {range(90).map((i) => <circle key={i} cx={(i * 397) % 1200} cy={(i * 211) % 400} r={1 + (i % 3) * 0.7} fill="#fff" opacity={0.4 + (i % 4) * 0.15} />)}
      <circle cx="930" cy="170" r="74" fill="#fbf3dc" /><circle cx="905" cy="150" r="13" fill="#e9ddbd" /><circle cx="950" cy="195" r="18" fill="#e9ddbd" /><circle cx="955" cy="140" r="8" fill="#e9ddbd" />
      <path d="M0 470 180 330 300 420 470 270 640 430 800 320 960 440 1090 350 1200 430V580H0z" fill="#5a4c98" /><path d="M470 270 640 430 560 440 500 360zM180 330l120 90-60 20z" fill="#7868b4" />
      <path d="M0 530 140 440 330 540 560 410 760 540 920 450 1200 550V600H0z" fill="#382f72" />
      <path d="M0 570H1200V700H0z" fill="url(#lake)" /><path d="M880 590h100M850 612h150M895 634h70M870 656h110" stroke="#fbf3dc" strokeWidth="5" strokeLinecap="round" opacity=".65" />
      <path d="M0 700V600l20-60 20 60 26-90 28 90 22-54 22 54 30 40 60 20v40zM1200 700V590l-24-76-26 76-24-50-22 50-28-84-30 96-40 40v58z" fill="#0f1030" />
    </svg>
  ),

  tickets: (data) => (
    <div className="pass">
      <div>
        <p>Passenger<b>{data.name}</b></p>
        <p>Role<b>{data.designation}</b></p>
        <p>Stops on this page<b>{data.sections.length}</b></p>
      </div>
      {svg(90, 90, <path fill="#fff" d="M84 6c-7-7-17-2-23 4L47 24 12 14l-8 8 28 17-14 15-12-2-6 6 16 10 10 16 6-6-2-12 15-14 17 28 8-8-10-35 14-14c6-6 11-16 4-23z" transform="translate(4 4) scale(.92)" />)}
      <span className="barcode" />
    </div>
  ),

  chat: (data) => (
    <div className="phone">
      <p className="bar">{data.name}</p>
      <p className="ask">What do you do?</p>
      <p>I work as a {data.designation}.</p>
      <p className="ask">What have you worked on?</p>
      <p>{titles(data, "work").join(", ")}</p>
      <p className="ask">How can I reach you?</p>
      <p>{titles(data, "contacts").join(", ")}</p>
    </div>
  ),

  deck: ({ sections }) => (
    <div className="stack">{sections.slice(0, 5).map(({ key, label }) => <p key={key}>{label}</p>)}</div>
  ),

  desktop: () => (
    <div className="window">
      <p className="bar">My Computer</p>
      <svg viewBox="0 0 32 26" shapeRendering="crispEdges">
        <path d="M6 1h20v16H6z" fill="#c3c3c3" /><path d="M6 1h20v1H7v15H6z" fill="#fff" /><path d="M25 2h1v15H7v-1h18z" fill="#808080" />
        <path d="M8 3h16v11H8z" fill="#000080" /><path d="M10 5h6v1h-6zM10 7h9v1h-9zM10 9h4v1h-4zM15 9h6v1h-6zM10 11h8v1h-8z" fill="#fff" /><path d="M22 15h2v1h-2z" fill="#00a000" />
        <path d="M12 17h8v2h-8z" fill="#808080" /><path d="M3 19h26v5H3z" fill="#c3c3c3" /><path d="M3 19h26v1H4v4H3z" fill="#fff" /><path d="M28 20h1v5H3v-1h25z" fill="#808080" />
        <path d="M5 21h1v1H5zM7 21h1v1H7zM9 21h1v1H9zM11 21h1v1h-1zM13 21h1v1h-1zM15 21h1v1h-1zM17 21h1v1h-1zM21 21h6v1h-6z" fill="#000" />
      </svg>
    </div>
  ),

  notebook: (data) =>
    svg(520, 420, (
      <g fill="none" stroke="#1f3fa8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        {titles(data, "skills").slice(0, 4).map((title, i) => {
          const x = 24 + (i % 2) * 250, y = 40 + Math.floor(i / 2) * 130;
          return (
            <g key={title}>
              <path d={`M${x} ${y + 4}Q${x + 100} ${y - 6} ${x + 206} ${y + 2}Q${x + 212} ${y + 40} ${x + 204} ${y + 74}Q${x + 90} ${y + 80} ${x + 4} ${y + 72}Q${x - 6} ${y + 30} ${x + 3} ${y}`} />
              <text x={x + 104} y={y + 46} textAnchor="middle" fontSize="25" fill="#1f3fa8" stroke="none">{title}</text>
            </g>
          );
        })}
        <path d="M232 76q18-8 34 0m-12-9 13 9-12 10M376 122q8 20-2 38m-10-12 10 13 11-11M270 208q-18 8-34 0m12-9-13 9 12 10" stroke="#d2234a" />
        <path d="M60 300h90l-10 84q-35 12-70 0zM148 316q34-4 30 24-4 22-36 20M84 284q-10-12 0-22M112 284q-10-12 0-22M250 384h200M266 384l14-28h154l14 28M284 356v-74h146v74M304 302h60M304 318h96M304 334h44" />
      </g>
    )),

  album: ({ initials }) =>
    svg(560, 420, (
      <>
        <circle cx="350" cy="210" r="196" fill="#161616" />
        {range(9).map((i) => <circle key={i} cx="350" cy="210" r={84 + i * 12} fill="none" stroke="#3a3a3a" strokeWidth="2" />)}
        <path d="M350 210 250 41a196 196 0 0 1 70-25zM350 210l100 169a196 196 0 0 1-70 25z" fill="#fff" opacity=".12" />
        <circle cx="350" cy="210" r="68" fill="#ffb4a2" />
        <rect x="14" y="20" width="336" height="380" fill="#ff5a4f" /><path d="M14 400 350 20V400z" fill="#e23f3a" />
        <circle cx="182" cy="180" r="104" fill="#ffd8cf" /><path d="M78 180a104 104 0 0 0 208 0z" fill="#0c4a4f" />
        <text x="182" y="372" textAnchor="middle" fontSize="66" fontWeight="800" fill="#fff">{initials}</text>
        <path d="M344 20h6v380h-6z" fill="#a82a28" />
      </>
    )),

  brutal: ({ initials }) => <span className="mono">{initials}</span>,

  elements: ({ sections }) => (
    <ul className="table">
      {sections.flatMap(({ key, items }, group) =>
        items.map(({ id, title }) => <li key={`${key}${id}`} data-group={group % 7}>{title.slice(0, 2)}</li>),
      )}
    </ul>
  ),
};

export function Art({ design, data }: { design: ClassicDesignId; data: Portfolio }) {
  const art = artwork[design]?.(data);
  return art ? (
    <div className="art" aria-hidden="true">
      {art}
    </div>
  ) : null;
}
