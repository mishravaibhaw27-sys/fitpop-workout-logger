import type { AppTourSlideId } from '../data/appTour';

interface AppTourGraphicProps {
  slideId: AppTourSlideId;
  isActive: boolean;
}

/**
 * 7 lightweight flat 2D matte inline SVG graphics for the App Guide tour.
 * Strictly compositor-only CSS transform & opacity keyframes, zero blur/filter/gradient/drop-shadow,
 * paused automatically whenever a slide is not active.
 */
export function AppTourGraphic({ slideId, isActive }: AppTourGraphicProps) {
  return (
    <div
      className="tour-anim-stage mx-auto flex items-center justify-center rounded-[22px] w-full max-w-[244px] h-[158px]"
      data-active={isActive ? 'true' : 'false'}
      style={{
        backgroundColor: '#0F141D',
        border: '1px solid #202838',
      }}
      aria-hidden="true"
    >
      {slideId === 'cover' && (
        <svg width="210" height="140" viewBox="0 0 210 140" fill="none">
          <circle
            className="ta-ring"
            cx="105"
            cy="70"
            r="50"
            stroke="#E5484D"
            strokeWidth="2.5"
            style={{ transformBox: 'view-box', transformOrigin: '105px 70px' }}
          />
          <circle
            cx="105"
            cy="70"
            r="46"
            fill="#171D29"
            stroke="#2B3548"
            strokeWidth="2"
          />
          {/* Minimalist Grow Dumbbell + rising bar emblem */}
          <g
            className="ta-pulse"
            style={{ transformBox: 'view-box', transformOrigin: '105px 70px' }}
          >
            <rect x="76" y="64" width="58" height="7" rx="3.5" fill="#F8FAFC" />
            <rect x="68" y="54" width="11" height="27" rx="4" fill="#E5484D" />
            <rect x="131" y="54" width="11" height="27" rx="4" fill="#E5484D" />
            <rect x="92" y="92" width="6" height="10" rx="2" fill="#38BDF8" />
            <rect x="102" y="87" width="6" height="15" rx="2" fill="#22C55E" />
            <rect x="112" y="81" width="6" height="21" rx="2" fill="#F59E0B" />
          </g>
          {/* Floating mini bowl badge */}
          <g
            className="ta-float"
            style={{ transformBox: 'view-box', transformOrigin: '164px 44px' }}
          >
            <circle cx="164" cy="44" r="16" fill="#182722" stroke="#22C55E" strokeWidth="2" />
            <path d="M155 44H173C173 49.5 169 53 164 53C159 53 155 49.5 155 44Z" fill="#22C55E" />
            <rect x="159" y="38" width="10" height="3" rx="1.5" fill="#FDE68A" />
          </g>
          {/* Floating mini rising dot badge */}
          <g
            className="ta-float-d"
            style={{ transformBox: 'view-box', transformOrigin: '46px 96px' }}
          >
            <circle cx="46" cy="96" r="14" fill="#182433" stroke="#38BDF8" strokeWidth="2" />
            <path d="M39 100L44 95L48 98L53 91" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
      )}

      {slideId === 'workouts' && (
        <svg width="210" height="140" viewBox="0 0 210 140" fill="none">
          {/* Animated barbell */}
          <g className="ta-lift" style={{ transformBox: 'view-box', transformOrigin: '105px 46px' }}>
            <rect x="52" y="42" width="106" height="8" rx="4" fill="#CBD5E1" />
            <rect x="42" y="28" width="14" height="36" rx="5" fill="#E5484D" />
            <rect x="59" y="33" width="9" height="26" rx="3" fill="#FF7075" />
            <rect x="154" y="28" width="14" height="36" rx="5" fill="#E5484D" />
            <rect x="142" y="33" width="9" height="26" rx="3" fill="#FF7075" />
          </g>
          {/* Set rows */}
          <rect x="34" y="80" width="142" height="22" rx="11" fill="#171D29" stroke="#283244" strokeWidth="1.5" />
          <rect x="48" y="88" width="52" height="6" rx="3" fill="#94A3B8" />
          <rect x="108" y="88" width="28" height="6" rx="3" fill="#475569" />
          <g className="ta-check" style={{ transformBox: 'view-box', transformOrigin: '160px 91px' }}>
            <circle cx="160" cy="91" r="9" fill="#22C55E" />
            <path d="M156 91L159 94L164.5 88" stroke="#0B0D12" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>

          <rect x="34" y="109" width="142" height="19" rx="9.5" fill="#151B26" stroke="#232C3C" strokeWidth="1.5" />
          <rect x="48" y="116" width="44" height="5" rx="2.5" fill="#64748B" />
          <rect x="108" y="116" width="22" height="5" rx="2.5" fill="#334155" />
        </svg>
      )}

      {slideId === 'overload' && (
        <svg width="210" height="140" viewBox="0 0 210 140" fill="none">
          {/* Baseline */}
          <rect x="32" y="114" width="146" height="4" rx="2" fill="#283244" />
          {/* 4 scaling progress bars */}
          <rect
            className="ta-b1"
            x="44"
            y="78"
            width="24"
            height="34"
            rx="7"
            fill="#38BDF8"
            style={{ transformBox: 'view-box', transformOrigin: '56px 112px' }}
          />
          <rect
            className="ta-b2"
            x="78"
            y="62"
            width="24"
            height="50"
            rx="7"
            fill="#22C55E"
            style={{ transformBox: 'view-box', transformOrigin: '90px 112px' }}
          />
          <rect
            className="ta-b3"
            x="112"
            y="46"
            width="24"
            height="66"
            rx="7"
            fill="#F59E0B"
            style={{ transformBox: 'view-box', transformOrigin: '124px 112px' }}
          />
          <rect
            className="ta-b4"
            x="146"
            y="30"
            width="24"
            height="82"
            rx="7"
            fill="#E5484D"
            style={{ transformBox: 'view-box', transformOrigin: '158px 112px' }}
          />
          {/* Floating coral up arrow */}
          <g className="ta-arrow" style={{ transformBox: 'view-box', transformOrigin: '158px 18px' }}>
            <path d="M158 24V12M158 12L152 18M158 12L164 18" stroke="#FF7075" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
      )}

      {slideId === 'diet' && (
        <svg width="210" height="140" viewBox="0 0 210 140" fill="none">
          {/* Calorie progress bar */}
          <rect x="28" y="28" width="154" height="16" rx="8" fill="#1B2331" stroke="#283244" strokeWidth="1.5" />
          <rect
            className="ta-fillx"
            x="31"
            y="31"
            width="148"
            height="10"
            rx="5"
            fill="#22C55E"
            style={{ transformBox: 'view-box', transformOrigin: '31px 36px' }}
          />
          {/* Roti + Dal bowl */}
          <g className="ta-float" style={{ transformBox: 'view-box', transformOrigin: '78px 88px' }}>
            <circle cx="58" cy="82" r="20" fill="#D9A05B" stroke="#FDE68A" strokeWidth="2" />
            <circle cx="52" cy="77" r="2.5" fill="#925E28" />
            <circle cx="64" cy="86" r="2" fill="#925E28" />
            <path d="M72 86H122C122 103 111 114 97 114C83 114 72 103 72 86Z" fill="#E5484D" />
            <rect x="76" y="81" width="42" height="7" rx="3.5" fill="#F59E0B" />
          </g>
          {/* Water glass filling */}
          <rect x="142" y="64" width="32" height="50" rx="7" fill="#171D29" stroke="#38BDF8" strokeWidth="2.5" />
          <rect
            className="ta-water"
            x="146"
            y="72"
            width="24"
            height="38"
            rx="4"
            fill="#38BDF8"
            style={{ transformBox: 'view-box', transformOrigin: '158px 110px' }}
          />
        </svg>
      )}

      {slideId === 'plans' && (
        <svg width="210" height="140" viewBox="0 0 210 140" fill="none">
          {/* 7-day weekly pill strip */}
          <rect x="24" y="26" width="162" height="32" rx="16" fill="#171D29" stroke="#283244" strokeWidth="1.5" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <circle
              key={i}
              className={`ta-d${i}`}
              cx={42 + i * 21}
              cy={42}
              r={6.5}
              fill={i === 6 ? '#475569' : i % 2 === 0 ? '#38BDF8' : '#22C55E'}
              style={{ transformBox: 'view-box', transformOrigin: `${42 + i * 21}px 42px` }}
            />
          ))}
          {/* Geometric silhouette card */}
          <g className="ta-pulse" style={{ transformBox: 'view-box', transformOrigin: '64px 97px' }}>
            <rect x="30" y="72" width="68" height="50" rx="14" fill="#171D29" stroke="#38BDF8" strokeWidth="2" />
            <circle cx="64" cy="86" r="6" fill="#93C5FD" />
            <path d="M51 97C51 94 55 93 64 93C73 93 77 94 77 97L74 108H54L51 97Z" fill="#38BDF8" />
            <rect x="57" y="108" width="5" height="9" rx="2.5" fill="#93C5FD" />
            <rect x="66" y="108" width="5" height="9" rx="2.5" fill="#93C5FD" />
          </g>
          {/* Routine card lines */}
          <rect x="110" y="72" width="76" height="50" rx="14" fill="#171D29" stroke="#283244" strokeWidth="1.5" />
          <rect x="122" y="84" width="44" height="7" rx="3.5" fill="#F8FAFC" />
          <rect x="122" y="97" width="52" height="5" rx="2.5" fill="#475569" />
          <rect x="122" y="107" width="34" height="5" rx="2.5" fill="#22C55E" />
        </svg>
      )}

      {slideId === 'laws' && (
        <svg width="210" height="140" viewBox="0 0 210 140" fill="none">
          {/* Open book */}
          <g className="ta-float" style={{ transformBox: 'view-box', transformOrigin: '78px 78px' }}>
            <path
              d="M28 52C28 47 32 44 37 44H68C74 44 78 49 78 55V106C78 100 74 96 68 96H37C32 96 28 92 28 87V52Z"
              fill="#171D29"
              stroke="#E5484D"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M128 52C128 47 124 44 119 44H88C82 44 78 49 78 55V106C78 100 82 96 88 96H119C124 96 128 92 128 87V52Z"
              fill="#171D29"
              stroke="#E5484D"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <rect x="40" y="60" width="26" height="5" rx="2.5" fill="#94A3B8" />
            <rect x="40" y="72" width="20" height="5" rx="2.5" fill="#475569" />
            <rect x="90" y="60" width="26" height="5" rx="2.5" fill="#E5484D" />
            <rect x="90" y="72" width="20" height="5" rx="2.5" fill="#94A3B8" />
            {/* Coral 15 pill */}
            <rect x="60" y="22" width="36" height="22" rx="11" fill="#E5484D" />
            <text
              x="78"
              y="37.5"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="13"
              fontWeight="800"
              fontFamily="system-ui, sans-serif"
            >
              15
            </text>
          </g>

          {/* Amber Safety shield 10 */}
          <g className="ta-float-d" style={{ transformBox: 'view-box', transformOrigin: '160px 72px' }}>
            <path
              d="M160 40L138 49V66C138 80 147 91 160 96C173 91 182 80 182 66V49L160 40Z"
              fill="#221C11"
              stroke="#F59E0B"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <rect x="143" y="102" width="34" height="20" rx="10" fill="#F59E0B" />
            <text
              x="160"
              y="116"
              textAnchor="middle"
              fill="#0B0D12"
              fontSize="12"
              fontWeight="800"
              fontFamily="system-ui, sans-serif"
            >
              10
            </text>
            <rect x="157.5" y="54" width="5" height="15" rx="2.5" fill="#F59E0B" />
            <circle cx="160" cy="76" r="2.8" fill="#F59E0B" />
          </g>
        </svg>
      )}

      {slideId === 'ready' && (
        <svg width="210" height="140" viewBox="0 0 210 140" fill="none">
          <circle
            className="ta-ring"
            cx="105"
            cy="70"
            r="46"
            stroke="#22C55E"
            strokeWidth="2.5"
            style={{ transformBox: 'view-box', transformOrigin: '105px 70px' }}
          />
          <circle
            className="ta-ring-d"
            cx="105"
            cy="70"
            r="46"
            stroke="#22C55E"
            strokeWidth="2"
            style={{ transformBox: 'view-box', transformOrigin: '105px 70px' }}
          />
          <g className="ta-pulse" style={{ transformBox: 'view-box', transformOrigin: '105px 70px' }}>
            <path
              d="M105 32L73 45V68C73 88.5 86.6 104 105 110C123.4 104 137 88.5 137 68V45L105 32Z"
              fill="#15241C"
              stroke="#22C55E"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d="M91 70L101 80L121 59"
              stroke="#4ADE80"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </svg>
      )}
    </div>
  );
}
