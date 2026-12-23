export function Sticker({ id }) {
  return (
    <svg
      className="sticker"
      viewBox="0 0 64 64"
      stroke="#2a2029"
      strokeWidth="2.8"
      strokeLinejoin="round"
      strokeLinecap="round"
      fill="none"
      aria-hidden
    >
      {
        [
          <g key="channel" transform="rotate(-12 32 32)">
            <path
              d="M22 46l-3 9C59 57 61 10 31 10C6 10 1 38 15 48L10 57L24 52"
              fill="#89e6b2"
              stroke="none"
            />
            <path d="M12 45L8 56L21 53A23 23 0 1 0 12 45Z" fill="#82eab3" />
            <path
              fill="#fff"
              strokeWidth="2"
              d="M24 20Q29 19 29 28L26 30Q27 35 34 37L37 34Q48 36 41 43C31 51 9 26 24 20Z"
            />
            <path d="M49 8l1 5m9-1l-4 4" />
          </g>,
          <g key="order" transform="rotate(10 32 32)">
            <rect x="12" y="10" width="39" height="47" rx="7" fill="#ffd482" />
            <rect
              x="17"
              y="16"
              width="29"
              height="35"
              rx="3"
              fill="#fffaf1"
              strokeWidth="2"
            />
            <path fill="#ff89ad" d="M23 16V9H28Q31 1 35 9H40V16Z" />
            <path d="M21 26l3 3 5-6m-8 15 3 3 5-6" stroke="#e75a86" />
            <path d="M34 26h7m-7 12h7" strokeWidth="2.3" />
          </g>,
          <g key="promo" transform="rotate(-13 32 32)">
            <rect x="17" y="33" width="11" height="23" rx="4" fill="#a992f5" />
            <path
              fill="#ff88ad"
              d="M6 27Q6 23 11 23H21L43 11V50L21 39H11Q6 39 6 35Z"
            />
            <path d="M21 23V39M52 20l5-4m-4 14h7m-8 10 5 4" />
            <rect x="39" y="9" width="8" height="43" rx="4" fill="#ffc0d5" />
            <path d="M26 25l7-4" stroke="white" />
          </g>,
          <g key="reviews">
            <path
              d="M25 25H46Q57 25 57 36V54L48 49H28Q19 49 19 40Z"
              fill="#ffe17a"
            />
            <path
              d="M7 23Q7 11 19 11H35Q47 11 47 24V31Q47 42 35 42H19L8 49Z"
              fill="#ffa5c7"
            />
            <path
              d="M27 34C8 23 24 16 27 23C33 16 45 24 27 34Z"
              fill="#fff"
              strokeWidth="2"
            />
          </g>,
          <g key="gallery" transform="rotate(-10 32 32)">
            <path
              d="M10 15H52V51H10Z"
              fill="#ffc6e0"
              transform="rotate(19 32 33)"
            />
            <rect x="8" y="10" width="42" height="42" rx="6" fill="#fff" />
            <rect
              x="13"
              y="15"
              width="32"
              height="28"
              rx="3"
              fill="#abddff"
              strokeWidth="2"
            />
            <circle cx="35" cy="23" r="4" fill="#fff283" strokeWidth="1.8" />
            <path
              d="M13 36L22 26L32 35L37 30L45 38V43H13Z"
              fill="#a7e0ac"
              strokeWidth="2"
            />
          </g>,
          <g key="faq" transform="rotate(9 32 32)">
            <path
              d="M36 52C11 56 1 29 16 15C37-4 65 21 51 43L55 55L42 50Z"
              fill="#c7b4ff"
            />
            <path
              d="M25 23C27 12 48 19 36 30Q32 32 32 35m0 7v.1"
              stroke="#fff"
              strokeWidth="5.6"
            />
            <path d="M9 12v8m-4-4h8" />
          </g>,
        ][id]
      }
    </svg>
  );
}
