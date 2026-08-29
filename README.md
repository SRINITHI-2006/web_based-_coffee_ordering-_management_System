<svg width="360" height="320" viewBox="0 0 360 320" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="cupBody" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#8B5E3C"/>
      <stop offset="100%" stop-color="#6F4518"/>
    </linearGradient>
    <linearGradient id="coffeeTop" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#4A2C17"/>
      <stop offset="100%" stop-color="#3B2210"/>
    </linearGradient>
    <linearGradient id="saucer" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#D9B48F"/>
      <stop offset="100%" stop-color="#C79A6E"/>
    </linearGradient>
  </defs>

  <!-- Steam -->
  <g stroke="#B0B0B0" stroke-width="6" stroke-linecap="round" fill="none" opacity="0.75">
    <path d="M140,70 C130,55 150,45 140,30 C130,15 150,5 145,-5" />
    <path d="M180,70 C170,55 190,45 180,30 C170,15 190,5 185,-5" />
    <path d="M220,70 C210,55 230,45 220,30 C210,15 230,5 225,-5" />
  </g>

  <!-- Saucer -->
  <ellipse cx="180" cy="270" rx="130" ry="22" fill="url(#saucer)" stroke="#A97C50" stroke-width="3"/>

  <!-- Cup handle -->
  <path d="M290,140 C340,140 340,210 290,210" fill="none" stroke="url(#cupBody)" stroke-width="18" stroke-linecap="round"/>

  <!-- Cup body -->
  <path d="M75,90 L285,90 L265,225 C263,245 245,255 220,255 L140,255 C115,255 97,245 95,225 Z"
        fill="url(#cupBody)" stroke="#5A3814" stroke-width="4"/>

  <!-- Coffee surface -->
  <ellipse cx="180" cy="95" rx="105" ry="16" fill="url(#coffeeTop)"/>

  <!-- Cup rim highlight -->
  <ellipse cx="180" cy="95" rx="105" ry="16" fill="none" stroke="#A97C50" stroke-width="4"/>

  <!-- BrewHub text on cup -->
  <text x="180" y="185" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif"
        font-size="30" font-weight="bold" fill="#F4E3C1">BrewHub</text>
  <text x="180" y="208" text-anchor="middle" font-family="Georgia, serif"
        font-size="13" letter-spacing="3" fill="#E7C79A">ORDER · BREW · ENJOY</text>

  <!-- Coffee bean accents -->
  <g fill="#3B2210">
    <ellipse cx="130" cy="230" rx="8" ry="12" transform="rotate(-20 130 230)"/>
    <path d="M130,222 Q130,230 130,238" stroke="#F4E3C1" stroke-width="1.5" fill="none"/>
    <ellipse cx="230" cy="230" rx="8" ry="12" transform="rotate(20 230 230)"/>
    <path d="M230,222 Q230,230 230,238" stroke="#F4E3C1" stroke-width="1.5" fill="none"/>
  </g>
</svg>
