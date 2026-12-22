// Đồ dùng chung cho các tập "Quanh Ta Có Gì Lạ": hạt điện, trời giông, máy bay, nhiệt kế, chữ nổ, dấu hỏi…
import React from 'react';
import {clamp01, easeOutBack, rnd} from '../cartoon/draw';
import {G, INK, type Pt} from './World';

import {Pill} from './ChimDien';
export {Cross, Pill, Tick} from './ChimDien';

/** Độ bật ra: 0 khi chưa tới lúc, nảy nhẹ rồi về 1 */
export const pop = (e: number, d = 0.3) => (e <= 0 ? 0 : easeOutBack(clamp01(e / d)));
export const fade = (e: number, d = 0.25) => clamp01(e / d);
export const cyc = (v: number) => ((v % 1) + 1) % 1;

/** Phủ kín khung bằng một màu / chuyển màu dọc (cảnh "chui vào bên trong") */
export const Full: React.FC<{uid: string; a: string; b?: string; y0?: number; y1?: number; bottom?: number}> = ({uid, a, b = a, y0 = 0, y1 = 1920, bottom = 4200}) => (
	<g>
		<defs>
			<linearGradient id={`${uid}full`} gradientUnits="userSpaceOnUse" x1="0" y1={y0} x2="0" y2={y1}>
				<stop offset="0" stopColor={a} />
				<stop offset="1" stopColor={b} />
			</linearGradient>
		</defs>
		<rect x={-2000} y={-1500} width={5200} height={bottom + 1500} fill={`url(#${uid}full)`} />
	</g>
);

/** Hạt điện tí hon có mặt */
export const El: React.FC<{x: number; y: number; r?: number; t: number; seed?: number; mood?: 'vui' | 'kho' | 'hoang'; o?: number}> = ({x, y, r = 22, t, seed = 0, mood = 'vui', o = 1}) => {
	const bl = (t + seed * 1.3) % 2.7 < 0.12 ? 0.1 : 1;
	return (
		<g transform={`translate(${x},${y}) scale(${r / 22})`} opacity={o}>
			<circle r={31} fill="#FFE14D" opacity={0.28} />
			<circle r={22} fill="#FFD93B" stroke={INK} strokeWidth={5} />
			{r >= 13 ? (
				<g>
					{[-7, 7].map((ex) => (
						<ellipse key={ex} cx={ex} cy={-3} rx={2.8} ry={(mood === 'hoang' ? 5 : 4) * bl} fill={INK} />
					))}
					<path d={mood === 'kho' ? 'M -6,10 Q 0,3 6,10' : mood === 'hoang' ? 'M -3,7 a 3,4 0 1 0 6,0 a 3,4 0 1 0 -6,0' : 'M -7,5 Q 0,13 7,5'} fill="none" stroke={INK} strokeWidth={3.4} strokeLinecap="round" />
				</g>
			) : null}
			<path d="M -13,-11 Q -8,-17 -1,-17" stroke="#FFF" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.85} />
		</g>
	);
};

/** Chữ to có viền */
export const Txt: React.FC<{x: number; y: number; fs: number; family: string; children: React.ReactNode; fill?: string; stroke?: string; sw?: number; anchor?: 'start' | 'middle' | 'end'; s?: number; rot?: number}> = ({x, y, fs, family, children, fill = '#FFFFFF', stroke = INK, sw = 0.16, anchor = 'middle', s = 1, rot = 0}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
		<text textAnchor={anchor} dominantBaseline="central" fontFamily={family} fontWeight={900} fontSize={fs} fill={fill} stroke={stroke} strokeWidth={fs * sw} strokeLinejoin="round" paintOrder="stroke">
			{children}
		</text>
	</g>
);

/** Chữ nổ kiểu truyện tranh */
export const Boom: React.FC<{x: number; y: number; text: string; fs: number; family: string; e: number; fill?: string; rot?: number}> = ({x, y, text, fs, family, e, fill = '#FFD23F', rot = -6}) => {
	if (e <= 0) {
		return null;
	}
	const w = text.length * fs * 0.42 + fs * 0.75;
	const h = fs * 1.05;
	const pts = Array.from({length: 24}, (_, i) => {
		const a = (i / 24) * Math.PI * 2;
		const k = i % 2 ? 0.8 : 1.14 + 0.1 * rnd(i);
		return `${(Math.cos(a) * w * k).toFixed(1)},${(Math.sin(a) * h * k).toFixed(1)}`;
	}).join(' ');
	return (
		<g transform={`translate(${x},${y}) rotate(${rot + 1.5 * Math.sin(e * 22) * Math.max(0, 1 - e)}) scale(${pop(e, 0.22)})`}>
			<polygon points={pts} fill={fill} stroke={INK} strokeWidth={fs * 0.1} strokeLinejoin="round" />
			<text y={fs * 0.05} textAnchor="middle" dominantBaseline="central" fontFamily={family} fontWeight={900} fontSize={fs} fill="#E0243E" stroke="#FFFFFF" strokeWidth={fs * 0.14} strokeLinejoin="round" paintOrder="stroke">
				{text}
			</text>
		</g>
	);
};

/** Ba dấu hỏi nhún nhảy */
export const Quest: React.FC<{x: number; y: number; s?: number; e: number; t: number; family: string; n?: number}> = ({x, y, s = 1, e, t, family, n = 3}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		{Array.from({length: n}, (_, i) => {
			const m = (n - 1) / 2;
			return (
				<Txt key={i} x={(i - m) * 120} y={(Math.abs(i - m) < 0.6 ? -36 : 10) + 9 * Math.sin(t * 4 + i * 1.4)} fs={150} family={family} fill="#FFD23F" s={pop(e - i * 0.14)} rot={(i - m) * 12}>
					?
				</Txt>
			);
		})}
	</g>
);

export const DarkCloud: React.FC<{x: number; y: number; s: number; c?: string; d?: string}> = ({x, y, s, c = '#56637F', d = '#414C66'}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path d="M -190,50 C -260,50 -262,-30 -186,-38 C -176,-120 -66,-140 -22,-80 C 24,-140 136,-116 140,-44 C 226,-50 236,50 166,50 Z" fill={c} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
		<path d="M -190,47 C -226,47 -240,22 -226,-2 C -190,30 110,36 206,-6 C 216,20 200,47 166,47 Z" fill={d} />
	</g>
);

/** Trời giông (đến y = bottom). flash 0..1 = chớp sáng cả trời */
export const Storm: React.FC<{uid: string; t: number; bottom?: number; rain?: number; flash?: number; speed?: number; clouds?: boolean}> = ({uid, t, bottom = G - 4, rain = 1, flash = 0, speed = 20, clouds = true}) => (
	<g>
		<defs>
			<linearGradient id={`${uid}storm`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1300">
				<stop offset="0" stopColor="#26304A" />
				<stop offset="0.6" stopColor="#4C5C7E" />
				<stop offset="1" stopColor="#7C8DAE" />
			</linearGradient>
			<clipPath id={`${uid}stc`}>
				<rect x={-2000} y={-1500} width={5200} height={bottom + 1500} />
			</clipPath>
		</defs>
		<g clipPath={`url(#${uid}stc)`}>
			<rect x={-2000} y={-1500} width={5200} height={bottom + 1500} fill={`url(#${uid}storm)`} />
			<rect x={-2000} y={-1500} width={5200} height={bottom + 1500} fill="#E9F2FF" opacity={0.75 * flash} />
			{clouds ? [0, 1, 2, 3, 4, 5].map((i) => <DarkCloud key={i} x={1750 - cyc((i * 430 + t * speed * (1 + i * 0.12)) / 2500) * 2500} y={300 + (i % 3) * 120 + rnd(i) * 50} s={0.85 + rnd(i + 5) * 0.5} c={['#56637F', '#606E8C', '#4B5873'][i % 3]} />) : null}
			{rain > 0
				? Array.from({length: 70}, (_, i) => {
						const p = cyc(t * (1.5 + rnd(i) * 0.5) + rnd(i + 9));
						const x = -300 + rnd(i * 3) * 1700 - p * 120;
						return <path key={i} d={`M ${x},${-100 + p * (bottom + 160)} l -12,52`} stroke="#CFE3F7" strokeWidth={5} strokeLinecap="round" opacity={0.42 * rain} />;
					})
				: null}
		</g>
	</g>
);

/** Máy bay nhìn ngang (dài ~450, mũi bên phải ở x≈222) */
export const Plane: React.FC<{x: number; y: number; s: number; rot?: number; burn?: boolean; wheels?: boolean; glow?: number}> = ({x, y, s, rot = 0, burn, wheels, glow = 0}) => {
	const body = burn ? '#4A4A52' : '#FFFFFF';
	return (
		<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} stroke={INK} strokeWidth={6.5} strokeLinejoin="round">
			{wheels
				? [-40, 150].map((wx) => (
						<g key={wx}>
							<path d={`M ${wx},30 L ${wx},62`} strokeWidth={9} />
							<circle cx={wx} cy={70} r={14} fill="#39424E" />
						</g>
					))
				: null}
			<path d="M -60,-30 L -110,-74 L -82,-74 L 8,-34 Z" fill={burn ? '#33333A' : '#9FB4C6'} />
			<path d="M -186,-18 L -230,-104 L -184,-104 L -122,-32 Z" fill={burn ? '#33333A' : '#2F7FD1'} />
			<path d="M -206,-14 Q -190,-42 -130,-44 L 130,-44 Q 205,-40 222,0 Q 205,34 130,36 L -110,36 Q -180,30 -206,-14 Z" fill={body} />
			<path d="M -176,14 Q -140,33 -110,33 L 130,33 Q 190,30 212,10 Z" fill={burn ? '#33333A' : '#D4E0EB'} stroke="none" />
			{glow > 0 ? <path d="M -206,-14 Q -190,-42 -130,-44 L 130,-44 Q 205,-40 222,0 Q 205,34 130,36 L -110,36 Q -180,30 -206,-14 Z" fill="none" stroke="#FFD93B" strokeWidth={13} opacity={glow} /> : null}
			<path d="M 168,-31 L 188,-31 Q 206,-22 211,-9 L 168,-9 Z" fill="#7FC4EE" strokeWidth={5} />
			{[-130, -100, -70, -40, -10, 20, 50, 80, 110, 140].map((wx) => (
				<rect key={wx} x={wx - 7} y={-25} width={14} height={18} rx={6} fill={burn ? '#22252B' : '#7FC4EE'} strokeWidth={4} />
			))}
			<path d="M 10,10 L -88,112 L -42,112 L 92,14 Z" fill={burn ? '#33333A' : '#BFD0DF'} />
			<rect x={-24} y={44} width={62} height={28} rx={13} fill={burn ? '#2B2B31' : '#2F7FD1'} />
		</g>
	);
};

/** Nhiệt kế đứng: k = mức 0..1 */
export const Thermo: React.FC<{x: number; y: number; h: number; k: number; s?: number}> = ({x, y, h, k, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<rect x={-30} y={-h} width={60} height={h + 10} rx={30} fill="#F4F8FC" stroke={INK} strokeWidth={9} />
		<circle cx={0} cy={30} r={56} fill="#F0314A" stroke={INK} strokeWidth={9} />
		<rect x={-13} y={-h * 0.94 * k} width={26} height={h * 0.94 * k + 20} rx={12} fill="#F0314A" />
		{[0.2, 0.4, 0.6, 0.8].map((m) => (
			<path key={m} d={`M 30,${-h * m} l -18,0`} stroke={INK} strokeWidth={6} />
		))}
		<circle cx={-18} cy={16} r={11} fill="#FFF" opacity={0.6} />
	</g>
);

/** Vòng sóng âm lan ra */
export const Waves: React.FC<{x: number; y: number; e: number; t: number; r0?: number; r1?: number; n?: number; color?: string; a0?: number; a1?: number; w?: number}> = ({x, y, e, r0 = 40, r1 = 420, n = 4, color = '#C9A2FF', a0 = -180, a1 = 180, w = 12}) =>
	e <= 0 ? null : (
		<g fill="none" strokeLinecap="round">
			{Array.from({length: n}, (_, i) => {
				const q = e * 0.75 - i / n;
				if (q < 0) {
					return null;
				}
				const p = cyc(q);
				const r = r0 + (r1 - r0) * p;
				const P = (d: number): Pt => [x + r * Math.cos((d * Math.PI) / 180), y + r * Math.sin((d * Math.PI) / 180)];
				if (a1 - a0 >= 360) {
					return <circle key={i} cx={x} cy={y} r={r} stroke={color} strokeWidth={w * (1 - p * 0.5)} opacity={1 - p} />;
				}
				const A = P(a0);
				const B = P(a1);
				return <path key={i} d={`M ${A[0]},${A[1]} A ${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${B[0]},${B[1]}`} stroke={color} strokeWidth={w * (1 - p * 0.5)} opacity={1 - p} />;
			})}
		</g>
	);

/** Cốc mì + đũa */
export const Noodle: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		{[0, 1].map((i) => {
			const p = cyc(t * 0.5 + i * 0.5);
			return <path key={i} d={`M ${-14 + i * 24},${-40 - p * 40} q 10,-12 0,-24 q -10,-12 0,-24`} fill="none" stroke="#FFF" strokeWidth={6} strokeLinecap="round" opacity={0.8 * Math.sin(Math.PI * p)} />;
		})}
		<path d="M 8,-34 L 44,-92 M 18,-30 L 60,-84" stroke={INK} strokeWidth={10} strokeLinecap="round" />
		<path d="M 8,-34 L 44,-92 M 18,-30 L 60,-84" stroke="#E7B77A" strokeWidth={4.5} strokeLinecap="round" />
		<path d="M -36,-32 Q -20,-48 0,-38 Q 20,-50 36,-32 Z" fill="#FFE08A" stroke={INK} strokeWidth={5} />
		<path d="M -42,-32 L 42,-32 L 30,40 L -30,40 Z" fill="#F0314A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<path d="M -38,-10 L 38,-10 L 34,14 L -34,14 Z" fill="#FFF" />
	</g>
);

/** Các điểm nằm trong thân người (toạ độ riêng của Person), xếp từ chân lên đầu */
export const BODY: Pt[] = [
	[-20, -22], [20, -22], [-20, -48], [20, -48], [-20, -74], [20, -74],
	[-28, -108], [0, -106], [28, -108], [-14, -130], [14, -130], [-32, -146], [32, -146], [0, -154], [-18, -174], [18, -174],
	[-30, -222], [30, -222], [0, -292], [-28, -290], [28, -290], [-42, -262], [42, -262],
];

/** Khối nước (mặt sóng nhẹ) từ y0 xuống y1, trong khoảng x0..x1 */
export const Water: React.FC<{uid: string; x0: number; x1: number; y0: number; y1: number; t: number; a?: string; b?: string; flow?: number; amp?: number; o?: number}> = ({uid, x0, x1, y0, y1, t, a = '#4FB3E8', b = '#1E5F9E', flow = 0, amp = 8, o = 1}) => {
	if (y1 <= y0 + 1) {
		return null;
	}
	let d = `M ${x0},${y1} L ${x0},${y0}`;
	for (let x = x0; x <= x1 + 30; x += 30) {
		d += ` L ${Math.min(x, x1)},${(y0 + amp * Math.sin(x / 60 + t * 2.4) + amp * 0.5 * Math.sin(x / 23 - t * 3.1)).toFixed(1)}`;
	}
	d += ` L ${x1},${y1} Z`;
	return (
		<g opacity={o}>
			<defs>
				<linearGradient id={`${uid}wat${x0}${y0 | 0}`} gradientUnits="userSpaceOnUse" x1="0" y1={y0} x2="0" y2={Math.max(y1, y0 + 400)}>
					<stop offset="0" stopColor={a} />
					<stop offset="1" stopColor={b} />
				</linearGradient>
			</defs>
			<path d={d} fill={`url(#${uid}wat${x0}${y0 | 0})`} />
			<path d={d.replace(/ L [^ ]+ Z$/, '').replace(/^M [^ ]+ L /, 'M ')} fill="none" stroke="#FFFFFF" strokeWidth={7} opacity={0.6} />
			{flow
				? Array.from({length: 14}, (_, i) => {
						const w = x1 - x0;
						const x = x0 + cyc(rnd(i) + (t * flow * (0.6 + rnd(i + 3) * 0.6)) / w) * w;
						const y = y0 + 40 + rnd(i + 7) * Math.max(10, y1 - y0 - 80);
						return <path key={i} d={`M ${x},${y} l ${Math.min(90, x1 - x)},0`} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.35} />;
					})
				: null}
		</g>
	);
};

/** Khung tròn phóng to (vẽ con bên trong, cắt theo hình tròn) */
export const Zoom: React.FC<{uid: string; x: number; y: number; r: number; e: number; bg?: string; children: React.ReactNode; ring?: string}> = ({uid, x, y, r, e, bg = '#EAF6FD', children, ring = '#FFFFFF'}) =>
	e <= 0 ? null : (
		<g transform={`translate(${x},${y}) scale(${pop(e)})`}>
			<defs>
				<clipPath id={`${uid}zm${x | 0}${y | 0}`}>
					<circle r={r} />
				</clipPath>
			</defs>
			<circle r={r + 14} fill="#000" opacity={0.18} cy={10} />
			<g clipPath={`url(#${uid}zm${x | 0}${y | 0})`}>
				<rect x={-r} y={-r} width={r * 2} height={r * 2} fill={bg} />
				{children}
			</g>
			<circle r={r} fill="none" stroke={INK} strokeWidth={22} />
			<circle r={r} fill="none" stroke={ring} strokeWidth={10} />
		</g>
	);

/** Đồng hồ áp lực: k 0..1 (đỏ khi > 0.75) */
export const Gauge: React.FC<{x: number; y: number; r: number; k: number; t?: number}> = ({x, y, r, k, t = 0}) => {
	const a = ((-210 + 240 * clamp01(k)) * Math.PI) / 180 + 0.03 * Math.sin(t * 30) * (k > 0.75 ? 1 : 0);
	const arc = (d0: number, d1: number) => {
		const P = (d: number) => `${Math.cos((d * Math.PI) / 180) * r * 0.78},${Math.sin((d * Math.PI) / 180) * r * 0.78}`;
		return `M ${P(d0)} A ${r * 0.78},${r * 0.78} 0 0 1 ${P(d1)}`;
	};
	return (
		<g transform={`translate(${x},${y})`}>
			<circle r={r} fill="#FFFFFF" stroke={INK} strokeWidth={r * 0.1} />
			<path d={arc(-210, -90)} stroke="#2FCB70" strokeWidth={r * 0.14} fill="none" />
			<path d={arc(-90, -30)} stroke="#FFD23F" strokeWidth={r * 0.14} fill="none" />
			<path d={arc(-30, 30)} stroke="#F0314A" strokeWidth={r * 0.14} fill="none" />
			<path d={`M 0,0 L ${Math.cos(a) * r * 0.7},${Math.sin(a) * r * 0.7}`} stroke={INK} strokeWidth={r * 0.1} strokeLinecap="round" />
			<circle r={r * 0.12} fill={INK} />
		</g>
	);
};

/** Mũi tên dày */
export const Arrow: React.FC<{x: number; y: number; len: number; rot?: number; w?: number; fill?: string; e?: number}> = ({x, y, len, rot = 0, w = 46, fill = '#FFD23F', e = 1}) =>
	e <= 0 ? null : (
		<g transform={`translate(${x},${y}) rotate(${rot}) scale(${pop(e)})`}>
			<path d={`M 0,${-w / 2} L ${len - w * 1.1},${-w / 2} L ${len - w * 1.1},${-w} L ${len},0 L ${len - w * 1.1},${w} L ${len - w * 1.1},${w / 2} L 0,${w / 2} Z`} fill={fill} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
		</g>
	);

/** Thợ đội mũ vàng = Person helmet (tiện gọi) ; Kệ: hộp chữ trắng */
export const Label: React.FC<{x: number; y: number; text: string; fs: number; family: string; e: number; bg?: string; fg?: string}> = (p) => <Pill {...p} />;
