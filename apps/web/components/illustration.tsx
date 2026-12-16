// Original layered landscape. Reuse SVG symbols for the arcade and olive branches.
export function Illustration() {
  return (
    <svg viewBox="0 0 580 540" className="scene" aria-hidden="true">
      <defs>
        <linearGradient id="dawn" x2="0" y2="1">
          <stop stopColor="#96c6b7" />
          <stop offset=".59" stopColor="#ffebbd" />
          <stop offset="1" stopColor="#efa563" />
        </linearGradient>
        <linearGradient id="dome">
          <stop stopColor="#075951" />
          <stop offset=".55" stopColor="#2e907d" />
          <stop offset="1" stopColor="#8dc3a0" />
        </linearGradient>
        <path id="arch" d="M65 467V230Q65 78 290 14Q515 78 515 230V467Z" />
        <clipPath id="frame">
          <use href="#arch" />
        </clipPath>
        <g id="tower">
          <path fill="#f5d99f" d="M-12 0L-9 -157L0 -190L9 -157L12 0Z" />
          <path d="M-12 0L-9 -157L1 -160V0" fill="#b98e60" />
          <path d="M-10 -157L0 -196L10 -157Z" fill="#16514b" />
          <path
            stroke="#75583a"
            strokeWidth="4"
            d="M-14 -123H14M-13 -116H13M-11 -155H11"
          />
          <path stroke="#704b31" d="M0 -209V-187" />
          <circle cy="-202" r="3" fill="#b68944" />
        </g>
        <g id="window">
          <path d="M0 0V-31Q0 -44 12 -50Q24 -44 24 -31V0Z" fill="#7a5438" />
          <path d="M5 0V-29Q5 -42 14 -46Q24 -40 24 -29V0" fill="#174e49" />
        </g>
        <g id="sprig">
          <path
            d="M0 0Q-40 -99 -15 -216"
            stroke="#a68743"
            strokeWidth="3"
            fill="none"
          />
          {Array.from({ length: 6 }, (_, i) => (
            <g
              key={i}
              transform={
                "translate(" +
                (-12 - i * 6 + i * i * 0.7) +
                " " +
                (-32 - i * 30) +
                ") scale(" +
                (1 - i * 0.085) +
                ")"
              }
            >
              <path d="M0 0Q-44 -4 -56 -52Q-8 -42 0 0" fill="#116459" />
              <path d="M0 -9Q5 -58 42 -69Q37 -25 0 -9" fill="#498571" />
              <path
                d="M-1 0L-41 -37M1 -10L29 -50"
                stroke="#c9aa63"
                fill="none"
              />
            </g>
          ))}
        </g>
      </defs>
      <use
        href="#arch"
        fill="none"
        stroke="#c7a25c"
        strokeWidth="2"
        transform="translate(-12 -7) scale(1.042 1.025)"
      />
      <g clipPath="url(#frame)">
        <rect width="580" height="480" fill="url(#dawn)" />
        <circle cx="363" cy="165" r="62" fill="#fff3c9" />
        {[78, 92, 106].map((r) => (
          <circle
            key={r}
            cx="363"
            cy="165"
            r={r}
            fill="none"
            stroke="#fff5cf"
            opacity=".56"
          />
        ))}
        <path
          d="M91 155h193m-68 32h85m75 18h133M69 212h122"
          stroke="#fff7dc"
          strokeWidth="3"
          opacity=".7"
        />
        <path
          fill="#a3b197"
          d="M0 240L124 205L221 270L315 240L381 254L535 178L580 443H0Z"
        />
        <path fill="#659a8d" d="M0 257L136 230L314 301L517 226L580 443H0Z" />
        <path fill="#356e64" d="M0 231Q149 328 315 312T600 219V482H0Z" />
        <g fill="none" stroke="#244e48" strokeWidth="2">
          <path d="M175 110q9 -2 16 6q4 -11 15 -13M210 127q9 -1 13 5q4 -9 12 -11M413 143q7 -1 11 4q1 -6 9 -9" />
        </g>
        <use href="#tower" transform="translate(160 337) scale(.89)" />
        <use href="#tower" transform="translate(442 343) scale(.7)" />
        <path fill="#f6d8a0" d="M112 357V296H468V357Z" />
        {[201, 381, 125, 455].map((x) => (
          <path
            key={x}
            d="M-41 0Q-45 -33 0 -55Q45 -33 41 0Z"
            transform={"translate(" + x + " 297)"}
            fill="url(#dome)"
          />
        ))}
        <path d="M207 347V260H373V347" fill="#ffdf9e" />
        <path d="M207 347V260H279V347" fill="#d39b5f" />
        <path d="M290 162V119" stroke="#a17837" strokeWidth="3" />
        <path
          d="M299 131A12 12 0 1 1 284 113A11 11 0 0 0 299 131"
          fill="#986c2c"
        />
        <path
          fill="url(#dome)"
          d="M201 258C183 207 253 185 290 145C327 185 397 207 379 258Z"
        />
        {[-72, -46, -20, 10, 38, 65].map((n) => (
          <path
            key={n}
            d={"M290 147Q" + (290 + n * 1.3) + " 219 " + (290 + n) + " 257"}
            stroke="#c3d198"
            opacity=".54"
            fill="none"
          />
        ))}
        <path
          d="M197 258H383M206 266H373M109 300H473"
          stroke="#bf8c47"
          strokeWidth="6"
        />
        {Array.from({ length: 10 }, (_, i) => (
          <use key={i} href="#window" x={115 + i * 36} y={355} />
        ))}
        <path
          d="M40 327Q133 296 222 359Q427 323 531 308V481H40"
          fill="#0c5049"
        />
        <path
          d="M32 351Q167 370 266 396Q403 338 545 369V481H30"
          fill="#073833"
        />
      </g>
      <use
        href="#sprig"
        transform="translate(138 469) rotate(-15) scale(.86)"
      />
      <use
        href="#sprig"
        transform="translate(448 458) scale(-.88 .88) rotate(-15)"
      />
      <use
        href="#sprig"
        transform="translate(138 485) rotate(-52) scale(.57)"
      />
      <use
        href="#sprig"
        transform="translate(442 485) scale(-.57 .57) rotate(-52)"
      />
      <ellipse
        cx="290"
        cy="488"
        rx="207"
        ry="17"
        fill="#062d26"
        opacity=".13"
      />
      <path
        fill="#794022"
        d="M131 386L400 496H434L152 371ZM449 386L180 496H146L428 371Z"
      />
      <path
        fill="#c47e3b"
        d="M131 386L400 496L393 479L135 372ZM449 386L180 496L187 479L445 372Z"
      />
      {[1, -1].map((n) => (
        <g key={n} transform={"translate(290 0) scale(" + n + " 1)"}>
          <path
            d="M0 442L174 377L157 316L0 366Z"
            fill="#082f2a"
            stroke="#d6ad54"
            strokeWidth="5"
          />
          <path
            d="M0 433Q66 384 163 370L144 306Q47 309 0 363Z"
            fill="#e7c581"
          />
          <path
            d="M0 419Q57 370 160 364L143 297Q52 299 0 359Z"
            fill="#fff7d9"
          />
          <path
            d="M0 425Q60 374 160 367M0 430Q63 380 160 370"
            fill="none"
            stroke="#a68147"
          />
          {[0, 1, 2, 3, 4].map((i) => (
            <path
              key={i}
              d={
                "M18 " +
                (355 + i * 9) +
                " Q68 " +
                (318 + i * 10) +
                " 132 " +
                (313 + i * 10)
              }
              stroke="#bd9959"
              fill="none"
              strokeWidth="2"
              opacity=".55"
            />
          ))}
        </g>
      ))}
      <path d="M290 361V419L269 462L265 449L251 454L278 402Z" fill="#bf6b40" />
    </svg>
  );
}
