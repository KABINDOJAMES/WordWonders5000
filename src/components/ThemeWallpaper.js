import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, {
  Defs,
  LinearGradient,
  RadialGradient,
  Stop,
  Rect,
  Path,
  Circle,
  Ellipse,
  Line,
  Polygon,
  G,
} from 'react-native-svg';
import { mulberry32 } from '../utils/seededRng';

function clampByte(n) {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function shiftHex(hex, delta) {
  if (typeof hex !== 'string') return '#1E293B';
  const clean = hex.replace('#', '');
  if (!/^[0-9A-Fa-f]{6}$/.test(clean)) return '#1E293B';
  const r = clampByte(parseInt(clean.slice(0, 2), 16) + delta);
  const g = clampByte(parseInt(clean.slice(2, 4), 16) + delta);
  const b = clampByte(parseInt(clean.slice(4, 6), 16) + delta);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b
    .toString(16)
    .padStart(2, '0')}`;
}

function f(n) {
  return n.toFixed(1);
}

function pineTree(x, baseY, h, color, key) {
  const w1 = h * 0.24;
  const w2 = h * 0.34;
  const w3 = h * 0.44;
  return (
    <G key={key} opacity="0.92">
      <Rect x={f(x - h * 0.04)} y={f(baseY - h * 0.16)} width={f(h * 0.08)} height={f(h * 0.18)} fill={color} />
      <Polygon
        points={`${f(x)},${f(baseY - h)} ${f(x - w1)},${f(baseY - h * 0.56)} ${f(x + w1)},${f(baseY - h * 0.56)}`}
        fill={color}
      />
      <Polygon
        points={`${f(x)},${f(baseY - h * 0.72)} ${f(x - w2)},${f(baseY - h * 0.34)} ${f(x + w2)},${f(baseY - h * 0.34)}`}
        fill={color}
      />
      <Polygon
        points={`${f(x)},${f(baseY - h * 0.48)} ${f(x - w3)},${f(baseY - h * 0.12)} ${f(x + w3)},${f(baseY - h * 0.12)}`}
        fill={color}
      />
    </G>
  );
}

function compassRose(cx, cy, r, color, key) {
  const inner = r * 0.24;
  const diag = r * 0.58;
  const diagIn = r * 0.17;
  return (
    <G key={key} opacity="0.38">
      <Circle cx={cx} cy={cy} r={r * 0.92} fill="none" stroke={color} strokeWidth="1.4" />
      <Circle cx={cx} cy={cy} r={r * 0.74} fill="none" stroke={color} strokeWidth="0.9" strokeDasharray="3 4" />
      {/* Diagonal NE/SE/SW/NW */}
      <Polygon points={`${cx},${cy} ${cx + diagIn},${cy} ${cx + diag * 0.7},${cy - diag * 0.7} ${cx},${cy - diagIn}`} fill={color} opacity="0.55" />
      <Polygon points={`${cx},${cy} ${cx + diagIn},${cy} ${cx + diag * 0.7},${cy + diag * 0.7} ${cx},${cy + diagIn}`} fill={color} opacity="0.55" />
      <Polygon points={`${cx},${cy} ${cx - diagIn},${cy} ${cx - diag * 0.7},${cy + diag * 0.7} ${cx},${cy + diagIn}`} fill={color} opacity="0.55" />
      <Polygon points={`${cx},${cy} ${cx - diagIn},${cy} ${cx - diag * 0.7},${cy - diag * 0.7} ${cx},${cy - diagIn}`} fill={color} opacity="0.55" />
      {/* Main N/E/S/W */}
      <Polygon points={`${cx},${cy - r} ${cx + inner},${cy} ${cx},${cy + r} ${cx - inner},${cy}`} fill={color} />
      <Polygon points={`${cx - r},${cy} ${cx},${cy - inner} ${cx + r},${cy} ${cx},${cy + inner}`} fill={color} />
      <Circle cx={cx} cy={cy} r={r * 0.1} fill="#FFFFFF" />
    </G>
  );
}

function renderWorldMapScene(rng, accent, mid, light) {
  const pins = [
    { x: 64 + rng() * 16, y: 232 + rng() * 18 },
    { x: 112 + rng() * 16, y: 390 + rng() * 18 },
    { x: 184 + rng() * 18, y: 222 + rng() * 18 },
    { x: 204 + rng() * 18, y: 350 + rng() * 24 },
    { x: 274 + rng() * 20, y: 244 + rng() * 20 },
    { x: 298 + rng() * 18, y: 422 + rng() * 18 },
  ];
  const compassX = rng() < 0.5 ? 62 : 296;
  const compassY = 695 - rng() * 28;

  return (
    <G>
      {/* Latitude & longitude graticule */}
      {[120, 210, 300, 390, 480, 570, 660].map((y) => (
        <Line key={`lat-${y}`} x1="0" y1={y} x2="360" y2={y} stroke={light} strokeWidth="0.7" strokeOpacity="0.16" />
      ))}
      {[60, 120, 180, 240, 300].map((x) => (
        <Path
          key={`lon-${x}`}
          d={`M ${x} 0 Q ${180 + (x - 180) * 1.15} 400 ${x} 800`}
          fill="none"
          stroke={light}
          strokeWidth="0.7"
          strokeOpacity="0.14"
        />
      ))}

      {/* Stylized world continents */}
      <G fill={mid} fillOpacity="0.52" stroke={light} strokeWidth="1" strokeOpacity="0.24">
        {/* North America */}
        <Path d="M 14 162 Q 48 134 102 152 Q 134 176 112 222 Q 92 252 80 282 L 62 292 Q 42 260 28 228 Z" />
        {/* South America */}
        <Path d="M 88 320 Q 126 328 142 368 Q 132 426 112 478 Q 96 488 86 438 Q 76 382 88 320 Z" />
        {/* Europe */}
        <Path d="M 164 152 Q 204 134 240 156 Q 232 198 194 210 Q 162 204 164 152 Z" />
        {/* Africa */}
        <Path d="M 166 232 Q 214 226 244 268 Q 252 332 226 408 Q 200 436 184 374 Q 172 308 158 274 Z" />
        {/* Asia */}
        <Path d="M 228 142 Q 294 128 348 168 Q 354 242 324 276 Q 282 292 250 264 Q 232 214 228 142 Z" />
        {/* Australia */}
        <Path d="M 268 398 Q 316 388 338 424 Q 328 468 282 464 Q 260 442 268 398 Z" />
        {/* Greenland / Islands */}
        <Ellipse cx="132" cy="112" rx="18" ry="11" />
        <Ellipse cx="248" cy="378" rx="6" ry="13" />
      </G>

      {/* Dashed trade / flight arcs */}
      <G fill="none" stroke={accent} strokeWidth="1.4" strokeDasharray="5 5" strokeOpacity="0.52">
        <Path d={`M ${f(pins[0].x)} ${f(pins[0].y)} Q 130 165 ${f(pins[2].x)} ${f(pins[2].y)}`} />
        <Path d={`M ${f(pins[2].x)} ${f(pins[2].y)} Q 245 190 ${f(pins[4].x)} ${f(pins[4].y)}`} />
        <Path d={`M ${f(pins[1].x)} ${f(pins[1].y)} Q 160 330 ${f(pins[3].x)} ${f(pins[3].y)}`} />
        <Path d={`M ${f(pins[4].x)} ${f(pins[4].y)} Q 320 330 ${f(pins[5].x)} ${f(pins[5].y)}`} />
      </G>

      {/* Map pins */}
      {pins.map((p, i) => (
        <G key={`pin-${i}`}>
          <Circle cx={f(p.x)} cy={f(p.y)} r="9" fill={accent} fillOpacity="0.18" />
          <Circle cx={f(p.x)} cy={f(p.y)} r="3.4" fill={accent} fillOpacity="0.88" />
        </G>
      ))}

      {/* Subtle topographic rings at bottom */}
      <Path d="M -20 620 Q 120 570 250 618 T 380 595" fill="none" stroke={light} strokeWidth="0.9" strokeOpacity="0.14" />
      <Path d="M -20 660 Q 140 612 270 658 T 380 638" fill="none" stroke={light} strokeWidth="0.9" strokeOpacity="0.12" />

      {compassRose(compassX, compassY, 44, accent, 'compass')}
    </G>
  );
}

function renderNatureScene(subtopic, rng, accent, dark, mid, light) {
  const s = (subtopic || '').toLowerCase();
  const hShift = (rng() - 0.5) * 40;

  // Rivers & Lakes
  if (s.includes('river') || s.includes('lake')) {
    return (
      <G>
        <Path d={`M 0 ${f(520 + hShift)} Q 100 ${f(470 - hShift)} 210 ${f(525 + hShift)} T 360 510 L 360 800 L 0 800 Z`} fill={mid} opacity="0.58" />
        <Path d={`M 0 580 Q 130 545 240 588 T 360 570 L 360 800 L 0 800 Z`} fill={dark} opacity="0.8" />
        {/* Winding shimmering river */}
        <Path
          d="M 162 505 C 225 560, 75 615, 192 678 C 260 715, 145 760, 120 800 L 240 800 C 260 760, 315 712, 232 668 C 125 610, 250 558, 195 505 Z"
          fill="#38BDF8"
          fillOpacity="0.34"
        />
        <Path d="M 166 545 Q 190 548 180 562 M 138 625 Q 175 632 198 648 M 192 720 Q 170 738 158 756" fill="none" stroke="#E0F2FE" strokeWidth="1.6" strokeOpacity="0.45" strokeLinecap="round" />
        {[24, 54, 304, 336].map((tx, i) => pineTree(tx + rng() * 10, 625 + (i % 2) * 32, 74 + rng() * 32, dark, `rt-${i}`))}
      </G>
    );
  }

  // Sky & Weather
  if (s.includes('sky') || s.includes('weather')) {
    return (
      <G>
        <Path d="M -30 480 Q 180 280 390 480" fill="none" stroke={accent} strokeWidth="12" strokeOpacity="0.1" />
        <Path d="M -30 494 Q 180 302 390 494" fill="none" stroke="#38BDF8" strokeWidth="10" strokeOpacity="0.1" />
        {[0, 1, 2, 3].map((i) => {
          const cx = 50 + i * 86 + (rng() - 0.5) * 28;
          const cy = 175 + (i % 2) * 95 + (rng() - 0.5) * 24;
          return (
            <G key={`cl-${i}`} fill="#FFFFFF" fillOpacity="0.14">
              <Ellipse cx={f(cx)} cy={f(cy)} rx="48" ry="18" />
              <Circle cx={f(cx - 20)} cy={f(cy - 10)} r="18" />
              <Circle cx={f(cx + 12)} cy={f(cy - 14)} r="22" />
            </G>
          );
        })}
        {Array.from({ length: 18 }, (_, i) => {
          const rx = rng() * 360;
          const ry = 220 + rng() * 440;
          return <Line key={`rn-${i}`} x1={f(rx)} y1={f(ry)} x2={f(rx - 10)} y2={f(ry + 28)} stroke="#E0F2FE" strokeWidth="1.2" strokeOpacity="0.18" strokeLinecap="round" />;
        })}
        <Path d="M 0 680 Q 90 640 200 676 T 360 660 L 360 800 L 0 800 Z" fill={dark} opacity="0.72" />
      </G>
    );
  }

  // Hills & Trails
  if (s.includes('hill') || s.includes('trail')) {
    return (
      <G>
        <Polygon points={`-10,560 72,${f(385 + hShift)} 165,560`} fill={mid} opacity="0.48" />
        <Polygon points={`105,570 218,${f(345 - hShift)} 335,570`} fill={mid} opacity="0.58" />
        <Polygon points={`218,${f(345 - hShift)} 190,${f(405 - hShift)} 218,${f(395 - hShift)} 245,${f(405 - hShift)}`} fill="#FFFFFF" fillOpacity="0.22" />
        <Path d="M 0 540 Q 95 495 190 545 T 360 520 L 360 800 L 0 800 Z" fill={dark} opacity="0.75" />
        <Path d="M 176 542 C 210 595, 110 640, 215 705 C 258 732, 165 772, 142 800 L 222 800 C 242 768, 290 732, 240 698 C 145 640, 232 595, 194 542 Z" fill={light} fillOpacity="0.18" />
        {[35, 285, 326].map((tx, i) => pineTree(tx, 645 + i * 18, 62 + rng() * 24, dark, `ht-${i}`))}
      </G>
    );
  }

  // Flowers & Fields
  if (s.includes('flower') || s.includes('field')) {
    return (
      <G>
        <Path d="M 0 570 Q 110 515 240 562 T 360 548 L 360 800 L 0 800 Z" fill={mid} opacity="0.5" />
        <Path d="M 0 645 Q 150 598 280 652 T 360 632 L 360 800 L 0 800 Z" fill={dark} opacity="0.82" />
        {Array.from({ length: 14 }, (_, i) => {
          const px = 22 + rng() * 316;
          const py = 620 + rng() * 145;
          const sz = 4 + rng() * 5;
          return (
            <G key={`fl-${i}`} opacity="0.58">
              <Line x1={f(px)} y1={f(py)} x2={f(px)} y2={f(py + 28)} stroke={light} strokeWidth="1.2" strokeOpacity="0.35" />
              <Circle cx={f(px - sz * 0.6)} cy={f(py)} r={f(sz * 0.55)} fill={accent} />
              <Circle cx={f(px + sz * 0.6)} cy={f(py)} r={f(sz * 0.55)} fill={accent} />
              <Circle cx={f(px)} cy={f(py - sz * 0.6)} r={f(sz * 0.55)} fill={accent} />
              <Circle cx={f(px)} cy={f(py + sz * 0.6)} r={f(sz * 0.55)} fill={accent} />
              <Circle cx={f(px)} cy={f(py)} r={f(sz * 0.45)} fill="#FFFFFF" />
            </G>
          );
        })}
      </G>
    );
  }

  // Default: Lush Pine Forest (Trees & Woods)
  return (
    <G>
      {/* Sunbeams slicing through misty canopy */}
      <Polygon points="80,0 145,0 265,680 155,680" fill="#FFFFFF" fillOpacity="0.05" />
      <Polygon points="210,0 265,0 345,680 260,680" fill="#FFFFFF" fillOpacity="0.04" />

      {/* Distant misty ridges */}
      <Path d={`M 0 ${f(475 + hShift)} Q 90 420 185 ${f(468 - hShift)} T 360 448 L 360 800 L 0 800 Z`} fill={light} fillOpacity="0.16" />
      <Path d="M 0 545 Q 110 495 235 540 T 360 518 L 360 800 L 0 800 Z" fill={mid} fillOpacity="0.48" />

      {/* Back forest treeline */}
      {Array.from({ length: 11 }, (_, i) =>
        pineTree(i * 36 + (rng() - 0.5) * 14, 585 + (i % 3) * 10, 68 + rng() * 34, shiftHex(mid, -16), `fb-${i}`)
      )}

      {/* Midground hill & taller conifers */}
      <Path d="M 0 622 Q 130 582 260 626 T 360 612 L 360 800 L 0 800 Z" fill={dark} fillOpacity="0.68" />
      {Array.from({ length: 8 }, (_, i) =>
        pineTree(i * 50 + (rng() - 0.5) * 18, 692 + (i % 2) * 18, 92 + rng() * 44, shiftHex(dark, -10), `fm-${i}`)
      )}

      {/* Foreground silhouettes framing sides */}
      {pineTree(18 + rng() * 14, 800, 170 + rng() * 26, shiftHex(dark, -26), 'ff-l')}
      {pineTree(342 - rng() * 14, 800, 160 + rng() * 28, shiftHex(dark, -26), 'ff-r')}

      {/* Subtle forest fireflies */}
      {Array.from({ length: 12 }, (_, i) => (
        <Circle
          key={`ffly-${i}`}
          cx={f(24 + rng() * 312)}
          cy={f(260 + rng() * 360)}
          r={f(1.4 + rng() * 2)}
          fill={accent}
          fillOpacity={f(0.28 + rng() * 0.35)}
        />
      ))}
    </G>
  );
}

function renderScene(themeId, subtopic, rng, accent, dark, mid, light) {
  const s = (subtopic || '').toLowerCase();

  if (themeId === 'geography' || (themeId === 'travel' && s.includes('map'))) {
    return renderWorldMapScene(rng, accent, mid, light);
  }

  switch (themeId) {
    case 'nature':
      return renderNatureScene(subtopic, rng, accent, dark, mid, light);

    case 'animals': {
      const tx = 65 + rng() * 75;
      return (
        <G>
          {/* Distant savanna hills */}
          <Path d="M 0 560 Q 120 515 245 552 T 360 538 L 360 800 L 0 800 Z" fill={mid} opacity="0.45" />
          <Path d="M 0 645 Q 150 610 290 648 T 360 634 L 360 800 L 0 800 Z" fill={dark} opacity="0.82" />
          {/* Iconic flat-top acacia tree */}
          <G fill={shiftHex(dark, -18)} opacity="0.9">
            <Path d={`M ${f(tx)} 648 L ${f(tx + 5)} 565 L ${f(tx - 16)} 525 L ${f(tx - 10)} 522 L ${f(tx + 8)} 554 L ${f(tx + 28)} 524 L ${f(tx + 34)} 528 L ${f(tx + 13)} 564 L ${f(tx + 16)} 648 Z`} />
            <Ellipse cx={f(tx - 18)} cy="522" rx="42" ry="11" />
            <Ellipse cx={f(tx + 28)} cy="520" rx="50" ry="13" />
          </G>
          {/* Secondary small acacia */}
          <G fill={shiftHex(dark, -10)} opacity="0.65">
            <Rect x="292" y="592" width="5" height="58" />
            <Ellipse cx="294" cy="590" rx="34" ry="9" />
          </G>
          {/* Birds flying across horizon */}
          {[0, 1, 2, 3].map((i) => {
            const bx = 200 + i * 28 + rng() * 12;
            const by = 185 + (i % 2) * 26 + rng() * 16;
            return <Path key={`bd-${i}`} d={`M ${f(bx - 8)} ${f(by)} Q ${f(bx - 4)} ${f(by - 6)} ${f(bx)} ${f(by)} Q ${f(bx + 4)} ${f(by - 6)} ${f(bx + 8)} ${f(by)}`} fill="none" stroke={accent} strokeWidth="1.6" strokeOpacity="0.45" />;
          })}
        </G>
      );
    }

    case 'fruits': {
      return (
        <G>
          <Path d="M 0 605 Q 110 555 240 598 T 360 582 L 360 800 L 0 800 Z" fill={mid} opacity="0.42" />
          <Path d="M 0 680 Q 150 645 360 676 L 360 800 L 0 800 Z" fill={dark} opacity="0.72" />
          {/* Orchard canopy framing top corners */}
          <Ellipse cx="24" cy="20" rx="96" ry="62" fill={mid} fillOpacity="0.32" />
          <Ellipse cx="340" cy="36" rx="98" ry="66" fill={mid} fillOpacity="0.32" />
          {/* Stylized fruit orbs & leaves */}
          {Array.from({ length: 12 }, (_, i) => {
            const side = i % 2 === 0;
            const fx = side ? 18 + rng() * 68 : 274 + rng() * 68;
            const fy = 40 + rng() * 690;
            const fr = 10 + rng() * 9;
            return (
              <G key={`fr-${i}`} opacity="0.22">
                <Circle cx={f(fx)} cy={f(fy)} r={f(fr)} fill={i % 3 === 0 ? accent : '#FFFFFF'} />
                <Ellipse cx={f(fx + fr * 0.45)} cy={f(fy - fr * 0.95)} rx={f(fr * 0.48)} ry={f(fr * 0.24)} fill={light} transform={`rotate(-25 ${f(fx)} ${f(fy - fr)})`} />
              </G>
            );
          })}
        </G>
      );
    }

    case 'ocean': {
      const isBoats = s.includes('boat') || s.includes('sail');
      return (
        <G>
          {/* Sunlight rays through ocean */}
          <Polygon points="90,0 165,0 245,700 130,700" fill="#E0F2FE" fillOpacity="0.06" />
          {/* Wave bands */}
          {[0, 1, 2, 3].map((i) => {
            const wy = 515 + i * 64 + (rng() - 0.5) * 14;
            const c = i === 0 ? light : i === 1 ? mid : shiftHex(dark, -i * 10);
            return (
              <Path
                key={`wv-${i}`}
                d={`M -20 ${f(wy)} Q 65 ${f(wy - 22)} 150 ${f(wy)} T 310 ${f(wy)} T 420 ${f(wy)} L 420 820 L -20 820 Z`}
                fill={c}
                fillOpacity={f(0.24 + i * 0.2)}
              />
            );
          })}
          {isBoats ? (
            <G opacity="0.72" fill={shiftHex(dark, -20)}>
              <Path d="M 132 508 L 236 508 L 218 528 L 146 528 Z" />
              <Rect x="180" y="422" width="4" height="86" />
              <Polygon points="184,426 226,496 184,496" fill={accent} fillOpacity="0.5" />
              <Polygon points="178,438 144,496 178,496" fill="#FFFFFF" fillOpacity="0.35" />
            </G>
          ) : (
            <G>
              {/* Coral & bubbles */}
              <Path d="M 30 800 L 36 742 Q 18 725 26 704 M 36 742 Q 54 720 50 698 M 322 800 L 318 730 Q 338 712 332 688" fill="none" stroke={accent} strokeWidth="6" strokeOpacity="0.22" strokeLinecap="round" />
              {Array.from({ length: 14 }, (_, i) => (
                <Circle
                  key={`bub-${i}`}
                  cx={f(24 + rng() * 312)}
                  cy={f(180 + rng() * 540)}
                  r={f(2 + rng() * 6)}
                  fill="none"
                  stroke="#E0F2FE"
                  strokeWidth="1.2"
                  strokeOpacity="0.24"
                />
              ))}
            </G>
          )}
        </G>
      );
    }

    case 'space': {
      const px = 262 + (rng() - 0.5) * 34;
      const py = 185 + (rng() - 0.5) * 30;
      const tilt = -18 + rng() * 36;
      return (
        <G>
          {/* Nebula glows */}
          <Ellipse cx="90" cy="260" rx="140" ry="70" fill={accent} fillOpacity="0.11" transform="rotate(-22 90 260)" />
          <Ellipse cx="275" cy="590" rx="150" ry="80" fill="#38BDF8" fillOpacity="0.09" transform="rotate(18 275 590)" />
          {/* Starfield */}
          {Array.from({ length: 48 }, (_, i) => (
            <Circle
              key={`st-${i}`}
              cx={f(rng() * 360)}
              cy={f(rng() * 760)}
              r={f(0.8 + rng() * 1.9)}
              fill="#FFFFFF"
              fillOpacity={f(0.2 + rng() * 0.6)}
            />
          ))}
          {/* Ringed planet */}
          <G transform={`rotate(${f(tilt)} ${f(px)} ${f(py)})`}>
            <Ellipse cx={f(px)} cy={f(py)} rx="74" ry="16" fill="none" stroke={accent} strokeWidth="5" strokeOpacity="0.28" />
            <Circle cx={f(px)} cy={f(py)} r="38" fill={mid} />
            <Circle cx={f(px - 10)} cy={f(py - 8)} r="24" fill={light} fillOpacity="0.22" />
            <Path d={`M ${f(px - 74)} ${f(py)} A 74 16 0 0 0 ${f(px + 74)} ${f(py)}`} fill="none" stroke={accent} strokeWidth="5" strokeOpacity="0.45" />
          </G>
          {/* Small moon & shooting star */}
          <Circle cx="70" cy="645" r="24" fill="#CBD5E1" fillOpacity="0.22" />
          <Line x1="40" y1="145" x2="112" y2="188" stroke="#FFFFFF" strokeWidth="1.4" strokeOpacity="0.38" strokeLinecap="round" />
        </G>
      );
    }

    case 'cars': {
      return (
        <G>
          {/* Distant horizon hills */}
          <Path d="M 0 530 Q 100 475 215 520 T 360 505 L 360 800 L 0 800 Z" fill={mid} opacity="0.48" />
          {/* Perspective asphalt highway */}
          <Polygon points="164,515 196,515 352,800 8,800" fill="#020617" fillOpacity="0.62" />
          <Line x1="164" y1="515" x2="8" y2="800" stroke={accent} strokeWidth="2.4" strokeOpacity="0.42" />
          <Line x1="196" y1="515" x2="352" y2="800" stroke={accent} strokeWidth="2.4" strokeOpacity="0.42" />
          {/* Center dashed markings */}
          {[540, 582, 636, 706].map((y, i) => (
            <Line key={`rd-${i}`} x1="180" y1={y} x2="180" y2={y + 18 + i * 7} stroke="#FFFFFF" strokeWidth={f(2 + i * 1.4)} strokeOpacity="0.38" />
          ))}
          {/* Speed light streaks */}
          <Line x1="0" y1="420" x2="128" y2="420" stroke={accent} strokeWidth="1.4" strokeOpacity="0.22" />
          <Line x1="230" y1="455" x2="360" y2="455" stroke="#FFFFFF" strokeWidth="1.4" strokeOpacity="0.18" />
        </G>
      );
    }

    case 'travel': {
      const a1 = { x: 48, y: 245 + rng() * 30 };
      const a2 = { x: 312, y: 175 + rng() * 35 };
      return (
        <G>
          {/* Mountain silhouettes */}
          <Polygon points="-20,620 96,472 210,620" fill={mid} fillOpacity="0.45" />
          <Polygon points="140,630 264,452 385,630" fill={dark} fillOpacity="0.65" />
          {/* Flight contrail arc */}
          <Path d={`M ${a1.x} ${f(a1.y)} Q 185 110 ${a2.x} ${f(a2.y)}`} fill="none" stroke={accent} strokeWidth="2" strokeDasharray="6 6" strokeOpacity="0.55" />
          <Circle cx={a1.x} cy={f(a1.y)} r="5" fill={accent} fillOpacity="0.72" />
          <Circle cx={a2.x} cy={f(a2.y)} r="5" fill={accent} fillOpacity="0.72" />
          {/* Tiny airplane silhouette */}
          <Polygon points="184,158 202,163 184,169 188,163" fill="#FFFFFF" fillOpacity="0.62" />
          {/* Clouds */}
          <Ellipse cx="96" cy="340" rx="52" ry="14" fill="#FFFFFF" fillOpacity="0.12" />
          <Ellipse cx="272" cy="312" rx="44" ry="12" fill="#FFFFFF" fillOpacity="0.1" />
        </G>
      );
    }

    case 'music': {
      return (
        <G>
          {/* Sweeping soundwave ribbons */}
          {[0, 1, 2].map((i) => (
            <Path
              key={`mw-${i}`}
              d={`M -10 ${375 + i * 34} Q 85 ${315 - i * 16} 180 ${380 + i * 24} T 370 ${355 + i * 26}`}
              fill="none"
              stroke={i === 0 ? accent : '#FFFFFF'}
              strokeWidth={i === 0 ? '2.4' : '1.4'}
              strokeOpacity={f(0.28 - i * 0.06)}
            />
          ))}
          {/* Bottom equalizer bars */}
          {Array.from({ length: 18 }, (_, i) => {
            const bh = 28 + rng() * 110;
            return (
              <Rect
                key={`eq-${i}`}
                x={i * 20 + 3}
                y={f(800 - bh)}
                width="14"
                height={f(bh)}
                rx="4"
                fill={i % 3 === 0 ? accent : light}
                fillOpacity="0.2"
              />
            );
          })}
          {/* Floating note shapes */}
          {[72, 276].map((nx, i) => (
            <G key={`nt-${i}`} opacity="0.26" fill="#FFFFFF">
              <Ellipse cx={nx} cy={175 + i * 48} rx="8" ry="6" transform={`rotate(-18 ${nx} ${175 + i * 48})`} />
              <Rect x={nx + 6} y={135 + i * 48} width="3" height="40" />
              <Path d={`M ${nx + 9} ${135 + i * 48} Q ${nx + 26} ${145 + i * 48} ${nx + 20} ${158 + i * 48}`} fill="none" stroke="#FFFFFF" strokeWidth="3" />
            </G>
          ))}
        </G>
      );
    }

    case 'tech': {
      return (
        <G stroke={accent} strokeOpacity="0.24" fill="none">
          {/* PCB orthogonal circuit traces */}
          {[
            'M 0 140 H 78 L 112 174 H 190',
            'M 360 190 H 284 L 246 228 H 180',
            'M 0 600 H 86 L 122 636 V 710',
            'M 360 560 H 270 L 236 594 V 690',
            'M 90 0 V 72 L 130 112',
            'M 278 0 V 88 L 240 126',
          ].map((d, i) => (
            <Path key={`tr-${i}`} d={d} strokeWidth="2" />
          ))}
          {[
            [190, 174], [180, 228], [122, 710], [236, 690], [130, 112], [240, 126],
          ].map(([cx, cy], i) => (
            <Circle key={`nd-${i}`} cx={cx} cy={cy} r="5.5" fill={accent} fillOpacity="0.34" />
          ))}
          {/* Subtle server grid / cyber floor */}
          {Array.from({ length: 8 }, (_, i) => (
            <Line key={`hl-${i}`} x1="0" y1={650 + i * 20} x2="360" y2={650 + i * 20} strokeWidth="0.7" strokeOpacity="0.14" />
          ))}
        </G>
      );
    }

    case 'sports': {
      return (
        <G>
          {/* Stadium floodlight beams */}
          <Polygon points="12,18 68,18 220,560 72,560" fill="#FFFFFF" fillOpacity="0.06" />
          <Polygon points="292,18 348,18 288,560 140,560" fill="#FFFFFF" fillOpacity="0.06" />
          {/* Pitch / turf lines at bottom */}
          <Rect x="0" y="560" width="360" height="240" fill={dark} fillOpacity="0.45" />
          {[0, 1, 2, 3, 4].map((i) => (
            <Rect key={`st-${i}`} x={i * 72} y="560" width="36" height="240" fill="#FFFFFF" fillOpacity="0.035" />
          ))}
          <Line x1="0" y1="670" x2="360" y2="670" stroke="#FFFFFF" strokeWidth="1.8" strokeOpacity="0.24" />
          <Ellipse cx="180" cy="670" rx="68" ry="30" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeOpacity="0.24" />
          <Circle cx="180" cy="670" r="4" fill={accent} fillOpacity="0.55" />
        </G>
      );
    }

    case 'games': {
      return (
        <G>
          {/* Retro arcade horizon sun */}
          <Circle cx="180" cy="495" r="88" fill={accent} fillOpacity="0.24" />
          {[500, 514, 528, 542].map((y, i) => (
            <Line key={`sc-${i}`} x1="92" y1={y} x2="268" y2={y} stroke={dark} strokeWidth={f(3 + i * 2)} />
          ))}
          {/* Perspective grid floor */}
          <Rect x="0" y="520" width="360" height="280" fill={shiftHex(dark, -18)} fillOpacity="0.6" />
          {[-180, -90, 0, 90, 180, 270, 360, 450, 540].map((x, i) => (
            <Line key={`gx-${i}`} x1="180" y1="520" x2={x} y2="800" stroke={accent} strokeWidth="1.1" strokeOpacity="0.28" />
          ))}
          {[540, 572, 616, 678, 756].map((y, i) => (
            <Line key={`gy-${i}`} x1="0" y1={y} x2="360" y2={y} stroke={accent} strokeWidth="1.1" strokeOpacity="0.26" />
          ))}
          {/* Floating geometric diamonds */}
          {[
            [62, 210], [296, 175], [84, 385], [278, 350],
          ].map(([x, y], i) => (
            <Polygon key={`dm-${i}`} points={`${x},${y - 12} ${x + 10},${y} ${x},${y + 12} ${x - 10},${y}`} fill="none" stroke={accent} strokeWidth="1.6" strokeOpacity="0.34" />
          ))}
        </G>
      );
    }

    case 'science': {
      return (
        <G>
          {/* Hex molecular rings */}
          {[
            [74, 210], [292, 190], [66, 610], [284, 625],
          ].map(([cx, cy], i) => {
            const pts = Array.from({ length: 6 }, (_, k) => {
              const ang = (Math.PI / 3) * k;
              return `${f(cx + 34 * Math.cos(ang))},${f(cy + 34 * Math.sin(ang))}`;
            }).join(' ');
            return <Polygon key={`hx-${i}`} points={pts} fill="none" stroke={accent} strokeWidth="1.5" strokeOpacity="0.22" />;
          })}
          {/* Orbital atom silhouette */}
          <G transform="translate(180 650)" opacity="0.26">
            <Ellipse cx="0" cy="0" rx="84" ry="26" fill="none" stroke="#FFFFFF" strokeWidth="1.6" />
            <Ellipse cx="0" cy="0" rx="84" ry="26" fill="none" stroke="#FFFFFF" strokeWidth="1.6" transform="rotate(60)" />
            <Ellipse cx="0" cy="0" rx="84" ry="26" fill="none" stroke="#FFFFFF" strokeWidth="1.6" transform="rotate(-60)" />
            <Circle cx="0" cy="0" r="8" fill={accent} />
          </G>
        </G>
      );
    }

    case 'business':
    case 'finance': {
      return (
        <G>
          {/* Subtle grid */}
          {[220, 320, 420, 520, 620].map((y) => (
            <Line key={`fg-${y}`} x1="0" y1={y} x2="360" y2={y} stroke="#FFFFFF" strokeWidth="0.6" strokeOpacity="0.1" />
          ))}
          {/* Skyscraper / candlestick bar silhouettes */}
          {Array.from({ length: 10 }, (_, i) => {
            const bw = 26;
            const bx = 8 + i * 35;
            const bh = 95 + rng() * 165;
            return (
              <G key={`bk-${i}`} opacity="0.34">
                <Rect x={bx} y={f(800 - bh)} width={bw} height={f(bh)} fill={shiftHex(dark, -14)} />
                {themeId === 'finance' && (
                  <Line x1={bx + bw / 2} y1={f(778 - bh)} x2={bx + bw / 2} y2={f(800 - bh)} stroke={accent} strokeWidth="2" />
                )}
              </G>
            );
          })}
          {/* Ascending growth trendline */}
          <Path d="M 16 690 L 88 640 L 146 660 L 220 578 L 284 596 L 340 508" fill="none" stroke={accent} strokeWidth="2.8" strokeOpacity="0.46" strokeLinecap="round" strokeLinejoin="round" />
          <Polygon points="340,508 326,510 338,522" fill={accent} fillOpacity="0.5" />
        </G>
      );
    }

    case 'history': {
      return (
        <G>
          {/* Desert dunes / ancient horizon */}
          <Polygon points="-10,610 102,482 214,610" fill={mid} fillOpacity="0.42" />
          <Polygon points="168,610 264,510 370,610" fill={mid} fillOpacity="0.34" />
          {/* Classical temple pediment + columns */}
          <G fill={shiftHex(dark, -14)} fillOpacity="0.68">
            <Polygon points="44,648 180,582 316,648" />
            <Rect x="56" y="650" width="248" height="14" />
            {[74, 122, 170, 218, 266].map((x) => (
              <Rect key={`col-${x}`} x={x} y="664" width="20" height="110" />
            ))}
            <Rect x="42" y="772" width="276" height="28" />
          </G>
        </G>
      );
    }

    case 'politics': {
      return (
        <G>
          {/* Radiating dome aura */}
          <Circle cx="180" cy="605" r="130" fill={accent} fillOpacity="0.08" />
          {/* Capitol dome silhouette */}
          <G fill={shiftHex(dark, -14)} fillOpacity="0.72">
            <Rect x="178" y="502" width="4" height="32" />
            <Path d="M 118 628 Q 118 534 180 534 Q 242 534 242 628 Z" />
            <Rect x="104" y="626" width="152" height="18" />
            <Rect x="34" y="656" width="292" height="24" />
            {[56, 98, 140, 182, 224, 266].map((x) => (
              <Rect key={`pc-${x}`} x={x} y="680" width="18" height="90" />
            ))}
            <Rect x="18" y="770" width="324" height="30" />
          </G>
        </G>
      );
    }

    case 'home': {
      return (
        <G>
          <Path d="M 0 652 Q 180 612 360 652 L 360 800 L 0 800 Z" fill={mid} fillOpacity="0.45" />
          {/* Cozy house silhouette */}
          <G fill={shiftHex(dark, -14)} fillOpacity="0.82">
            <Rect x="228" y="544" width="22" height="58" />
            <Polygon points="82,612 180,530 278,612" />
            <Rect x="104" y="612" width="152" height="128" />
          </G>
          {/* Warm glowing windows */}
          <Rect x="128" y="642" width="30" height="30" rx="4" fill={accent} fillOpacity="0.48" />
          <Rect x="202" y="642" width="30" height="30" rx="4" fill={accent} fillOpacity="0.48" />
          <Rect x="166" y="686" width="28" height="54" rx="4" fill={light} fillOpacity="0.22" />
          {/* Chimney smoke wisps */}
          <Circle cx="242" cy="524" r="8" fill="#FFFFFF" fillOpacity="0.14" />
          <Circle cx="256" cy="500" r="11" fill="#FFFFFF" fillOpacity="0.1" />
        </G>
      );
    }

    case 'food': {
      return (
        <G>
          {/* Subtle scalloped bistro awning */}
          {Array.from({ length: 8 }, (_, i) => (
            <Circle key={`aw-${i}`} cx={i * 48 + 12} cy="8" r="28" fill="#FFFFFF" fillOpacity={i % 2 === 0 ? '0.09' : '0.04'} />
          ))}
          {/* Rising warm steam/aroma curves */}
          {[96, 180, 264].map((x, i) => (
            <Path
              key={`sm-${i}`}
              d={`M ${x} 760 C ${x - 28} 680, ${x + 30} 620, ${x - 10} 540`}
              fill="none"
              stroke={accent}
              strokeWidth="4"
              strokeOpacity="0.18"
              strokeLinecap="round"
            />
          ))}
          <Circle cx="180" cy="830" r="150" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeOpacity="0.14" />
        </G>
      );
    }

    case 'fashion': {
      return (
        <G>
          {/* Subtle diamond couture weave */}
          {Array.from({ length: 7 }, (_, i) => (
            <Line key={`f1-${i}`} x1={-80 + i * 84} y1="0" x2={260 + i * 84} y2="800" stroke="#FFFFFF" strokeWidth="0.7" strokeOpacity="0.09" />
          ))}
          {/* Runway spotlights */}
          <Polygon points="0,0 74,0 265,800 135,800" fill={accent} fillOpacity="0.07" />
          <Polygon points="286,0 360,0 225,800 95,800" fill="#FFFFFF" fillOpacity="0.05" />
          <Polygon points="140,620 220,620 330,800 30,800" fill={accent} fillOpacity="0.12" />
        </G>
      );
    }

    case 'health': {
      return (
        <G>
          {/* Calm concentric aura rings */}
          <Circle cx="180" cy="490" r="95" fill="none" stroke="#FFFFFF" strokeWidth="1" strokeOpacity="0.12" />
          <Circle cx="180" cy="490" r="145" fill="none" stroke="#FFFFFF" strokeWidth="1" strokeOpacity="0.08" />
          {/* Gentle heartbeat pulse line */}
          <Path
            d="M 0 600 H 98 L 122 572 L 146 646 L 174 510 L 204 654 L 228 588 L 246 600 H 360"
            fill="none"
            stroke={accent}
            strokeWidth="2.8"
            strokeOpacity="0.46"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <Path d="M 0 688 Q 180 644 360 688 L 360 800 L 0 800 Z" fill={dark} fillOpacity="0.58" />
        </G>
      );
    }

    default:
      return (
        <Path d="M 0 600 Q 120 555 240 600 T 360 582 L 360 800 L 0 800 Z" fill={dark} fillOpacity="0.5" />
      );
  }
}

export const ThemeWallpaper = React.memo(function ThemeWallpaper({
  themeId = 'animals',
  subtopic = '',
  colors = ['#0F172A', '#1E293B', '#334155'],
  accent = '#FBBF24',
  mood = { id: 'day', overlay: 'rgba(255,255,255,0.06)' },
  levelSeed = 1,
  dim = false,
}) {
  const scene = useMemo(() => {
    const rng = mulberry32((levelSeed || 1) * 7919 + 31337);
    const tint = Math.round((rng() - 0.5) * 26);
    const topCol = shiftHex(colors[0] || '#0F172A', tint);
    const midCol = shiftHex(colors[1] || '#1E293B', tint);
    const botCol = shiftHex(colors[2] || '#334155', -tint * 0.5);

    const sunX = 58 + rng() * 244;
    const sunY = 118 + rng() * 140;
    const sunR = 36 + rng() * 24;
    const uid = `${themeId}_${levelSeed}`;

    return {
      bgGradId: `bg_${uid}`,
      glowId: `gl_${uid}`,
      topCol,
      midCol,
      botCol,
      sunX,
      sunY,
      sunR,
      artwork: renderScene(themeId, subtopic, rng, accent, topCol, midCol, botCol),
    };
  }, [themeId, subtopic, colors, accent, levelSeed]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 360 800"
        preserveAspectRatio="xMidYMid slice"
      >
        <Defs>
          <LinearGradient id={scene.bgGradId} x1="0" y1="0" x2="0.2" y2="1">
            <Stop offset="0%" stopColor={scene.topCol} />
            <Stop offset="58%" stopColor={scene.midCol} />
            <Stop offset="100%" stopColor={scene.botCol} />
          </LinearGradient>
          <RadialGradient id={scene.glowId} cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={accent} stopOpacity="0.45" />
            <Stop offset="100%" stopColor={accent} stopOpacity="0" />
          </RadialGradient>
        </Defs>

        {/* Base sky/theme gradient */}
        <Rect x="0" y="0" width="360" height="800" fill={`url(#${scene.bgGradId})`} />

        {/* Ambient sun/moon orb positioned uniquely per level */}
        <Circle cx={f(scene.sunX)} cy={f(scene.sunY)} r={f(scene.sunR * 2.5)} fill={`url(#${scene.glowId})`} />
        <Circle cx={f(scene.sunX)} cy={f(scene.sunY)} r={f(scene.sunR * 0.65)} fill="#FFFFFF" fillOpacity={mood.id === 'night' ? '0.2' : '0.16'} />

        {/* Unique themed scenic vector illustration */}
        {scene.artwork}
      </Svg>

      {/* Time-of-day mood overlay */}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: mood.overlay }]} />

      {/* Readability dim overlay when enabled in Settings */}
      {dim && <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(2,6,23,0.42)' }]} />}
    </View>
  );
});