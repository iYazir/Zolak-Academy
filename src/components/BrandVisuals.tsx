import React, { useState } from 'react';

interface BrandVisualSpec {
  primary: string;
  secondary: string;
  accent: string;
  brandLabel: string;
  logoKind:
    | 'gemini'
    | 'openai'
    | 'claude'
    | 'perplexity'
    | 'canva'
    | 'adobe'
    | 'autodesk'
    | 'capcut'
    | 'figma'
    | 'cursor'
    | 'github'
    | 'lovable'
    | 'linkedin'
    | 'microsoft'
    | 'netflix'
    | 'spotify'
    | 'youtube'
    | 'vpn'
    | 'cloud'
    | 'edu'
    | 'video'
    | 'pdf'
    | 'game'
    | 'ai';
}

export function getBrandSpec(name: string): BrandVisualSpec {
  const n = (name || '').toLowerCase();

  if (/gemini|google ai|google one|veo|notebooklm/.test(n)) {
    return {
      primary: '#1a56db',
      secondary: '#4f46e5',
      accent: '#93c5fd',
      brandLabel: 'Google Gemini AI',
      logoKind: 'gemini',
    };
  }
  if (/chatgpt|openai|gpt/.test(n)) {
    return {
      primary: '#0d8a6a',
      secondary: '#064e3b',
      accent: '#6ee7b7',
      brandLabel: 'OpenAI ChatGPT',
      logoKind: 'openai',
    };
  }
  if (/claude|anthropic/.test(n)) {
    return {
      primary: '#b85c38',
      secondary: '#7c2d12',
      accent: '#fdba74',
      brandLabel: 'Anthropic Claude',
      logoKind: 'claude',
    };
  }
  if (/perplexity/.test(n)) {
    return {
      primary: '#157482',
      secondary: '#0f172a',
      accent: '#67e8f9',
      brandLabel: 'Perplexity AI',
      logoKind: 'perplexity',
    };
  }
  if (/canva|leonardo/.test(n)) {
    return {
      primary: '#6d28d9',
      secondary: '#0891b2',
      accent: '#c4b5fd',
      brandLabel: 'Canva Pro',
      logoKind: 'canva',
    };
  }
  if (/adobe|photoshop|illustrator|premiere|firefly|behance/.test(n)) {
    return {
      primary: '#dc2626',
      secondary: '#7f1d1d',
      accent: '#fca5a5',
      brandLabel: 'Adobe Creative',
      logoKind: 'adobe',
    };
  }
  if (/autodesk|autocad|revit|3ds/.test(n)) {
    return {
      primary: '#0284c7',
      secondary: '#0f172a',
      accent: '#7dd3fc',
      brandLabel: 'Autodesk Official',
      logoKind: 'autodesk',
    };
  }
  if (/capcut/.test(n)) {
    return {
      primary: '#111827',
      secondary: '#0f766e',
      accent: '#5eead4',
      brandLabel: 'CapCut Pro',
      logoKind: 'capcut',
    };
  }
  if (/figma|framer/.test(n)) {
    return {
      primary: '#7c3aed',
      secondary: '#db2777',
      accent: '#f472b6',
      brandLabel: 'Figma Design',
      logoKind: 'figma',
    };
  }
  if (/cursor|windsurf|replit|bolt|v0|jetbrains/.test(n)) {
    return {
      primary: '#18181b',
      secondary: '#27272a',
      accent: '#38bdf8',
      brandLabel: 'AI Code Editor',
      logoKind: 'cursor',
    };
  }
  if (/github|copilot|gitlab/.test(n)) {
    return {
      primary: '#1e293b',
      secondary: '#0f172a',
      accent: '#a78bfa',
      brandLabel: 'GitHub Pro',
      logoKind: 'github',
    };
  }
  if (/lovable/.test(n)) {
    return {
      primary: '#db2777',
      secondary: '#4f46e5',
      accent: '#fbcfe8',
      brandLabel: 'Lovable AI Dev',
      logoKind: 'lovable',
    };
  }
  if (/linkedin|navigator/.test(n)) {
    return {
      primary: '#0a66c2',
      secondary: '#004182',
      accent: '#93c5fd',
      brandLabel: 'LinkedIn Premium',
      logoKind: 'linkedin',
    };
  }
  if (/microsoft|office|windows|365|azure/.test(n)) {
    return {
      primary: '#0067b8',
      secondary: '#1e3a8a',
      accent: '#7dd3fc',
      brandLabel: 'Microsoft 365',
      logoKind: 'microsoft',
    };
  }
  if (/netflix|shahid|osn|disney|iptv|crunchyroll/.test(n)) {
    return {
      primary: '#b91c1c',
      secondary: '#111827',
      accent: '#f87171',
      brandLabel: 'Streaming HD',
      logoKind: 'netflix',
    };
  }
  if (/spotify|anghami|apple music|elevenlabs|suno/.test(n)) {
    return {
      primary: '#15803d',
      secondary: '#064e3b',
      accent: '#86efac',
      brandLabel: 'Audio & Voice',
      logoKind: 'spotify',
    };
  }
  if (/youtube/.test(n)) {
    return {
      primary: '#dc2626',
      secondary: '#450a0a',
      accent: '#fca5a5',
      brandLabel: 'YouTube Premium',
      logoKind: 'youtube',
    };
  }
  if (/vpn|kaspersky|bitwarden|1password|nord|expressvpn|adguard|security/.test(n)) {
    return {
      primary: '#1d4ed8',
      secondary: '#0f172a',
      accent: '#60a5fa',
      brandLabel: 'Cyber Security',
      logoKind: 'vpn',
    };
  }
  if (/supabase|railway|hostinger|cloudflare|cpanel|vercel|digitalocean|posthog|make|n8n|zapier/.test(n)) {
    return {
      primary: '#047857',
      secondary: '#0f172a',
      accent: '#34d399',
      brandLabel: 'Cloud & Automation',
      logoKind: 'cloud',
    };
  }
  if (/coursera|udemy|duolingo|edx|skillshare|turnitin|grammarly|quillbot/.test(n)) {
    return {
      primary: '#1d4ed8',
      secondary: '#1e3a8a',
      accent: '#93c5fd',
      brandLabel: 'Education & Research',
      logoKind: 'edu',
    };
  }
  if (/runway|higgsfield|dellalux|midjourney|kling|pika|heygen|veed|invideo|freepik|envato/.test(n)) {
    return {
      primary: '#4338ca',
      secondary: '#1e1b4b',
      accent: '#a5b4fc',
      brandLabel: 'AI Studio & Media',
      logoKind: 'video',
    };
  }
  if (/pdf|notion|zoom|miro|slack|trello|airtable|tradingview/.test(n)) {
    return {
      primary: '#be123c',
      secondary: '#4c0519',
      accent: '#fda4af',
      brandLabel: 'Productivity Pro',
      logoKind: 'pdf',
    };
  }
  if (/xbox|playstation|psn|steam|discord|pubg|valorant|game/.test(n)) {
    return {
      primary: '#1e40af',
      secondary: '#090d16',
      accent: '#60a5fa',
      brandLabel: 'Gaming & Cards',
      logoKind: 'game',
    };
  }

  return {
    primary: '#1f6a65',
    secondary: '#0e2233',
    accent: '#6cc2bb',
    brandLabel: 'Zolak Verified',
    logoKind: 'ai',
  };
}

export function getBrandColor(name: string): string {
  return getBrandSpec(name).primary;
}

function wrapProductTitle(title: string, maxChars = 18, maxLines = 2): string[] {
  const words = title.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  if (lines.length > maxLines) {
    const sliced = lines.slice(0, maxLines);
    sliced[maxLines - 1] = `${sliced[maxLines - 1].slice(0, maxChars - 1)}…`;
    return sliced;
  }
  return lines;
}

export function ZolakLogo({ size = 38 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-label="زولك | Zolak"
      role="img"
      style={{ flexShrink: 0 }}
    >
      <defs>
        <linearGradient id="zolak-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2f7d78" />
          <stop offset="1" stopColor="#0e2233" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#zolak-grad)" />
      <path
        d="M18 20H46L24 44H46"
        stroke="#ffffff"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <circle cx="46" cy="20" r="4" fill="#c8a24a" />
    </svg>
  );
}

function renderBrandLogoGlyph(kind: BrandVisualSpec['logoKind'], accent: string) {
  switch (kind) {
    case 'gemini':
      return (
        <g transform="translate(86, 86)">
          <path
            d="M0 -42 C10 -12 12 -10 42 0 C12 10 10 12 0 42 C-10 12 -12 10 -42 0 C-12 -10 -10 -12 0 -42 Z"
            fill="#ffffff"
          />
          <circle cx="28" cy="-28" r="7" fill={accent} />
        </g>
      );
    case 'openai':
      return (
        <g transform="translate(86, 86)" stroke="#ffffff" strokeWidth="5.5" fill="none">
          <circle cx="0" cy="0" r="28" />
          <circle cx="0" cy="0" r="10" fill={accent} stroke="none" />
          <line x1="0" y1="-28" x2="24" y2="-14" />
          <line x1="24" y1="-14" x2="24" y2="14" />
          <line x1="24" y1="14" x2="0" y2="28" />
          <line x1="0" y1="28" x2="-24" y2="14" />
          <line x1="-24" y1="14" x2="-24" y2="-14" />
        </g>
      );
    case 'canva':
      return (
        <g transform="translate(86, 86)">
          <circle cx="0" cy="0" r="34" fill="#ffffff" fillOpacity="0.18" />
          <text
            x="0"
            y="14"
            textAnchor="middle"
            fill="#ffffff"
            fontFamily="Georgia, serif"
            fontStyle="italic"
            fontWeight="900"
            fontSize="46"
          >
            C
          </text>
        </g>
      );
    case 'linkedin':
      return (
        <g transform="translate(86, 86)">
          <rect x="-30" y="-30" width="60" height="60" rx="12" fill="#ffffff" />
          <text
            x="0"
            y="14"
            textAnchor="middle"
            fill="#0a66c2"
            fontFamily="'Plus Jakarta Sans', sans-serif"
            fontWeight="900"
            fontSize="38"
          >
            in
          </text>
        </g>
      );
    case 'adobe':
    case 'autodesk':
      return (
        <g transform="translate(86, 86)">
          <path
            d="M0 -30 L28 28 H12 L6 14 H-10 L-16 28 H-28 L0 -30 Z"
            fill="#ffffff"
          />
        </g>
      );
    case 'capcut':
      return (
        <g transform="translate(86, 86)" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" fill="none">
          <path d="M-24 -18 L24 18 M-24 18 L24 -18" />
          <rect x="-32" y="-24" width="16" height="48" rx="4" />
        </g>
      );
    case 'cursor':
    case 'github':
      return (
        <g transform="translate(86, 86)" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <polyline points="-18,-16 -32,0 -18,16" />
          <polyline points="18,-16 32,0 18,16" />
          <line x1="6" y1="-22" x2="-6" y2="22" stroke={accent} />
        </g>
      );
    case 'lovable':
      return (
        <g transform="translate(86, 86)">
          <path
            d="M0 26 C-32 6 -34 -22 -14 -26 C-4 -28 0 -18 0 -14 C0 -18 4 -28 14 -26 C34 -22 32 6 0 26 Z"
            fill="#ffffff"
          />
        </g>
      );
    case 'microsoft':
      return (
        <g transform="translate(86, 86)">
          <rect x="-26" y="-26" width="23" height="23" rx="3" fill="#f25022" />
          <rect x="3" y="-26" width="23" height="23" rx="3" fill="#7fba00" />
          <rect x="-26" y="3" width="23" height="23" rx="3" fill="#00a4ef" />
          <rect x="3" y="3" width="23" height="23" rx="3" fill="#ffb900" />
        </g>
      );
    case 'netflix':
    case 'youtube':
    case 'video':
      return (
        <g transform="translate(86, 86)">
          <rect x="-32" y="-24" width="64" height="48" rx="12" fill="#ffffff" />
          <polygon points="-8,-12 16,0 -8,12" fill="#dc2626" />
        </g>
      );
    case 'spotify':
      return (
        <g transform="translate(86, 86)" stroke="#ffffff" strokeWidth="5.5" strokeLinecap="round" fill="none">
          <path d="M-22 -10 Q0 -20 22 -8" />
          <path d="M-18 2 Q0 -6 18 4" />
          <path d="M-13 14 Q0 8 13 15" />
        </g>
      );
    case 'vpn':
      return (
        <g transform="translate(86, 86)" fill="none" stroke="#ffffff" strokeWidth="5.5">
          <path d="M0 -30 L26 -18 V4 C26 20 0 32 0 32 C0 32 -26 20 -26 4 V-18 L0 -30 Z" fill="#ffffff" fillOpacity="0.16" />
          <polyline points="-10,2 -2,10 12,-6" stroke={accent} strokeWidth="6" strokeLinecap="round" />
        </g>
      );
    default:
      return (
        <g transform="translate(86, 86)">
          <path
            d="M0 -34 L9 -9 L34 0 L9 9 L0 34 L-9 9 L-34 0 L-9 -9 Z"
            fill="#ffffff"
          />
          <circle cx="22" cy="-22" r="6" fill={accent} />
        </g>
      );
  }
}

export function ProductCoverArt({
  name,
  product,
}: {
  name?: string;
  product?: { name: string };
}) {
  const cleanName = String(name || product?.name || 'زولك').trim();
  const spec = getBrandSpec(cleanName);
  const lines = wrapProductTitle(cleanName, 19, 2);
  const gradId = `zk-grad-${cleanName.replace(/[^a-zA-Z0-9]/g, '').slice(0, 12) || 'def'}`;

  return (
    <svg
      viewBox="0 0 800 550"
      width="100%"
      height="100%"
      role="img"
      aria-label={cleanName}
      preserveAspectRatio="xMidYMid slice"
      style={{ display: 'block' }}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={spec.primary} />
          <stop offset="100%" stopColor={spec.secondary} />
        </linearGradient>
      </defs>

      {/* Rich Background */}
      <rect width="800" height="550" fill={`url(#${gradId})`} />

      {/* Decorative Geometric Accents */}
      <circle cx="710" cy="90" r="190" fill={spec.accent} fillOpacity="0.14" />
      <circle cx="660" cy="480" r="160" fill="#ffffff" fillOpacity="0.06" />
      <path
        d="M 480 0 L 800 0 L 800 320 Z"
        fill="#ffffff"
        fillOpacity="0.04"
      />

      {/* Official Brand Logo Box (Top Left) */}
      <rect
        x="38"
        y="38"
        width="96"
        height="96"
        rx="24"
        fill="#ffffff"
        fillOpacity="0.16"
        stroke="#ffffff"
        strokeOpacity="0.32"
        strokeWidth="2"
      />
      {renderBrandLogoGlyph(spec.logoKind, spec.accent)}

      {/* Brand Category Pill (Top Right) */}
      <rect
        x="500"
        y="46"
        width="262"
        height="52"
        rx="26"
        fill="#000000"
        fillOpacity="0.28"
      />
      <text
        x="631"
        y="79"
        textAnchor="middle"
        fill="#ffffff"
        fontFamily="'Plus Jakarta Sans', 'Alexandria', sans-serif"
        fontSize="22"
        fontWeight="800"
      >
        {spec.brandLabel}
      </text>

      {/* Product Title */}
      {lines.map((line, index) => (
        <text
          key={index}
          x="44"
          y={240 + index * 68}
          textAnchor="start"
          direction="ltr"
          fill="#ffffff"
          fontFamily="'Plus Jakarta Sans', 'Alexandria', 'IBM Plex Sans Arabic', sans-serif"
          fontSize={lines.length > 1 ? '54' : '60'}
          fontWeight="800"
          letterSpacing="-0.5"
        >
          {line}
        </text>
      ))}

      {/* Bottom-Center Zolak Sudan Pill (leaves both bottom-left and bottom-right clear for badges) */}
      <rect
        x="220"
        y="448"
        width="360"
        height="60"
        rx="30"
        fill="#000000"
        fillOpacity="0.32"
      />
      <circle cx="256" cy="478" r="9" fill="#34d399" />
      <text
        x="412"
        y="486"
        textAnchor="middle"
        fill="#ffffff"
        fillOpacity="0.96"
        fontFamily="'Plus Jakarta Sans', 'IBM Plex Sans Arabic', sans-serif"
        fontSize="22"
        fontWeight="800"
      >
        ZOLAK · زولك · بنكك
      </text>
    </svg>
  );
}

export function ProductThumbnail({
  name,
  imageUrl,
  product,
  size,
  priority = false,
}: {
  name?: string;
  imageUrl?: string;
  product?: { name: string; imageUrl?: string };
  size?: number;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const resolvedName = name || product?.name || 'زولك';
  const resolvedUrl = imageUrl ?? product?.imageUrl;

  if (size) {
    const spec = getBrandSpec(resolvedName);
    return (
      <div
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: '10px',
          background: `linear-gradient(135deg, ${spec.primary} 0%, ${spec.secondary} 100%)`,
          display: 'grid',
          placeItems: 'center',
          flexShrink: 0,
          overflow: 'hidden',
        }}
      >
        <svg viewBox="0 0 172 172" width={size} height={size}>
          {renderBrandLogoGlyph(spec.logoKind, spec.accent)}
        </svg>
      </div>
    );
  }

  if (!resolvedUrl || failed || resolvedUrl.includes('supabase.co')) {
    return <ProductCoverArt name={resolvedName} />;
  }

  return (
    <img
      src={resolvedUrl}
      alt={resolvedName}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}

/**
 * Small Visual Graphic of the Process to Request a Service, Add to Basket, and Receive Immediate Code/Access
 */
export function ServiceRequestProcessGraphic({
  activeStep = 1,
  compact = false,
}: {
  activeStep?: 1 | 2 | 3 | 4;
  compact?: boolean;
}) {
  const steps = [
    {
      num: 1,
      title: 'طلب وإضافة للسلة',
      sub: 'اختر الخدمة وأضفها للسلة',
      iconPath: (
        <path
          d="M3 4h2l2.4 10.5a1.5 1.5 0 0 0 1.5 1.2h7.6a1.5 1.5 0 0 0 1.4-1.1L20 7H6.2M9 19.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm8 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ),
    },
    {
      num: 2,
      title: 'تأكيد البريد بالسلة',
      sub: 'حدد بريد استلام الكود',
      iconPath: (
        <path
          d="M4 6h16a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 18H4a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 4 6Zm0 1.5 8 5.5 8-5.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ),
    },
    {
      num: 3,
      title: 'تحويل وإشعار بنكك',
      sub: 'ادفع بالجنيه وارفع الإشعار',
      iconPath: (
        <path
          d="M12 3v12m0-12L8 7m4-4 4 4M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ),
    },
    {
      num: 4,
      title: 'كود / دخول فوري ⚡',
      sub: 'يظهر الكود والوصول فوراً',
      iconPath: (
        <path
          d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ),
    },
  ];

  return (
    <div
      role="region"
      aria-label="مخطط خطوات طلب الخدمة واستلام الكود الفوري"
      style={{
        padding: compact ? '12px 14px' : '16px 18px',
        borderRadius: '16px',
        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(37, 99, 235, 0.06) 100%)',
        border: '1.5px solid rgba(16, 185, 129, 0.28)',
        marginTop: compact ? '10px' : '14px',
        marginBottom: compact ? '10px' : '14px',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          marginBottom: compact ? '10px' : '12px',
          flexWrap: 'wrap',
        }}
      >
        <div
          style={{
            fontSize: compact ? '12px' : '13px',
            fontWeight: 900,
            color: 'var(--brand-ink)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <span
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '999px',
              background: '#10b981',
              display: 'inline-block',
            }}
          />
          <span>مسار طلب الخدمة واستلام الكود أو الدخول الفوري</span>
        </div>
        <span
          style={{
            fontSize: '11px',
            fontWeight: 800,
            padding: '2px 8px',
            borderRadius: '999px',
            background: '#10b981',
            color: '#fff',
          }}
        >
          شرط الخدمة: كود / دخول فوري 100%
        </span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: compact ? '6px' : '8px',
          position: 'relative',
        }}
      >
        {steps.map((s) => {
          const isDone = s.num < activeStep;
          const isCurrent = s.num === activeStep;
          return (
            <div
              key={s.num}
              style={{
                padding: compact ? '8px 6px' : '10px 8px',
                borderRadius: '12px',
                background: isCurrent
                  ? 'var(--surface)'
                  : isDone
                  ? 'rgba(16, 185, 129, 0.12)'
                  : 'rgba(255, 255, 255, 0.5)',
                border: isCurrent
                  ? '1.5px solid #10b981'
                  : isDone
                  ? '1px solid rgba(16, 185, 129, 0.4)'
                  : '1px solid var(--line)',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '4px',
                boxShadow: isCurrent ? '0 6px 16px rgba(16, 185, 129, 0.14)' : 'none',
              }}
            >
              <div
                style={{
                  width: compact ? '28px' : '32px',
                  height: compact ? '28px' : '32px',
                  borderRadius: '999px',
                  background: isCurrent || isDone ? '#10b981' : 'var(--line-soft)',
                  color: isCurrent || isDone ? '#ffffff' : 'var(--muted)',
                  display: 'grid',
                  placeItems: 'center',
                  fontWeight: 900,
                  fontSize: '12px',
                }}
              >
                <svg viewBox="0 0 24 24" width={compact ? 15 : 17} height={compact ? 15 : 17}>
                  {s.iconPath}
                </svg>
              </div>
              <div
                style={{
                  fontSize: compact ? '11px' : '11.5px',
                  fontWeight: 800,
                  color: isCurrent || isDone ? 'var(--ink)' : 'var(--muted)',
                  lineHeight: 1.3,
                }}
              >
                {s.num}. {s.title}
              </div>
              {!compact && (
                <div
                  style={{
                    fontSize: '10px',
                    color: 'var(--muted)',
                    lineHeight: 1.3,
                  }}
                >
                  {s.sub}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
