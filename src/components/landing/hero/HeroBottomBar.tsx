"use client";

/* Isometric Technical Line-Art Workflow Illustration (Inspired by illos.dev & Screenshots 2-5):
   Shows CiteSniper's actual 4-stage pipeline in crisp isometric CAD geometry with subtle animation:
   01. Domain & Buyer Prompts enter the intake hopper
   02. 9-LLM Citation Tower (with rotating radar dial) extracts cited Reddit URLs
   03. Subreddit Rule Verification gate stamps 0% Ban Risk
   04. Verified Stealth Replies glide down the output conveyor to rank #1 in AI answers */

export function HeroBottomBar() {
  return (
    <div className="relative z-10 mx-auto mt-6 w-full max-w-[940px] px-2">
      <div className="relative mx-auto w-full">
        <svg
          viewBox="0 0 920 230"
          fill="none"
          className="h-auto w-full select-none overflow-visible"
          role="img"
          aria-label="Isometric workflow illustration: Domain prompts enter the 9-LLM citation tower, extract unlocked Reddit threads, pass subreddit moderation checks, and output ranked AI citations"
        >
          <defs>
            {/* Subtle technical hatch pattern */}
            <pattern
              id="isoGrid"
              width="16"
              height="16"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 16 0 L 0 8 M 0 8 L 16 16"
                stroke="rgba(0,0,0,0.04)"
                strokeWidth="0.75"
              />
            </pattern>

            {/* Soft lime glow for radar face */}
            <radialGradient id="radarGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F05A28" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#F05A28" stopOpacity="0.08" />
            </radialGradient>
          </defs>

          {/* Subtle Isometric Floor Shadow Plate */}
          <polygon
            points="130,138 450,48 790,138 470,224"
            fill="url(#isoGrid)"
          />

          {/* =========================================================
              1. ISOMETRIC CONVEYOR BELT TRACK (Left-Back to Right-Front)
              ========================================================= */}
          {/* Conveyor Support Legs */}
          <g stroke="#222222" strokeWidth="1.2" fill="#e4e4e7">
            {/* Back-left leg */}
            <rect x="216" y="114" width="6" height="32" rx="2" />
            {/* Mid-left leg */}
            <rect x="330" y="146" width="6" height="32" rx="2" />
            {/* Mid-right leg */}
            <rect x="572" y="156" width="6" height="34" rx="2" />
            {/* Front-right leg */}
            <rect x="698" y="190" width="6" height="32" rx="2" />
          </g>

          {/* Left Incoming Conveyor Belt Deck (Prompts entering tower) */}
          <g>
            {/* Top face of incoming belt */}
            <polygon
              points="160,92 204,76 418,136 374,152"
              fill="#ffffff"
              stroke="#1f1f23"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            {/* Side thickness of incoming belt */}
            <polygon
              points="160,92 374,152 374,162 160,102"
              fill="#e4e4e7"
              stroke="#1f1f23"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            {/* Conveyor roller lines */}
            <g stroke="rgba(0,0,0,0.16)" strokeWidth="1">
              <line x1="186" y1="98" x2="226" y2="83" />
              <line x1="218" y1="107" x2="258" y2="92" />
              <line x1="250" y1="116" x2="290" y2="101" />
              <line x1="282" y1="125" x2="322" y2="110" />
              <line x1="314" y1="134" x2="354" y2="119" />
              <line x1="346" y1="143" x2="386" y2="128" />
            </g>
          </g>

          {/* Animated Incoming Prompt Packet #1 gliding into the Tower */}
          <g>
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0,0; 64,18; 0,0"
              dur="4.5s"
              repeatCount="indefinite"
            />
            {/* Isometric Prompt Packet */}
            <polygon
              points="210,82 238,72 266,80 238,90"
              fill="#ffffff"
              stroke="#1f1f23"
              strokeWidth="1.2"
            />
            <polygon
              points="210,82 238,90 238,100 210,92"
              fill="#f4f4f6"
              stroke="#1f1f23"
              strokeWidth="1.2"
            />
            <polygon
              points="238,90 266,80 266,90 238,100"
              fill="#e4e4e7"
              stroke="#1f1f23"
              strokeWidth="1.2"
            />
            {/* Mini lines on packet */}
            <line
              x1="226"
              y1="81"
              x2="244"
              y2="76"
              stroke="#1f1f23"
              strokeWidth="1.1"
            />
          </g>

          {/* =========================================================
              2. CENTER ISOMETRIC 9-LLM CITATION TOWER & RADAR DIAL
              (Inspired directly by Screenshot #2 & #3 machine tower)
              ========================================================= */}
          <g>
            {/* Base Pedestal of Tower */}
            <polygon
              points="364,136 436,110 508,136 436,162"
              fill="#f4f4f6"
              stroke="#1f1f23"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <polygon
              points="364,136 436,162 436,170 364,144"
              fill="#e4e4e7"
              stroke="#1f1f23"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <polygon
              points="436,162 508,136 508,144 436,170"
              fill="#d4d4d8"
              stroke="#1f1f23"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />

            {/* Main Tower Left Face (Facing Conveyor) */}
            <polygon
              points="378,52 436,72 436,156 378,136"
              fill="#ffffff"
              stroke="#1f1f23"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            {/* Main Tower Right Face (With Technical Louver Vents like Screenshot #3) */}
            <polygon
              points="436,72 494,52 494,136 436,156"
              fill="#f0f0f3"
              stroke="#1f1f23"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            {/* Vertical cooling vents on right face */}
            <g stroke="#1f1f23" strokeWidth="1.2" strokeLinecap="round">
              <line x1="452" y1="84" x2="452" y2="126" />
              <line x1="462" y1="80" x2="462" y2="122" />
              <line x1="472" y1="76" x2="472" y2="118" />
              <line x1="482" y1="72" x2="482" y2="114" />
            </g>

            {/* Tower Top Cap */}
            <polygon
              points="372,48 436,26 500,48 436,70"
              fill="#ffffff"
              stroke="#1f1f23"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            {/* Subtle ruled lines on top cap */}
            <line
              x1="412"
              y1="44"
              x2="454"
              y2="58"
              stroke="rgba(0,0,0,0.2)"
              strokeWidth="1"
            />
            <line
              x1="422"
              y1="40"
              x2="464"
              y2="54"
              stroke="rgba(0,0,0,0.2)"
              strokeWidth="1"
            />

            {/* Isometric Glowing Lime Radar Dial on Left Tower Face (like Screenshot #2) */}
            <ellipse
              cx="407"
              cy="92"
              rx="18"
              ry="23"
              transform="skewY(19)"
              fill="url(#radarGlow)"
              stroke="#78a600"
              strokeWidth="1.4"
            />
            {/* Rotating Radar Hand */}
            <g transform="translate(407, 92)">
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="-14"
                stroke="#c2410c"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  from="0 0 0"
                  to="360 0 0"
                  dur="6s"
                  repeatCount="indefinite"
                />
              </line>
              <circle cx="0" cy="0" r="2.2" fill="#1f1f23" />
            </g>

            {/* Isometric Scanner Arm extending over Conveyor */}
            <polygon
              points="356,114 388,102 402,108 370,120"
              fill="#ffffff"
              stroke="#1f1f23"
              strokeWidth="1.2"
            />
            <polygon
              points="356,114 370,120 370,127 356,121"
              fill="#F05A28"
              stroke="#1f1f23"
              strokeWidth="1.2"
            />
          </g>

          {/* =========================================================
              3. RIGHT OUTGOING CONVEYOR BELT (Verified Reddit Citations)
              ========================================================= */}
          <g>
            {/* Top face of outgoing belt */}
            <polygon
              points="446,146 490,130 742,200 698,216"
              fill="#ffffff"
              stroke="#1f1f23"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            {/* Side thickness of outgoing belt */}
            <polygon
              points="446,146 698,216 698,225 446,155"
              fill="#e4e4e7"
              stroke="#1f1f23"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            {/* Outgoing belt end cap */}
            <polygon
              points="698,216 742,200 742,209 698,225"
              fill="#d4d4d8"
              stroke="#1f1f23"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />

            {/* Roller lines on outgoing belt */}
            <g stroke="rgba(0,0,0,0.16)" strokeWidth="1">
              <line x1="482" y1="154" x2="522" y2="139" />
              <line x1="520" y1="165" x2="560" y2="150" />
              <line x1="558" y1="176" x2="598" y2="161" />
              <line x1="596" y1="187" x2="636" y2="172" />
              <line x1="634" y1="198" x2="674" y2="183" />
              <line x1="672" y1="209" x2="712" y2="194" />
            </g>

            {/* Outgoing Stamped Citation Packet A (Acid Lime Top) */}
            <g>
              <polygon
                points="504,138 534,127 564,136 534,147"
                fill="#F05A28"
                stroke="#1f1f23"
                strokeWidth="1.2"
              />
              <polygon
                points="504,138 534,147 534,157 504,148"
                fill="#ffffff"
                stroke="#1f1f23"
                strokeWidth="1.2"
              />
              <polygon
                points="534,147 564,136 564,146 534,157"
                fill="#e4e4e7"
                stroke="#1f1f23"
                strokeWidth="1.2"
              />
            </g>

            {/* Outgoing Stamped Citation Packet B */}
            <g>
              <polygon
                points="584,160 614,149 644,158 614,169"
                fill="#ffffff"
                stroke="#1f1f23"
                strokeWidth="1.2"
              />
              <polygon
                points="584,160 614,169 614,179 584,170"
                fill="#f4f4f6"
                stroke="#1f1f23"
                strokeWidth="1.2"
              />
              <polygon
                points="614,169 644,158 644,168 614,179"
                fill="#e4e4e7"
                stroke="#1f1f23"
                strokeWidth="1.2"
              />
              <line
                x1="602"
                y1="159"
                x2="622"
                y2="153"
                stroke="#78a600"
                strokeWidth="1.5"
              />
            </g>

            {/* Outgoing Stamped Citation Packet C */}
            <g>
              <polygon
                points="658,181 688,170 718,179 688,190"
                fill="#ffffff"
                stroke="#1f1f23"
                strokeWidth="1.2"
              />
              <polygon
                points="658,181 688,190 688,200 658,191"
                fill="#f4f4f6"
                stroke="#1f1f23"
                strokeWidth="1.2"
              />
              <polygon
                points="688,190 718,179 718,189 688,200"
                fill="#e4e4e7"
                stroke="#1f1f23"
                strokeWidth="1.2"
              />
              <line
                x1="676"
                y1="180"
                x2="696"
                y2="174"
                stroke="#1f1f23"
                strokeWidth="1.2"
              />
            </g>
          </g>

          {/* =========================================================
              4. ARCHITECTURAL CALLOUT LEADER LINES & NUMBERED LABELS
              (Inspired by Screenshot #2 'SCHEDULE / JOBS' & Screenshot #5 '1, 2, 3')
              ========================================================= */}
          {/* Callout 1: Left Intake Conveyor */}
          <g>
            <circle cx="204" cy="76" r="2.2" fill="#1f1f23" />
            <polyline
              points="204,76 204,44 128,44"
              fill="none"
              stroke="rgba(0,0,0,0.32)"
              strokeWidth="1"
            />
            <circle cx="52" cy="44" r="9" fill="#111111" />
            <text
              x="52"
              y="47.5"
              textAnchor="middle"
              className="fill-white font-mono text-[10px] font-medium"
            >
              1
            </text>
            <text
              x="68"
              y="42"
              className="fill-[#111111] font-mono text-[10.5px] font-medium tracking-wider"
            >
              BUYER PROMPTS
            </text>
            <text
              x="68"
              y="55"
              className="fill-black/45 font-sans text-[11px]"
            >
              ChatGPT &amp; Perplexity queries
            </text>
          </g>

          {/* Callout 2: Center 9-LLM Citation Tower */}
          <g>
            <circle cx="407" cy="86" r="2.5" fill="#78a600" />
            <polyline
              points="407,86 610,86"
              fill="none"
              stroke="#78a600"
              strokeWidth="1"
            />
            <circle cx="624" cy="86" r="9" fill="#F05A28" />
            <text
              x="624"
              y="89.5"
              textAnchor="middle"
              className="fill-[#111111] font-mono text-[10px] font-medium"
            >
              2
            </text>
            <text
              x="640"
              y="84"
              className="fill-[#111111] font-mono text-[10.5px] font-medium tracking-wider"
            >
              9-LLM CITATION SCANNER
            </text>
            <text
              x="640"
              y="97"
              className="fill-black/45 font-sans text-[11px]"
            >
              Extracts unlocked Reddit threads
            </text>
          </g>

          {/* Callout 3: Outgoing Verified Replies */}
          <g>
            <circle cx="688" cy="180" r="2.2" fill="#1f1f23" />
            <polyline
              points="688,180 688,148 748,148"
              fill="none"
              stroke="rgba(0,0,0,0.32)"
              strokeWidth="1"
            />
            <circle cx="762" cy="148" r="9" fill="#111111" />
            <text
              x="762"
              y="151.5"
              textAnchor="middle"
              className="fill-white font-mono text-[10px] font-medium"
            >
              3
            </text>
            <text
              x="778"
              y="146"
              className="fill-[#111111] font-mono text-[10.5px] font-medium tracking-wider"
            >
              STEALTH REPLIES
            </text>
            <text
              x="778"
              y="159"
              className="fill-black/45 font-sans text-[11px]"
            >
              0% ban risk · Ranked in LLMs
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}
