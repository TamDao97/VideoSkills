// Phông nền hoạt hình (SVG 1080x1920). Mặt đất nhân vật đứng: y = GROUND.
import React from 'react';
import {INK, rnd, shade} from './draw';

export const GROUND = 1290;
export const SETS = ['lang-que', 'dong-co', 'rung', 'nha-giau', 'cuoi', 'cung-dinh', 'thuyen', 'bung-ca', 'dao', 'bien'] as const;
type Time = 'day' | 'sunset' | 'night';
type P = {t: number; time: Time; uid: string};

const SKY: Record<Time, [string, string]> = {
	day: ['#5FB8F0', '#D4F1FF'],
	sunset: ['#F2795C', '#FFD9A0'],
	night: ['#121845', '#3B3F80'],
};

/** Đường lượn sóng ngang khung, đóng kín xuống tận đáy. */
const wave = (y: number, amp: number, wl: number, phase: number, bottom = 1920, x0 = -40, x1 = 1120) => {
	let d = `M ${x0},${bottom} L ${x0},${y + amp * Math.sin(phase + (x0 / wl) * Math.PI * 2)}`;
	for (let x = x0; x <= x1; x += 24) {
		d += ` L ${x},${(y + amp * Math.sin(phase + (x / wl) * Math.PI * 2)).toFixed(1)}`;
	}
	return `${d} L ${x1},${bottom} Z`;
};

const Cloud: React.FC<{x: number; y: number; s: number; night?: boolean}> = ({x, y, s, night}) => (
	<g transform={`translate(${x},${y}) scale(${s})`} opacity={night ? 0.35 : 0.95}>
		<ellipse cx={0} cy={18} rx={150} ry={40} fill={night ? '#8D93C9' : '#DDEFFA'} />
		<circle cx={-70} cy={0} r={50} fill="#FFFFFF" />
		<circle cx={0} cy={-26} r={68} fill="#FFFFFF" />
		<circle cx={72} cy={4} r={48} fill="#FFFFFF" />
		<ellipse cx={0} cy={22} rx={140} ry={30} fill="#FFFFFF" />
	</g>
);

export const Sky: React.FC<P & {h?: number; sunX?: number}> = ({t, time, uid, h = 1400, sunX = 830}) => {
	const [a, b] = SKY[time];
	const clouds = [
		{x: 150, y: 300, s: 1, v: 9},
		{x: 760, y: 470, s: 0.75, v: 6},
		{x: 420, y: 640, s: 0.55, v: 4},
	];
	return (
		<g>
			<defs>
				<linearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0%" stopColor={a} />
					<stop offset="100%" stopColor={b} />
				</linearGradient>
				<radialGradient id={`glow-${uid}`}>
					<stop offset="0%" stopColor={time === 'night' ? '#FFFBE0' : '#FFF6B0'} stopOpacity={0.75} />
					<stop offset="100%" stopColor={time === 'night' ? '#FFFBE0' : '#FFF6B0'} stopOpacity={0} />
				</radialGradient>
			</defs>
			<rect x={-60} y={-60} width={1200} height={h + 60} fill={`url(#sky-${uid})`} />
			{time === 'night'
				? Array.from({length: 40}).map((_, i) => (
						<circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 99) * h * 0.55} r={2 + rnd(i + 7) * 3} fill="#FFFFFF" opacity={0.35 + 0.65 * Math.abs(Math.sin(t * (1 + rnd(i + 3) * 2) + i))} />
					))
				: null}
			{time === 'night' ? (
				<g transform={`translate(${sunX},300)`}>
					<circle r={190} fill={`url(#glow-${uid})`} />
					<circle r={78} fill="#FFF4C2" />
					<circle cx={34} cy={-18} r={70} fill={a} />
				</g>
			) : (
				<g transform={`translate(${sunX},${time === 'sunset' ? 760 : 300})`}>
					<circle r={210 + 12 * Math.sin(t * 1.6)} fill={`url(#glow-${uid})`} />
					<circle r={time === 'sunset' ? 120 : 92} fill={time === 'sunset' ? '#FFB347' : '#FFE45C'} />
				</g>
			)}
			{clouds.map((c, i) => (
				<Cloud key={i} x={((c.x + t * c.v + 300) % 1480) - 200} y={c.y} s={c.s} night={time === 'night'} />
			))}
		</g>
	);
};

const Hills: React.FC<{t: number; y: number; color: string; amp?: number; wl?: number; phase?: number}> = ({y, color, amp = 50, wl = 900, phase = 0}) => (
	<path d={wave(y, amp, wl, phase)} fill={color} />
);

const Tuft: React.FC<{x: number; y: number; t: number; c: string; s?: number}> = ({x, y, t, c, s = 1}) => {
	const sw = Math.sin(t * 2.2 + x * 0.05) * 6;
	return (
		<g transform={`translate(${x},${y}) scale(${s})`} stroke={c} strokeWidth={7} strokeLinecap="round" fill="none">
			<path d={`M -14,0 Q -18,-26 ${-24 + sw},-44`} />
			<path d={`M 0,0 Q 0,-34 ${sw},-58`} />
			<path d={`M 14,0 Q 18,-26 ${24 + sw},-42`} />
		</g>
	);
};

const Bamboo: React.FC<{x: number; base: number; h: number; t: number; i: number}> = ({x, base, h, t, i}) => {
	const sway = Math.sin(t * 1.1 + i * 1.7) * 2.2;
	const stalk = i % 2 ? '#5E9E3A' : '#4C8A2E';
	return (
		<g transform={`rotate(${sway} ${x} ${base})`}>
			<rect x={x - 9} y={base - h} width={18} height={h} fill={stalk} />
			{Array.from({length: Math.floor(h / 80)}).map((_, k) => (
				<rect key={k} x={x - 11} y={base - 80 * (k + 1)} width={22} height={7} fill={shade(stalk, -0.25)} />
			))}
			{Array.from({length: 7}).map((_, k) => {
				const ly = base - h + 30 + k * (h / 9);
				const side = k % 2 ? 1 : -1;
				return <ellipse key={`l${k}`} cx={x + side * 46} cy={ly} rx={52} ry={13} transform={`rotate(${side * -25} ${x + side * 46} ${ly})`} fill={k % 3 ? '#6DB33F' : '#58A030'} />;
			})}
		</g>
	);
};

const Tree: React.FC<{x: number; base: number; s: number; t: number; dark?: boolean; i?: number}> = ({x, base, s, t, dark, i = 0}) => {
	const sway = Math.sin(t * 0.9 + i) * 1.5;
	const g1 = dark ? '#2F6B3A' : '#4FA35A';
	const g2 = dark ? '#245A30' : '#3F8F4C';
	return (
		<g transform={`translate(${x},${base}) scale(${s}) rotate(${sway} 0 0)`}>
			<path d="M -26,0 L -18,-260 L 18,-260 L 26,0 Z" fill="#7A4B2A" stroke={INK} strokeWidth={5} />
			<circle cx={-70} cy={-300} r={95} fill={g2} stroke={INK} strokeWidth={5} />
			<circle cx={70} cy={-310} r={100} fill={g2} stroke={INK} strokeWidth={5} />
			<circle cx={0} cy={-400} r={120} fill={g1} stroke={INK} strokeWidth={5} />
			<circle cx={-30} cy={-430} r={40} fill={shade(g1, 0.2)} />
		</g>
	);
};

const Lantern: React.FC<{x: number; y: number; t: number; i: number; len?: number}> = ({x, y, t, i, len = 70}) => {
	const sway = Math.sin(t * 1.6 + i * 1.3) * 5;
	return (
		<g transform={`rotate(${sway} ${x} ${y})`}>
			<path d={`M ${x},${y} L ${x},${y + len}`} stroke={INK} strokeWidth={4} />
			<rect x={x - 22} y={y + len - 4} width={44} height={14} rx={4} fill="#E2B33C" stroke={INK} strokeWidth={4} />
			<ellipse cx={x} cy={y + len + 52} rx={44} ry={52} fill="#E0312B" stroke={INK} strokeWidth={5} />
			<path d={`M ${x - 22},${y + len + 8} Q ${x - 34},${y + len + 52} ${x - 22},${y + len + 98} M ${x + 22},${y + len + 8} Q ${x + 34},${y + len + 52} ${x + 22},${y + len + 98}`} stroke="#B3201B" strokeWidth={4} fill="none" />
			<rect x={x - 22} y={y + len + 96} width={44} height={14} rx={4} fill="#E2B33C" stroke={INK} strokeWidth={4} />
			<path d={`M ${x},${y + len + 110} L ${x},${y + len + 150}`} stroke="#E2B33C" strokeWidth={8} strokeLinecap="round" />
		</g>
	);
};

// ─────────── Mặt đất ───────────
const Ground: React.FC<{color: string; t: number; tufts?: string; y?: number; flowers?: boolean}> = ({color, t, tufts, y = 1230, flowers}) => (
	<g>
		<path d={wave(y, 10, 700, 0.5)} fill={color} />
		<path d={wave(y + 18, 8, 500, 1.4, y + 60)} fill={shade(color, 0.18)} opacity={0.6} />
		{tufts
			? Array.from({length: 14}).map((_, i) => (
					<Tuft key={i} x={rnd(i + 5) * 1080} y={1330 + rnd(i + 50) * 520} t={t} c={tufts} s={0.8 + rnd(i) * 0.6} />
				))
			: null}
		{flowers
			? Array.from({length: 12}).map((_, i) => (
					<g key={`f${i}`} transform={`translate(${rnd(i + 200) * 1080},${1350 + rnd(i + 300) * 520})`}>
						<circle r={9} fill={['#FFFFFF', '#FFD93B', '#FF8FB1'][i % 3]} />
						<circle r={4} fill="#F28C28" />
					</g>
				))
			: null}
	</g>
);

// ─────────── Nhà tranh ───────────
const Hut: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<rect x={-170} y={-230} width={340} height={230} fill="#D8B48A" stroke={INK} strokeWidth={6} />
		<rect x={-50} y={-150} width={90} height={150} fill="#6B4226" stroke={INK} strokeWidth={6} />
		<rect x={70} y={-170} width={70} height={60} fill="#5A3A22" stroke={INK} strokeWidth={5} />
		<path d="M 70,-140 L 140,-140 M 105,-170 L 105,-110" stroke="#D8B48A" strokeWidth={5} />
		<path d="M -230,-210 L -120,-400 L 120,-400 L 230,-210 Q 0,-190 -230,-210 Z" fill="#E3BE5E" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<g stroke="#B8923A" strokeWidth={4}>
			{Array.from({length: 11}).map((_, i) => (
				<path key={i} d={`M ${-200 + i * 40},-215 L ${-110 + i * 22},-395`} />
			))}
		</g>
		<path d="M -130,-402 L 130,-402" stroke="#9C7A2E" strokeWidth={14} strokeLinecap="round" />
	</g>
);

const Haystack: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path d="M -120,0 Q -130,-150 0,-230 Q 130,-150 120,0 Z" fill="#E8C45A" stroke={INK} strokeWidth={6} />
		<path d="M -70,-40 Q -60,-140 0,-190 M 20,-30 Q 40,-120 70,-150" stroke="#C9A23E" strokeWidth={5} fill="none" />
		<path d="M 0,-230 L 0,-280" stroke="#7A4B2A" strokeWidth={10} strokeLinecap="round" />
	</g>
);

// ─────────── Nhà gỗ lớn / cung điện ───────────
const BigHouse: React.FC<{t: number; roof: string; wall: string; pillar: string; wedding?: boolean; palace?: boolean}> = ({t, roof, wall, pillar, wedding, palace}) => {
	const tiles = shade(roof, -0.25);
	return (
		<g>
			{palace ? (
				<g>
					<path d="M 230,600 Q 300,600 340,540 L 400,440 L 680,440 L 740,540 Q 780,600 850,600 Q 800,640 720,636 L 360,636 Q 280,640 230,600 Z" fill={roof} stroke={INK} strokeWidth={6} />
					<rect x={360} y={636} width={360} height={60} fill={wall} stroke={INK} strokeWidth={6} />
					<path d="M 380,430 L 700,430" stroke="#F4D35E" strokeWidth={16} strokeLinecap="round" />
					<path d="M 380,430 q -30,-10 -36,-40 M 700,430 q 30,-10 36,-40" stroke="#F4D35E" strokeWidth={10} fill="none" strokeLinecap="round" />
				</g>
			) : null}
			<rect x={140} y={830} width={800} height={360} fill={wall} stroke={INK} strokeWidth={6} />
			{[0, 1, 2, 3, 4].map((i) => (
				<g key={i}>
					<rect x={200 + i * 140} y={880} width={110} height={300} fill={i === 2 ? shade(wall, -0.35) : shade(wall, -0.12)} stroke={INK} strokeWidth={4} />
					{i !== 2 ? <path d={`M ${210 + i * 140},940 L ${300 + i * 140},940 M ${210 + i * 140},1000 L ${300 + i * 140},1000 M ${255 + i * 140},885 L ${255 + i * 140},1050`} stroke={shade(wall, -0.4)} strokeWidth={4} /> : null}
				</g>
			))}
			{[160, 380, 666, 886].map((x) => (
				<rect key={x} x={x} y={830} width={36} height={360} fill={pillar} stroke={INK} strokeWidth={5} />
			))}
			<path d="M 10,800 Q 110,814 180,756 L 300,590 L 780,590 L 900,756 Q 970,814 1070,800 Q 1020,856 900,852 L 180,852 Q 60,856 10,800 Z" fill={roof} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
			<g stroke={tiles} strokeWidth={5}>
				{Array.from({length: 15}).map((_, i) => (
					<path key={i} d={`M ${320 + i * 32},596 L ${180 + i * 52},846`} />
				))}
			</g>
			<path d="M 280,586 L 800,586" stroke={palace ? '#F4D35E' : shade(roof, -0.4)} strokeWidth={18} strokeLinecap="round" />
			<path d="M 280,586 q -40,-6 -50,-44 M 800,586 q 40,-6 50,-44" stroke={palace ? '#F4D35E' : shade(roof, -0.4)} strokeWidth={12} fill="none" strokeLinecap="round" />
			<rect x={90} y={1188} width={900} height={60} fill="#B9B0A2" stroke={INK} strokeWidth={6} />
			{[0, 1, 2].map((i) => (
				<Lantern key={i} x={255 + i * 285} y={850} t={t} i={i} len={50} />
			))}
			{wedding ? (
				<g>
					<path d="M 140,860 Q 290,930 440,860 Q 590,930 740,860 Q 840,920 940,860" stroke="#D7261E" strokeWidth={22} fill="none" />
					<circle cx={540} cy={1010} r={72} fill="#D7261E" stroke="#F4D35E" strokeWidth={8} />
					<text x={540} y={1012} fontSize={92} textAnchor="middle" dominantBaseline="central" fill="#F4D35E" fontWeight={900}>
						囍
					</text>
				</g>
			) : null}
			{palace
				? [70, 1010].map((x, i) => (
						<g key={x}>
							<path d={`M ${x},1240 L ${x},560`} stroke="#7A4B2A" strokeWidth={10} />
							<path d={`M ${x},570 L ${x + (i ? -1 : 1) * (150 + 14 * Math.sin(t * 3 + i))},${600 + 10 * Math.sin(t * 2.4 + i)} L ${x},650 Z`} fill="#E0312B" stroke={INK} strokeWidth={4} />
						</g>
					))
				: null}
		</g>
	);
};

const Tiles: React.FC<{color: string; y?: number}> = ({color, y = 1240}) => (
	<g>
		<rect x={-40} y={y} width={1160} height={1920 - y + 40} fill={color} />
		<g stroke={shade(color, -0.2)} strokeWidth={4}>
			{[0, 40, 95, 165, 255, 365, 500].map((d) => (
				<path key={d} d={`M -40,${y + d} L 1120,${y + d}`} />
			))}
			{Array.from({length: 13}).map((_, i) => (
				<path key={`v${i}`} d={`M ${540 + (i - 6) * 70},${y} L ${540 + (i - 6) * 260},1920`} />
			))}
		</g>
	</g>
);

const Sea: React.FC<{t: number; y: number; uid: string; time: Time}> = ({t, y, uid, time}) => {
	const deep = time === 'night' ? '#1B2C5E' : '#1F7FBF';
	const top = time === 'night' ? '#2E4C8A' : time === 'sunset' ? '#5E9BC4' : '#4FB3E8';
	return (
		<g>
			<defs>
				<linearGradient id={`sea-${uid}`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0%" stopColor={top} />
					<stop offset="100%" stopColor={deep} />
				</linearGradient>
			</defs>
			<rect x={-40} y={y} width={1160} height={1920 - y + 40} fill={`url(#sea-${uid})`} />
			{[0, 1, 2, 3, 4, 5].map((i) => (
				<path key={i} d={wave(y + 40 + i * 80, 6 + i * 2, 260 + i * 40, t * (1.2 + i * 0.25) + i, y + 52 + i * 80 + i * 2)} fill="#FFFFFF" opacity={0.16} />
			))}
		</g>
	);
};

const Palm: React.FC<{x: number; base: number; t: number}> = ({x, base, t}) => {
	const sway = Math.sin(t * 1.3) * 4;
	return (
		<g>
			<path d={`M ${x - 20},${base} Q ${x - 10},${base - 300} ${x - 90},${base - 560} L ${x - 50},${base - 566} Q ${x + 34},${base - 300} ${x + 24},${base} Z`} fill="#A87442" stroke={INK} strokeWidth={6} />
			{Array.from({length: 8}).map((_, i) => (
				<path key={i} d={`M ${x - 40 + i * 4},${base - 70 - i * 62} q 18,-8 40,-2`} stroke="#7B5230" strokeWidth={5} fill="none" />
			))}
			<g transform={`rotate(${sway} ${x - 70} ${base - 565})`}>
				{[-150, -110, -60, -15, 30, 75, 120].map((a, i) => (
					<path
						key={i}
						transform={`rotate(${a} ${x - 70} ${base - 565})`}
						d={`M ${x - 70},${base - 565} Q ${x + 40},${base - 650} ${x + 190},${base - 560} Q ${x + 40},${base - 600} ${x - 70},${base - 565} Z`}
						fill={i % 2 ? '#3E9B4F' : '#52B862'}
						stroke={INK}
						strokeWidth={5}
					/>
				))}
				<circle cx={x - 92} cy={base - 540} r={26} fill="#7A4B2A" stroke={INK} strokeWidth={5} />
				<circle cx={x - 50} cy={base - 532} r={26} fill="#8A5A33" stroke={INK} strokeWidth={5} />
			</g>
		</g>
	);
};

// ─────────── Các phông ───────────
const LangQue: React.FC<P> = (p) => (
	<g>
		<Sky {...p} />
		<Hills t={p.t} y={1000} color={p.time === 'night' ? '#2C4A5A' : '#9FD38A'} amp={60} wl={1100} />
		{[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
			<Bamboo key={i} x={560 + i * 62} base={1150} h={300 + (i % 3) * 70} t={p.t} i={i} />
		))}
		<Hills t={p.t} y={1110} color={p.time === 'night' ? '#2F5A3F' : '#7CC06A'} amp={26} wl={700} phase={2} />
		<Hut x={250} y={1205} s={0.95} />
		<Haystack x={950} y={1215} s={0.7} />
		<Ground color={p.time === 'night' ? '#3E6B43' : '#8CCB63'} t={p.t} tufts="#5FA03E" />
		<path d="M 380,1920 Q 520,1500 470,1240 L 600,1240 Q 700,1500 900,1920 Z" fill="#D9B98A" opacity={0.75} />
	</g>
);

const DongCo: React.FC<P> = (p) => (
	<g>
		<Sky {...p} />
		<Hills t={p.t} y={960} color={p.time === 'night' ? '#2A3D63' : '#8FB8D8'} amp={90} wl={700} phase={1} />
		<Hills t={p.t} y={1050} color={p.time === 'night' ? '#2D4F3E' : '#A8D67E'} amp={20} wl={1400} />
		{[0, 1, 2, 3, 4].map((i) => (
			<path key={i} d={`M -40,${1080 + i * 34} L 1120,${1080 + i * 34}`} stroke={p.time === 'night' ? '#244233' : '#7FB85A'} strokeWidth={8} />
		))}
		<Tree x={900} base={1240} s={1.25} t={p.t} />
		<Ground color={p.time === 'night' ? '#3A6B40' : p.time === 'sunset' ? '#9CC25A' : '#91D06A'} t={p.t} tufts="#5FA03E" flowers />
	</g>
);

const Rung: React.FC<P> = (p) => (
	<g>
		<Sky {...p} h={1400} />
		<Hills t={p.t} y={900} color={p.time === 'night' ? '#1E3A26' : '#3E7A45'} amp={45} wl={500} phase={1} />
		<Hills t={p.t} y={1040} color={p.time === 'night' ? '#244A2E' : '#4C8C4F'} amp={30} wl={380} />
		{[0, 1, 2, 3, 4, 5].map((i) => (
			<Tree key={i} x={-40 + i * 230} base={1180} s={1.2 + (i % 2) * 0.3} t={p.t} dark i={i} />
		))}
		<g opacity={0.18}>
			{[0, 1, 2].map((i) => (
				<path key={i} d={`M ${300 + i * 220},0 L ${420 + i * 220},0 L ${260 + i * 260},1300 L ${120 + i * 260},1300 Z`} fill="#FFF6C8" />
			))}
		</g>
		<Tree x={860} base={1250} s={1.6} t={p.t} i={7} />
		<Ground color={p.time === 'night' ? '#2E4E2E' : '#6FA94C'} t={p.t} tufts="#3F7A2E" flowers />
		{[60, 1030].map((x, i) => (
			<g key={x}>
				<circle cx={x} cy={1500} r={130} fill="#3F8F4C" stroke={INK} strokeWidth={6} />
				<circle cx={x + (i ? -90 : 90)} cy={1560} r={100} fill="#4FA35A" stroke={INK} strokeWidth={6} />
			</g>
		))}
	</g>
);

const NhaGiau: React.FC<P & {wedding?: boolean}> = (p) => (
	<g>
		<Sky {...p} sunX={900} />
		<Hills t={p.t} y={1050} color={p.time === 'night' ? '#2F5A3F' : '#9FD38A'} amp={40} wl={900} />
		<BigHouse t={p.t} roof="#B5482E" wall="#8C4A2F" pillar="#C0392B" wedding={p.wedding} />
		<Tiles color={p.wedding ? '#C98A5E' : '#C8805A'} />
		{p.wedding ? <path d="M 470,1240 L 610,1240 L 820,1920 L 260,1920 Z" fill="#D7261E" opacity={0.9} /> : null}
		{[40, 1040].map((x) => (
			<g key={x}>
				<path d={`M ${x - 60},1330 L ${x + 60},1330 L ${x + 45},1440 L ${x - 45},1440 Z`} fill="#3D6E9E" stroke={INK} strokeWidth={6} />
				<circle cx={x} cy={1250} r={95} fill="#4FA35A" stroke={INK} strokeWidth={6} />
				<circle cx={x - 30} cy={1225} r={30} fill="#FF8FB1" />
			</g>
		))}
	</g>
);

const CungDinh: React.FC<P> = (p) => (
	<g>
		<Sky {...p} sunX={180} />
		<BigHouse t={p.t} roof="#E8A93B" wall="#B33A2E" pillar="#D63B2F" palace />
		<Tiles color="#D9D2C5" />
	</g>
);

const Thuyen: React.FC<P> = (p) => (
	<g>
		<Sky {...p} h={1000} />
		<Sea t={p.t} y={980} uid={p.uid} time={p.time} />
		<path d="M 700,990 Q 800,930 900,990 Z" fill={p.time === 'night' ? '#20304F' : '#6E9C7A'} />
		<path d="M 170,1270 L 170,620" stroke="#6B4226" strokeWidth={16} />
		<path d={`M 180,640 Q ${330 + 8 * Math.sin(p.t * 1.5)},760 300,1180 L 180,1180 Z`} fill="#B5532E" stroke={INK} strokeWidth={6} />
		{[0, 1, 2, 3, 4].map((i) => (
			<path key={i} d={`M 180,${720 + i * 100} L ${290 + 10 * Math.sin(i)},${730 + i * 100}`} stroke="#7A2E18" strokeWidth={6} />
		))}
		<path d="M 10,1262 L 1070,1262 Q 1030,1470 880,1510 L 200,1510 Q 50,1470 10,1262 Z" fill="#8B5A2B" stroke={INK} strokeWidth={7} />
		{[1330, 1390, 1450].map((y) => (
			<path key={y} d={`M ${40 + (y - 1300) * 0.4},${y} L ${1040 - (y - 1300) * 0.4},${y}`} stroke="#6B4226" strokeWidth={5} />
		))}
		<rect x={0} y={1252} width={1080} height={38} rx={14} fill="#6B4226" stroke={INK} strokeWidth={6} />
	</g>
);

const ThuyenFront: React.FC<P> = (p) => (
	<g>
		<path d={wave(1480, 18, 360, p.t * 2.2)} fill="#2C8BD0" />
		<path d={wave(1540, 14, 300, p.t * 2.8 + 1)} fill="#1F74B5" />
		<path d={wave(1480, 18, 360, p.t * 2.2, 1500)} fill="#FFFFFF" opacity={0.5} />
	</g>
);

const BungCa: React.FC<P> = (p) => (
	<g>
		<defs>
			<radialGradient id={`belly-${p.uid}`} cx="50%" cy="45%" r="70%">
				<stop offset="0%" stopColor="#B8475A" />
				<stop offset="100%" stopColor="#4A1224" />
			</radialGradient>
		</defs>
		<rect x={-40} y={-40} width={1160} height={2000} fill={`url(#belly-${p.uid})`} />
		{[0, 1, 2, 3, 4].map((i) => (
			<path
				key={i}
				d={`M ${-60},${980 - i * 90} Q 540,${150 - i * 60 + 10 * Math.sin(p.t * 1.5 + i)} 1140,${980 - i * 90}`}
				stroke="#F2C4C8"
				strokeWidth={46 - i * 4}
				fill="none"
				opacity={0.85 - i * 0.1}
			/>
		))}
		<path d="M 540,40 L 540,700" stroke="#F2C4C8" strokeWidth={30} opacity={0.5} strokeLinecap="round" />
		{[
			{e: '🦴', x: 170, y: 1120, r: -20},
			{e: '👢', x: 930, y: 1150, r: 15},
			{e: '🐟', x: 820, y: 760, r: 10},
		].map((o, i) => (
			<text key={`j${i}`} x={o.x} y={o.y + 12 * Math.sin(p.t * 1.6 + i)} fontSize={110} textAnchor="middle" dominantBaseline="central" opacity={0.75} transform={`rotate(${o.r} ${o.x} ${o.y})`} style={{fontFamily: '"Noto Color Emoji", sans-serif'}}>
				{o.e}
			</text>
		))}
		<path d={wave(1230, 22, 520, p.t * 1.1)} fill="#D9667A" stroke={INK} strokeWidth={6} />
		{[0, 1, 2].map((i) => (
			<ellipse key={i} cx={540} cy={1640} rx={(80 + ((p.t * 70 + i * 80) % 240))} ry={(20 + ((p.t * 70 + i * 80) % 240) * 0.2)} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.35 * (1 - ((p.t * 70 + i * 80) % 240) / 240)} />
		))}
		{Array.from({length: 14}).map((_, i) => {
			const y = 1300 - (((p.t * (40 + rnd(i) * 50)) + rnd(i + 9) * 1300) % 1300);
			return <circle key={`b${i}`} cx={rnd(i + 30) * 1080 + 20 * Math.sin(p.t * 2 + i)} cy={y} r={10 + rnd(i + 4) * 18} fill="none" stroke="#FFD0D8" strokeWidth={4} opacity={0.6} />;
		})}
	</g>
);

const Dao: React.FC<P> = (p) => (
	<g>
		<Sky {...p} sunX={250} h={1000} />
		<Sea t={p.t} y={920} uid={p.uid} time={p.time} />
		<path d="M -80,1420 Q 540,1130 1160,1420 L 1160,2000 L -80,2000 Z" fill="#F2D49B" stroke={INK} strokeWidth={7} />
		<path d={`M -80,1430 Q 540,${1150 + 6 * Math.sin(p.t * 2)} 1160,1430`} stroke="#FFFFFF" strokeWidth={10} fill="none" opacity={0.6} />
		{Array.from({length: 18}).map((_, i) => (
			<circle key={i} cx={rnd(i + 70) * 1080} cy={1320 + rnd(i + 40) * 560} r={4 + rnd(i) * 5} fill="#D9B676" />
		))}
		<Palm x={900} base={1300} t={p.t} />
	</g>
);

const Bien: React.FC<P> = (p) => (
	<g>
		<Sky {...p} h={1000} />
		<Sea t={p.t} y={960} uid={p.uid} time={p.time} />
		<path d={wave(1250, 14, 600, p.t * 0.8)} fill="#F2D49B" stroke={INK} strokeWidth={6} />
		<path d={wave(1250, 14, 600, p.t * 0.8, 1262)} fill="#FFFFFF" opacity={0.7} />
	</g>
);

/** Lớp nền (sau nhân vật). */
export const SetBack: React.FC<P & {name: string}> = ({name, ...p}) => {
	switch (name) {
		case 'dong-co':
			return <DongCo {...p} />;
		case 'rung':
			return <Rung {...p} />;
		case 'nha-giau':
			return <NhaGiau {...p} />;
		case 'cuoi':
			return <NhaGiau {...p} wedding />;
		case 'cung-dinh':
			return <CungDinh {...p} />;
		case 'thuyen':
			return <Thuyen {...p} />;
		case 'bung-ca':
			return <BungCa {...p} />;
		case 'dao':
			return <Dao {...p} />;
		case 'bien':
			return <Bien {...p} />;
		case 'lang-que':
		default:
			return <LangQue {...p} />;
	}
};

/** Lớp trước nhân vật (sóng trước mạn thuyền…). */
export const SetFront: React.FC<P & {name: string}> = ({name, ...p}) => {
	if (name === 'thuyen') {
		return <ThuyenFront {...p} />;
	}
	return null;
};

export const TINT: Record<Time, string | null> = {day: null, sunset: 'rgba(255,120,60,0.13)', night: 'rgba(20,30,90,0.38)'};
