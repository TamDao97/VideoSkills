// Thế giới 2D cắt ngang cho kênh giải thích khoa học: trời, đồi, nhà xa, mặt đất + lòng đất nhiều lớp.
// Toạ độ thế giới = px của khung 1080x1920 khi máy quay ở (540, 960) zoom 1. Mặt đất ở y = G.
import React from 'react';
import {clamp01, lerp, rnd, shade} from '../cartoon/draw';

export const G = 1240;
export const INK = '#16243A';
export type Pt = [number, number];
export type CamPos = {x: number; y: number; z: number};

const X0 = -1800;
const X1 = 3000;

const wavy = (y: number, amp: number, len: number, seed: number) => {
	let d = `M ${X0},${y}`;
	for (let x = X0; x <= X1; x += 40) {
		d += ` L ${x},${(y + amp * Math.sin(x / len + seed) + amp * 0.5 * Math.sin(x / (len * 0.43) + seed * 2.1)).toFixed(1)}`;
	}
	return d;
};

const Cloud: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path d="M -110,30 C -150,30 -150,-25 -105,-28 C -100,-75 -35,-88 -12,-50 C 15,-85 80,-70 80,-28 C 130,-30 135,30 92,30 Z" fill="#FFFFFF" />
		<path d="M -110,30 C -135,30 -142,8 -128,-8 C -110,14 60,18 112,-8 C 122,10 112,30 92,30 Z" fill="#DCEBFA" />
	</g>
);

/** Nhà ống + mái ngói ở xa (bóng nhạt) */
const House: React.FC<{x: number; w: number; h: number; c: string; roof: string; seed: number}> = ({x, w, h, c, roof, seed}) => (
	<g>
		<rect x={x} y={G - h} width={w} height={h} fill={c} />
		<rect x={x + w * 0.78} y={G - h} width={w * 0.22} height={h} fill={shade(c, -0.1)} />
		<path d={`M ${x - 10},${G - h} L ${x + w / 2},${G - h - 46} L ${x + w + 10},${G - h} Z`} fill={roof} />
		{Array.from({length: Math.floor(h / 70)}, (_, r) =>
			[0.18, 0.5].map((k, i) => (
				<rect key={`${r}${i}`} x={x + w * k} y={G - h + 22 + r * 66} width={w * 0.2} height={34} rx={3} fill={rnd(seed + r * 3 + i) > 0.6 ? '#FFE9A8' : '#7FA6C9'} />
			)),
		)}
	</g>
);

const Tree: React.FC<{x: number; s: number; t: number}> = ({x, s, t}) => {
	const sway = 1.4 * Math.sin(t * 1.1 + x);
	return (
		<g transform={`translate(${x},${G}) scale(${s}) rotate(${sway})`}>
			<path d="M -11,0 L -7,-90 L 7,-90 L 12,0 Z" fill="#7A5236" />
			<circle cx={0} cy={-135} r={62} fill="#3FA36B" />
			<circle cx={-42} cy={-108} r={42} fill="#379260" />
			<circle cx={42} cy={-110} r={44} fill="#4BB57A" />
			<circle cx={-14} cy={-152} r={26} fill="#63C98F" opacity={0.7} />
		</g>
	);
};

export const Backdrop: React.FC<{t: number; cam: CamPos; uid: string}> = ({t, cam, uid}) => {
	const dx = (cam.x - 540) * 0.45; // lớp xa trôi chậm hơn
	const dx2 = (cam.x - 540) * 0.2;
	return (
		<g>
			<defs>
				<linearGradient id={`${uid}sky`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#5DB7F0" />
					<stop offset="0.6" stopColor="#A9DDF8" />
					<stop offset="1" stopColor="#E6F6FB" />
				</linearGradient>
				<linearGradient id={`${uid}soil`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#8A5A3C" />
					<stop offset="0.45" stopColor="#6B4430" />
					<stop offset="1" stopColor="#3B2A2B" />
				</linearGradient>
			</defs>
			<rect x={X0} y={-900} width={X1 - X0} height={G + 900} fill={`url(#${uid}sky)`} />
			<g transform={`translate(${dx},0)`}>
				<circle cx={930} cy={330} r={150} fill="#FFF3C4" opacity={0.35} />
				<circle cx={930} cy={330} r={84} fill="#FFD95A" />
				{[0, 1, 2, 3, 4].map((i) => (
					<Cloud key={i} x={((i * 470 + t * (9 + i * 2)) % 2300) - 500} y={170 + rnd(i + 3) * 320 + (i % 2) * 90} s={0.75 + rnd(i) * 0.55} />
				))}
				<path d={`${wavy(960, 46, 190, 1.3)} L ${X1},${G + 10} L ${X0},${G + 10} Z`} fill="#A7D9B7" />
				<path d={`${wavy(1060, 36, 150, 4)} L ${X1},${G + 10} L ${X0},${G + 10} Z`} fill="#82C79A" />
			</g>
			<g transform={`translate(${dx2},0)`} opacity={0.92}>
				<House x={-250} w={120} h={210} c="#F3E3C8" roof="#C9614A" seed={2} />
				<House x={-120} w={95} h={290} c="#CFE3EE" roof="#5B7C99" seed={5} />
				<House x={925} w={110} h={250} c="#F6D9C4" roof="#C9614A" seed={9} />
				<House x={1040} w={90} h={330} c="#DCE8D2" roof="#7B9A6B" seed={12} />
				<House x={1140} w={125} h={200} c="#F3E3C8" roof="#B9523E" seed={15} />
				<Tree x={330} s={0.8} t={t} />
				<Tree x={870} s={0.95} t={t} />
				<Tree x={1320} s={1.1} t={t} />
				<Tree x={-330} s={1} t={t} />
			</g>
		</g>
	);
};

export const Ground: React.FC<{t: number; uid: string; clear?: {x: number; y: number; w: number; h: number}}> = ({uid, clear}) => {
	const stones = Array.from({length: 110}, (_, i) => {
		const x = X0 + rnd(i * 3 + 1) * (X1 - X0);
		const y = G + 110 + rnd(i * 3 + 2) * 1500;
		return {x, y, r: 9 + rnd(i * 3 + 3) * 22, i};
	}).filter((s) => !clear || s.x < clear.x - 40 || s.x > clear.x + clear.w + 40 || s.y < clear.y - 40 || s.y > clear.y + clear.h + 40);
	return (
		<g>
			<rect x={X0} y={G} width={X1 - X0} height={2200} fill={`url(#${uid}soil)`} />
			<path d={`${wavy(G + 350, 22, 170, 2)} L ${X1},${G + 2200} L ${X0},${G + 2200} Z`} fill="#5A3A2E" opacity={0.55} />
			<path d={`${wavy(G + 780, 30, 230, 5)} L ${X1},${G + 2200} L ${X0},${G + 2200} Z`} fill="#432E2E" opacity={0.6} />
			{stones.map((s) => (
				<g key={s.i} transform={`translate(${s.x},${s.y}) rotate(${rnd(s.i) * 60 - 30})`}>
					<ellipse rx={s.r} ry={s.r * 0.68} fill={['#B89A82', '#9C8474', '#C7B09A'][s.i % 3]} stroke={INK} strokeOpacity={0.35} strokeWidth={3} />
					<ellipse cx={-s.r * 0.25} cy={-s.r * 0.22} rx={s.r * 0.35} ry={s.r * 0.16} fill="#FFFFFF" opacity={0.25} />
				</g>
			))}
			<path d={`${wavy(G + 62, 9, 60, 1)} L ${X1},${G} L ${X0},${G} Z`} fill="#5E3D2A" />
			<path d={`${wavy(G + 24, 6, 34, 3)} L ${X1},${G - 4} L ${X0},${G - 4} Z`} fill="#57B368" />
			<line x1={X0} x2={X1} y1={G - 4} y2={G - 4} stroke={INK} strokeWidth={6} />
			{Array.from({length: 120}, (_, i) => {
				const x = X0 + i * 40 + rnd(i) * 26;
				const h = 14 + rnd(i + 50) * 16;
				return <path key={i} d={`M ${x - 7},${G - 4} l 3,${-h} l 5,${h * 0.7} l 5,${-h * 0.8} l 3,${h * 0.9} Z`} fill="#57B368" />;
			})}
		</g>
	);
};

/** Tia điện gấp khúc chạy dọc theo các điểm (đổi hình ~14 lần/giây). */
export const Bolt: React.FC<{pts: Pt[]; t: number; w?: number; amp?: number; seed?: number; o?: number}> = ({pts, t, w = 8, amp = 16, seed = 0, o = 1}) => {
	const k = Math.floor(t * 14) + seed * 100;
	const out: Pt[] = [];
	pts.forEach((p, i) => {
		if (i === pts.length - 1) {
			out.push(p);
			return;
		}
		const q = pts[i + 1];
		const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
		const n = Math.max(2, Math.round(len / 34));
		for (let j = 0; j < n; j++) {
			const u = j / n;
			const off = j === 0 ? 0 : (rnd(k + i * 31 + j * 7) - 0.5) * 2 * amp;
			const nx = -(q[1] - p[1]) / (len || 1);
			const ny = (q[0] - p[0]) / (len || 1);
			out.push([lerp(p[0], q[0], u) + nx * off, lerp(p[1], q[1], u) + ny * off]);
		}
	});
	const d = out.map((p, i) => `${i ? 'L' : 'M'} ${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
	return (
		<g opacity={o} fill="none" strokeLinejoin="round" strokeLinecap="round">
			<path d={d} stroke="#FFB800" strokeWidth={w * 3.4} opacity={0.35} />
			<path d={d} stroke="#FFD93B" strokeWidth={w * 1.7} />
			<path d={d} stroke="#FFFFFF" strokeWidth={w * 0.7} />
		</g>
	);
};

/** Các hạt điện chạy dọc một đường gấp khúc (schematic). progress: phần đường đã mở (0..1). */
export const Flow: React.FC<{pts: Pt[]; t: number; speed?: number; gap?: number; r?: number; open?: number; color?: string; o?: number}> = ({pts, t, speed = 260, gap = 62, r = 9, open = 1, color = '#FFE14D', o = 1}) => {
	const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
	const total = seg.reduce((a, b) => a + b, 0);
	const at = (s: number): Pt => {
		let left = s;
		for (let i = 0; i < seg.length; i++) {
			if (left <= seg[i] || i === seg.length - 1) {
				const u = seg[i] ? left / seg[i] : 0;
				return [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)];
			}
			left -= seg[i];
		}
		return pts[0];
	};
	const n = Math.ceil(total / gap);
	return (
		<g opacity={o}>
			{Array.from({length: n}, (_, i) => {
				const s = (((i * gap + t * speed) % total) + total) % total;
				if (s > total * open) {
					return null;
				}
				const [x, y] = at(s);
				const edge = clamp01(Math.min(s, total - s) / 30);
				return (
					<g key={i} transform={`translate(${x},${y})`} opacity={edge}>
						<circle r={r * 1.9} fill={color} opacity={0.35} />
						<circle r={r} fill={color} stroke={INK} strokeWidth={r * 0.28} />
					</g>
				);
			})}
		</g>
	);
};

// ─────────── Người (thiết kế riêng của kênh: mũ lưỡi trai, áo phông) ───────────
export type PersonMood = 'ok' | 'wow' | 'scared' | 'happy' | 'think';
export const Person: React.FC<{
	x: number;
	y?: number;
	s?: number;
	shirt?: string;
	cap?: string;
	helmet?: boolean;
	mood?: PersonMood;
	handL?: Pt; // điểm bàn tay (toạ độ riêng của người, gốc ở giữa hai chân)
	handR?: Pt;
	look?: Pt;
	t: number;
	flip?: boolean;
	phone?: boolean;
	bare?: boolean; // không đội mũ (trong nhà)
	spike?: number; // 0..1 tóc dựng đứng
	ears?: boolean; // đeo tai nghe
	float?: boolean; // không vẽ bóng dưới chân
}> = ({x, y = G - 4, s = 1, shirt = '#FF8A3D', cap = '#2563A8', helmet, mood = 'ok', handL = [-78, -120], handR = [78, -120], look = [0, 0], t, flip, phone, bare, spike = 0, ears, float}) => {
	const skin = '#F5C79B';
	const breath = 2 * Math.sin(t * 2.4 + x);
	const shake = mood === 'scared' ? 3 * Math.sin(t * 46) : 0;
	const blink = (t + x * 0.013) % 3.4 < 0.12 ? 0.1 : 1;
	const arm = (sx: number, h: Pt) => {
		const mx = (sx + h[0]) / 2 + (h[1] < -220 ? Math.sign(sx) * 14 : Math.sign(sx) * 20);
		const my = (-178 + h[1]) / 2 + 10;
		const d = `M ${sx},${-178 + breath} Q ${mx},${my} ${h[0]},${h[1]}`;
		return (
			<g fill="none" strokeLinecap="round">
				<path d={d} stroke={INK} strokeWidth={32} />
				<path d={d} stroke={skin} strokeWidth={21} />
			</g>
		);
	};
	const hand = (h: Pt) => <circle cx={h[0]} cy={h[1]} r={15} fill={skin} stroke={INK} strokeWidth={6} />;
	return (
		<g transform={`translate(${x + shake},${y}) scale(${flip ? -s : s},${s})`}>
			{float ? null : <ellipse cx={0} cy={2} rx={70} ry={10} fill="#000" opacity={0.18} />}
			{[-20, 20].map((lx) => (
				<g key={lx}>
					<path d={`M ${lx},-92 L ${lx},-14`} stroke={INK} strokeWidth={34} strokeLinecap="round" />
					<path d={`M ${lx},-92 L ${lx},-14`} stroke={skin} strokeWidth={23} strokeLinecap="round" />
					<path d={`M ${lx - 16},-2 Q ${lx - 16},-24 ${lx},-24 Q ${lx + 26},-22 ${lx + 26},-2 Z`} fill="#F4F6F8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
				</g>
			))}
			<path d="M -42,-112 L 42,-112 L 44,-62 L 4,-62 L 0,-84 L -4,-62 L -44,-62 Z" fill="#3A5C86" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
			{arm(-40, handL)}
			<path d={`M -50,${-190 + breath} Q 0,${-212 + breath} 50,${-190 + breath} L 46,-100 Q 0,-90 -46,-100 Z`} fill={shirt} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
			<path d={`M 24,${-196 + breath} Q 50,-190 50,-186 L 46,-100 Q 34,-96 24,-95 Z`} fill="#000" opacity={0.1} />
			{/* đầu */}
			<g transform={`translate(0,${breath}) rotate(${look[0] * 4} 0 -200)`}>
				<circle cx={0} cy={-252} r={58} fill={skin} stroke={INK} strokeWidth={6} />
				<path d="M -57,-262 Q -64,-222 -50,-214 Q -44,-240 -44,-262 Z M 57,-262 Q 64,-222 50,-214 Q 44,-240 44,-262 Z" fill="#2B211E" />
				<g transform={`translate(${look[0] * 9},${look[1] * 9})`}>
					{[-20, 20].map((ex) => (
						<g key={ex} transform={`translate(${ex},-244) scale(1,${mood === 'happy' ? 1 : blink})`}>
							{mood === 'happy' ? (
								<path d="M -9,2 Q 0,-11 9,2" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
							) : (
								<>
									<ellipse rx={mood === 'wow' || mood === 'scared' ? 12 : 8} ry={mood === 'wow' || mood === 'scared' ? 14 : 10} fill={mood === 'wow' || mood === 'scared' ? '#FFF' : INK} stroke={INK} strokeWidth={4} />
									{mood === 'wow' || mood === 'scared' ? <circle cx={look[0] * 4} cy={look[1] * 4} r={5} fill={INK} /> : <circle cx={3} cy={-3} r={2.6} fill="#FFF" />}
								</>
							)}
						</g>
					))}
					{mood === 'happy' ? (
						<path d="M -16,-222 Q 0,-198 16,-222 Z" fill="#B23B3B" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
					) : mood === 'wow' || mood === 'scared' ? (
						<ellipse cx={0} cy={-216} rx={9} ry={12} fill="#7C2A2A" stroke={INK} strokeWidth={5} />
					) : mood === 'think' ? (
						<path d="M -8,-216 Q 2,-222 12,-214" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
					) : (
						<path d="M -12,-219 Q 0,-209 12,-219" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
					)}
				</g>
				{helmet ? (
					<g>
						<path d="M -62,-268 Q -60,-330 0,-332 Q 60,-330 62,-268 Z" fill="#FFD23F" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
						<path d="M -14,-331 L -11,-270 M 14,-331 L 11,-270" stroke={INK} strokeOpacity={0.35} strokeWidth={5} />
						<rect x={-72} y={-274} width={144} height={15} rx={7} fill="#F2B705" stroke={INK} strokeWidth={6} />
					</g>
				) : bare ? (
					<path
						d={`M -59,-246 L -62,-282 ${Array.from({length: 7}, (_, i) => `L ${-54 + i * 18 - (3 - i) * spike * -6},${-302 - 14 * Math.sin((Math.PI * (i + 0.5)) / 7) - spike * (34 + 16 * Math.sin((Math.PI * (i + 0.5)) / 7) + 4 * Math.sin(t * 40 + i * 2))} L ${-45 + i * 18},${-288 - 18 * Math.sin((Math.PI * (i + 1)) / 7)}`).join(' ')} L 62,-282 L 59,-246 Q 50,-276 22,-278 Q -20,-266 -42,-280 Q -52,-268 -59,-246 Z`}
						fill="#2B211E"
						stroke={INK}
						strokeWidth={6}
						strokeLinejoin="round"
					/>
				) : (
					<g>
						<path d="M -58,-264 Q -58,-320 0,-322 Q 58,-320 58,-264 Q 0,-280 -58,-264 Z" fill={cap} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
						<path d="M 10,-275 Q 70,-284 96,-262 Q 60,-258 20,-264 Z" fill={shade(cap, -0.25)} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
					</g>
				)}
			</g>
			{ears ? (
				<g transform={`translate(0,${breath})`}>
					<path d="M -60,-250 C -66,-346 66,-346 60,-250" fill="none" stroke={INK} strokeWidth={17} />
					<path d="M -60,-250 C -66,-346 66,-346 60,-250" fill="none" stroke="#E23B4E" strokeWidth={7} />
					{[-60, 60].map((ex) => (
						<rect key={ex} x={ex - 13} y={-270} width={26} height={44} rx={12} fill="#E23B4E" stroke={INK} strokeWidth={6} />
					))}
				</g>
			) : null}
			{arm(40, handR)}
			{phone ? (
				<g transform={`translate(${handR[0]},${handR[1] - 12}) rotate(12)`}>
					<rect x={-14} y={-28} width={28} height={50} rx={6} fill="#22303F" stroke={INK} strokeWidth={5} />
					<rect x={-9} y={-21} width={18} height={32} rx={2} fill="#7FE0A0" />
				</g>
			) : null}
			{hand(handL)}
			{hand(handR)}
		</g>
	);
};
