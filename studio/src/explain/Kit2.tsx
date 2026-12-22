// Đồ dùng chung cho loạt "Cơ thể, động vật, đời thường" (tập 16–23): phòng, bàn tay to, cân đòn, con mèo xoay hai nửa, thanh gạt…
import React from 'react';
import {clamp01, lerp, shade} from '../cartoon/draw';
import {Full} from './Kit';
import {INK, type Pt} from './World';

export const SKIN = '#F5C79B';

/** Căn phòng: tường + sàn. tile = ốp gạch */
export const Room: React.FC<{uid: string; a?: string; b?: string; fl?: number; floor?: string; tile?: boolean}> = ({uid, a = '#FFF1D2', b = '#FBDFA6', fl = 1236, floor = '#C98B5B', tile}) => (
	<g>
		<Full uid={uid} a={a} b={b} y0={200} y1={fl} />
		{tile
			? Array.from({length: 10}, (_, i) => <path key={i} d={`M -600,${i * 130 + 60} L 1700,${i * 130 + 60} M ${i * 200 - 500},-200 L ${i * 200 - 500},${fl}`} stroke="#FFFFFF" strokeWidth={6} opacity={0.6} />)
			: Array.from({length: 14}, (_, i) => <path key={i} d={`M ${i * 160 - 500},-900 L ${i * 160 - 500},${fl}`} stroke="#FFFFFF" strokeWidth={44} opacity={0.22} />)}
		<rect x={-900} y={fl} width={3000} height={1800} fill={floor} />
		<rect x={-900} y={fl} width={3000} height={34} fill={shade(floor, 0.25)} stroke={INK} strokeWidth={7} />
	</g>
);

/** Mặt bàn ở y */
export const Table: React.FC<{y: number; c?: string}> = ({y, c = '#C98B5B'}) => (
	<g>
		<rect x={-900} y={y + 44} width={3000} height={1800} fill={shade(c, -0.22)} />
		<rect x={-900} y={y} width={3000} height={52} fill={c} stroke={INK} strokeWidth={9} />
	</g>
);

const FING: [Pt, Pt][] = [
	[[-70, -80], [-94, -262]],
	[[-22, -90], [-30, -305]],
	[[30, -88], [40, -282]],
	[[76, -66], [106, -218]],
	[[-78, 50], [-186, -62]],
];

/** Bàn tay to xoè (gốc giữa lòng bàn tay, ngón hướng lên, dài ~340). wr: 0..1 độ nhăn */
export const Hand: React.FC<{x: number; y: number; s?: number; rot?: number; flip?: boolean; wr?: number; skin?: string; arm?: number; nerve?: number; cut?: boolean; nc?: string; t?: number; sleeve?: string}> = ({x, y, s = 1, rot = 0, flip, wr = 0, skin = SKIN, arm = 420, nerve = 0, cut, nc = '#FFB800', t = 0, sleeve}) => {
	const ln = (p: Pt, q: Pt) => `M ${p[0]},${p[1]} L ${q[0]},${q[1]}`;
	return (
		<g transform={`translate(${x},${y}) rotate(${rot}) scale(${flip ? -s : s},${s})`} strokeLinecap="round" strokeLinejoin="round" fill="none">
			<path d={`M 0,60 L 0,${arm}`} stroke={INK} strokeWidth={150} strokeLinecap="butt" />
			{FING.map(([p, q], i) => (
				<path key={i} d={ln(p, q)} stroke={INK} strokeWidth={82} />
			))}
			<rect x={-114} y={-114} width={228} height={236} rx={72} fill={skin} stroke={INK} strokeWidth={11} />
			<path d={`M 0,60 L 0,${arm}`} stroke={skin} strokeWidth={130} strokeLinecap="butt" />
			{FING.map(([p, q], i) => (
				<path key={i} d={ln(p, q)} stroke={skin} strokeWidth={61} />
			))}
			<rect x={-106} y={-106} width={212} height={220} rx={66} fill={skin} />
			<path d="M -70,-30 Q 0,-10 70,-44 M -40,70 Q -60,0 -84,-4" stroke={shade(skin, -0.2)} strokeWidth={7} />
			{FING.map(([p, q], i) => {
				const a = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI + 90;
				return (
					<g key={i} transform={`translate(${q[0]},${q[1]}) rotate(${a})`} opacity={clamp01(wr * 1.3)}>
						{[-14, 3, 20, 37, 54].map((v, j) => (
							<path key={v} d={`M ${-22 + (j === 0 ? 7 : 0)},${v} q 8,${-10 * wr} 15,0 q 8,${11 * wr} 15,0 q 7,${-9 * wr} ${13 - (j === 0 ? 7 : 0)},0`} stroke={shade(skin, -0.38)} strokeWidth={6.5} />
						))}
					</g>
				);
			})}
			{sleeve ? <path d={`M 0,170 L 0,${arm}`} stroke={sleeve} strokeWidth={142} strokeLinecap="butt" opacity={0.85} /> : null}
			{nerve > 0 ? (
				<g stroke={nc} strokeWidth={13} opacity={nerve}>
					<path d={cut ? `M 0,${arm} L 0,190 M 0,130 L 0,20` : `M 0,${arm} L 0,20`} strokeDasharray={cut ? undefined : '36 22'} strokeDashoffset={t * 160} />
					{FING.map(([p, q], i) => (
						<path key={i} d={`M 0,20 L ${p[0] * 0.9},${p[1] * 0.9} L ${lerp(p[0], q[0], 0.86)},${lerp(p[1], q[1], 0.86)}`} strokeDasharray={cut ? '10 24' : '36 22'} strokeDashoffset={cut ? 0 : t * 160} />
					))}
				</g>
			) : null}
			{nerve > 0 && cut ? <path d="M -34,136 L 34,184 M 34,136 L -34,184" stroke="#F0314A" strokeWidth={17} opacity={nerve} /> : null}
		</g>
	);
};

/** Cân đòn: tilt độ nghiêng (độ), hai bên là hình tuỳ ý (gốc ở giữa mặt đĩa) */
export const Balance: React.FC<{x: number; y: number; s?: number; tilt: number; left: React.ReactNode; right: React.ReactNode}> = ({x, y, s = 1, tilt, left, right}) => {
	const a = (tilt * Math.PI) / 180;
	const L: Pt = [-300 * Math.cos(a), -300 * Math.sin(a)];
	const R: Pt = [300 * Math.cos(a), 300 * Math.sin(a)];
	const pan = (p: Pt, c: React.ReactNode, k: string) => (
		<g key={k} transform={`translate(${p[0]},${p[1]})`}>
			<path d="M 0,0 L -120,220 M 0,0 L 120,220" stroke={INK} strokeWidth={8} />
			{c ? <g transform="translate(0,216)">{c}</g> : null}
			<path d="M -150,216 L 150,216 Q 120,276 0,280 Q -120,276 -150,216 Z" fill="#FFD23F" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
		</g>
	);
	return (
		<g transform={`translate(${x},${y}) scale(${s})`}>
			<path d="M -150,560 L 150,560 L 110,510 L -110,510 Z" fill="#8E9AA6" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
			<rect x={-20} y={0} width={40} height={516} fill="#B9C5D0" stroke={INK} strokeWidth={10} />
			{pan(L, left, 'l')}
			{pan(R, right, 'r')}
			<path d={`M ${L[0]},${L[1]} L ${R[0]},${R[1]}`} stroke={INK} strokeWidth={36} strokeLinecap="round" />
			<path d={`M ${L[0]},${L[1]} L ${R[0]},${R[1]}`} stroke="#F2B705" strokeWidth={18} strokeLinecap="round" />
			<circle r={34} fill="#F0314A" stroke={INK} strokeWidth={10} />
		</g>
	);
};

/** Mèo xoay hai nửa. f, r = góc lăn nửa trước / nửa sau (0 = ngửa bụng lên trời, 180 = đứng thẳng). lf, lr = độ duỗi chân */
export const Cat: React.FC<{x: number; y: number; s?: number; rot?: number; flip?: boolean; f?: number; r?: number; lf?: number; lr?: number; bend?: number; tint?: number; t: number; mood?: 'ok' | 'so' | 'ngau' | 'vui' | 'dau'; kid?: boolean; walk?: number}> = ({x, y, s = 1, rot = 0, flip, f = 180, r = 180, lf = 1, lr = 1, bend = 0, tint = 0, t, mood = 'ok', kid, walk = 0}) => {
	const F = tint > 0 ? '#6FB6F2' : '#F4A24C';
	const B = tint > 0 ? '#FF9A4D' : '#F4A24C';
	const half = (deg: number, len: number, c: string, front: boolean) => {
		const a = (deg * Math.PI) / 180;
		const up = -Math.cos(a); // +1 = chân xuống dưới
		const legs = [-34, 30].map((lx, i) => {
			const w = walk ? 16 * Math.sin(walk * 10 + i * 2.6 + (front ? 0 : 1.5)) : 0;
			const y1 = up * (52 + 62 * len);
			return (
				<g key={lx}>
					<path d={`M ${lx},${up * 20} L ${lx + w + Math.sin(a) * 14},${y1}`} stroke={INK} strokeWidth={44} strokeLinecap="round" />
					<path d={`M ${lx},${up * 20} L ${lx + w + Math.sin(a) * 14},${y1}`} stroke={c} strokeWidth={30} strokeLinecap="round" />
					<circle cx={lx + w + Math.sin(a) * 14} cy={y1} r={14} fill="#FFF3E0" />
				</g>
			);
		});
		const top = Math.abs(up) < 0.45;
		return (
			<g>
				{top ? null : legs}
				<rect x={front ? -66 : -76} y={-58} width={142} height={116} rx={56} fill={c} stroke={INK} strokeWidth={9} />
				<ellipse cx={0} cy={up * 34} rx={50} ry={6 + 14 * Math.abs(up)} fill="#FFF3E0" />
				{[-34, -4, 26].map((sx) => (
					<path key={sx} d={`M ${sx},${-up * 50} l 0,${up * 30}`} stroke={shade(c, -0.3)} strokeWidth={11} strokeLinecap="round" />
				))}
				{top ? legs : null}
			</g>
		);
	};
	const hy = 58 * Math.cos((f * Math.PI) / 180);
	const hs = kid ? 1.25 : 1;
	return (
		<g transform={`translate(${x},${y}) rotate(${rot}) scale(${flip ? -s : s},${s})`}>
			<g transform={`translate(-62,0) rotate(${bend})`}>
				<path d={`M -64,-10 C -130,-10 -150,${-70 + 30 * Math.sin(t * 5)} -190,${-60 + 50 * Math.sin(t * 5 + 1)}`} fill="none" stroke={INK} strokeWidth={36} strokeLinecap="round" />
				<path d={`M -64,-10 C -130,-10 -150,${-70 + 30 * Math.sin(t * 5)} -190,${-60 + 50 * Math.sin(t * 5 + 1)}`} fill="none" stroke={B} strokeWidth={22} strokeLinecap="round" />
				{half(r, lr, B, false)}
			</g>
			<g transform={`translate(62,0) rotate(${-bend})`}>
				{half(f, lf, F, true)}
				<g transform={`translate(98,${hy}) rotate(${180 - f}) scale(${hs})`}>
					<path d="M -54,-30 L -58,-92 L -14,-60 Z M 54,-30 L 58,-92 L 14,-60 Z" fill={F} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
					<path d="M -46,-44 L -48,-74 L -26,-58 Z M 46,-44 L 48,-74 L 26,-58 Z" fill="#FFB3B3" />
					<ellipse rx={66} ry={58} fill={F} stroke={INK} strokeWidth={9} />
					<path d="M 0,-54 l 0,22 M -20,-50 l 4,18 M 20,-50 l -4,18" stroke={shade(F, -0.3)} strokeWidth={8} strokeLinecap="round" />
					<ellipse cy={24} rx={34} ry={24} fill="#FFF3E0" />
					{mood === 'ngau' ? (
						<path d="M -44,-14 L -8,-14 Q -10,14 -26,14 Q -42,14 -44,-14 Z M 8,-14 L 44,-14 Q 42,14 26,14 Q 10,14 8,-14 Z M -12,-12 L 12,-12" fill={INK} stroke={INK} strokeWidth={6} />
					) : mood === 'dau' ? (
						[-24, 24].map((e) => <path key={e} d={`M ${e - 10},-12 l 20,20 m 0,-20 l -20,20`} stroke={INK} strokeWidth={7} strokeLinecap="round" />)
					) : mood === 'vui' ? (
						[-24, 24].map((e) => <path key={e} d={`M ${e - 12},2 Q ${e},-16 ${e + 12},2`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />)
					) : (
						[-24, 24].map((e) => (
							<g key={e}>
								<ellipse cx={e} cy={-4} rx={mood === 'so' ? 17 : 12} ry={mood === 'so' ? 19 : 15} fill={mood === 'so' ? '#FFFFFF' : INK} stroke={INK} strokeWidth={5} />
								<circle cx={mood === 'so' ? e : e + 4} cy={mood === 'so' ? -4 : -9} r={mood === 'so' ? 7 : 4} fill={mood === 'so' ? INK : '#FFFFFF'} />
							</g>
						))
					)}
					<path d="M -7,14 L 7,14 L 0,22 Z" fill="#F0314A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
					{mood === 'so' ? <ellipse cy={36} rx={9} ry={9} fill="#7C2A2A" stroke={INK} strokeWidth={4} /> : <path d="M -14,28 Q -6,36 0,26 Q 6,36 14,28" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />}
					<path d="M -40,22 l -38,-6 M -40,30 l -36,6 M 40,22 l 38,-6 M 40,30 l 36,6" stroke={INK} strokeWidth={4} strokeLinecap="round" />
				</g>
			</g>
		</g>
	);
};

/** Mũi tên vòng cung (xoay) quanh (x,y): từ góc a0 tới a1 */
export const Spin: React.FC<{x: number; y: number; r: number; a0: number; a1: number; color?: string; w?: number; o?: number; ky?: number}> = ({x, y, r, a0, a1, color = '#FFD23F', w = 22, o = 1, ky = 1}) => {
	if (Math.abs(a1 - a0) < 4 || o <= 0) {
		return null;
	}
	const P = (d: number): Pt => [r * Math.cos((d * Math.PI) / 180), r * Math.sin((d * Math.PI) / 180) * ky];
	const n = 24;
	const d = Array.from({length: n + 1}, (_, i) => `${i ? 'L' : 'M'} ${P(lerp(a0, a1, i / n)).join(',')}`).join(' ');
	const [ex, ey] = P(a1);
	const [px, py] = P(a1 - Math.sign(a1 - a0) * 4);
	const ang = (Math.atan2(ey - py, ex - px) * 180) / Math.PI;
	return (
		<g transform={`translate(${x},${y})`} opacity={o} fill="none" strokeLinecap="round">
			<path d={d} stroke={INK} strokeWidth={w + 14} />
			<path d={d} stroke={color} strokeWidth={w} />
			<path transform={`translate(${ex},${ey}) rotate(${ang})`} d={`M ${-w * 0.4},${-w * 1.5} L ${w * 2},0 L ${-w * 0.4},${w * 1.5} Z`} fill={color} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
		</g>
	);
};

/** Cần gạt âm thanh đứng: k 0..1 */
export const Slider: React.FC<{x: number; y: number; h: number; k: number; label: string; family: string; color?: string; fs?: number}> = ({x, y, h, k, label, family, color = '#FF7B39', fs = 42}) => (
	<g transform={`translate(${x},${y})`}>
		<rect x={-14} y={-h} width={28} height={h} rx={14} fill="#0E1A2B" stroke={INK} strokeWidth={7} />
		<rect x={-14} y={-h * k} width={28} height={h * k} rx={14} fill={color} />
		<rect x={-54} y={-h * k - 27} width={108} height={54} rx={16} fill="#FFFFFF" stroke={INK} strokeWidth={9} />
		<path d={`M -30,${-h * k} L 30,${-h * k}`} stroke={color} strokeWidth={10} strokeLinecap="round" />
		<text y={56} textAnchor="middle" dominantBaseline="central" fontFamily={family} fontWeight={900} fontSize={fs} fill="#FFFFFF">
			{label}
		</text>
	</g>
);

/** Giọt nước có mặt, k = cánh */
export const Drop: React.FC<{x: number; y: number; r?: number; face?: boolean; wing?: boolean; t?: number; o?: number; c?: string}> = ({x, y, r = 30, face, wing, t = 0, o = 1, c = '#4FB3E8'}) => (
	<g transform={`translate(${x},${y}) scale(${r / 30})`} opacity={o}>
		{wing ? [-1, 1].map((d) => <path key={d} transform={`scale(${d},1) rotate(${18 * Math.sin(t * 16)})`} d="M 22,0 C 50,-50 90,-46 88,-20 C 86,0 50,14 24,12 Z" fill="#FFFFFF" stroke={INK} strokeWidth={5} strokeLinejoin="round" />) : null}
		<path d="M 0,-48 C 12,-24 30,-10 30,8 A 30,30 0 0 1 -30,8 C -30,-10 -12,-24 0,-48 Z" fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<path d="M -17,8 Q -17,-6 -8,-14" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.85} />
		{face ? (
			<g>
				<circle cx={-9} cy={6} r={3.8} fill={INK} />
				<circle cx={11} cy={6} r={3.8} fill={INK} />
				<path d="M -6,16 Q 1,23 9,16" stroke={INK} strokeWidth={3.8} strokeLinecap="round" fill="none" />
			</g>
		) : null}
	</g>
);

/** Kính lúp: gốc ở tâm mặt kính */
export const Lens: React.FC<{x: number; y: number; r: number; s?: number; rot?: number}> = ({x, y, r, s = 1, rot = 40}) => (
	<g transform={`translate(${x},${y}) scale(${s}) rotate(${rot})`}>
		<path d={`M ${r},0 L ${r * 2.1},0`} stroke={INK} strokeWidth={r * 0.36} strokeLinecap="round" />
		<path d={`M ${r * 1.15},0 L ${r * 2.1},0`} stroke="#A66B40" strokeWidth={r * 0.2} strokeLinecap="round" />
		<circle r={r} fill="#DFF3FF" opacity={0.35} />
		<circle r={r} fill="none" stroke={INK} strokeWidth={r * 0.22} />
		<circle r={r} fill="none" stroke="#FFD23F" strokeWidth={r * 0.1} />
	</g>
);

/** Tờ lịch có chữ */
export const Cal: React.FC<{x: number; y: number; s?: number; top: string; big: string; family: string; rot?: number}> = ({x, y, s = 1, top, big, family, rot = 0}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
		<rect x={-130} y={-140} width={260} height={280} rx={24} fill="#FFFFFF" stroke={INK} strokeWidth={11} />
		<path d="M -130,-64 L -130,-116 Q -130,-140 -106,-140 L 106,-140 Q 130,-140 130,-116 L 130,-64 Z" fill="#F0314A" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
		<text y={-100} textAnchor="middle" dominantBaseline="central" fontFamily={family} fontWeight={900} fontSize={48} fill="#FFFFFF">{top}</text>
		<text y={42} textAnchor="middle" dominantBaseline="central" fontFamily={family} fontWeight={900} fontSize={150} fill={INK}>{big}</text>
	</g>
);
