import { GenderAvatar } from '../types/medibridge';

export const GENDER_AVATAR_OPTIONS: Array<{
  id: GenderAvatar;
  label: string;
  caption: string;
}> = [
  { id: 'female', label: 'Woman', caption: 'Warm floral portrait' },
  { id: 'male', label: 'Man', caption: 'Calm eucalyptus portrait' },
  { id: 'neutral', label: 'Neutral', caption: 'Serene botanical portrait' },
];

interface GenderAvatarIllustrationProps {
  gender: GenderAvatar;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<GenderAvatarIllustrationProps['size']>, string> = {
  xs: 'w-8 h-8',
  sm: 'w-11 h-11',
  md: 'w-16 h-16',
  lg: 'w-20 h-20',
  xl: 'w-24 h-24',
};

export function GenderAvatarIllustration({
  gender,
  size = 'lg',
  className = '',
}: GenderAvatarIllustrationProps) {
  const sizeClass = SIZE_CLASSES[size];

  if (gender === 'male') {
    return (
      <svg
        viewBox="0 0 120 120"
        className={`${sizeClass} shrink-0 ${className}`}
        role="img"
        aria-label="Illustrated portrait drawing"
      >
        <defs>
          <linearGradient id="mb-male-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E1F2FA" />
            <stop offset="100%" stopColor="#D7EFEA" />
          </linearGradient>
        </defs>
        <circle cx="60" cy="60" r="58" fill="url(#mb-male-bg)" />
        {/* Soft eucalyptus accent leaves */}
        <path
          d="M19 82 C16 68, 26 56, 33 65 C30 75, 24 81, 19 82 Z"
          fill="#9ED4C8"
          opacity="0.7"
        />
        <path
          d="M99 42 C105 32, 95 22, 87 29 C89 37, 94 41, 99 42 Z"
          fill="#8EC7D8"
          opacity="0.65"
        />
        {/* Shoulders & sweater */}
        <path
          d="M24 112 C27 89, 42 82, 60 82 C78 82, 93 89, 96 112 Z"
          fill="#2B6F8E"
        />
        <path
          d="M47 83 Q60 92 73 83"
          fill="none"
          stroke="#EAF6FA"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Neck */}
        <rect x="52" y="69" width="16" height="16" rx="7" fill="#E8B899" />
        {/* Ears */}
        <circle cx="37" cy="54" r="5" fill="#E8B899" />
        <circle cx="83" cy="54" r="5" fill="#E8B899" />
        {/* Face */}
        <path
          d="M38 48 C38 33, 82 33, 82 48 C82 65, 73 75, 60 75 C47 75, 38 65, 38 48 Z"
          fill="#F4C9AD"
        />
        {/* Textured short wavy hair */}
        <path
          d="M36 49 C35 30, 48 22, 62 23 C76 23, 85 32, 84 49 C80 40, 72 36, 60 37 C50 38, 41 40, 36 49 Z"
          fill="#3E2E2B"
        />
        <path
          d="M44 33 Q56 26 70 31"
          fill="none"
          stroke="#59433E"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Brows, eyes, gentle blush, warm smile */}
        <path
          d="M46 47 Q50 45 54 47"
          fill="none"
          stroke="#3E2E2B"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M66 47 Q70 45 74 47"
          fill="none"
          stroke="#3E2E2B"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="50" cy="52" r="2.3" fill="#233134" />
        <circle cx="70" cy="52" r="2.3" fill="#233134" />
        <ellipse cx="44" cy="58" rx="4" ry="2.2" fill="#E79C8D" opacity="0.5" />
        <ellipse cx="76" cy="58" rx="4" ry="2.2" fill="#E79C8D" opacity="0.5" />
        <path
          d="M53 62 Q60 67 67 62"
          fill="none"
          stroke="#8D4E42"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (gender === 'neutral') {
    return (
      <svg
        viewBox="0 0 120 120"
        className={`${sizeClass} shrink-0 ${className}`}
        role="img"
        aria-label="Illustrated portrait drawing"
      >
        <defs>
          <linearGradient id="mb-neutral-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EBF5EE" />
            <stop offset="100%" stopColor="#E6EEFA" />
          </linearGradient>
        </defs>
        <circle cx="60" cy="60" r="58" fill="url(#mb-neutral-bg)" />
        {/* Botanical sprigs */}
        <path
          d="M21 44 C18 33, 28 24, 34 33 C32 41, 26 44, 21 44 Z"
          fill="#8ECBA4"
          opacity="0.7"
        />
        <path
          d="M98 83 C103 73, 93 64, 86 71 C88 79, 93 83, 98 83 Z"
          fill="#A9C2EE"
          opacity="0.65"
        />
        {/* Cozy sage cardigan/collar */}
        <path
          d="M25 112 C28 89, 43 82, 60 82 C77 82, 92 89, 95 112 Z"
          fill="#2F7D5E"
        />
        <path
          d="M46 82 L60 93 L74 82"
          fill="none"
          stroke="#EAF7F0"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Neck */}
        <rect x="52" y="69" width="16" height="16" rx="7" fill="#EAC1A4" />
        {/* Tousled medium-short bob hair behind */}
        <path
          d="M34 56 C32 34, 46 22, 60 22 C74 22, 88 34, 86 56 C86 64, 82 69, 77 71 L43 71 C38 69, 34 64, 34 56 Z"
          fill="#6B4C3B"
        />
        {/* Face */}
        <path
          d="M39 49 C39 34, 81 34, 81 49 C81 65, 72 74, 60 74 C48 74, 39 65, 39 49 Z"
          fill="#F5CFB5"
        />
        {/* Soft parted bangs */}
        <path
          d="M38 49 C40 34, 52 29, 60 34 C68 29, 80 34, 82 49 C76 41, 66 39, 60 43 C54 39, 44 41, 38 49 Z"
          fill="#6B4C3B"
        />
        {/* Eyes, rosy cheeks, serene smile */}
        <circle cx="50" cy="52" r="2.3" fill="#233134" />
        <circle cx="70" cy="52" r="2.3" fill="#233134" />
        <ellipse cx="44" cy="58" rx="4.2" ry="2.3" fill="#EA9B94" opacity="0.5" />
        <ellipse cx="76" cy="58" rx="4.2" ry="2.3" fill="#EA9B94" opacity="0.5" />
        <path
          d="M53 62 Q60 67 67 62"
          fill="none"
          stroke="#8D4E42"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // Default: 'female' — warm hand-drawn-style woman illustration with botanical accent
  return (
    <svg
      viewBox="0 0 120 120"
      className={`${sizeClass} shrink-0 ${className}`}
      role="img"
      aria-label="Illustrated portrait drawing"
    >
      <defs>
        <linearGradient id="mb-female-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FCEEF2" />
          <stop offset="100%" stopColor="#E6F5F1" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="58" fill="url(#mb-female-bg)" />
      {/* Botanical leaves */}
      <path
        d="M97 46 C104 36, 95 24, 87 32 C89 40, 93 45, 97 46 Z"
        fill="#8FCDBB"
        opacity="0.72"
      />
      <path
        d="M20 80 C16 69, 25 60, 32 67 C30 75, 25 79, 20 80 Z"
        fill="#F2B6C4"
        opacity="0.65"
      />
      {/* Flowing chestnut hair behind shoulders */}
      <path
        d="M32 58 C30 33, 45 20, 60 20 C75 20, 90 33, 88 58 C88 73, 85 83, 79 87 L41 87 C35 83, 32 73, 32 58 Z"
        fill="#5C3A2E"
      />
      {/* Soft teal blouse */}
      <path
        d="M25 112 C28 90, 43 82, 60 82 C77 82, 92 90, 95 112 Z"
        fill="#0D9488"
      />
      <path
        d="M47 83 Q60 93 73 83"
        fill="none"
        stroke="#E6F7F4"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Neck */}
      <rect x="53" y="69" width="14" height="15" rx="7" fill="#EEC1A3" />
      {/* Face */}
      <path
        d="M40 49 C40 34, 80 34, 80 49 C80 65, 71 74, 60 74 C49 74, 40 65, 40 49 Z"
        fill="#F6D1B8"
      />
      {/* Soft swept waves across forehead */}
      <path
        d="M39 49 C40 32, 54 27, 65 31 C75 33, 81 40, 81 49 C74 41, 66 37, 56 39 C49 40, 43 44, 39 49 Z"
        fill="#5C3A2E"
      />
      <path
        d="M49 34 Q61 29 72 35"
        fill="none"
        stroke="#7A4F40"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Gentle brows, lashes/eyes, blush, warm smile */}
      <path
        d="M46 47 Q50 45 54 47"
        fill="none"
        stroke="#5C3A2E"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M66 47 Q70 45 74 47"
        fill="none"
        stroke="#5C3A2E"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="50" cy="52" r="2.3" fill="#233134" />
      <circle cx="70" cy="52" r="2.3" fill="#233134" />
      <ellipse cx="44" cy="58" rx="4.2" ry="2.3" fill="#EE98A3" opacity="0.55" />
      <ellipse cx="76" cy="58" rx="4.2" ry="2.3" fill="#EE98A3" opacity="0.55" />
      <path
        d="M53 62 Q60 67 67 62"
        fill="none"
        stroke="#9B4D46"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      {/* Tiny hair flower accent */}
      <circle cx="79" cy="40" r="3.4" fill="#F4A4B8" />
      <circle cx="79" cy="40" r="1.4" fill="#FFF7D6" />
    </svg>
  );
}
