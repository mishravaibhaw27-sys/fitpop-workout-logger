import { memo, useEffect, useState } from 'react';
import { getMuscleTheme } from '../data/muscleThemes';
import type { AnimationKey, MuscleGroup } from '../types/workout';

interface ExerciseCartoonProps {
  animationKey: AnimationKey;
  muscleGroup: MuscleGroup;
  gifUrl?: string;
  alt?: string;
  className?: string;
  paused?: boolean;
  speed?: 0.5 | 1;
  isHero?: boolean;
}

const SKIN = '#F6C7A3';
const SKIN_SHADE = '#E3AE88';
const HAIR = '#2B2138';
const SHORTS = '#263047';
const METAL = '#64748B';
const METAL_DARK = '#334155';
const BENCH = '#3B425E';
const BENCH_LEG = '#64748B';

function Head({
  x,
  y,
  accent,
  r = 11,
  side = false,
  effort = false,
}: {
  x: number;
  y: number;
  accent: string;
  r?: number;
  side?: boolean;
  effort?: boolean;
}) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Hair back */}
      <circle cx={side ? -2 : 0} cy={-2} r={r + 1.2} fill={HAIR} />
      {/* Face */}
      <circle cx={0} cy={0} r={r} fill={SKIN} />
      {/* Hair tuft */}
      <path
        d={
          side
            ? `M ${-r} -3 Q ${-r + 3} ${-r - 6} ${4} ${-r + 1} Q ${r - 2} ${-r + 2} ${r} -4 Z`
            : `M ${-r} -3 Q ${-4} ${-r - 6} ${4} ${-r - 1} Q ${r} ${-r + 2} ${r} -3 Z`
        }
        fill={HAIR}
      />
      {/* Headband */}
      <rect
        x={-r + 0.5}
        y={-6.5}
        width={r * 2 - 1}
        height={4.2}
        rx={2.1}
        fill={accent}
      />
      <circle cx={side ? -r + 1 : r - 1} cy={-4.4} r={2.2} fill={accent} />
      {/* Eyes & smile */}
      {side ? (
        <>
          <circle cx={4.2} cy={0.8} r={1.6} fill={HAIR} />
          <circle cx={6.2} cy={3.5} r={1.8} fill="#F29F9F" opacity="0.55" />
          <path
            d={effort ? 'M 3.5 5.2 Q 6.5 4.2 8.5 5.8' : 'M 3 4.8 Q 5.8 7 8 4.8'}
            stroke={HAIR}
            strokeWidth={1.6}
            strokeLinecap="round"
            fill="none"
          />
        </>
      ) : (
        <>
          <circle cx={-3.6} cy={0.8} r={1.55} fill={HAIR} />
          <circle cx={3.6} cy={0.8} r={1.55} fill={HAIR} />
          <circle cx={-6.2} cy={3.4} r={1.7} fill="#F29F9F" opacity="0.55" />
          <circle cx={6.2} cy={3.4} r={1.7} fill="#F29F9F" opacity="0.55" />
          <path
            d={effort ? 'M -3 5.2 Q 0 3.8 3 5.2' : 'M -3.5 4.4 Q 0 7.2 3.5 4.4'}
            stroke={HAIR}
            strokeWidth={1.7}
            strokeLinecap="round"
            fill="none"
          />
        </>
      )}
    </g>
  );
}

function Barbell({
  x1,
  x2,
  y,
  plateColor,
  small = false,
}: {
  x1: number;
  x2: number;
  y: number;
  plateColor: string;
  small?: boolean;
}) {
  const ph = small ? 22 : 30;
  const pw = small ? 6 : 8;
  return (
    <g>
      <line
        x1={x1}
        y1={y}
        x2={x2}
        y2={y}
        stroke={METAL_DARK}
        strokeWidth={4.5}
        strokeLinecap="round"
      />
      {/* Left plates */}
      <rect x={x1 + 3} y={y - ph / 2} width={pw} height={ph} rx={3} fill={plateColor} />
      <rect x={x1 + 3 + pw + 2} y={y - ph * 0.36} width={pw * 0.72} height={ph * 0.72} rx={2.5} fill={METAL_DARK} />
      {/* Right plates */}
      <rect x={x2 - 3 - pw} y={y - ph / 2} width={pw} height={ph} rx={3} fill={plateColor} />
      <rect x={x2 - 3 - pw - 2 - pw * 0.72} y={y - ph * 0.36} width={pw * 0.72} height={ph * 0.72} rx={2.5} fill={METAL_DARK} />
    </g>
  );
}

function Dumbbell({
  x,
  y,
  color,
  vertical = false,
}: {
  x: number;
  y: number;
  color: string;
  vertical?: boolean;
}) {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${vertical ? 90 : 0})`}>
      <rect x={-9} y={-2.2} width={18} height={4.4} rx={2} fill={METAL} />
      <rect x={-11.5} y={-6.5} width={5} height={13} rx={2} fill={color} />
      <rect x={6.5} y={-6.5} width={5} height={13} rx={2} fill={color} />
    </g>
  );
}

function Shoe({
  x,
  y,
  color,
  flip = false,
}: {
  x: number;
  y: number;
  color: string;
  flip?: boolean;
}) {
  const dir = flip ? -1 : 1;
  return (
    <g transform={`translate(${x}, ${y}) scale(${dir}, 1)`}>
      <path d="M -5 -4 L 7 -4 C 11 -4 13 -1 13 3 L -6 3 Z" fill={color} />
      <rect x={-6} y={2} width={19} height={3} rx={1.5} fill="#FFFFFF" />
    </g>
  );
}

function Floor({ y = 104 }: { y?: number }) {
  return (
    <ellipse
      cx={80}
      cy={y}
      rx={56}
      ry={5.5}
      fill="#1E293B"
      className="anim anim-shadow"
      style={{ transformOrigin: `80px ${y}px` }}
    />
  );
}

function renderScene(key: AnimationKey, primary: string, secondary: string) {
  switch (key) {
    /* ============ CHEST ============ */
    case 'bench_press':
      return (
        <g>
          <Floor y={104} />
          {/* Bench */}
          <rect x={36} y={76} width={78} height={9} rx={4} fill={BENCH} />
          <rect x={46} y={84} width={7} height={20} rx={3} fill={BENCH_LEG} />
          <rect x={97} y={84} width={7} height={20} rx={3} fill={BENCH_LEG} />
          {/* Rack post */}
          <rect x={32} y={32} width={6} height={72} rx={3} fill={METAL_DARK} />
          <rect x={28} y={36} width={12} height={4} rx={2} fill={METAL} />
          {/* Athlete lying */}
          <Shoe x={123} y={99} color={primary} />
          <path d="M 107 76 L 118 82 L 122 97" stroke={SKIN} strokeWidth={8.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <rect x={85} y={67} width={25} height={11} rx={5.5} fill={SHORTS} />
          <rect x={51} y={64} width={40} height={14} rx={7} fill={primary} />
          <Head x={41} y={66} accent={secondary} r={10.5} side />
          {/* Animated pressing arms + barbell */}
          <g className="anim anim-press" style={{ transformOrigin: '70px 66px' }}>
            <path d="M 67 66 L 67 48" stroke={SKIN_SHADE} strokeWidth={8.5} strokeLinecap="round" />
            <path d="M 73 66 L 73 48" stroke={SKIN} strokeWidth={8.5} strokeLinecap="round" />
            <g transform="translate(70, 44)">
              <circle cx={0} cy={0} r={11} fill="none" stroke={secondary} strokeWidth={1} opacity={0.15} />
              <circle cx={0} cy={0} r={17} fill={primary} />
              <circle cx={0} cy={0} r={10} fill={METAL_DARK} />
              <circle cx={0} cy={0} r={4} fill="#E2E8F0" />
            </g>
            {/* Side barbell collar sparkle */}
            <circle cx={70} cy={44} r={2.5} fill="#FFFFFF" />
            <rect x={44} y={24} width={52} height={3} rx={1.5} fill={secondary} opacity={0.35} />
          </g>
        </g>
      );

    case 'incline_bench':
      return (
        <g>
          <Floor y={104} />
          {/* Incline Bench */}
          <path d="M 38 42 L 74 79 L 112 79" stroke={BENCH} strokeWidth={9.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <line x1={52} y1={56} x2={48} y2={102} stroke={BENCH_LEG} strokeWidth={6} strokeLinecap="round" />
          <line x1={101} y1={80} x2={104} y2={102} stroke={BENCH_LEG} strokeWidth={6} strokeLinecap="round" />
          {/* Athlete */}
          <Shoe x={124} y={99} color={primary} />
          <path d="M 102 74 L 118 81 L 122 97" stroke={SKIN} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M 80 71 L 103 73" stroke={SHORTS} strokeWidth={11} strokeLinecap="round" />
          <path d="M 52 46 L 80 70" stroke={primary} strokeWidth={15} strokeLinecap="round" />
          <Head x={45} y={36} accent={secondary} r={10.2} side />
          {/* Pressing barbell */}
          <g className="anim anim-press" style={{ transformOrigin: '66px 56px' }}>
            <line x1={63} y1={57} x2={75} y2={35} stroke={SKIN_SHADE} strokeWidth={8} strokeLinecap="round" />
            <line x1={68} y1={59} x2={78} y2={35} stroke={SKIN} strokeWidth={8} strokeLinecap="round" />
            <circle cx={78} cy={31} r={15.5} fill={primary} />
            <circle cx={78} cy={31} r={9} fill={METAL_DARK} />
            <circle cx={78} cy={31} r={3.5} fill="#FFFFFF" />
          </g>
        </g>
      );

    case 'pushup':
      return (
        <g>
          <Floor y={103} />
          {/* Yoga mat */}
          <rect x={22} y={98} width={116} height={6} rx={3} fill={secondary} opacity={0.45} />
          {/* Hands pinned on floor */}
          <ellipse cx={109} cy={97} rx={6.5} ry={3.5} fill={SKIN} />
          {/* Feet pivot */}
          <Shoe x={32} y={93} color={primary} flip />
          <g className="anim anim-pushup" style={{ transformOrigin: '36px 91px' }}>
            <line x1={37} y1={91} x2={73} y2={78} stroke={SKIN} strokeWidth={8.5} strokeLinecap="round" />
            <line x1={64} y1={81} x2={82} y2={74} stroke={SHORTS} strokeWidth={11} strokeLinecap="round" />
            <line x1={76} y1={76} x2={106} y2={66} stroke={primary} strokeWidth={14} strokeLinecap="round" />
            {/* Forearm to floor */}
            <path d="M 103 69 L 112 80 L 109 95" stroke={SKIN} strokeWidth={7.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <Head x={118} y={60} accent={secondary} r={10.2} side effort />
          </g>
        </g>
      );

    case 'cable_fly':
      return (
        <g>
          <Floor y={105} />
          {/* Dual cable towers */}
          <rect x={16} y={14} width={8} height={90} rx={3} fill={METAL_DARK} />
          <rect x={136} y={14} width={8} height={90} rx={3} fill={METAL_DARK} />
          <circle cx={24} cy={38} r={4} fill={secondary} />
          <circle cx={136} cy={38} r={4} fill={secondary} />
          {/* Standing athlete */}
          <Shoe x={69} y={100} color={primary} flip />
          <Shoe x={91} y={100} color={primary} />
          <line x1={73} y1={70} x2={71} y2={98} stroke={SKIN} strokeWidth={8} strokeLinecap="round" />
          <line x1={87} y1={70} x2={89} y2={98} stroke={SKIN} strokeWidth={8} strokeLinecap="round" />
          <rect x={67} y={63} width={26} height={15} rx={6} fill={SHORTS} />
          <rect x={65} y={37} width={30} height={30} rx={10} fill={primary} />
          <Head x={80} y={24} accent={secondary} r={10.5} />
          {/* Left animated arm + cable */}
          <g className="anim anim-cable-l" style={{ transformOrigin: '66px 43px' }}>
            <line x1={24} y1={38} x2={41} y2={50} stroke={METAL} strokeWidth={1.8} strokeDasharray="3 2" />
            <path d="M 66 43 L 48 48 L 41 50" stroke={SKIN} strokeWidth={7.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <rect x={37} y={46} width={7} height={7} rx={2} fill={secondary} />
          </g>
          {/* Right animated arm + cable */}
          <g className="anim anim-cable-r" style={{ transformOrigin: '94px 43px' }}>
            <line x1={136} y1={38} x2={119} y2={50} stroke={METAL} strokeWidth={1.8} strokeDasharray="3 2" />
            <path d="M 94 43 L 112 48 L 119 50" stroke={SKIN} strokeWidth={7.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <rect x={116} y={46} width={7} height={7} rx={2} fill={secondary} />
          </g>
        </g>
      );

    case 'db_fly':
      return (
        <g>
          <Floor y={104} />
          {/* Bench (front-angled view) */}
          <rect x={54} y={68} width={52} height={10} rx={4} fill={BENCH} />
          <rect x={63} y={76} width={7} height={26} rx={3} fill={BENCH_LEG} />
          <rect x={90} y={76} width={7} height={26} rx={3} fill={BENCH_LEG} />
          {/* Torso + legs */}
          <Shoe x={58} y={99} color={primary} flip />
          <Shoe x={102} y={99} color={primary} />
          <path d="M 69 78 L 60 98" stroke={SKIN} strokeWidth={8} strokeLinecap="round" />
          <path d="M 91 78 L 100 98" stroke={SKIN} strokeWidth={8} strokeLinecap="round" />
          <rect x={65} y={61} width={30} height={14} rx={6} fill={primary} />
          <Head x={80} y={53} accent={secondary} r={10} />
          {/* Arms opening/closing */}
          <g className="anim anim-fly-l" style={{ transformOrigin: '66px 65px' }}>
            <path d="M 66 65 L 49 44" stroke={SKIN} strokeWidth={7.5} strokeLinecap="round" />
            <Dumbbell x={46} y={41} color={secondary} />
          </g>
          <g className="anim anim-fly-r" style={{ transformOrigin: '94px 65px' }}>
            <path d="M 94 65 L 111 44" stroke={SKIN} strokeWidth={7.5} strokeLinecap="round" />
            <Dumbbell x={114} y={41} color={secondary} />
          </g>
        </g>
      );

    /* ============ BACK ============ */
    case 'pullup':
      return (
        <g>
          <Floor y={106} />
          {/* Bar frame */}
          <rect x={22} y={14} width={7} height={92} rx={3} fill={METAL_DARK} />
          <rect x={131} y={14} width={7} height={92} rx={3} fill={METAL_DARK} />
          <line x1={22} y1={18} x2={138} y2={18} stroke={METAL_DARK} strokeWidth={6} strokeLinecap="round" />
          {/* Hands gripping bar */}
          <circle cx={60} cy={18} r={4.5} fill={SKIN} />
          <circle cx={100} cy={18} r={4.5} fill={SKIN} />
          {/* Animated body pulling up */}
          <g className="anim anim-pullup" style={{ transformOrigin: '80px 58px' }}>
            <path d="M 60 18 L 62 46 L 68 52" stroke={SKIN} strokeWidth={7.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M 100 18 L 98 46 L 92 52" stroke={SKIN} strokeWidth={7.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <rect x={65} y={47} width={30} height={29} rx={10} fill={primary} />
            <rect x={67} y={71} width={26} height={14} rx={6} fill={SHORTS} />
            <path d="M 74 84 L 74 98 L 69 98" stroke={SKIN} strokeWidth={7.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M 86 84 L 86 98 L 91 98" stroke={SKIN} strokeWidth={7.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <Shoe x={69} y={100} color={primary} flip />
            <Shoe x={91} y={100} color={primary} />
            <Head x={80} y={35} accent={secondary} r={10.5} effort />
          </g>
        </g>
      );

    case 'lat_pulldown':
      return (
        <g>
          <Floor y={106} />
          {/* Pulldown tower */}
          <rect x={76} y={8} width={8} height={96} rx={3} fill={METAL_DARK} opacity={0.18} />
          <line x1={80} y1={10} x2={80} y2={20} stroke={METAL} strokeWidth={2.5} />
          {/* Seat */}
          <rect x={54} y={76} width={52} height={8} rx={4} fill={BENCH} />
          <rect x={76} y={82} width={8} height={22} rx={3} fill={BENCH_LEG} />
          {/* Legs */}
          <Shoe x={68} y={100} color={primary} flip />
          <Shoe x={92} y={100} color={primary} />
          <line x1={71} y1={82} x2={69} y2={98} stroke={SKIN} strokeWidth={7.5} strokeLinecap="round" />
          <line x1={89} y1={82} x2={91} y2={98} stroke={SKIN} strokeWidth={7.5} strokeLinecap="round" />
          <rect x={64} y={66} width={32} height={14} rx={6} fill={SHORTS} />
          {/* Torso */}
          <rect x={64} y={42} width={32} height={28} rx={10} fill={primary} />
          <Head x={80} y={31} accent={secondary} r={10.2} />
          {/* Animated bar pulling down */}
          <g className="anim anim-pulldown" style={{ transformOrigin: '80px 22px' }}>
            <line x1={80} y1={-4} x2={80} y2={22} stroke={METAL} strokeWidth={2.2} />
            <path d="M 46 25 Q 80 18 114 25" stroke={METAL_DARK} strokeWidth={5} strokeLinecap="round" fill="none" />
            <line x1={65} y1={45} x2={52} y2={25} stroke={SKIN} strokeWidth={7.5} strokeLinecap="round" />
            <line x1={95} y1={45} x2={108} y2={25} stroke={SKIN} strokeWidth={7.5} strokeLinecap="round" />
            <circle cx={52} cy={25} r={4} fill={SKIN} />
            <circle cx={108} cy={25} r={4} fill={SKIN} />
          </g>
        </g>
      );

    case 'bent_row':
      return (
        <g>
          <Floor y={105} />
          <Shoe x={56} y={100} color={primary} />
          <Shoe x={70} y={100} color={primary} />
          {/* Legs slightly bent */}
          <path d="M 55 98 L 62 78 L 54 62" stroke={SKIN} strokeWidth={8.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M 48 56 L 64 62" stroke={SHORTS} strokeWidth={13} strokeLinecap="round" />
          {/* Hinged torso */}
          <path d="M 56 56 L 94 42" stroke={primary} strokeWidth={15.5} strokeLinecap="round" />
          <Head x={106} y={35} accent={secondary} r={10.2} side effort />
          {/* Animated rowing arm + barbell */}
          <g className="anim anim-row" style={{ transformOrigin: '90px 55px' }}>
            <line x1={90} y1={46} x2={93} y2={74} stroke={SKIN} strokeWidth={8} strokeLinecap="round" />
            <circle cx={93} cy={78} r={14} fill={primary} />
            <circle cx={93} cy={78} r={8.5} fill={METAL_DARK} />
            <circle cx={93} cy={78} r={3.2} fill="#FFFFFF" />
          </g>
        </g>
      );

    case 'seated_row':
      return (
        <g>
          <Floor y={105} />
          {/* Cable stack */}
          <rect x={126} y={24} width={16} height={78} rx={4} fill={METAL_DARK} />
          <rect x={129} y={56} width={10} height={10} rx={2} fill={secondary} />
          {/* Bench seat */}
          <rect x={30} y={79} width={64} height={8} rx={4} fill={BENCH} />
          <rect x={44} y={85} width={7} height={19} rx={3} fill={BENCH_LEG} />
          <rect x={76} y={85} width={7} height={19} rx={3} fill={BENCH_LEG} />
          {/* Foot plate */}
          <line x1={105} y1={68} x2={112} y2={101} stroke={METAL} strokeWidth={5} strokeLinecap="round" />
          {/* Legs */}
          <path d="M 58 75 L 82 72 L 106 81" stroke={SKIN} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <Shoe x={106} y={80} color={primary} />
          <rect x={40} y={66} width={24} height={13} rx={6} fill={SHORTS} />
          {/* Upright torso */}
          <rect x={40} y={39} width={20} height={31} rx={9} fill={primary} />
          <Head x={50} y={26} accent={secondary} r={10.2} side />
          {/* Animated rowing handle */}
          <g className="anim anim-seated-row" style={{ transformOrigin: '76px 56px' }}>
            <line x1={84} y1={56} x2={128} y2={58} stroke={METAL} strokeWidth={2.2} strokeDasharray="3 2" />
            <path d="M 54 48 L 68 58 L 83 56" stroke={SKIN} strokeWidth={7.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <rect x={81} y={50} width={6} height={12} rx={2} fill={secondary} />
          </g>
        </g>
      );

    case 'single_arm_row':
      return (
        <g>
          <Floor y={105} />
          {/* Flat bench */}
          <rect x={38} y={68} width={64} height={9} rx={4} fill={BENCH} />
          <rect x={48} y={76} width={6} height={27} rx={3} fill={BENCH_LEG} />
          <rect x={88} y={76} width={6} height={27} rx={3} fill={BENCH_LEG} />
          {/* Standing leg */}
          <Shoe x={42} y={100} color={primary} />
          <line x1={46} y1={60} x2={42} y2={98} stroke={SKIN_SHADE} strokeWidth={8} strokeLinecap="round" />
          {/* Knee on bench */}
          <path d="M 48 56 L 60 66 L 44 69" stroke={SKIN} strokeWidth={7.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <rect x={44} y={48} width={22} height={13} rx={6} fill={SHORTS} />
          {/* Torso */}
          <path d="M 55 50 L 94 46" stroke={primary} strokeWidth={15} strokeLinecap="round" />
          <line x1={89} y1={48} x2={93} y2={67} stroke={SKIN_SHADE} strokeWidth={7} strokeLinecap="round" />
          <Head x={106} y={40} accent={secondary} r={10} side effort />
          {/* Rowing dumbbell arm */}
          <g className="anim anim-row" style={{ transformOrigin: '80px 58px' }}>
            <line x1={79} y1={49} x2={79} y2={76} stroke={SKIN} strokeWidth={7.8} strokeLinecap="round" />
            <Dumbbell x={79} y={80} color={secondary} />
          </g>
        </g>
      );

    /* ============ LEGS ============ */
    case 'squat':
      return (
        <g>
          <Floor y={106} />
          <Shoe x={66} y={101} color={primary} flip />
          <Shoe x={94} y={101} color={primary} />
          {/* Animated legs + torso + barbell */}
          <g className="anim anim-squat" style={{ transformOrigin: '80px 64px' }}>
            {/* Calves bending */}
            <path d="M 70 66 L 63 82 L 66 96" stroke={SKIN} strokeWidth={8.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M 90 66 L 97 82 L 94 96" stroke={SKIN} strokeWidth={8.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <rect x={64} y={59} width={32} height={14} rx={6} fill={SHORTS} />
            <rect x={64} y={33} width={32} height={30} rx={10} fill={primary} />
            {/* Barbell across back */}
            <Barbell x1={26} y={35} x2={134} plateColor={secondary} />
            {/* Arms holding bar */}
            <path d="M 65 40 L 54 45 L 54 35" stroke={SKIN} strokeWidth={7.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M 95 40 L 106 45 L 106 35" stroke={SKIN} strokeWidth={7.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <Head x={80} y={22} accent={secondary} r={10.5} effort />
          </g>
        </g>
      );

    case 'leg_press':
      return (
        <g>
          <Floor y={105} />
          {/* Machine track */}
          <line x1={62} y1={84} x2={128} y2={30} stroke={METAL} strokeWidth={6} strokeLinecap="round" />
          {/* Seated backrest */}
          <path d="M 28 52 L 46 84 L 74 84" stroke={BENCH} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Athlete */}
          <rect x={44} y={71} width={22} height={13} rx={6} fill={SHORTS} />
          <path d="M 38 56 L 52 74" stroke={primary} strokeWidth={14} strokeLinecap="round" />
          <Head x={34} y={43} accent={secondary} r={10} side effort />
          {/* Animated legs + sled */}
          <g className="anim anim-leg-press" style={{ transformOrigin: '88px 54px' }}>
            <path d="M 61 74 L 77 56 L 94 52" stroke={SKIN} strokeWidth={8.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <g transform="translate(99, 49) rotate(-38)">
              <rect x={-4} y={-22} width={8} height={44} rx={4} fill={METAL_DARK} />
              <rect x={5} y={-14} width={10} height={28} rx={4} fill={primary} />
            </g>
            <Shoe x={92} y={53} color={secondary} />
          </g>
        </g>
      );

    case 'rdl':
      return (
        <g>
          <Floor y={105} />
          <Shoe x={69} y={100} color={primary} />
          <line x1={69} y1={63} x2={69} y2={98} stroke={SKIN_SHADE} strokeWidth={8.5} strokeLinecap="round" />
          <line x1={74} y1={63} x2={73} y2={98} stroke={SKIN} strokeWidth={8.5} strokeLinecap="round" />
          <rect x={60} y={54} width={24} height={14} rx={6} fill={SHORTS} />
          {/* Hip-hinging torso + bar */}
          <g className="anim anim-hinge" style={{ transformOrigin: '72px 58px' }}>
            <rect x={62} y={28} width={20} height={31} rx={9} fill={primary} />
            <Head x={74} y={16} accent={secondary} r={10} side />
            <line x1={78} y1={35} x2={88} y2={62} stroke={SKIN} strokeWidth={7.5} strokeLinecap="round" />
            <circle cx={90} cy={68} r={13} fill={primary} />
            <circle cx={90} cy={68} r={7.5} fill={METAL_DARK} />
            <circle cx={90} cy={68} r={3} fill="#FFFFFF" />
          </g>
        </g>
      );

    case 'deadlift':
      return (
        <g>
          <Floor y={105} />
          <Shoe x={64} y={100} color={primary} flip />
          <Shoe x={96} y={100} color={primary} />
          {/* Standing legs */}
          <line x1={70} y1={67} x2={66} y2={98} stroke={SKIN} strokeWidth={8.5} strokeLinecap="round" />
          <line x1={90} y1={67} x2={94} y2={98} stroke={SKIN} strokeWidth={8.5} strokeLinecap="round" />
          <rect x={64} y={59} width={32} height={14} rx={6} fill={SHORTS} />
          {/* Torso + bar pulling from floor */}
          <g className="anim anim-deadlift" style={{ transformOrigin: '80px 58px' }}>
            <rect x={64} y={32} width={32} height={30} rx={10} fill={primary} />
            <Head x={80} y={20} accent={secondary} r={10.5} effort />
            <line x1={68} y1={40} x2={64} y2={74} stroke={SKIN} strokeWidth={7.5} strokeLinecap="round" />
            <line x1={92} y1={40} x2={96} y2={74} stroke={SKIN} strokeWidth={7.5} strokeLinecap="round" />
            <Barbell x1={22} y={77} x2={138} plateColor={secondary} />
          </g>
        </g>
      );

    case 'lunges':
      return (
        <g>
          <Floor y={105} />
          <Shoe x={103} y={100} color={primary} />
          <Shoe x={42} y={100} color={primary} flip />
          <g className="anim anim-lunge" style={{ transformOrigin: '72px 62px' }}>
            {/* Front bent leg */}
            <path d="M 74 64 L 100 72 L 102 95" stroke={SKIN} strokeWidth={8.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            {/* Back dipping leg */}
            <path d="M 68 64 L 58 84 L 44 92" stroke={SKIN_SHADE} strokeWidth={8.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <rect x={61} y={55} width={22} height={14} rx={6} fill={SHORTS} />
            <rect x={62} y={28} width={20} height={30} rx={9} fill={primary} />
            <Head x={73} y={17} accent={secondary} r={10} side />
            <line x1={71} y1={34} x2={71} y2={58} stroke={SKIN} strokeWidth={7} strokeLinecap="round" />
            <Dumbbell x={71} y={62} color={secondary} />
          </g>
        </g>
      );

    case 'leg_curl':
      return (
        <g>
          <Floor y={105} />
          {/* Machine bench */}
          <rect x={28} y={66} width={76} height={10} rx={4} fill={BENCH} />
          <rect x={38} y={75} width={7} height={28} rx={3} fill={BENCH_LEG} />
          <rect x={88} y={75} width={7} height={28} rx={3} fill={BENCH_LEG} />
          {/* Lying torso face down */}
          <Head x={42} y={54} accent={secondary} r={10} side />
          <rect x={49} y={54} width={38} height={13} rx={6.5} fill={primary} />
          <rect x={82} y={55} width={20} height={12} rx={6} fill={SHORTS} />
          {/* Animated lower leg curling pad */}
          <g className="anim anim-leg-curl" style={{ transformOrigin: '99px 61px' }}>
            <line x1={99} y1={61} x2={129} y2={62} stroke={SKIN} strokeWidth={8.5} strokeLinecap="round" />
            <circle cx={125} cy={55} r={6} fill={secondary} />
            <Shoe x={133} y={61} color={primary} />
          </g>
        </g>
      );

    /* ============ SHOULDERS ============ */
    case 'ohp':
      return (
        <g>
          <Floor y={106} />
          <Shoe x={68} y={101} color={primary} flip />
          <Shoe x={92} y={101} color={primary} />
          <line x1={72} y1={72} x2={70} y2={99} stroke={SKIN} strokeWidth={8.2} strokeLinecap="round" />
          <line x1={88} y1={72} x2={90} y2={99} stroke={SKIN} strokeWidth={8.2} strokeLinecap="round" />
          <rect x={66} y={65} width={28} height={14} rx={6} fill={SHORTS} />
          <rect x={64} y={39} width={32} height={29} rx={10} fill={primary} />
          <Head x={80} y={27} accent={secondary} r={10.2} />
          {/* Pressing overhead barbell */}
          <g className="anim anim-press" style={{ transformOrigin: '80px 36px' }}>
            <line x1={60} y1={43} x2={56} y2={24} stroke={SKIN} strokeWidth={7.5} strokeLinecap="round" />
            <line x1={100} y1={43} x2={104} y2={24} stroke={SKIN} strokeWidth={7.5} strokeLinecap="round" />
            <Barbell x1={26} y={22} x2={134} plateColor={secondary} small />
          </g>
        </g>
      );

    case 'lateral_raise':
      return (
        <g>
          <Floor y={106} />
          <Shoe x={68} y={101} color={primary} flip />
          <Shoe x={92} y={101} color={primary} />
          <line x1={72} y1={72} x2={70} y2={99} stroke={SKIN} strokeWidth={8.2} strokeLinecap="round" />
          <line x1={88} y1={72} x2={90} y2={99} stroke={SKIN} strokeWidth={8.2} strokeLinecap="round" />
          <rect x={66} y={65} width={28} height={14} rx={6} fill={SHORTS} />
          <rect x={64} y={39} width={32} height={29} rx={10} fill={primary} />
          <Head x={80} y={26} accent={secondary} r={10.5} />
          {/* Arms lifting out to sides */}
          <g className="anim anim-lat-l" style={{ transformOrigin: '64px 43px' }}>
            <line x1={64} y1={43} x2={60} y2={70} stroke={SKIN} strokeWidth={7.5} strokeLinecap="round" />
            <Dumbbell x={60} y={73} color={secondary} />
          </g>
          <g className="anim anim-lat-r" style={{ transformOrigin: '96px 43px' }}>
            <line x1={96} y1={43} x2={100} y2={70} stroke={SKIN} strokeWidth={7.5} strokeLinecap="round" />
            <Dumbbell x={100} y={73} color={secondary} />
          </g>
        </g>
      );

    case 'rear_delt_fly':
      return (
        <g>
          <Floor y={105} />
          <Shoe x={68} y={100} color={primary} flip />
          <Shoe x={92} y={100} color={primary} />
          <line x1={72} y1={72} x2={70} y2={98} stroke={SKIN} strokeWidth={8} strokeLinecap="round" />
          <line x1={88} y1={72} x2={90} y2={98} stroke={SKIN} strokeWidth={8} strokeLinecap="round" />
          <rect x={65} y={61} width={30} height={15} rx={7} fill={SHORTS} />
          <rect x={62} y={44} width={36} height={22} rx={9} fill={primary} />
          <Head x={80} y={35} accent={secondary} r={9.8} />
          {/* Reverse fly wings */}
          <g className="anim anim-lat-l" style={{ transformOrigin: '63px 51px' }}>
            <line x1={63} y1={51} x2={56} y2={75} stroke={SKIN} strokeWidth={7.2} strokeLinecap="round" />
            <Dumbbell x={55} y={78} color={secondary} />
          </g>
          <g className="anim anim-lat-r" style={{ transformOrigin: '97px 51px' }}>
            <line x1={97} y1={51} x2={104} y2={75} stroke={SKIN} strokeWidth={7.2} strokeLinecap="round" />
            <Dumbbell x={105} y={78} color={secondary} />
          </g>
        </g>
      );

    case 'front_raise':
      return (
        <g>
          <Floor y={106} />
          <Shoe x={76} y={101} color={primary} />
          <line x1={73} y1={72} x2={73} y2={99} stroke={SKIN_SHADE} strokeWidth={8.2} strokeLinecap="round" />
          <line x1={79} y1={72} x2={79} y2={99} stroke={SKIN} strokeWidth={8.2} strokeLinecap="round" />
          <rect x={66} y={63} width={21} height={14} rx={6} fill={SHORTS} />
          <rect x={65} y={37} width={23} height={29} rx={9} fill={primary} />
          <Head x={77} y={24} accent={secondary} r={10.5} side />
          {/* Forward raising arm */}
          <g className="anim anim-front-raise" style={{ transformOrigin: '78px 43px' }}>
            <line x1={78} y1={43} x2={83} y2={70} stroke={SKIN} strokeWidth={7.8} strokeLinecap="round" />
            <Dumbbell x={84} y={73} color={secondary} />
          </g>
        </g>
      );

    /* ============ ARMS ============ */
    case 'bicep_curl':
      return (
        <g>
          <Floor y={106} />
          <Shoe x={76} y={101} color={primary} />
          <line x1={72} y1={72} x2={72} y2={99} stroke={SKIN_SHADE} strokeWidth={8.2} strokeLinecap="round" />
          <line x1={78} y1={72} x2={78} y2={99} stroke={SKIN} strokeWidth={8.2} strokeLinecap="round" />
          <rect x={64} y={63} width={22} height={14} rx={6} fill={SHORTS} />
          <rect x={64} y={37} width={22} height={29} rx={9} fill={primary} />
          <Head x={76} y={24} accent={secondary} r={10.5} side />
          {/* Upper arm pinned */}
          <line x1={76} y1={44} x2={76} y2={58} stroke={SKIN} strokeWidth={8.5} strokeLinecap="round" />
          {/* Forearm curling dumbbell */}
          <g className="anim anim-curl" style={{ transformOrigin: '76px 58px' }}>
            <line x1={76} y1={58} x2={97} y2={59} stroke={SKIN} strokeWidth={7.5} strokeLinecap="round" />
            <Dumbbell x={100} y={59} color={secondary} vertical />
          </g>
          {/* Cute flex pop badge */}
          <circle cx={88} cy={46} r={3} fill={secondary} className="anim anim-shimmer" style={{ transformOrigin: '88px 46px' }} />
        </g>
      );

    case 'hammer_curl':
      return (
        <g>
          <Floor y={106} />
          <Shoe x={68} y={101} color={primary} flip />
          <Shoe x={92} y={101} color={primary} />
          <line x1={72} y1={72} x2={70} y2={99} stroke={SKIN} strokeWidth={8} strokeLinecap="round" />
          <line x1={88} y1={72} x2={90} y2={99} stroke={SKIN} strokeWidth={8} strokeLinecap="round" />
          <rect x={66} y={64} width={28} height={14} rx={6} fill={SHORTS} />
          <rect x={64} y={38} width={32} height={29} rx={10} fill={primary} />
          <Head x={80} y={25} accent={secondary} r={10.5} />
          {/* Alternating hammer curls */}
          <line x1={62} y1={44} x2={58} y2={58} stroke={SKIN} strokeWidth={7.5} strokeLinecap="round" />
          <g className="anim anim-curl" style={{ transformOrigin: '58px 58px' }}>
            <line x1={58} y1={58} x2={58} y2={76} stroke={SKIN} strokeWidth={7} strokeLinecap="round" />
            <Dumbbell x={58} y={78} color={secondary} />
          </g>
          <line x1={98} y1={44} x2={102} y2={58} stroke={SKIN} strokeWidth={7.5} strokeLinecap="round" />
          <g className="anim anim-curl-alt" style={{ transformOrigin: '102px 58px' }}>
            <line x1={102} y1={58} x2={102} y2={76} stroke={SKIN} strokeWidth={7} strokeLinecap="round" />
            <Dumbbell x={102} y={78} color={secondary} />
          </g>
        </g>
      );

    case 'tricep_pushdown':
      return (
        <g>
          <Floor y={106} />
          {/* Cable machine */}
          <rect x={118} y={14} width={14} height={90} rx={4} fill={METAL_DARK} />
          <line x1={120} y1={22} x2={92} y2={22} stroke={METAL_DARK} strokeWidth={5} strokeLinecap="round" />
          {/* Athlete */}
          <Shoe x={66} y={101} color={primary} />
          <line x1={62} y1={72} x2={62} y2={99} stroke={SKIN_SHADE} strokeWidth={8} strokeLinecap="round" />
          <line x1={68} y1={72} x2={68} y2={99} stroke={SKIN} strokeWidth={8} strokeLinecap="round" />
          <rect x={55} y={63} width={21} height={14} rx={6} fill={SHORTS} />
          <rect x={54} y={37} width={23} height={29} rx={9} fill={primary} />
          <Head x={67} y={24} accent={secondary} r={10.2} side />
          {/* Upper arm pinned */}
          <line x1={68} y1={44} x2={71} y2={59} stroke={SKIN} strokeWidth={7.8} strokeLinecap="round" />
          {/* Forearm pushing cable down */}
          <g className="anim anim-tricep" style={{ transformOrigin: '71px 59px' }}>
            <line x1={92} y1={22} x2={94} y2={59} stroke={METAL} strokeWidth={2.2} strokeDasharray="3 2" />
            <line x1={71} y1={59} x2={94} y2={59} stroke={SKIN} strokeWidth={7.5} strokeLinecap="round" />
            <rect x={90} y={55} width={9} height={8} rx={3} fill={secondary} />
          </g>
        </g>
      );

    case 'skull_crusher':
      return (
        <g>
          <Floor y={104} />
          {/* Bench */}
          <rect x={36} y={76} width={78} height={9} rx={4} fill={BENCH} />
          <rect x={46} y={84} width={7} height={20} rx={3} fill={BENCH_LEG} />
          <rect x={97} y={84} width={7} height={20} rx={3} fill={BENCH_LEG} />
          {/* Athlete */}
          <Shoe x={123} y={99} color={primary} />
          <path d="M 106 76 L 118 82 L 122 97" stroke={SKIN} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <rect x={84} y={67} width={24} height={11} rx={5.5} fill={SHORTS} />
          <rect x={51} y={64} width={38} height={14} rx={7} fill={primary} />
          <Head x={42} y={66} accent={secondary} r={10} side />
          {/* Vertical upper arm */}
          <line x1={68} y1={65} x2={68} y2={46} stroke={SKIN} strokeWidth={8} strokeLinecap="round" />
          {/* Forearm bending behind forehead */}
          <g className="anim anim-skull" style={{ transformOrigin: '68px 46px' }}>
            <line x1={68} y1={46} x2={68} y2={28} stroke={SKIN} strokeWidth={7.2} strokeLinecap="round" />
            <circle cx={68} cy={25} r={9} fill={secondary} />
            <circle cx={68} cy={25} r={4.2} fill={METAL_DARK} />
          </g>
        </g>
      );

    case 'concentration_curl':
      return (
        <g>
          <Floor y={105} />
          {/* Bench seat */}
          <rect x={42} y={74} width={52} height={9} rx={4} fill={BENCH} />
          <rect x={50} y={82} width={7} height={22} rx={3} fill={BENCH_LEG} />
          <rect x={80} y={82} width={7} height={22} rx={3} fill={BENCH_LEG} />
          {/* Seated athlete */}
          <Shoe x={96} y={100} color={primary} />
          <path d="M 70 72 L 94 74 L 95 97" stroke={SKIN} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <rect x={56} y={64} width={24} height={13} rx={6} fill={SHORTS} />
          <path d="M 60 66 L 74 42" stroke={primary} strokeWidth={15} strokeLinecap="round" />
          <Head x={82} y={30} accent={secondary} r={10.2} side />
          {/* Upper arm braced on knee */}
          <line x1={74} y1={46} x2={86} y2={71} stroke={SKIN} strokeWidth={7.8} strokeLinecap="round" />
          {/* Curling forearm */}
          <g className="anim anim-curl" style={{ transformOrigin: '86px 71px' }}>
            <line x1={86} y1={71} x2={106} y2={70} stroke={SKIN} strokeWidth={7.2} strokeLinecap="round" />
            <Dumbbell x={109} y={70} color={secondary} vertical />
          </g>
        </g>
      );

    /* ============ CORE ============ */
    case 'plank':
      return (
        <g>
          <Floor y={102} />
          {/* Mat */}
          <rect x={18} y={96} width={124} height={6} rx={3} fill={secondary} opacity={0.45} />
          {/* Core glow shimmer */}
          <ellipse
            cx={78}
            cy={78}
            rx={22}
            ry={11}
            fill={secondary}
            opacity={0.35}
            className="anim anim-shimmer"
            style={{ transformOrigin: '78px 78px' }}
          />
          <g className="anim anim-breath" style={{ transformOrigin: '80px 80px' }}>
            <Shoe x={30} y={90} color={primary} flip />
            <line x1={35} y1={88} x2={70} y2={82} stroke={SKIN} strokeWidth={8.5} strokeLinecap="round" />
            <line x1={62} y1={83} x2={81} y2={80} stroke={SHORTS} strokeWidth={11} strokeLinecap="round" />
            <line x1={74} y1={81} x2={106} y2={76} stroke={primary} strokeWidth={14} strokeLinecap="round" />
            {/* Forearm propped */}
            <path d="M 103 78 L 106 94 L 122 94" stroke={SKIN} strokeWidth={7.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <Head x={118} y={67} accent={secondary} r={10.2} side effort />
          </g>
          {/* Floating sparkle stars */}
          <circle cx={72} cy={62} r={2.8} fill={primary} className="anim anim-shimmer" style={{ transformOrigin: '72px 62px' }} />
          <circle cx={88} cy={59} r={2.2} fill={secondary} className="anim anim-shimmer" style={{ transformOrigin: '88px 59px' }} />
        </g>
      );

    case 'crunches':
      return (
        <g>
          <Floor y={102} />
          <rect x={18} y={96} width={124} height={6} rx={3} fill={secondary} opacity={0.45} />
          {/* Bent knees on mat */}
          <Shoe x={122} y={92} color={primary} />
          <path d="M 80 90 L 102 69 L 120 90" stroke={SKIN} strokeWidth={8.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <rect x={70} y={84} width={22} height={11} rx={5.5} fill={SHORTS} />
          {/* Animated crunching torso */}
          <g className="anim anim-crunch" style={{ transformOrigin: '74px 89px' }}>
            <line x1={74} y1={89} x2={42} y2={84} stroke={primary} strokeWidth={14} strokeLinecap="round" />
            <Head x={32} y={78} accent={secondary} r={10} side effort />
            <path d="M 50 83 L 40 70 L 31 73" stroke={SKIN} strokeWidth={6.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
        </g>
      );

    case 'hanging_leg_raise':
      return (
        <g>
          <Floor y={106} />
          {/* Pull-up bar */}
          <line x1={38} y1={14} x2={122} y2={14} stroke={METAL_DARK} strokeWidth={6} strokeLinecap="round" />
          <line x1={72} y1={14} x2={72} y2={38} stroke={SKIN} strokeWidth={7} strokeLinecap="round" />
          <line x1={88} y1={14} x2={88} y2={38} stroke={SKIN} strokeWidth={7} strokeLinecap="round" />
          <circle cx={72} cy={14} r={4} fill={SKIN} />
          <circle cx={88} cy={14} r={4} fill={SKIN} />
          {/* Hanging torso */}
          <rect x={68} y={38} width={24} height={27} rx={9} fill={primary} />
          <rect x={69} y={59} width={22} height={12} rx={5.5} fill={SHORTS} />
          <Head x={80} y={29} accent={secondary} r={9.8} side effort />
          {/* Lifting legs */}
          <g className="anim anim-leg-lift" style={{ transformOrigin: '80px 66px' }}>
            <line x1={80} y1={66} x2={83} y2={98} stroke={SKIN} strokeWidth={8.5} strokeLinecap="round" />
            <Shoe x={86} y={99} color={primary} />
          </g>
        </g>
      );

    /* ============ CARDIO / FAT LOSS ============ */
    case 'jumping_jacks':
      return (
        <g>
          <Floor y={106} />
          <g className="anim anim-cardio-hop" style={{ transformOrigin: '80px 64px' }}>
            {/* Arms */}
            <g className="anim anim-jack-arm-l" style={{ transformOrigin: '70px 44px' }}>
              <line x1={70} y1={44} x2={68} y2={72} stroke={SKIN_SHADE} strokeWidth={7} strokeLinecap="round" />
              <circle cx={68} cy={73} r={3.8} fill={SKIN} />
            </g>
            <g className="anim anim-jack-arm-r" style={{ transformOrigin: '90px 44px' }}>
              <line x1={90} y1={44} x2={92} y2={72} stroke={SKIN} strokeWidth={7} strokeLinecap="round" />
              <circle cx={92} cy={73} r={3.8} fill={SKIN} />
            </g>
            {/* Legs */}
            <g className="anim anim-jack-leg-l" style={{ transformOrigin: '74px 72px' }}>
              <line x1={74} y1={72} x2={72} y2={100} stroke={SKIN_SHADE} strokeWidth={8} strokeLinecap="round" />
              <Shoe x={70} y={101} color={primary} flip />
            </g>
            <g className="anim anim-jack-leg-r" style={{ transformOrigin: '86px 72px' }}>
              <line x1={86} y1={72} x2={88} y2={100} stroke={SKIN} strokeWidth={8} strokeLinecap="round" />
              <Shoe x={90} y={101} color={primary} />
            </g>
            {/* Torso & Head */}
            <rect x={68} y={40} width={24} height={28} rx={9} fill={primary} />
            <rect x={69} y={63} width={22} height={12} rx={5.5} fill={SHORTS} />
            <Head x={80} y={29} accent={secondary} r={10} />
          </g>
        </g>
      );

    case 'high_knees':
      return (
        <g>
          <Floor y={106} />
          <g className="anim anim-cardio-hop" style={{ transformOrigin: '80px 64px' }}>
            {/* Back arm */}
            <g className="anim anim-run-arm-r" style={{ transformOrigin: '76px 46px' }}>
              <path d="M 76 46 L 84 62 L 96 56" stroke={SKIN_SHADE} strokeWidth={6.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </g>
            {/* Back leg */}
            <g className="anim anim-high-knee-r" style={{ transformOrigin: '78px 70px' }}>
              <line x1={78} y1={70} x2={78} y2={100} stroke={SKIN_SHADE} strokeWidth={8} strokeLinecap="round" />
              <Shoe x={82} y={101} color={primary} />
            </g>
            {/* Torso & Head */}
            <rect x={69} y={41} width={22} height={27} rx={9} fill={primary} />
            <rect x={69} y={63} width={22} height={12} rx={5.5} fill={SHORTS} />
            <Head x={82} y={30} accent={secondary} r={9.8} side effort />
            {/* Front leg */}
            <g className="anim anim-high-knee-l" style={{ transformOrigin: '82px 70px' }}>
              <line x1={82} y1={70} x2={82} y2={100} stroke={SKIN} strokeWidth={8.5} strokeLinecap="round" />
              <Shoe x={86} y={101} color={primary} />
            </g>
            {/* Front arm */}
            <g className="anim anim-run-arm-l" style={{ transformOrigin: '80px 46px' }}>
              <path d="M 80 46 L 88 61 L 100 54" stroke={SKIN} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </g>
          </g>
        </g>
      );

    case 'shadow_boxing':
      return (
        <g>
          <Floor y={106} />
          {/* Athletic guard legs */}
          <line x1={68} y1={70} x2={58} y2={101} stroke={SKIN_SHADE} strokeWidth={8.5} strokeLinecap="round" />
          <Shoe x={56} y={101} color={primary} flip />
          <line x1={86} y1={70} x2={98} y2={101} stroke={SKIN} strokeWidth={8.5} strokeLinecap="round" />
          <Shoe x={102} y={101} color={primary} />
          <rect x={66} y={63} width={24} height={12} rx={5.5} fill={SHORTS} />
          {/* Bobbing boxer upper body */}
          <g className="anim anim-box-bob" style={{ transformOrigin: '78px 66px' }}>
            {/* Back punch */}
            <g className="anim anim-punch-r" style={{ transformOrigin: '80px 46px' }}>
              <line x1={80} y1={46} x2={98} y2={44} stroke={SKIN_SHADE} strokeWidth={7} strokeLinecap="round" />
              <circle cx={102} cy={44} r={6} fill={secondary} />
            </g>
            <rect x={65} y={40} width={25} height={26} rx={9} fill={primary} />
            <Head x={79} y={29} accent={secondary} r={10} side effort />
            {/* Front jab */}
            <g className="anim anim-punch-l" style={{ transformOrigin: '82px 49px' }}>
              <line x1={82} y1={49} x2={100} y2={48} stroke={SKIN} strokeWidth={7.5} strokeLinecap="round" />
              <circle cx={104} cy={48} r={6.5} fill={primary} stroke="#FFFFFF" strokeWidth={1.5} />
            </g>
          </g>
        </g>
      );

    case 'burpee':
      return (
        <g>
          <Floor y={106} />
          <g className="anim anim-burpee-body" style={{ transformOrigin: '80px 98px' }}>
            {/* Arms swing overhead at hop peak */}
            <g className="anim anim-burpee-arms" style={{ transformOrigin: '70px 44px' }}>
              <line x1={70} y1={44} x2={70} y2={70} stroke={SKIN_SHADE} strokeWidth={6.5} strokeLinecap="round" />
            </g>
            <g className="anim anim-burpee-arms" style={{ transformOrigin: '90px 44px' }}>
              <line x1={90} y1={44} x2={90} y2={70} stroke={SKIN} strokeWidth={6.5} strokeLinecap="round" />
            </g>
            {/* Legs */}
            <line x1={74} y1={70} x2={72} y2={100} stroke={SKIN_SHADE} strokeWidth={8} strokeLinecap="round" />
            <Shoe x={70} y={101} color={primary} flip />
            <line x1={86} y1={70} x2={88} y2={100} stroke={SKIN} strokeWidth={8} strokeLinecap="round" />
            <Shoe x={90} y={101} color={primary} />
            {/* Torso & Head */}
            <rect x={68} y={40} width={24} height={28} rx={9} fill={primary} />
            <rect x={69} y={63} width={22} height={12} rx={5.5} fill={SHORTS} />
            <Head x={80} y={29} accent={secondary} r={9.8} effort />
          </g>
        </g>
      );

    case 'treadmill_walk':
      return (
        <g>
          <Floor y={106} />
          {/* Sleek treadmill deck & console */}
          <path d="M 38 98 L 116 86" stroke={METAL_DARK} strokeWidth={9} strokeLinecap="round" />
          <path d="M 40 97 L 114 86" stroke={METAL} strokeWidth={4} strokeLinecap="round" strokeDasharray="7 5" />
          <line x1={110} y1={86} x2={116} y2={42} stroke={METAL_DARK} strokeWidth={6} strokeLinecap="round" />
          <rect x={103} y={36} width={22} height={10} rx={4} fill={METAL_DARK} />
          <rect x={107} y={39} width={12} height={4} rx={1.5} fill={secondary} />
          {/* Walker on inclined belt */}
          <g transform="translate(-4, -4)">
            <g className="anim anim-run-arm-r" style={{ transformOrigin: '74px 44px' }}>
              <path d="M 74 44 L 82 58 L 94 53" stroke={SKIN_SHADE} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </g>
            <g className="anim anim-stride-r" style={{ transformOrigin: '76px 68px' }}>
              <line x1={76} y1={68} x2={76} y2={95} stroke={SKIN_SHADE} strokeWidth={7.5} strokeLinecap="round" />
              <Shoe x={80} y={96} color={primary} />
            </g>
            <rect x={68} y={39} width={20} height={26} rx={8.5} fill={primary} />
            <rect x={68} y={60} width={20} height={11} rx={5} fill={SHORTS} />
            <Head x={81} y={28} accent={secondary} r={9.5} side />
            <g className="anim anim-stride-l" style={{ transformOrigin: '80px 68px' }}>
              <line x1={80} y1={68} x2={80} y2={95} stroke={SKIN} strokeWidth={8} strokeLinecap="round" />
              <Shoe x={84} y={96} color={primary} />
            </g>
            <g className="anim anim-run-arm-l" style={{ transformOrigin: '78px 44px' }}>
              <path d="M 78 44 L 86 58 L 98 53" stroke={SKIN} strokeWidth={6.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </g>
          </g>
        </g>
      );

    default:
      return null;
  }
}

const TARGET_GLOW_SPOT: Record<AnimationKey, { cx: number; cy: number; rx: number; ry: number }> = {
  bench_press: { cx: 70, cy: 62, rx: 18, ry: 12 },
  incline_bench: { cx: 66, cy: 56, rx: 17, ry: 12 },
  pushup: { cx: 94, cy: 68, rx: 17, ry: 11 },
  cable_fly: { cx: 80, cy: 50, rx: 19, ry: 12 },
  db_fly: { cx: 80, cy: 64, rx: 19, ry: 11 },
  pullup: { cx: 80, cy: 58, rx: 20, ry: 14 },
  lat_pulldown: { cx: 80, cy: 54, rx: 20, ry: 14 },
  bent_row: { cx: 78, cy: 48, rx: 19, ry: 12 },
  seated_row: { cx: 52, cy: 52, rx: 15, ry: 13 },
  single_arm_row: { cx: 76, cy: 48, rx: 17, ry: 11 },
  squat: { cx: 80, cy: 76, rx: 22, ry: 15 },
  leg_press: { cx: 78, cy: 64, rx: 21, ry: 14 },
  rdl: { cx: 70, cy: 78, rx: 14, ry: 16 },
  deadlift: { cx: 80, cy: 74, rx: 21, ry: 15 },
  lunges: { cx: 88, cy: 76, rx: 18, ry: 14 },
  leg_curl: { cx: 108, cy: 60, rx: 18, ry: 11 },
  ohp: { cx: 80, cy: 42, rx: 21, ry: 11 },
  lateral_raise: { cx: 80, cy: 44, rx: 24, ry: 10 },
  rear_delt_fly: { cx: 80, cy: 49, rx: 23, ry: 11 },
  front_raise: { cx: 78, cy: 44, rx: 16, ry: 11 },
  bicep_curl: { cx: 80, cy: 50, rx: 13, ry: 13 },
  hammer_curl: { cx: 80, cy: 52, rx: 24, ry: 12 },
  tricep_pushdown: { cx: 72, cy: 52, rx: 13, ry: 13 },
  skull_crusher: { cx: 68, cy: 50, rx: 13, ry: 13 },
  concentration_curl: { cx: 82, cy: 58, rx: 13, ry: 13 },
  plank: { cx: 78, cy: 78, rx: 24, ry: 12 },
  crunches: { cx: 66, cy: 84, rx: 20, ry: 11 },
  hanging_leg_raise: { cx: 80, cy: 66, rx: 18, ry: 13 },
  jumping_jacks: { cx: 80, cy: 58, rx: 24, ry: 18 },
  high_knees: { cx: 80, cy: 62, rx: 22, ry: 17 },
  shadow_boxing: { cx: 82, cy: 50, rx: 24, ry: 15 },
  burpee: { cx: 80, cy: 62, rx: 24, ry: 18 },
  treadmill_walk: { cx: 76, cy: 62, rx: 22, ry: 17 },
};

export const ExerciseCartoon = memo(function ExerciseCartoon({
  animationKey,
  muscleGroup,
  gifUrl,
  alt = 'Exercise animation',
  className = '',
  paused = false,
  speed = 1,
  isHero = false,
}: ExerciseCartoonProps) {
  const theme = getMuscleTheme(muscleGroup);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [gifUrl]);

  const showGif = Boolean(gifUrl && gifUrl.trim().length > 0 && !imgFailed);

  if (showGif) {
    return (
      <img
        src={gifUrl}
        alt={alt}
        className={`w-full h-full object-contain rounded-2xl ${className}`}
        loading="lazy"
        onError={() => setImgFailed(true)}
      />
    );
  }

  const glow = TARGET_GLOW_SPOT[animationKey] ?? TARGET_GLOW_SPOT.bench_press;
  const tempoScale = speed === 0.5 ? 2 : 1;

  return (
    <svg
      viewBox="0 0 160 118"
      className={`cartoon-svg w-full h-full select-none ${className}`}
      role="img"
      aria-label={alt}
      data-paused={paused ? 'true' : 'false'}
      data-hero={isHero ? 'true' : 'false'}
      style={{ ['--tempo-scale' as string]: tempoScale }}
    >
      {/* Crisp flat color/opacity active-muscle highlight (NO glow filter) */}
      <ellipse
        cx={glow.cx}
        cy={glow.cy}
        rx={glow.rx}
        ry={glow.ry}
        fill={theme.primary}
        className="muscle-highlight"
      />

      {renderScene(animationKey, theme.primary, theme.secondary)}
    </svg>
  );
});

