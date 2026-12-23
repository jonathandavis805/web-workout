const navy = "#1b1946",
  pink = "#ff649f",
  yellow = "#ffe650",
  mint = "#37e2cc",
  white = "#fffdf3",
  purple = "#a590ff";

function Tape() {
  return (
    <g transform="rotate(-13 180 92)">
      <rect x="100" y="44" width="166" height="106" rx="8" fill={navy} />
      <rect x="97" y="38" width="166" height="106" rx="8" fill={pink} />
      <rect x="106" y="47" width="148" height="72" rx="5" fill={white} />
      <path d="M108 78H252V106H108Z" stroke="none" fill={yellow} />
      <path d="M110 91H250" stroke={pink} strokeWidth="8" />
      <rect x="130" y="78" width="100" height="29" rx="14" fill={navy} />
      {[145, 215].map((x) => (
        <g key={x}>
          <circle cx={x} cy="92" r="12" fill={white} />
          <circle cx={x} cy="92" r="5" strokeDasharray="4 2" strokeWidth="5" />
        </g>
      ))}
      <path d="M166 92H194" stroke={mint} strokeWidth="8" />
      <path d="M123 143L130 125H230L237 143Z" fill={purple} />
      <path d="M121 62H184M195 62H230" />
      <circle cx="109" cy="133" r="2" />
      <circle cx="250" cy="133" r="2" />
    </g>
  );
}
function Bar() {
  return (
    <g transform="rotate(22 180 92)">
      <rect x="81" y="81" width="198" height="22" rx="6" fill={white} />
      <path d="M147 96H213" stroke={purple} strokeWidth="5" />
      {[0, 1].map((i) => (
        <g key={i} transform={i ? "translate(360) scale(-1 1)" : undefined}>
          <rect x="92" y="55" width="27" height="76" rx="9" fill={navy} />
          <rect x="94" y="52" width="21" height="76" rx="7" fill={yellow} />
          <rect x="116" y="38" width="33" height="110" rx="9" fill={navy} />
          <rect x="114" y="34" width="28" height="108" rx="8" fill={mint} />
          <path d="M122 47V101M102 65V85" stroke={white} />
        </g>
      ))}
    </g>
  );
}
function Shoe() {
  return (
    <g transform="rotate(-14 180 92)">
      <path
        fill={navy}
        d="M92 110L110 59L144 79L167 45L220 102L271 121L267 139Q246 153 97 136Z"
      />
      <path
        fill={white}
        d="M91 112L107 54Q111 48 119 56Q147 89 164 46L175 42Q207 92 249 105Q267 108 270 124L233 136Z"
      />
      <path fill={mint} d="M101 75Q126 78 140 113L93 105Z" />
      <path fill={pink} d="M149 76L173 59L214 96L172 87L153 110L132 95Z" />
      <path fill={purple} d="M202 119Q236 90 263 114L269 126Z" />
      <path
        fill={white}
        d="M90 101Q164 106 201 119Q234 131 271 117L272 130Q255 149 169 136L88 128Z"
      />
      <path d="M104 118H142M173 70L185 60M184 81L196 71M197 91L208 81" />
      <path d="M164 134L171 122M181 136L188 125M199 138L205 129" />
    </g>
  );
}

export function Print({ id }: { id: number }) {
  const i = (id - 1) % 3;
  return (
    <svg
      className="print"
      viewBox="0 0 360 184"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      stroke={navy}
      strokeWidth="4"
      strokeLinejoin="round"
      strokeLinecap="round"
      fill="none"
    >
      <path stroke="none" fill={[mint, pink, purple][i]} d="M0 0H360V184H0Z" />
      <circle
        cx="180"
        cy="92"
        r="80"
        stroke="none"
        fill={[yellow, purple, yellow][i]}
      />
      <path
        d="M-10 168L41 102L39 135L79 84L72 122L93 109L28 201Z"
        fill={i === 1 ? yellow : pink}
        stroke="none"
      />
      <path d="M-5 91L13 71L29 91L45 71L61 91L77 71M283 125l16-22 14 21 14-21 14 21 20-22" />
      <path d="M272 33L319 15L294 70Z" fill={white} />
      <path d="M46 143L67 133L62 157ZM238 152l6 14M253 149l11 10M266 142l12 2" />
      {Array.from({ length: 20 }, (_, n) => (
        <circle
          key={n}
          cx={304 + (n % 5) * 13}
          cy={144 + Math.floor(n / 5) * 12}
          r="2.7"
          fill={navy}
          stroke="none"
        />
      ))}
      <path
        stroke={white}
        strokeWidth="6"
        d="M69 46L79 57M85 29L91 46M341 45L329 65M355 52L343 72"
      />
      {i === 0 ? <Tape /> : i === 1 ? <Bar /> : <Shoe />}
    </svg>
  );
}
