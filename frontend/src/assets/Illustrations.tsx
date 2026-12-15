import React from 'react';

interface Props {
  assetId: string;
  className?: string;
}

/**
 * Self-contained, sensory-friendly SVG illustration library.
 * Zero external CDN dependencies so offline mode works 100% reliably.
 */
export const ActivityIllustration: React.FC<Props> = ({ assetId, className = 'w-24 h-24' }) => {
  switch (assetId) {
    case 'face_happy':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <circle cx="60" cy="60" r="52" fill="#FEF08A" stroke="#CA8A04" strokeWidth="4" />
          <circle cx="42" cy="48" r="6" fill="#1E293B" />
          <circle cx="78" cy="48" r="6" fill="#1E293B" />
          <circle cx="34" cy="64" r="7" fill="#FCA5A5" opacity="0.7" />
          <circle cx="86" cy="64" r="7" fill="#FCA5A5" opacity="0.7" />
          <path d="M36 68 Q60 92 84 68" fill="none" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );

    case 'face_sad':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <circle cx="60" cy="60" r="52" fill="#DBEAFE" stroke="#2563EB" strokeWidth="4" />
          <circle cx="42" cy="50" r="5.5" fill="#1E293B" />
          <circle cx="78" cy="50" r="5.5" fill="#1E293B" />
          <path d="M34 40 Q42 44 48 42" fill="none" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M72 42 Q78 44 86 40" fill="none" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M38 82 Q60 64 82 82" fill="none" stroke="#1E293B" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M84 56 Q88 64 84 68 Q80 64 84 56 Z" fill="#60A5FA" />
        </svg>
      );

    case 'face_angry':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <circle cx="60" cy="60" r="52" fill="#FECACA" stroke="#DC2626" strokeWidth="4" />
          <path d="M33 41 L50 48" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M87 41 L70 48" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="43" cy="54" r="5.5" fill="#1E293B" />
          <circle cx="77" cy="54" r="5.5" fill="#1E293B" />
          <path d="M40 80 Q60 70 80 80" fill="none" stroke="#1E293B" strokeWidth="5.5" strokeLinecap="round" />
        </svg>
      );

    case 'face_surprised':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <circle cx="60" cy="60" r="52" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="4" />
          <path d="M35 38 Q42 32 49 38" fill="none" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M71 38 Q78 32 85 38" fill="none" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="42" cy="50" r="6.5" fill="#1E293B" />
          <circle cx="78" cy="50" r="6.5" fill="#1E293B" />
          <ellipse cx="60" cy="79" rx="10" ry="13" fill="#1E293B" />
        </svg>
      );

    case 'face_fear':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <circle cx="60" cy="60" r="52" fill="#E0E7FF" stroke="#4F46E5" strokeWidth="4" />
          <circle cx="42" cy="49" r="7" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" />
          <circle cx="78" cy="49" r="7" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" />
          <circle cx="42" cy="49" r="3" fill="#1E293B" />
          <circle cx="78" cy="49" r="3" fill="#1E293B" />
          <path d="M40 78 Q50 72 60 78 Q70 84 80 78" fill="none" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      );

    case 'animal_puppy_happy':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <ellipse cx="26" cy="52" rx="14" ry="26" transform="rotate(-15 26 52)" fill="#D97706" />
          <ellipse cx="94" cy="52" rx="14" ry="26" transform="rotate(15 94 52)" fill="#D97706" />
          <circle cx="60" cy="62" r="38" fill="#FDE68A" stroke="#B45309" strokeWidth="3.5" />
          <circle cx="45" cy="54" r="5.5" fill="#1E293B" />
          <circle cx="75" cy="54" r="5.5" fill="#1E293B" />
          <ellipse cx="60" cy="66" rx="7" ry="5" fill="#1E293B" />
          <path d="M42 75 Q60 92 78 75" fill="none" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />
          <ellipse cx="60" cy="85" rx="6" ry="7" fill="#FB7185" />
        </svg>
      );

    case 'animal_puppy_sad':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <ellipse cx="24" cy="62" rx="13" ry="28" fill="#92400E" />
          <ellipse cx="96" cy="62" rx="13" ry="28" fill="#92400E" />
          <circle cx="60" cy="62" r="38" fill="#E2E8F0" stroke="#475569" strokeWidth="3.5" />
          <circle cx="45" cy="56" r="5" fill="#1E293B" />
          <circle cx="75" cy="56" r="5" fill="#1E293B" />
          <ellipse cx="60" cy="68" rx="7" ry="5" fill="#1E293B" />
          <path d="M44 84 Q60 72 76 84" fill="none" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="79" cy="67" r="3.5" fill="#60A5FA" />
        </svg>
      );

    case 'animal_bear':
    case 'story_toy_gift':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <circle cx="32" cy="34" r="14" fill="#B45309" />
          <circle cx="88" cy="34" r="14" fill="#B45309" />
          <circle cx="60" cy="64" r="38" fill="#F59E0B" stroke="#92400E" strokeWidth="3.5" />
          <ellipse cx="60" cy="73" rx="16" ry="13" fill="#FEF3C7" />
          <circle cx="46" cy="56" r="5" fill="#1E293B" />
          <circle cx="74" cy="56" r="5" fill="#1E293B" />
          <ellipse cx="60" cy="69" rx="6" ry="4.5" fill="#1E293B" />
          <path d="M49 77 Q60 87 71 77" fill="none" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'car_blue':
    case 'car_red':
    case 'car_yellow': {
      const fill = assetId === 'car_red' ? '#EF4444' : assetId === 'car_yellow' ? '#EAB308' : '#3B82F6';
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <path d="M22 65 L34 40 L86 40 L98 65 Z" fill={fill} opacity="0.85" />
          <rect x="14" y="60" width="92" height="28" rx="12" fill={fill} />
          <rect x="38" y="45" width="44" height="16" rx="4" fill="#E0F2FE" />
          <circle cx="34" cy="90" r="11" fill="#1E293B" />
          <circle cx="34" cy="90" r="5" fill="#CBD5E1" />
          <circle cx="86" cy="90" r="11" fill="#1E293B" />
          <circle cx="86" cy="90" r="5" fill="#CBD5E1" />
        </svg>
      );
    }

    case 'toy_train':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <rect x="20" y="45" width="76" height="38" rx="8" fill="#0EA5E9" />
          <rect x="64" y="28" width="32" height="26" rx="6" fill="#6366F1" />
          <rect x="26" y="30" width="12" height="16" rx="3" fill="#F59E0B" />
          <rect x="70" y="34" width="18" height="14" rx="2" fill="#E0F2FE" />
          <circle cx="34" cy="87" r="10" fill="#1E293B" />
          <circle cx="60" cy="87" r="10" fill="#1E293B" />
          <circle cx="86" cy="87" r="10" fill="#1E293B" />
        </svg>
      );

    case 'space_rocket':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <path d="M60 14 C78 34 82 65 76 86 L44 86 C38 65 42 34 60 14 Z" fill="#8B5CF6" />
          <circle cx="60" cy="50" r="12" fill="#E0F2FE" stroke="#4C1D95" strokeWidth="3" />
          <path d="M44 68 L26 88 L44 84 Z" fill="#F43F5E" />
          <path d="M76 68 L94 88 L76 84 Z" fill="#F43F5E" />
          <path d="M50 86 L60 108 L70 86 Z" fill="#F59E0B" />
        </svg>
      );

    case 'shape_circle':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <circle cx="60" cy="60" r="42" fill="#38BDF8" stroke="#0284C7" strokeWidth="5" />
        </svg>
      );

    case 'shape_triangle':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <polygon points="60,16 104,98 16,98" fill="#A78BFA" stroke="#6D28D9" strokeWidth="5" strokeLinejoin="round" />
        </svg>
      );

    case 'shape_star':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <polygon
            points="60,12 74,42 108,46 82,70 89,104 60,87 31,104 38,70 12,46 46,42"
            fill="#FBBF24"
            stroke="#D97706"
            strokeWidth="4"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'stars_3':
      return (
        <svg viewBox="0 0 160 100" className={className} aria-hidden="true">
          {[32, 80, 128].map((cx, i) => (
            <polygon
              key={i}
              points={`${cx},18 ${cx + 7},34 ${cx + 24},36 ${cx + 11},48 ${cx + 14},66 ${cx},57 ${cx - 14},66 ${cx - 11},48 ${cx - 24},36 ${cx - 7},34`}
              fill="#FBBF24"
              stroke="#D97706"
              strokeWidth="2.5"
            />
          ))}
        </svg>
      );

    case 'apple_red':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <path d="M60 32 C42 26 24 44 26 68 C28 92 46 104 60 98 C74 104 92 92 94 68 C96 44 78 26 60 32 Z" fill="#EF4444" />
          <path d="M60 32 Q62 16 74 14" fill="none" stroke="#15803D" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="72" cy="22" rx="10" ry="5" fill="#22C55E" />
        </svg>
      );

    case 'aac_water':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <path d="M36 32 L84 32 L76 96 L44 96 Z" fill="#E0F2FE" stroke="#0284C7" strokeWidth="4" />
          <path d="M40 58 L80 58 L76 94 L44 94 Z" fill="#38BDF8" />
        </svg>
      );

    case 'aac_food':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <circle cx="60" cy="64" r="38" fill="#F8FAFC" stroke="#64748B" strokeWidth="4" />
          <circle cx="52" cy="58" r="12" fill="#F59E0B" />
          <circle cx="72" cy="68" r="10" fill="#22C55E" />
        </svg>
      );

    case 'aac_help':
    case 'help_icon':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <circle cx="60" cy="60" r="46" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="4" />
          <text x="60" y="77" textAnchor="middle" fontSize="54" fontWeight="bold" fill="#6D28D9">
            ?
          </text>
        </svg>
      );

    case 'aac_break':
    case 'aac_rest':
    case 'sleep_rest':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <circle cx="60" cy="60" r="46" fill="#CCFBF1" stroke="#0D9488" strokeWidth="4" />
          <path d="M46 42 Q66 30 78 50 Q58 54 58 76 Q38 66 46 42 Z" fill="#0F766E" />
        </svg>
      );

    case 'aac_yes':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <circle cx="60" cy="60" r="46" fill="#DCFCE7" stroke="#16A34A" strokeWidth="5" />
          <path d="M38 62 L54 78 L84 44" fill="none" stroke="#15803D" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'aac_no':
    case 'aac_stop':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <circle cx="60" cy="60" r="46" fill="#FEE2E2" stroke="#DC2626" strokeWidth="5" />
          <path d="M42 42 L78 78 M78 42 L42 78" stroke="#DC2626" strokeWidth="8" strokeLinecap="round" />
        </svg>
      );

    case 'crayon_blue':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <polygon points="60,14 76,38 44,38" fill="#2563EB" />
          <rect x="44" y="38" width="32" height="66" rx="4" fill="#3B82F6" />
          <rect x="44" y="52" width="32" height="12" fill="#1E40AF" />
        </svg>
      );

    case 'flower_calm':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <ellipse
              key={deg}
              cx="60"
              cy="32"
              rx="14"
              ry="20"
              fill="#F9A8D4"
              transform={`rotate(${deg} 60 60)`}
            />
          ))}
          <circle cx="60" cy="60" r="18" fill="#FDE047" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <rect x="14" y="14" width="92" height="92" rx="22" fill="#EEF2FF" stroke="#6366F1" strokeWidth="4" />
          <circle cx="60" cy="54" r="18" fill="#A5B4FC" />
          <path d="M36 90 Q60 72 84 90" fill="none" stroke="#4F46E5" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
  }
};
