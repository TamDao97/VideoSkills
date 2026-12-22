// Tập "Vì sao đá lạnh nổi trên nước?" — nước đóng băng xếp thành lưới lục giác, nở ra ~9% nên nhẹ hơn và nổi
import React from 'react';
import {clamp01, easeInOut, easeOut, lerp, rnd} from '../cartoon/draw';
import type {ArtProps} from './ChimDien';
import {Arrow, Boom, cyc, fade, Full, Pill, pop, Quest, Thermo, Water} from './Kit';
import {Ice, Kitchen, mix, Mol} from './Nha';
import {INK, type Pt} from './World';

/** Ly thuỷ tinh lớn (gốc: giữa đáy; miệng rộng 2*w, cao h). level = chiều cao nước */
const Glass: React.FC<{uid: string; x: number; y: number; w?: number; h?: number; level: number; t: number; amp?: number; a?: string; b?: string; children?: React.ReactNode}> = ({uid, x, y, w = 240, h = 600, level, t, amp = 6, a = '#8FD6F7', b = '#3D9BE9', children}) => {
	const side = (k: number) => lerp(w * 0.8, w, k / h);
	return (
		<g transform={`translate(${x},${y})`}>
			<ellipse cx={0} cy={6} rx={w} ry={18} fill="#000" opacity={0.18} />
			<clipPath id={`${uid}gl${x | 0}`}>
				<path d={`M ${-w},${-h - 60} L ${-w},${-h} L ${-w * 0.8},-16 L ${w * 0.8},-16 L ${w},${-h} L ${w},${-h - 60} Z`} />
			</clipPath>
			<path d={`M ${-w},${-h} L ${-w * 0.8},0 L ${w * 0.8},0 L ${w},${-h} Z`} fill="#FFFFFF" opacity={0.35} />
			<g clipPath={`url(#${uid}gl${x | 0})`}>
				<Water uid={`${uid}g${x | 0}`} x0={-w} x1={w} y0={-level} y1={0} t={t} a={a} b={b} amp={amp} />
				{children}
				<Water uid={`${uid}h${x | 0}`} x0={-w} x1={w} y0={-level} y1={0} t={t} a={a} b={b} amp={amp} o={0.35} />
			</g>
			<path d={`M ${-w},${-h} L ${-w * 0.8},0 L ${w * 0.8},0 L ${w},${-h}`} fill="none" stroke={INK} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" />
			<path d={`M ${-side(h * 0.85) + 34},${-h * 0.85} L ${-side(h * 0.3) + 34},${-h * 0.3}`} stroke="#FFFFFF" strokeWidth={18} strokeLinecap="round" opacity={0.75} />
		</g>
	);
};

const HEX_R = 150;
/** Các đỉnh lưới lục giác phủ khung */
const LATTICE: Pt[] = (() => {
	const out: Pt[] = [];
	const add = (x: number, y: number) => {
		if (x > 60 && x < 1020 && y > 330 && y < 1180 && !out.some((p) => Math.hypot(p[0] - x, p[1] - y) < 20)) {
			out.push([x, y]);
		}
	};
	const dx = HEX_R * Math.sqrt(3);
	for (let r = -1; r < 6; r++) {
		for (let c = -1; c < 6; c++) {
			const cx = 540 + (c - 2) * dx + (r % 2 ? dx / 2 : 0);
			const cy = 745 + (r - 2) * HEX_R * 1.5;
			for (let k = 0; k < 6; k++) {
				const a = ((60 * k - 90) * Math.PI) / 180;
				add(cx + HEX_R * Math.cos(a), cy + HEX_R * Math.sin(a));
			}
		}
	}
	return out;
})();
const HOLES: Pt[] = (() => {
	const dx = HEX_R * Math.sqrt(3);
	const out: Pt[] = [];
	for (let r = 0; r < 5; r++) {
		for (let c = -1; c < 6; c++) {
			const x = 540 + (c - 2) * dx + (r % 2 ? dx / 2 : 0);
			const y = 745 + (r - 2) * HEX_R * 1.5;
			if (x > 170 && x < 910 && y > 440 && y < 1080) {
				out.push([x, y]);
			}
		}
	}
	return out;
})();

/** Cá hoạt hình (đầu bên phải) */
const Fish: React.FC<{x: number; y: number; s: number; c: string; t: number; scarf?: string; flip?: boolean; sleepy?: boolean}> = ({x, y, s, c, t, scarf, flip, sleepy}) => (
	<g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`} stroke={INK} strokeWidth={8} strokeLinejoin="round">
		<path d={`M -84,0 L -150,${-50 + 12 * Math.sin(t * 4)} L -138,0 L -150,${50 + 12 * Math.sin(t * 4)} Z`} fill={c} />
		<path d="M -20,-62 Q 10,-108 48,-66 Z" fill={c} />
		<path d="M -100,0 C -70,-70 40,-90 104,-20 Q 118,0 104,20 C 40,90 -70,70 -100,0 Z" fill={c} />
		<path d="M -84,10 C -50,66 40,76 98,24 Q 40,40 -84,10 Z" fill="#FFFFFF" opacity={0.4} stroke="none" />
		{scarf ? (
			<g>
				<path d="M 6,-68 Q 34,0 6,68 L 38,66 Q 64,0 38,-64 Z" fill={scarf} />
				<path d="M 14,60 L -8,120 L 26,124 L 40,62 Z" fill={scarf} />
			</g>
		) : null}
		{sleepy ? <path d="M 60,-16 q 11,10 22,0" fill="none" strokeWidth={7} strokeLinecap="round" /> : <circle cx={72} cy={-16} r={8} fill={INK} stroke="none" />}
		<path d="M 84,18 q 10,6 18,-2" fill="none" strokeWidth={6} strokeLinecap="round" />
	</g>
);

const Snow: React.FC<{t: number; y1: number}> = ({t, y1}) => (
	<g>
		{Array.from({length: 60}, (_, i) => {
			const p = cyc(t * (0.12 + rnd(i) * 0.1) + rnd(i + 7));
			return <circle key={i} cx={-60 + rnd(i * 3) * 1200 + 30 * Math.sin(t + i)} cy={200 + p * (y1 - 200)} r={5 + rnd(i + 2) * 9} fill="#FFFFFF" opacity={0.9} />;
		})}
	</g>
);

/** Hồ mùa đông cắt ngang; ice = độ dày lớp băng */
const Lake: React.FC<{uid: string; t: number; ice: number; y0?: number}> = ({uid, t, ice, y0 = 640}) => (
	<g>
		<Full uid={uid} a="#C9DDF0" b="#F1F7FC" y0={200} y1={y0} />
		<path d={`M -200,${y0} L 60,${y0 - 210} L 230,${y0 - 70} L 420,${y0 - 260} L 640,${y0 - 40} L 860,${y0 - 230} L 1300,${y0} Z`} fill="#A9C2DA" />
		<path d={`M 420,${y0 - 260} l -56,76 l 30,-10 l 26,26 l 24,-30 l 34,12 Z M 860,${y0 - 230} l -50,60 l 30,-8 l 22,22 l 26,-26 l 44,10 Z M 60,${y0 - 210} l -60,54 l 40,-6 l 20,18 l 40,-20 Z`} fill="#FFFFFF" />
		<rect x={-600} y={y0} width={2400} height={1800} fill="#2F7FD1" />
		<Water uid={uid} x0={-200} x1={1300} y0={y0} y1={2400} t={t * 0.3} a="#5BB9EE" b="#1E4F8E" amp={ice > 4 ? 0 : 7} />
		{ice > 0 ? (
			<g>
				<rect x={-200} y={y0 - 8} width={1500} height={ice + 8} fill="#E4F5FF" stroke={INK} strokeWidth={8} />
				<path d={`M 80,${y0 + ice * 0.4} l 60,0 M 330,${y0 + ice * 0.65} l 90,0 M 600,${y0 + ice * 0.35} l 70,0 M 850,${y0 + ice * 0.6} l 80,0`} stroke="#A9D8F2" strokeWidth={9} strokeLinecap="round" />
				<path d={`M -200,${y0 - 8} Q 100,${y0 - 40} 340,${y0 - 14} T 860,${y0 - 18} T 1300,${y0 - 8} Z`} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
			</g>
		) : null}
		<path d="M -200,1330 Q 200,1240 560,1320 T 1300,1290 L 1300,2400 L -200,2400 Z" fill="#7A6A55" stroke={INK} strokeWidth={8} />
	</g>
);

const Crack = 'M 0,-230 L -26,-150 L 22,-90 L -30,-10 L 26,60 L -14,140 L 10,220';

export const DaNoiArt: React.FC<ArtProps> = ({shot, tau, t, b, family, uid}) => {
	const e = (n: string) => tau - b(n);
	switch (shot) {
		case 'mo-dau': {
			const d = e('tha');
			// rơi → chìm → bật nổi, lắc lư
			const fall = clamp01(d / 0.32);
			const under = d - 0.32;
			const y = d < 0 ? -700 : under < 0 ? lerp(-700, -430, fall * fall) : -430 + 230 * Math.exp(-under * 2.2) * Math.sin(Math.min(under * 4.4, 30)) + 5 * Math.sin(t * 2.6);
			return (
				<g>
					<Kitchen uid={uid} shelf={false} />
					<Glass uid={uid} x={540} y={1150} w={270} h={640} level={440} t={t} amp={6 + 20 * Math.max(0, 1 - Math.max(0, under) / 1) * (under > 0 ? 1 : 0)}>
						<Ice x={0} y={y} w={190} rot={d < 0 ? 8 : 14 * Math.sin(t * 2.2) * (under > 0 ? 1 : 0) + 6} face />
					</Glass>
					{under > 0 && under < 0.7
						? Array.from({length: 12}, (_, i) => {
								const a = -Math.PI * (0.15 + (0.7 * i) / 11);
								const p = under / 0.7;
								return <circle key={i} cx={540 + Math.cos(a) * 260 * p * (0.6 + rnd(i) * 0.6)} cy={700 + Math.sin(a) * 260 * p + 300 * p * p} r={15 * (1 - p * 0.5)} fill="#8FD6F7" stroke={INK} strokeWidth={5} />;
							})
						: null}
					<Quest x={880} y={600} s={0.55} n={1} e={e('la')} t={t} family={family} />
				</g>
			);
		}
		case 'doan': {
			const c = e('co');
			const k = e('chim');
			const y = k > 0 ? lerp(-360, -90, clamp01(k / 0.9) ** 2) : -360;
			return (
				<g>
					<Kitchen uid={uid} shelf={false} />
					<Glass uid={uid} x={540} y={1150} w={270} h={620} level={450} t={t} a="#FFE08A" b="#E0A33A">
						<g transform={`translate(0,${y}) scale(${1 - 0.18 * easeOut(clamp01(c / 0.5))}) rotate(${k > 0 ? 10 : 4 * Math.sin(t * 2)})`}>
							<rect x={-95} y={-80} width={190} height={160} rx={30} fill="#D9822B" stroke={INK} strokeWidth={10} />
							<ellipse cx={-28} cy={-6} rx={9} ry={12} fill={INK} />
							<ellipse cx={28} cy={-6} rx={9} ry={12} fill={INK} />
							<path d={k > 0 ? 'M -18,34 Q 0,16 18,34' : 'M -18,24 Q 0,40 18,24'} stroke={INK} strokeWidth={8} strokeLinecap="round" fill="none" />
						</g>
					</Glass>
					{c > 0 && k < 0.3
						? [-1, 1].map((s) => <Arrow key={s} x={540 + s * 250} y={1150 - 360} len={110} rot={s > 0 ? 180 : 0} w={36} e={c} fill="#F0314A" />)
						: null}
					<Arrow x={880} y={760} len={230} rot={90} w={56} e={k} />
					<Pill x={540} y={450} text="CO LẠI → CHÌM" fs={56} family={family} e={k} bg="#FFD23F" />
				</g>
			);
		}
		case 'nguoc-doi': {
			const n = e('no');
			const f = clamp01((tau - 0.3) / 1.2);
			const k = easeInOut(clamp01(n / 0.8));
			const cols = [250, 540, 830];
			return (
				<g>
					<Full uid={uid} a="#DDF1FB" b="#9FD2F0" y0={200} y1={1300} />
					{Array.from({length: 14}, (_, i) => (
						<circle key={i} cx={rnd(i) * 1080} cy={cyc(rnd(i + 4) + t * 0.05) * 1000 + 250} r={7} fill="#FFFFFF" />
					))}
					{cols.map((x) => (
						<g key={x}>
							<path d={`M ${x - 116},700 L ${x - 98},1036 L ${x + 98},1036 L ${x + 116},700 ${k > 0 ? `Q ${x},${700 - 190 * k} ${x - 116},700` : ''} Z`} fill={mix('#4FB3E8', '#D8F1FF', Math.max(k, f * 0.35))} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
							{k > 0.4 ? <path d={`M ${x - 60},${700 - 60 * k} Q ${x - 30},${700 - 90 * k} ${x},${700 - 94 * k}`} stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" fill="none" /> : null}
							<Arrow x={x} y={600 - 90 * k} len={150} rot={-90} w={44} e={n - 0.2} />
						</g>
					))}
					<path d="M 60,690 L 134,690 L 150,1030 L 350,1030 L 366,690 L 424,690 L 440,1030 L 640,1030 L 656,690 L 714,690 L 730,1030 L 930,1030 L 946,690 L 1020,690 L 1020,740 L 990,740 L 970,1080 L 110,1080 L 90,740 L 60,740 Z" fill="#2F7FD1" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
					<Pill x={540} y={1170} text="NỞ RA!" fs={72} family={family} e={n} bg="#FFD23F" />
				</g>
			);
		}
		case 'phan-tu-long': {
			return (
				<g>
					<Full uid={uid} a="#7FD0F5" b="#2F7FD1" y0={250} y1={1300} />
					{Array.from({length: 38}, (_, i) => {
						const r = Math.floor(i / 7);
						const c = i % 7;
						const x = 110 + c * 146 + (r % 2) * 70 + 22 * Math.sin(t * (2 + rnd(i)) + i * 2.1);
						const y = 400 + r * 138 + 20 * Math.cos(t * (2.3 + rnd(i + 5)) + i);
						return <Mol key={i} x={x} y={y} r={64} rot={rnd(i) * 360 + 30 * Math.sin(t * 2 + i)} t={t} seed={i} />;
					})}
					<Pill x={540} y={1215} text="CHEN SÁT NHAU" fs={58} family={family} e={e('chen')} bg="#FFFFFF" />
				</g>
			);
		}
		case 'luc-giac': {
			const n = e('tay');
			const h = e('trong');
			const k = easeInOut(clamp01(n / 0.9));
			return (
				<g>
					<Full uid={uid} a={mix('#7FD0F5', '#CDEBFB', k)} b={mix('#2F7FD1', '#8CC8EC', k)} y0={250} y1={1300} />
					{k > 0.6
						? LATTICE.map((p, i) =>
								LATTICE.slice(i + 1).map((q, j) => {
									const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
									return d < HEX_R * 1.1 ? <path key={`${i}-${j}`} d={`M ${p[0]},${p[1]} L ${q[0]},${q[1]}`} stroke="#FFFFFF" strokeWidth={20} opacity={(k - 0.6) / 0.4} strokeLinecap="round" /> : null;
								}),
							)
						: null}
					{h > 0
						? HOLES.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={78 * pop(h - i * 0.05)} fill="#FFD23F" opacity={0.6 + 0.2 * Math.sin(t * 6)} stroke={INK} strokeWidth={6} strokeDasharray="18 14" />)
						: null}
					{LATTICE.map(([x, y], i) => {
						const c = i % 7;
						const r = Math.floor(i / 7);
						const sx = 130 + c * 138 + (r % 2) * 66 + 20 * Math.sin(t * 2.4 + i * 2);
						const sy = 470 + r * 138 + 18 * Math.cos(t * 2.2 + i);
						return <Mol key={i} x={lerp(sx, x, k)} y={lerp(sy, y, k)} r={52} rot={lerp(rnd(i) * 300, 0, k)} t={t} seed={i} />;
					})}
					<Pill x={540} y={1225} text="Ở GIỮA TRỐNG RỖNG" fs={54} family={family} e={h} bg="#FFD23F" />
				</g>
			);
		}
		case 'no-ra': {
			const d = e('da');
			const p = e('chin');
			const H = 480;
			const grow = easeInOut(clamp01(d / 0.8));
			const hi = H * (1 + 0.09 * grow);
			return (
				<g>
					<Full uid={uid} a="#DDF1FB" b="#9FD2F0" y0={200} y1={1300} />
					<rect x={-300} y={1040} width={1700} height={900} fill="#C98B5B" stroke={INK} strokeWidth={9} />
					<rect x={130} y={1040 - H} width={310} height={H} rx={12} fill="#4FB3E8" stroke={INK} strokeWidth={12} />
					<path d="M 170,610 L 170,900" stroke="#FFFFFF" strokeWidth={18} strokeLinecap="round" opacity={0.6} />
					<rect x={640} y={1040 - hi} width={310} height={hi} rx={18} fill={mix('#4FB3E8', '#D8F1FF', grow)} stroke={INK} strokeWidth={12} />
					<path d={`M 680,${1040 - hi + 50} L 680,900`} stroke="#FFFFFF" strokeWidth={18} strokeLinecap="round" opacity={0.8} />
					<path d={`M 440,${1040 - H} L 1010,${1040 - H}`} stroke="#F0314A" strokeWidth={9} strokeDasharray="24 16" />
					{grow > 0.9 ? <rect x={646} y={1040 - hi + 6} width={298} height={hi - H - 4} fill="#FFD23F" opacity={0.75 + 0.2 * Math.sin(t * 6)} /> : null}
					<Pill x={285} y={1110} text="NƯỚC" fs={54} family={family} e={tau - 0.2} bg="#7FC4EE" />
					<Pill x={795} y={1110} text="ĐÁ" fs={54} family={family} e={d} />
					<Boom x={795} y={385} text="+9%" fs={100} family={family} e={p} />
				</g>
			);
		}
		case 'nhe-hon': {
			const n = e('nhe');
			const f = e('noi');
			const ang = 13 * easeOut(clamp01(n / 0.7)) * (1 + 0.15 * Math.sin(Math.max(0, n) * 7) * Math.exp(-Math.max(0, n) * 2));
			const rad = (ang * Math.PI) / 180;
			const L = 330;
			const lx = 540 - L * Math.cos(rad);
			const ly = 600 + L * Math.sin(rad);
			const rx = 540 + L * Math.cos(rad);
			const ry = 600 - L * Math.sin(rad);
			const pan = (x: number, y: number, c: React.ReactNode) => (
				<g>
					<path d={`M ${x},${y} L ${x - 130},${y + 280} M ${x},${y} L ${x + 130},${y + 280}`} stroke={INK} strokeWidth={8} />
					{c}
					<path d={`M ${x - 150},${y + 280} Q ${x},${y + 350} ${x + 150},${y + 280} Z`} fill="#FFD23F" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
				</g>
			);
			return (
				<g>
					<Full uid={uid} a="#FFF1D2" b="#FBDFA6" y0={200} y1={1300} />
					<path d="M 540,560 L 540,1120" stroke={INK} strokeWidth={42} />
					<path d="M 540,560 L 540,1120" stroke="#8E9AA6" strokeWidth={24} />
					<path d="M 380,1160 Q 400,1100 540,1100 Q 680,1100 700,1160 Z" fill="#8E9AA6" stroke={INK} strokeWidth={11} />
					<path d={`M ${lx},${ly} L ${rx},${ry}`} stroke={INK} strokeWidth={40} strokeLinecap="round" />
					<path d={`M ${lx},${ly} L ${rx},${ry}`} stroke="#F2B705" strokeWidth={22} strokeLinecap="round" />
					<circle cx={540} cy={600} r={34} fill="#F0314A" stroke={INK} strokeWidth={10} />
					{pan(
						lx,
						ly,
						<g>
							<rect x={lx - 78} y={ly + 134} width={156} height={150} rx={14} fill="#4FB3E8" stroke={INK} strokeWidth={9} />
							<path d={`M ${lx - 54},${ly + 164} l 0,70`} stroke="#FFFFFF" strokeWidth={13} strokeLinecap="round" opacity={0.7} />
						</g>,
					)}
					{pan(rx, ry, <Ice x={rx} y={ry + 206} w={156} face />)}
					<Pill x={lx + 10} y={450} text="NƯỚC" fs={50} family={family} e={tau - 0.2} bg="#7FC4EE" />
					<Pill x={rx - 10} y={430} text="ĐÁ" fs={50} family={family} e={tau - 0.3} />
					<Pill x={540} y={1238} text="NHẸ HƠN → NỔI" fs={56} family={family} e={f} bg="#2FCB70" fg="#FFFFFF" />
				</g>
			);
		}
		case 'tang-bang': {
			const n = e('chin');
			const bob = 7 * Math.sin(t * 1.4);
			const S = 560;
			return (
				<g>
					<Full uid={uid} a="#8FD0F5" b="#DDF1FB" y0={200} y1={S} />
					<Water uid={uid} x0={-200} x1={1300} y0={S} y1={2400} t={t} a="#3D9BE9" b="#123A6B" amp={9} />
					<g transform={`translate(0,${bob})`}>
						<path d={`M 390,${S} L 440,480 L 500,500 L 560,420 L 620,470 L 660,${S} Z`} fill="#FFFFFF" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
						<path d={`M 560,420 L 620,470 L 660,${S} L 580,${S} Z`} fill="#CFE8F6" />
						<path d={`M 340,${S} L 710,${S} L 860,690 L 830,880 L 900,960 L 700,1130 L 560,1200 L 400,1120 L 230,980 L 260,820 L 180,700 Z`} fill="#BFE6FA" opacity={0.92} stroke={INK} strokeWidth={11} strokeLinejoin="round" />
						<path d={`M 710,${S} L 860,690 L 830,880 L 900,960 L 700,1130 L 640,900 L 700,740 Z`} fill="#8CC8EC" opacity={0.9} />
						<path d="M 300,720 L 360,860 L 330,960 M 460,680 L 520,820" stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" fill="none" opacity={0.7} />
					</g>
					<path d={`M -200,${S + 6} Q 100,${S - 6} 340,${S + 6} T 860,${S + 4} T 1300,${S}`} fill="none" stroke="#FFFFFF" strokeWidth={9} opacity={0.8} />
					<Pill x={850} y={450} text="1 PHẦN NỔI" fs={48} family={family} e={tau - 0.5} />
					<Pill x={540} y={840} text="9 PHẦN CHÌM" fs={66} family={family} e={n} bg="#FFD23F" />
					<Fish x={120 + cyc(t * 0.05) * 60} y={1140} s={0.55} c="#FF9F1C" t={t} />
				</g>
			);
		}
		case 'vo-chai': {
			const v = e('vo');
			const k = clamp01(tau / Math.max(1, b('vo')));
			const sw = 1 + 0.1 * easeInOut(k) + (v < 0 && k > 0.6 ? 0.012 * Math.sin(t * 50) : 0);
			return (
				<g>
					<Full uid={uid} a="#BFE3F5" b="#8CC8EC" y0={200} y1={1300} />
					<rect x={90} y={350} width={900} height={780} rx={30} fill="#E4F5FF" stroke={INK} strokeWidth={14} />
					{Array.from({length: 16}, (_, i) => (
						<path key={i} d={`M ${110 + i * 56},358 l 24,${50 + rnd(i) * 60} l 24,${-50 - rnd(i) * 60} Z`} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
					))}
					<rect x={96} y={1056} width={888} height={30} fill="#A9D8F2" stroke={INK} strokeWidth={8} />
					<g transform={`translate(540,810) scale(${sw},${1 + 0.02 * k})`}>
						<path d="M -46,-290 L 46,-290 L 46,-210 Q 130,-160 130,-60 L 130,246 L -130,246 L -130,-60 Q -130,-160 -46,-210 Z" fill={mix('#5BB9EE', '#D8F1FF', k)} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
						<rect x={-56} y={-330} width={112} height={50} rx={12} fill="#F0314A" stroke={INK} strokeWidth={10} />
						<path d="M -92,-70 L -92,180" stroke="#FFFFFF" strokeWidth={20} strokeLinecap="round" opacity={0.8} />
						{v > 0 ? (
							<g fill="none" stroke={INK} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round">
								<path d={Crack} />
								<path d="M -30,-10 L -120,30 M 26,60 L 118,100 M 22,-90 L 104,-120" />
							</g>
						) : null}
					</g>
					{v > 0 && v < 0.9
						? Array.from({length: 10}, (_, i) => {
								const a = (i / 10) * Math.PI * 2;
								const p = easeOut(v / 0.9);
								return <path key={i} transform={`translate(${540 + Math.cos(a) * (150 + 230 * p)},${800 + Math.sin(a) * (180 + 180 * p) + 120 * p * p}) rotate(${i * 50 + v * 200})`} d="M -22,-14 L 24,-8 L 0,22 Z" fill="#D8F1FF" stroke={INK} strokeWidth={6} opacity={1 - p * 0.6} />;
							})
						: null}
					<Boom x={800} y={520} text="RẮC!" fs={96} family={family} e={v} />
				</g>
			);
		}
		case 'mat-ho': {
			const f = e('bang');
			const c = e('chan');
			return (
				<g>
					<Lake uid={uid} t={t} ice={110 * easeInOut(clamp01(f / 1.6))} />
					<Snow t={t} y1={640} />
					<Fish x={330 + 90 * Math.sin(t * 0.5)} y={1000} s={0.8} c="#FF9F1C" t={t} />
					<Fish x={780 - 70 * Math.sin(t * 0.45)} y={1130} s={0.65} c="#F0314A" t={t} flip />
					<Pill x={540} y={695} text="LỚP BĂNG = TẤM CHĂN" fs={52} family={family} e={c} bg="#FFD23F" />
				</g>
			);
		}
		case 'ca-song': {
			const d = e('do');
			const c = e('ca');
			const slow = c > 0 ? 0.25 : 0.6;
			return (
				<g>
					<Lake uid={uid} t={t} ice={110} y0={440} />
					<Snow t={t} y1={440} />
					<Fish x={330 + 60 * Math.sin(t * slow)} y={760} s={1.25} c="#FF9F1C" scarf="#F0314A" t={t * 0.6} sleepy={c > 0.6} />
					<Fish x={400 + 50 * Math.sin(t * slow + 2)} y={1050} s={0.95} c="#2FCB70" scarf="#FFD23F" t={t * 0.6} flip />
					<Fish x={690 + 30 * Math.sin(t * slow + 4)} y={920} s={0.6} c="#C9A2FF" scarf="#2F7FD1" t={t * 0.6} />
					<Thermo x={900} y={1090} h={360} k={0.28} />
					<Pill x={890} y={660} text="3–4°C" fs={56} family={family} e={d} bg="#FFD23F" />
				</g>
			);
		}
		default: {
			const m = e('tan');
			const k = 1 - 0.85 * easeInOut(clamp01(m / 2.4));
			return (
				<g>
					<Kitchen uid={uid} cy={1080} shelf={false} />
					<Glass uid={uid} x={540} y={1108} w={250} h={520} level={516} t={t} amp={2}>
						<Ice x={0} y={-516 + 75 * k} w={180} k={k} rot={5 * Math.sin(t * 2)} face />
					</Glass>
					<g>
						{/* phần đá nhô lên khỏi miệng ly */}
						<clipPath id={`${uid}tip`}>
							<rect x={300} y={380} width={480} height={212} />
						</clipPath>
						<g clipPath={`url(#${uid}tip)`}>
							<Ice x={540} y={1108 - 516 + 75 * k} w={180} k={k} rot={5 * Math.sin(t * 2)} face />
						</g>
					</g>
					<path d="M 292,592 L 788,592" stroke="#F0314A" strokeWidth={8} strokeDasharray="20 14" />
					<Quest x={540} y={430} s={0.75} e={e('do')} t={t} family={family} />
				</g>
			);
		}
	}
};
