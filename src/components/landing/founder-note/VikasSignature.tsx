export function VikasSignature() {
  return (
    <svg
      viewBox="0 0 248 54"
      fill="none"
      className="h-[40px] w-auto text-[#141416]"
      aria-label="Vikas Yadav signature"
      role="img"
    >
      {/* Natural forward-slanted, bolder ink signature */}
      <g transform="translate(8, 0) skewX(-13)">
        {/* Flowing hand-drawn calligraphic "Vikas" */}
        <path
          d="M8 15 C13 28, 17 38, 20 40 C24 31, 31 16, 39 9"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M42 26 C41 31, 40 35, 43 35 C46 35, 49 27, 52 17 C50 26, 49 34, 49 36 M57 25 C53 28, 51 30, 50 31 C53 31, 56 34, 59 36 C63 36, 67 28, 70 27 C67 27, 64 31, 65 34 C66 36, 70 34, 73 29 C72 33, 73 36, 76 35 C79 34, 83 28, 86 27 C84 28, 84 30, 86 32 C88 34, 84 37, 80 36"
          stroke="currentColor"
          strokeWidth="2.0"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Dot over i */}
        <circle cx="43.5" cy="19.5" r="1.45" fill="currentColor" />

        {/* Flowing hand-drawn calligraphic "Yadav" */}
        <path
          d="M105 14 C107 22, 110 27, 114 26 C118 25, 121 19, 124 13 C120 25, 116 37, 111 45 C109 48, 105 47, 107 43 C110 38, 118 33, 125 30"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M133 27 C129 27, 126 31, 127 34 C128 36, 132 34, 135 29 C134 33, 135 35, 138 35 C142 34, 146 28, 149 27 C145 27, 142 31, 143 34 C144 36, 148 33, 151 27 C153 22, 155 15, 156 12 C154 21, 151 31, 152 35 C154 36, 158 32, 161 28 C158 28, 156 31, 157 34 C158 36, 162 34, 165 29 C164 33, 166 35, 169 34 C172 32, 174 27, 176 26 C177 30, 179 34, 181 35 C184 32, 187 27, 190 25"
          stroke="currentColor"
          strokeWidth="2.0"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Subtle pen underline flourish */}
        <path
          d="M22 43 C66 40, 126 39, 182 41"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeOpacity="0.38"
          strokeLinecap="round"
        />
      </g>

      {/* Minimal hand-drawn ink smile mark (no emoji, pure pen stroke) */}
      <g transform="translate(212, 17)" stroke="currentColor" strokeLinecap="round">
        <circle cx="5.5" cy="6" r="1.35" fill="currentColor" stroke="none" />
        <circle cx="14.5" cy="5.5" r="1.35" fill="currentColor" stroke="none" />
        <path
          d="M3.5 12 C6.5 16.5, 13.5 16.5, 17 11.5"
          strokeWidth="1.8"
        />
      </g>
    </svg>
  );
}
