import Svg, {
  Circle,
  Ellipse,
  G,
  Path,
  Defs,
  LinearGradient,
  RadialGradient,
  Stop,
} from 'react-native-svg';
import type { MascotType } from '@logora/shared/types/database';
import type { MascotState, EquippedAccessories } from '../../../lib/kids/mascot/types';
import type { MascotAppearance } from '../../../lib/kids/mascot/appearance';
import { getAccessoryById } from '../../../lib/kids/mascot/accessories';
import { alpha, gradId, shade } from './mascotArt/utils';
import {
  FurHighlight,
  HoodieBody,
  RealisticEye,
  RealisticMouth,
  RealisticNose,
} from './mascotArt/primitives';

interface MascotAvatarSvgProps {
  type: MascotType;
  state?: MascotState;
  size: number;
  appearance: MascotAppearance;
  accessories?: EquippedAccessories;
}

function getExpression(state: MascotState) {
  switch (state) {
    case 'happy':
    case 'celebrate':
    case 'victory':
      return { mouth: 'smile-wide', eyeScale: 1.04, wink: false as const };
    case 'sad':
      return { mouth: 'frown', eyeScale: 0.9, wink: false as const };
    case 'thinking':
      return { mouth: 'neutral', eyeScale: 1, wink: 'right' as const };
    case 'surprised':
      return { mouth: 'open', eyeScale: 1.15, wink: false as const };
    case 'guiding':
      return { mouth: 'smile', eyeScale: 1, wink: 'left' as const };
    case 'retry':
      return { mouth: 'determined', eyeScale: 1, wink: false as const };
    default:
      return { mouth: 'smile', eyeScale: 1, wink: false as const };
  }
}

function AccessoryLayer({ id, size }: { id: string; size: number }) {
  const acc = getAccessoryById(id);
  if (!acc) return null;
  const s = size / 120;

  switch (acc.id) {
    case 'star-hat':
      return (
        <G transform={`translate(${46 * s}, ${4 * s}) scale(${s * 0.9})`}>
          <Path d="M24 2 L29 18 L46 18 L33 28 L38 44 L24 35 L10 44 L15 28 L2 18 L19 18 Z" fill="#FFD93D" stroke="#D97706" strokeWidth={1.5} />
          <Path d="M24 8 L27 18 L36 18 L29 24 L32 34 L24 28 L16 34 L19 24 L12 18 L21 18 Z" fill="#FFF176" opacity={0.6} />
        </G>
      );
    case 'wizard-hat':
      return (
        <G transform={`translate(${34 * s}, ${-2 * s}) scale(${s})`}>
          <Path d="M24 52 L48 52 L36 2 L34 2 Z" fill="#4C1D95" />
          <Path d="M26 52 L46 52 L36 8 Z" fill="#7C3AED" opacity={0.45} />
          <Ellipse cx={36} cy={52} rx={28} ry={8} fill="#5B21B6" />
          <Path d="M30 52 Q36 58 42 52" stroke="#FFD93D" strokeWidth={2} fill="none" />
        </G>
      );
    case 'crown':
      return (
        <G transform={`translate(${38 * s}, ${8 * s}) scale(${s * 0.95})`}>
          <Path d="M2 22 L10 2 L18 16 L26 2 L34 16 L42 2 L42 22 Z" fill="#FBBF24" stroke="#B45309" strokeWidth={1.2} />
          <Circle cx={10} cy={8} r={2} fill="#EF4444" />
          <Circle cx={26} cy={8} r={2} fill="#3B82F6" />
          <Circle cx={42} cy={8} r={2} fill="#22C55E" />
        </G>
      );
    case 'round-glasses':
      return (
        <G transform={`scale(${s})`}>
          <Circle cx={46} cy={54} r={13} stroke="#374151" strokeWidth={2.2} fill="rgba(200,220,255,0.2)" />
          <Circle cx={74} cy={54} r={13} stroke="#374151" strokeWidth={2.2} fill="rgba(200,220,255,0.2)" />
          <Path d="M59 54 L61 54" stroke="#374151" strokeWidth={2.5} />
          <Path d="M34 52 L40 53" stroke="#374151" strokeWidth={2} />
          <Path d="M80 52 L86 53" stroke="#374151" strokeWidth={2} />
        </G>
      );
    case 'cool-glasses':
      return (
        <G transform={`scale(${s})`}>
          <Path d="M30 48 H54 V62 H30 Z" fill="#111827" opacity={0.88} />
          <Path d="M66 48 H90 V62 H66 Z" fill="#111827" opacity={0.88} />
          <Path d="M54 55 H66" stroke="#111827" strokeWidth={2.5} />
          <Path d="M30 50 H54" stroke="#FFFFFF" strokeWidth={0.8} opacity={0.25} />
        </G>
      );
    case 'hero-cape':
      return (
        <G transform={`translate(${18 * s}, ${86 * s}) scale(${s})`}>
          <Path d="M0 4 Q42 36 84 4 L74 64 Q42 84 10 64 Z" fill="#DC2626" />
          <Path d="M8 8 Q42 30 76 8 L68 58 Q42 72 16 58 Z" fill="#EF4444" opacity={0.5} />
        </G>
      );
    case 'magic-cape':
      return (
        <G transform={`translate(${18 * s}, ${86 * s}) scale(${s})`}>
          <Path d="M0 4 Q42 36 84 4 L74 64 Q42 84 10 64 Z" fill="#6D28D9" />
          <Circle cx={20} cy={30} r={2} fill="#FFFFFF" opacity={0.5} />
          <Circle cx={60} cy={20} r={1.5} fill="#FFFFFF" opacity={0.4} />
        </G>
      );
    case 'backpack':
      return (
        <G transform={`translate(${76 * s}, ${90 * s}) scale(${s})`}>
          <Path d="M4 4 H28 V36 H4 Z" fill="#1D4ED8" />
          <Path d="M8 10 H24 V24 H8 Z" fill="#93C5FD" />
          <Path d="M14 0 Q18 6 22 0" stroke="#1E40AF" strokeWidth={2.5} fill="none" />
        </G>
      );
    case 'crystal-pack':
      return (
        <G transform={`translate(${76 * s}, ${90 * s}) scale(${s})`}>
          <Path d="M4 4 H28 V36 H4 Z" fill="#5B21B6" />
          <Path d="M16 8 L22 18 L16 26 L10 18 Z" fill="#C4B5FD" />
          <Path d="M16 10 L20 18 L16 22 L12 18 Z" fill="#FFFFFF" opacity={0.45} />
        </G>
      );
    default:
      return null;
  }
}

function HeadBase({ a, uid, rx, ry }: { a: MascotAppearance; uid: string; rx: number; ry: number }) {
  const headId = gradId('head', uid);
  return (
    <G>
      <Defs>
        <RadialGradient id={headId} cx="38%" cy="32%" rx="55%" ry="55%">
          <Stop offset="0%" stopColor={shade(a.furColor, 30)} />
          <Stop offset="55%" stopColor={a.furColor} />
          <Stop offset="100%" stopColor={a.furColorDark} />
        </RadialGradient>
      </Defs>
      <Ellipse cx={60} cy={54} rx={rx} ry={ry} fill={`url(#${headId})`} stroke={shade(a.furColorDark, -10)} strokeWidth={1.5} />
      <FurHighlight cx={48} cy={40} rx={16} ry={10} color={a.furColor} />
      <Ellipse cx={60} cy={72} rx={rx * 0.75} ry={6} fill={alpha('#000000', 0.06)} />
    </G>
  );
}

function RabbitEars({ a, uid }: { a: MascotAppearance; uid: string }) {
  const earId = gradId('ear', uid);
  return (
    <G>
      <Defs>
        <LinearGradient id={earId} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor={shade(a.furColor, 15)} />
          <Stop offset="100%" stopColor={a.furColorDark} />
        </LinearGradient>
      </Defs>
      <Ellipse cx={36} cy={16} rx={9} ry={30} fill={`url(#${earId})`} stroke={a.furColorDark} strokeWidth={1.2} />
      <Ellipse cx={84} cy={16} rx={9} ry={30} fill={`url(#${earId})`} stroke={a.furColorDark} strokeWidth={1.2} />
      <Ellipse cx={36} cy={20} rx={4.5} ry={20} fill="#FFB5A7" opacity={0.75} />
      <Ellipse cx={84} cy={20} rx={4.5} ry={20} fill="#FFB5A7" opacity={0.75} />
    </G>
  );
}

function LionMane({ a }: { a: MascotAppearance }) {
  const tufts = [
    [24, 48, 16], [96, 48, 16], [18, 62, 14], [102, 62, 14],
    [34, 28, 13], [86, 28, 13], [60, 18, 15], [44, 22, 12], [76, 22, 12],
  ];
  return (
    <G>
      {tufts.map(([x, y, r], i) => (
        <Circle key={i} cx={x} cy={y} r={r} fill={a.furColorDark} opacity={0.45 + (i % 3) * 0.08} />
      ))}
      {tufts.map(([x, y, r], i) => (
        <Circle key={`i${i}`} cx={x + 2} cy={y - 2} r={r * 0.55} fill={shade(a.furColorDark, 20)} opacity={0.35} />
      ))}
    </G>
  );
}

function PandaPatches({ a }: { a: MascotAppearance }) {
  return (
    <G>
      <Ellipse cx={36} cy={22} rx={13} ry={19} fill={a.furColorDark} />
      <Ellipse cx={84} cy={22} rx={13} ry={19} fill={a.furColorDark} />
      <Ellipse cx={43} cy={52} rx={15} ry={12} fill={a.furColorDark} />
      <Ellipse cx={77} cy={52} rx={15} ry={12} fill={a.furColorDark} />
      <Ellipse cx={60} cy={62} rx={10} ry={8} fill={a.bellyColor} opacity={0.9} />
    </G>
  );
}

function FoxFeatures({ a }: { a: MascotAppearance }) {
  return (
    <G>
      <Path d="M26 40 L36 6 L46 40 Z" fill={a.furColorDark} stroke={shade(a.furColorDark, -20)} strokeWidth={0.8} />
      <Path d="M74 40 L84 6 L94 40 Z" fill={a.furColorDark} stroke={shade(a.furColorDark, -20)} strokeWidth={0.8} />
      <Path d="M30 38 L36 14 L42 38 Z" fill="#FFB5A7" opacity={0.55} />
      <Path d="M78 38 L84 14 L90 38 Z" fill="#FFB5A7" opacity={0.55} />
      <Path d="M38 66 Q60 90 82 66 L80 78 Q60 96 40 78 Z" fill={a.bellyColor} stroke={alpha('#000000', 0.05)} />
    </G>
  );
}

function OwlPlumage({ a }: { a: MascotAppearance }) {
  return (
    <G>
      <Path d="M18 52 Q8 32 28 18 L40 44 Z" fill={a.furColorDark} />
      <Path d="M102 52 Q112 32 92 18 L80 44 Z" fill={a.furColorDark} />
      {[50, 58, 66, 74].map((x, i) => (
        <Path
          key={i}
          d={`M${x} 78 Q${x + 4} 92 ${x + 8} 78`}
          stroke={shade(a.furColorDark, 10)}
          strokeWidth={1.5}
          fill="none"
          opacity={0.5}
        />
      ))}
    </G>
  );
}

function OwlEyes({ a, uid, expr }: { a: MascotAppearance; uid: string; expr: ReturnType<typeof getExpression> }) {
  const ringId = gradId('owlRing', uid);
  return (
    <G>
      <Defs>
        <RadialGradient id={ringId} cx="50%" cy="50%" rx="50%" ry="50%">
          <Stop offset="70%" stopColor="#FFFFFF" />
          <Stop offset="100%" stopColor="#E2E8F0" />
        </RadialGradient>
      </Defs>
      <Circle cx={43} cy={50} r={17} fill={`url(#${ringId})`} stroke={a.furColorDark} strokeWidth={2} />
      <Circle cx={77} cy={50} r={17} fill={`url(#${ringId})`} stroke={a.furColorDark} strokeWidth={2} />
      <RealisticEye cx={43} cy={51} r={9} eyeColor={a.eyeColor} scale={expr.eyeScale} wink={expr.wink === 'left'} uid={`${uid}-ol`} />
      <RealisticEye cx={77} cy={51} r={9} eyeColor={a.eyeColor} scale={expr.eyeScale} wink={expr.wink === 'right'} uid={`${uid}-or`} />
    </G>
  );
}

function Whiskers({ cy }: { cy: number }) {
  const lines = [
    [34, cy, 14, cy - 3],
    [34, cy + 5, 12, cy + 5],
    [86, cy, 106, cy - 3],
    [86, cy + 5, 108, cy + 5],
  ];
  return (
    <G opacity={0.35}>
      {lines.map(([x1, y1, x2, y2], i) => (
        <Path key={i} d={`M${x1} ${y1} L${x2} ${y2}`} stroke="#64748B" strokeWidth={0.9} strokeLinecap="round" />
      ))}
    </G>
  );
}

function Eyebrows({ expr, cy }: { expr: ReturnType<typeof getExpression>; cy: number }) {
  if (expr.mouth === 'frown') {
    return (
      <G>
        <Path d={`M38 ${cy} Q44 ${cy - 4} 50 ${cy}`} stroke="#8B5E3C" strokeWidth={2} fill="none" strokeLinecap="round" />
        <Path d={`M70 ${cy} Q76 ${cy - 4} 82 ${cy}`} stroke="#8B5E3C" strokeWidth={2} fill="none" strokeLinecap="round" />
      </G>
    );
  }
  if (expr.mouth === 'surprised' || expr.mouth === 'open') {
    return (
      <G>
        <Path d={`M38 ${cy - 2} Q44 ${cy - 8} 50 ${cy - 2}`} stroke="#8B5E3C" strokeWidth={2.2} fill="none" strokeLinecap="round" />
        <Path d={`M70 ${cy - 2} Q76 ${cy - 8} 82 ${cy - 2}`} stroke="#8B5E3C" strokeWidth={2.2} fill="none" strokeLinecap="round" />
      </G>
    );
  }
  return null;
}

export function MascotAvatarSvg({
  type,
  state = 'idle',
  size,
  appearance: a,
  accessories = {},
}: MascotAvatarSvgProps) {
  const expr = getExpression(state);
  const uid = `${type}-${size}`;
  const headWear = accessories.crown ?? accessories.hat;
  const noseType: 'round' | 'triangle' | 'beak' =
    type === 'owl' ? 'beak' : type === 'fox' || type === 'rabbit' ? 'triangle' : 'round';

  const eyeL = type === 'panda' ? { cx: 44, cy: 50, r: 5.5 } : { cx: 46, cy: 50, r: 7.5 };
  const eyeR = type === 'panda' ? { cx: 76, cy: 50, r: 5.5 } : { cx: 74, cy: 50, r: 7.5 };

  return (
    <Svg width={size} height={size * 1.18} viewBox="0 0 120 142">
      {accessories.cape && <AccessoryLayer id={accessories.cape} size={size} />}
      {accessories.backpack && <AccessoryLayer id={accessories.backpack} size={size} />}

      <HoodieBody a={a} uid={uid} showStar={type === 'rabbit'} />

      {type === 'lion' && <LionMane a={a} />}
      {type === 'rabbit' && <RabbitEars a={a} uid={uid} />}

      <HeadBase a={a} uid={uid} rx={type === 'owl' ? 30 : 33} ry={type === 'owl' ? 28 : 34} />

      {type === 'panda' && <PandaPatches a={a} />}
      {type === 'fox' && <FoxFeatures a={a} />}
      {type === 'owl' && <OwlPlumage a={a} />}

      <Ellipse cx={36} cy={63} rx={9} ry={5.5} fill={a.cheekColor} opacity={0.38} />
      <Ellipse cx={84} cy={63} rx={9} ry={5.5} fill={a.cheekColor} opacity={0.38} />

      <Eyebrows expr={expr} cy={38} />

      {type === 'owl' ? (
        <OwlEyes a={a} uid={uid} expr={expr} />
      ) : (
        <G>
          <RealisticEye {...eyeL} eyeColor={a.eyeColor} scale={expr.eyeScale} wink={expr.wink === 'left'} uid={`${uid}-el`} />
          <RealisticEye {...eyeR} eyeColor={a.eyeColor} scale={expr.eyeScale} wink={expr.wink === 'right'} uid={`${uid}-er`} />
        </G>
      )}

      {accessories.glasses && <AccessoryLayer id={accessories.glasses} size={size} />}

      <RealisticNose cx={60} cy={58} color={a.noseColor} type={noseType} />
      <RealisticMouth cx={60} cy={67} kind={expr.mouth} />

      {(type === 'rabbit' || type === 'fox') && <Whiskers cy={64} />}

      {headWear && <AccessoryLayer id={headWear} size={size} />}

      <Ellipse cx={60} cy={139} rx={28} ry={3} fill={alpha('#000000', 0.1)} />
    </Svg>
  );
}
