// Đồ dùng chung cho loạt "Bí mật trong nhà" (tập 11–15): bếp, hơi nước, phân tử nước, hạt nhiệt, bát canh, cục đá…
import React from 'react';
import {clamp01, lerp, rnd} from '../cartoon/draw';
import {cyc, Full} from './Kit';
import {INK, type Pt} from './World';

/** Tường ốp gạch + mặt bếp ở y = cy */
export const Kitchen: React.FC<{uid: string; cy?: number; wall?: [string, string]; top?: string; body?: string; shelf?: boolean}> = ({uid, cy = 1120, wall = ['#FFF1D2', '#FBDFA6'], top = '#F4F6F8', body = '#C98B5B', shelf = true}) => (
	<g>
		<Full uid={uid} a={wall[0]} b={wall[1]} y0={0} y1={1300} />
		{Array.from({length: 9}, (_, r) => (
			<path key={r} d={`M -400,${cy - 30 - r * 110} L 1500,${cy - 30 - r * 110}`} stroke="#FFFFFF" strokeWidth={6} opacity={0.55} />
		))}
		{Array.from({length: 9}, (_, r) =>
			Array.from({length: 12}, (_, c) => <path key={`${r}${c}`} d={`M ${-400 + c * 170 + (r % 2) * 85},${cy - 30 - r * 110} l 0,-110`} stroke="#FFFFFF" strokeWidth={6} opacity={0.55} />),
		)}
		{shelf ? (
			<g>
				<rect x={-60} y={cy - 610} width={300} height={22} rx={6} fill="#A66B40" stroke={INK} strokeWidth={6} />
				<rect x={-10} y={cy - 710} width={70} height={100} rx={12} fill="#7FC4EE" stroke={INK} strokeWidth={6} />
				<rect x={-14} y={cy - 726} width={78} height={24} rx={8} fill="#F0314A" stroke={INK} strokeWidth={6} />
				<rect x={90} y={cy - 690} width={66} height={80} rx={12} fill="#2FCB70" stroke={INK} strokeWidth={6} />
				<rect x={86} y={cy - 706} width={74} height={24} rx={8} fill="#FFD23F" stroke={INK} strokeWidth={6} />
			</g>
		) : null}
		<Counter cy={cy} top={top} body={body} />
	</g>
);

/** Riêng phần tủ + mặt bếp (vẽ đè lên người đứng sau bếp) */
export const Counter: React.FC<{cy: number; top?: string; body?: string}> = ({cy, top = '#F4F6F8', body = '#C98B5B'}) => (
	<g>
		<rect x={-600} y={cy + 40} width={2400} height={1600} fill={body} stroke={INK} strokeWidth={8} />
		{[-160, 200, 560, 920].map((x) => (
			<g key={x}>
				<rect x={x + 18} y={cy + 74} width={324} height={520} rx={14} fill="#FFFFFF" fillOpacity={0.16} stroke={INK} strokeWidth={5} />
				<circle cx={x + 300} cy={cy + 180} r={14} fill="#FFD23F" stroke={INK} strokeWidth={5} />
			</g>
		))}
		<rect x={-600} y={cy} width={2400} height={48} fill={top} stroke={INK} strokeWidth={8} />
	</g>
);

/** Hơi nước bốc lên từ (x, y) */
export const Steam: React.FC<{x: number; y: number; t: number; n?: number; w?: number; h?: number; o?: number; color?: string; sw?: number}> = ({x, y, t, n = 3, w = 160, h = 170, o = 1, color = '#FFFFFF', sw = 16}) =>
	o <= 0 ? null : (
		<g fill="none" strokeLinecap="round" stroke={color}>
			{Array.from({length: n * 2}, (_, i) => {
				const p = cyc(t * 0.45 + i / (n * 2) + rnd(i) * 0.1);
				const sx = x + (n > 1 ? ((i % n) / (n - 1) - 0.5) * w : 0);
				return <path key={i} d={`M ${sx},${y - p * h} q 18,-22 0,-44 q -18,-22 0,-44`} strokeWidth={sw * (1 - p * 0.4)} opacity={o * 0.85 * Math.sin(Math.PI * p)} />;
			})}
		</g>
	);

/** Phân tử nước: thân xanh, hai "tai" trắng, có mặt */
export const Mol: React.FC<{x: number; y: number; r?: number; rot?: number; t: number; seed?: number; mood?: 'vui' | 'chong-mat' | 'ngu'; body?: string; o?: number}> = ({x, y, r = 50, rot = 0, t, seed = 0, mood = 'vui', body = '#3D9BE9', o = 1}) => {
	const bl = (t + seed * 1.7) % 3.1 < 0.12 ? 0.1 : 1;
	return (
		<g transform={`translate(${x},${y}) rotate(${rot}) scale(${r / 50})`} opacity={o}>
			{[-52, 52].map((a) => (
				<circle key={a} cx={Math.sin((a * Math.PI) / 180) * 58} cy={-Math.cos((a * Math.PI) / 180) * 58} r={27} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
			))}
			<circle r={50} fill={body} stroke={INK} strokeWidth={8} />
			<path d="M -32,-20 Q -22,-36 -4,-38" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.8} />
			{mood === 'chong-mat'
				? [-17, 17].map((ex) => <path key={ex} d={`M ${ex - 8},-10 l 16,16 m 0,-16 l -16,16`} stroke={INK} strokeWidth={6} strokeLinecap="round" />)
				: mood === 'ngu'
					? [-17, 17].map((ex) => <path key={ex} d={`M ${ex - 9},-4 q 9,9 18,0`} stroke={INK} strokeWidth={6} strokeLinecap="round" fill="none" />)
					: [-17, 17].map((ex) => <ellipse key={ex} cx={ex} cy={-3} rx={6.5} ry={9 * bl} fill={INK} />)}
			<path d={mood === 'chong-mat' ? 'M -9,22 a 9,9 0 1 0 18,0 a 9,9 0 1 0 -18,0' : 'M -13,16 Q 0,30 13,16'} fill={mood === 'chong-mat' ? '#7C2A2A' : 'none'} stroke={INK} strokeWidth={6} strokeLinecap="round" />
		</g>
	);
};

/** Đốm nhiệt đỏ cam */
export const Heat: React.FC<{x: number; y: number; r?: number; o?: number; face?: boolean}> = ({x, y, r = 20, o = 1, face}) => (
	<g transform={`translate(${x},${y}) scale(${r / 20})`} opacity={o}>
		<circle r={31} fill="#FF7B39" opacity={0.28} />
		<circle r={20} fill="#FF5A36" stroke={INK} strokeWidth={5} />
		{face ? (
			<g>
				<circle cx={-7} cy={-2} r={3} fill={INK} />
				<circle cx={7} cy={-2} r={3} fill={INK} />
				<path d="M -6,7 Q 0,13 6,7" stroke={INK} strokeWidth={3.4} fill="none" strokeLinecap="round" />
			</g>
		) : (
			<circle cx={-6} cy={-7} r={5} fill="#FFD9A0" />
		)}
	</g>
);

/** Điểm trên đường gấp khúc theo tỉ lệ 0..1 */
export const along = (pts: Pt[], k: number): Pt => {
	const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
	let left = clamp01(k) * seg.reduce((a, c) => a + c, 0);
	for (let i = 0; i < seg.length; i++) {
		if (left <= seg[i] || i === seg.length - 1) {
			const u = seg[i] ? Math.min(1, left / seg[i]) : 0;
			return [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)];
		}
		left -= seg[i];
	}
	return pts[0];
};

/** Bát canh nhìn ngang (gốc ở giữa đáy bát, rộng ~300, cao ~150) */
export const Bowl: React.FC<{x: number; y: number; s?: number; t: number; hot?: number; spin?: number}> = ({x, y, s = 1, t, hot = 0, spin = 0}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<Steam x={0} y={-150} t={t} n={3} w={150} h={120} o={hot} />
		<ellipse cx={0} cy={-120} rx={150} ry={34} fill="#FFFFFF" stroke={INK} strokeWidth={8} />
		<ellipse cx={0} cy={-118} rx={130} ry={24} fill={hot > 0.5 ? '#F5893B' : '#E8B25C'} stroke={INK} strokeWidth={5} />
		{[0, 1, 2, 3, 4].map((i) => {
			const a = i * 1.26 + spin;
			return <ellipse key={i} cx={Math.cos(a) * 84} cy={-118 + Math.sin(a) * 13} rx={16} ry={8} fill={i % 2 ? '#3FA36B' : '#F0314A'} stroke={INK} strokeWidth={3.5} />;
		})}
		<path d="M -150,-120 C -146,-40 -90,0 -62,0 L 62,0 C 90,0 146,-40 150,-120 C 130,-78 -130,-78 -150,-120 Z" fill="#FFFFFF" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
		<path d="M -128,-62 Q 0,-26 128,-62" fill="none" stroke="#2F7FD1" strokeWidth={12} strokeLinecap="round" />
	</g>
);

/** Cục đá (tâm ở giữa). face: có mặt; cool: đeo kính râm */
export const Ice: React.FC<{x: number; y: number; w?: number; rot?: number; face?: boolean; cool?: boolean; o?: number; k?: number}> = ({x, y, w = 150, rot = 0, face, cool, o = 0.94, k = 1}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${(w / 150) * k})`} opacity={o}>
		<rect x={-75} y={-75} width={150} height={150} rx={26} fill="#D8F1FF" stroke={INK} strokeWidth={8} />
		<rect x={-55} y={-55} width={110} height={110} rx={18} fill="#B4E2FA" opacity={0.75} />
		<path d="M -50,-22 Q -50,-50 -20,-50" stroke="#FFFFFF" strokeWidth={13} strokeLinecap="round" fill="none" />
		<path d="M 26,52 l 24,-24" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" />
		{cool ? (
			<g>
				<path d="M -52,-16 L 52,-16" stroke={INK} strokeWidth={9} />
				<path d="M -46,-18 L -6,-18 Q -8,16 -26,16 Q -44,16 -46,-18 Z M 6,-18 L 46,-18 Q 44,16 26,16 Q 8,16 6,-18 Z" fill={INK} />
				<path d="M -14,36 Q 4,44 18,32" stroke={INK} strokeWidth={7} strokeLinecap="round" fill="none" />
			</g>
		) : face ? (
			<g>
				<ellipse cx={-22} cy={-4} rx={8} ry={11} fill={INK} />
				<ellipse cx={22} cy={-4} rx={8} ry={11} fill={INK} />
				<path d="M -16,22 Q 0,38 16,22" stroke={INK} strokeWidth={7} strokeLinecap="round" fill="none" />
			</g>
		) : null}
	</g>
);

/** Lò xo đứng giữa y0 và y1 */
export const Coil: React.FC<{x: number; y0: number; y1: number; w?: number; n?: number; color?: string}> = ({x, y0, y1, w = 34, n = 8, color = '#F2B705'}) => {
	const d = Array.from({length: n + 1}, (_, i) => `${i ? 'L' : 'M'} ${x + (i === 0 || i === n ? 0 : i % 2 ? w : -w)},${lerp(y0, y1, i / n)}`).join(' ');
	return (
		<g fill="none" strokeLinejoin="round" strokeLinecap="round">
			<path d={d} stroke={INK} strokeWidth={20} />
			<path d={d} stroke={color} strokeWidth={10} />
		</g>
	);
};

/** Đồng hồ treo: k = vòng quay kim phút */
export const Clock: React.FC<{x: number; y: number; r: number; k: number}> = ({x, y, r, k}) => (
	<g transform={`translate(${x},${y})`}>
		<circle r={r} fill="#FFFFFF" stroke={INK} strokeWidth={r * 0.12} />
		{Array.from({length: 12}, (_, i) => (
			<path key={i} d={`M 0,${-r * 0.82} L 0,${-r * 0.7}`} transform={`rotate(${i * 30})`} stroke={INK} strokeWidth={r * 0.06} strokeLinecap="round" />
		))}
		<path d={`M 0,0 L 0,${-r * 0.45}`} transform={`rotate(${k * 30})`} stroke={INK} strokeWidth={r * 0.11} strokeLinecap="round" />
		<path d={`M 0,0 L 0,${-r * 0.66}`} transform={`rotate(${k * 360})`} stroke="#F0314A" strokeWidth={r * 0.08} strokeLinecap="round" />
		<circle r={r * 0.09} fill={INK} />
	</g>
);

/** Trộn hai màu hex: k 0..1 */
export const mix = (a: string, b: string, k: number) => {
	const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
	const [A, B] = [p(a), p(b)];
	return `#${A.map((v, i) => Math.round(lerp(v, B[i], clamp01(k))).toString(16).padStart(2, '0')).join('')}`;
};
