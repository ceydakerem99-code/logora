import { Circle, Ellipse, G, Path, Defs, RadialGradient, Stop, LinearGradient } from 'react-native-svg';
import { alpha, gradId, shade } from './utils';

interface RealisticEyeProps {
  cx: number;
  cy: number;
  r: number;
  eyeColor: string;
  wink?: 'left' | 'right' | false;
  scale?: number;
  uid: string;
}

export function RealisticEye({ cx, cy, r, eyeColor, wink, scale = 1, uid }: RealisticEyeProps) {
  const sr = r * scale;

  if (wink) {
    return (
      <G>
        <Path
          d={`M ${cx - sr * 1.1} ${cy + 1} Q ${cx} ${cy - sr * 0.55} ${cx + sr * 1.1} ${cy + 1}`}
          stroke={shade('#1E293B', 20)}
          strokeWidth={2.8}
          fill="none"
          strokeLinecap="round"
        />
        <Path
          d={`M ${cx - sr * 0.9} ${cy + 2} Q ${cx} ${cy - sr * 0.35} ${cx + sr * 0.9} ${cy + 2}`}
          stroke="#FFFFFF"
          strokeWidth={1}
          fill="none"
          strokeLinecap="round"
          opacity={0.35}
        />
      </G>
    );
  }

  const irisId = gradId('iris', uid);

  return (
    <G>
      {/* Eye socket shadow */}
      <Ellipse cx={cx} cy={cy + 1} rx={sr * 1.05} ry={sr * 0.95} fill={alpha('#000000', 0.08)} />

      {/* Sclera */}
      <Ellipse cx={cx} cy={cy} rx={sr} ry={sr * 0.92} fill="#FAFAFA" stroke={alpha('#64748B', 0.25)} strokeWidth={0.8} />

      {/* Upper eyelid */}
      <Path
        d={`M ${cx - sr} ${cy - sr * 0.15} Q ${cx} ${cy - sr * 1.05} ${cx + sr} ${cy - sr * 0.15}`}
        fill={alpha('#000000', 0.06)}
      />

      <Defs>
        <RadialGradient id={irisId} cx="40%" cy="35%" rx="60%" ry="60%">
          <Stop offset="0%" stopColor={shade(eyeColor, 40)} />
          <Stop offset="45%" stopColor={eyeColor} />
          <Stop offset="100%" stopColor={shade(eyeColor, -45)} />
        </RadialGradient>
      </Defs>

      {/* Iris */}
      <Circle cx={cx} cy={cy + sr * 0.06} r={sr * 0.58} fill={`url(#${irisId})`} />

      {/* Pupil */}
      <Circle cx={cx} cy={cy + sr * 0.1} r={sr * 0.26} fill="#0A0A0A" />

      {/* Primary catchlight */}
      <Circle cx={cx + sr * 0.22} cy={cy - sr * 0.08} r={sr * 0.2} fill="#FFFFFF" opacity={0.95} />
      {/* Secondary catchlight */}
      <Circle cx={cx - sr * 0.18} cy={cy + sr * 0.18} r={sr * 0.08} fill="#FFFFFF" opacity={0.55} />

      {/* Lower lash hint */}
      <Path
        d={`M ${cx - sr * 0.7} ${cy + sr * 0.55} Q ${cx} ${cy + sr * 0.75} ${cx + sr * 0.7} ${cy + sr * 0.55}`}
        stroke={alpha('#1E293B', 0.35)}
        strokeWidth={1.2}
        fill="none"
      />
    </G>
  );
}

interface RealisticMouthProps {
  cx: number;
  cy: number;
  kind: string;
}

export function RealisticMouth({ cx, cy, kind }: RealisticMouthProps) {
  switch (kind) {
    case 'smile-wide':
      return (
        <G>
          <Path
            d={`M ${cx - 13} ${cy - 1} Q ${cx} ${cy + 13} ${cx + 13} ${cy - 1}`}
            stroke="#C4756A"
            strokeWidth={2.4}
            fill="#FF8A80"
            strokeLinecap="round"
          />
          <Path
            d={`M ${cx - 9} ${cy + 1} Q ${cx} ${cy + 8} ${cx + 9} ${cy + 1}`}
            fill="#FFFFFF"
            opacity={0.35}
          />
        </G>
      );
    case 'frown':
      return (
        <Path
          d={`M ${cx - 10} ${cy + 7} Q ${cx} ${cy - 2} ${cx + 10} ${cy + 7}`}
          stroke="#B45309"
          strokeWidth={2.2}
          fill="none"
          strokeLinecap="round"
        />
      );
    case 'open':
      return (
        <G>
          <Ellipse cx={cx} cy={cy + 3} rx={8} ry={10} fill="#3F1D1D" />
          <Ellipse cx={cx} cy={cy + 1} rx={6} ry={4} fill="#FF6B6B" opacity={0.7} />
        </G>
      );
    case 'determined':
      return (
        <Path
          d={`M ${cx - 9} ${cy + 5} L ${cx + 9} ${cy + 5}`}
          stroke="#92400E"
          strokeWidth={2.8}
          strokeLinecap="round"
        />
      );
    default:
      return (
        <Path
          d={`M ${cx - 10} ${cy} Q ${cx} ${cy + 9} ${cx + 10} ${cy}`}
          stroke="#C4756A"
          strokeWidth={2}
          fill="none"
          strokeLinecap="round"
        />
      );
  }
}

interface RealisticNoseProps {
  cx: number;
  cy: number;
  color: string;
  type: 'round' | 'triangle' | 'beak';
}

export function RealisticNose({ cx, cy, color, type }: RealisticNoseProps) {
  if (type === 'beak') {
    return (
      <G>
        <Path d={`M ${cx} ${cy - 4} L ${cx + 7} ${cy + 6} L ${cx - 7} ${cy + 6} Z`} fill={color} stroke={shade(color, -30)} strokeWidth={1} />
        <Path d={`M ${cx} ${cy - 2} L ${cx + 4} ${cy + 4} L ${cx - 4} ${cy + 4} Z`} fill={shade(color, 25)} opacity={0.5} />
      </G>
    );
  }
  if (type === 'triangle') {
    return (
      <G>
        <Path d={`M ${cx} ${cy - 5} L ${cx + 6} ${cy + 5} L ${cx - 6} ${cy + 5} Z`} fill={color} stroke={shade(color, -25)} strokeWidth={0.8} />
        <Ellipse cx={cx - 2} cy={cy + 2} rx={1.2} ry={0.8} fill={alpha('#000000', 0.25)} />
        <Ellipse cx={cx + 2} cy={cy + 2} rx={1.2} ry={0.8} fill={alpha('#000000', 0.25)} />
        <Circle cx={cx - 1} cy={cy - 1} r={1.5} fill="#FFFFFF" opacity={0.45} />
      </G>
    );
  }
  return (
    <G>
      <Ellipse cx={cx} cy={cy} rx={6} ry={5} fill={color} stroke={shade(color, -20)} strokeWidth={0.8} />
      <Ellipse cx={cx - 2} cy={cy + 1} rx={1.3} ry={1} fill={alpha('#000000', 0.22)} />
      <Ellipse cx={cx + 2} cy={cy + 1} rx={1.3} ry={1} fill={alpha('#000000', 0.22)} />
      <Ellipse cx={cx - 1.5} cy={cy - 1.5} rx={2} ry={1.2} fill="#FFFFFF" opacity={0.5} />
    </G>
  );
}

interface FurHighlightProps {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  color: string;
}

export function FurHighlight({ cx, cy, rx, ry, color }: FurHighlightProps) {
  return (
    <Ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#FFFFFF" opacity={0.22} />
  );
}

interface HoodieBodyProps {
  a: { outfitColor: string; outfitAccent: string; furColor: string; furColorDark: string };
  uid: string;
  showStar?: boolean;
}

export function HoodieBody({ a, uid, showStar }: HoodieBodyProps) {
  const bodyId = gradId('hoodie', uid);
  const furArmId = gradId('furArm', uid);

  return (
    <G>
      <Defs>
        <LinearGradient id={bodyId} x1="0" y1="0" x2="0.2" y2="1">
          <Stop offset="0%" stopColor={shade(a.outfitColor, 35)} />
          <Stop offset="35%" stopColor={a.outfitColor} />
          <Stop offset="100%" stopColor={shade(a.outfitColor, -35)} />
        </LinearGradient>
        <RadialGradient id={furArmId} cx="50%" cy="30%" rx="50%" ry="50%">
          <Stop offset="0%" stopColor={shade(a.furColor, 20)} />
          <Stop offset="100%" stopColor={a.furColorDark} />
        </RadialGradient>
      </Defs>

      {/* Arms */}
      <Ellipse cx={26} cy={98} rx={11} ry={18} fill={`url(#${furArmId})`} stroke={a.furColorDark} strokeWidth={1} opacity={0.95} />
      <Ellipse cx={94} cy={98} rx={11} ry={18} fill={`url(#${furArmId})`} stroke={a.furColorDark} strokeWidth={1} opacity={0.95} />

      {/* Hoodie torso */}
      <Path
        d="M26 88 C26 76 38 72 60 72 C82 72 94 76 94 88 L90 130 C60 138 30 130 26 88 Z"
        fill={`url(#${bodyId})`}
        stroke={shade(a.outfitColor, -40)}
        strokeWidth={1.5}
      />

      {/* Hood opening shadow */}
      <Path d="M42 74 Q60 84 78 74" stroke={alpha('#000000', 0.15)} strokeWidth={3} fill="none" strokeLinecap="round" />

      {/* Hood strings */}
      <Path d="M52 78 L52 92" stroke={a.outfitAccent} strokeWidth={2.2} strokeLinecap="round" />
      <Path d="M68 78 L68 92" stroke={a.outfitAccent} strokeWidth={2.2} strokeLinecap="round" />
      <Circle cx={52} cy={93} r={2.5} fill={a.outfitAccent} />
      <Circle cx={68} cy={93} r={2.5} fill={a.outfitAccent} />

      {/* Chest highlight */}
      <Ellipse cx={60} cy={92} rx={18} ry={10} fill="#FFFFFF" opacity={0.08} />

      {/* Pocket */}
      <Path
        d="M48 104 Q60 112 72 104 L72 116 Q60 120 48 116 Z"
        fill={shade(a.outfitColor, -15)}
        stroke={shade(a.outfitColor, -35)}
        strokeWidth={1}
        opacity={0.85}
      />

      {showStar && (
        <Path
          d="M60 98 L62 104 L68 104 L63 108 L65 114 L60 110 L55 114 L57 108 L52 104 L58 104 Z"
          fill={a.outfitAccent}
          stroke={shade(a.outfitAccent, -30)}
          strokeWidth={0.8}
        />
      )}

      {/* Paws */}
      <Ellipse cx={26} cy={124} rx={11} ry={7} fill={a.furColor} stroke={a.furColorDark} strokeWidth={1.2} />
      <Ellipse cx={94} cy={124} rx={11} ry={7} fill={a.furColor} stroke={a.furColorDark} strokeWidth={1.2} />
      {[22, 26, 30].map((x) => (
        <Circle key={`l${x}`} cx={x} cy={123} r={1.2} fill={alpha('#000000', 0.15)} />
      ))}
      {[90, 94, 98].map((x) => (
        <Circle key={`r${x}`} cx={x} cy={123} r={1.2} fill={alpha('#000000', 0.15)} />
      ))}
    </G>
  );
}
