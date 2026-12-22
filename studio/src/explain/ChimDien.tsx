// Tập "Vì sao chim đậu dây điện không bị giật?" — toàn bộ hình minh họa, điều khiển bằng scene.shot + scene.beats.
import React from 'react';
import {clamp01, easeInOut, easeOut, easeOutBack, lerp, rnd} from '../cartoon/draw';
import {Bolt, Flow, G, INK, Person, type Pt} from './World';

export type ArtProps = {shot: string; tau: number; t: number; dur: number; b: (name: string) => number; family: string; uid: string};

const PA = 150; // cột trái
const PB = 1450; // cột phải
const WY = [520, 705]; // dây trên / dây dưới
/** Độ cao dây k tại x (võng nhẹ giữa hai cột). */
export const wy = (k: number, x: number) => {
	const L = PB - PA;
	const u = ((((x - PA) / L) % 1) + 1) % 1;
	return WY[k] + 42 * 4 * u * (1 - u);
};
const wirePts = (k: number, x0: number, x1: number): Pt[] => {
	const n = Math.max(2, Math.round(Math.abs(x1 - x0) / 40));
	return Array.from({length: n + 1}, (_, i) => {
		const x = lerp(x0, x1, i / n);
		return [x, wy(k, x)] as Pt;
	});
};
const path = (pts: Pt[]) => pts.map((p, i) => `${i ? 'L' : 'M'} ${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

export const Wires: React.FC<{live?: number; t: number; flow?: number}> = ({t, flow = 0}) => (
	<g>
		{[0, 1].map((k) => {
			const d = path(wirePts(k, -1300, 2700));
			return (
				<g key={k} fill="none">
					<path d={d} stroke={INK} strokeWidth={13} />
					<path d={d} stroke="#5E7187" strokeWidth={5} />
				</g>
			);
		})}
		{flow > 0 ? <Flow pts={wirePts(1, -300, 1700)} t={t} o={flow} r={8} gap={74} speed={300} /> : null}
	</g>
);

export const Pole: React.FC<{x: number; sign?: number}> = ({x, sign = 1}) => (
	<g>
		{WY.map((y) => (
			<g key={y}>
				<rect x={x - 60} y={y + 38} width={120} height={20} rx={4} fill="#8996A6" stroke={INK} strokeWidth={6} />
				{[0, 1, 2].map((i) => (
					<ellipse key={i} cx={x} cy={y + 32 - i * 13} rx={25 - i * 3} ry={9} fill="#A4532F" stroke={INK} strokeWidth={5} />
				))}
			</g>
		))}
		<path d={`M ${x - 20},410 L ${x + 20},410 L ${x + 30},${G + 10} L ${x - 30},${G + 10} Z`} fill="#AEB9C6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<path d={`M ${x + 6},414 L ${x + 18},414 L ${x + 27},${G + 6} L ${x + 8},${G + 6} Z`} fill="#8390A0" />
		{Array.from({length: 9}, (_, i) => (
			<circle key={i} cx={x - 6} cy={470 + i * 84} r={5} fill="#66758A" />
		))}
		<path d={`M ${x - 46},${G + 14} L ${x - 40},${G - 16} L ${x + 40},${G - 16} L ${x + 46},${G + 14} Z`} fill="#C9CFD6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<rect x={x - 26} y={G + 12} width={52} height={170} fill="#8B95A1" stroke={INK} strokeWidth={6} opacity={0.75} />
		<g transform={`translate(${x},960) scale(${sign})`}>
			<path d="M 0,-50 L 56,44 L -56,44 Z" fill="#FFD23F" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
			<path d="M 8,-22 L -14,14 L 0,14 L -8,36 L 16,2 L 2,2 Z" fill="#D7263D" />
		</g>
	</g>
);

// ─────────── Chim sẻ ───────────
export const Sparrow: React.FC<{
	x: number;
	y: number;
	s?: number;
	flip?: boolean;
	t: number;
	seed?: number;
	mood?: 'calm' | 'cool' | 'wow' | 'sweat' | 'sleep';
	boots?: number; // 0..1 ủng cao su
	footL?: Pt;
	footR?: Pt;
	tilt?: number;
	xray?: boolean;
}> = ({x, y, s = 1, flip, t, seed = 0, mood = 'calm', boots = 0, footL = [-15, 0], footR = [15, 0], tilt = 0, xray}) => {
	const bob = 2 * Math.sin(t * 2.6 + seed * 2);
	const turn = Math.sin(t * 0.9 + seed * 5) > 0.45 ? -6 : 5;
	const blink = (t + seed * 1.7) % 2.9 < 0.12;
	const leg = (hx: number, f: Pt) => (
		<g fill="none" strokeLinecap="round" strokeLinejoin="round">
			<path d={`M ${hx},-26 L ${f[0]},${f[1] - 4}`} stroke={INK} strokeWidth={9} />
			<path d={`M ${hx},-26 L ${f[0]},${f[1] - 4}`} stroke="#F08A3C" strokeWidth={4.5} />
			<path d={`M ${f[0] - 10},${f[1] + 3} Q ${f[0] - 4},${f[1] - 9} ${f[0]},${f[1] - 4} Q ${f[0] + 5},${f[1] - 9} ${f[0] + 11},${f[1] + 3}`} stroke={INK} strokeWidth={8} />
			<path d={`M ${f[0] - 10},${f[1] + 3} Q ${f[0] - 4},${f[1] - 9} ${f[0]},${f[1] - 4} Q ${f[0] + 5},${f[1] - 9} ${f[0] + 11},${f[1] + 3}`} stroke="#F08A3C" strokeWidth={4} />
		</g>
	);
	const boot = (f: Pt) => (
		<g transform={`translate(${f[0]},${f[1] + 4}) scale(${boots})`}>
			<path d="M -9,-30 L 9,-30 L 9,-12 Q 22,-10 22,2 L -10,2 Z" fill="#E23B4E" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
			<rect x={-11} y={-33} width={22} height={7} rx={3} fill="#FF7C87" stroke={INK} strokeWidth={3.5} />
		</g>
	);
	return (
		<g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s}) rotate(${tilt})`}>
			{leg(-12, footL)}
			{leg(12, footR)}
			<g transform={`translate(0,${bob})`}>
				<path d="M -34,-50 L -86,-40 L -82,-26 L -34,-34 Z" fill="#6E4A33" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
				<path d="M -44,-52 C -44,-88 -8,-92 14,-84 C 44,-72 46,-24 8,-20 C -24,-18 -44,-30 -44,-52 Z" fill="#B9825A" stroke={INK} strokeWidth={5.5} />
				<path d="M -14,-22 C 14,-16 42,-30 38,-58 C 20,-50 -4,-40 -14,-22 Z" fill="#F6E4C8" />
				<path d="M -42,-58 C -20,-72 6,-64 10,-46 C -8,-32 -34,-36 -50,-40 Z" fill="#7A5238" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
				<g transform={`rotate(${mood === 'wow' ? 0 : turn} 22 -84)`}>
					<circle cx={24} cy={-92} r={29} fill="#B9825A" stroke={INK} strokeWidth={5.5} />
					<path d="M -3,-100 C 2,-124 44,-126 51,-101 C 34,-108 14,-108 -3,-100 Z" fill="#7A4A2E" />
					<ellipse cx={34} cy={-82} rx={14} ry={11} fill="#F6E4C8" />
					<path d="M 50,-96 L 74,-88 L 50,-80 Z" fill="#F5A623" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
					{mood === 'cool' ? (
						<g>
							<path d="M 8,-102 L 54,-102 L 50,-86 Q 40,-82 35,-95 L 30,-95 Q 24,-82 14,-88 Z" fill="#16202E" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
							<path d="M 14,-98 L 22,-98 L 17,-91 Z" fill="#FFF" opacity={0.7} />
						</g>
					) : mood === 'sleep' ? (
						<path d="M 22,-94 Q 30,-88 38,-94" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
					) : (
						<g>
							<circle cx={30} cy={-95} r={mood === 'wow' || mood === 'sweat' ? 10 : 6.5} fill={mood === 'wow' || mood === 'sweat' ? '#FFF' : INK} stroke={INK} strokeWidth={3} transform={`translate(30,-95) scale(1,${blink ? 0.1 : 1}) translate(-30,95)`} />
							{blink ? null : <circle cx={mood === 'calm' ? 32.5 : 32} cy={mood === 'calm' ? -97.5 : -94} r={mood === 'calm' ? 2.2 : 4} fill={mood === 'calm' ? '#FFF' : INK} />}
						</g>
					)}
					{mood === 'sweat' ? <path d={`M -6,${-112 + ((t * 22) % 26)} q -8,13 0,16 q 8,-3 0,-16 Z`} fill="#6CC6F5" stroke={INK} strokeWidth={3} /> : null}
				</g>
				{xray ? <path d="M -44,-52 C -44,-88 -8,-92 14,-84 C 44,-72 46,-24 8,-20 C -24,-18 -44,-30 -44,-52 Z" fill="#CFF3FF" opacity={0.35} /> : null}
			</g>
			{boots > 0 ? (
				<>
					{boot(footL)}
					{boot(footR)}
				</>
			) : null}
		</g>
	);
};

const Note: React.FC<{x: number; y: number; e: number}> = ({x, y, e}) => {
	const p = (((e / 1.8) % 1) + 1) % 1;
	return (
		<g transform={`translate(${x + 14 * Math.sin(p * 7)},${y - p * 90}) scale(${0.9})`} opacity={clamp01(1.4 - p * 1.4)}>
			<path d="M 0,0 L 0,-38 L 24,-45 L 24,-7" fill="none" stroke={INK} strokeWidth={7} />
			<ellipse cx={-7} cy={1} rx={10} ry={7} fill={INK} />
			<ellipse cx={17} cy={-6} rx={10} ry={7} fill={INK} />
		</g>
	);
};

// ─────────── Đại bàng ───────────
const Eagle: React.FC<{x: number; y: number; open: number; t: number; shock: number; dizzy: number}> = ({x, y, open, t, shock, dizzy}) => {
	const flash = shock > 0 && Math.floor(t * 5) % 2 === 0;
	const body = flash ? '#1D2340' : dizzy ? '#3B342F' : '#6B4329';
	const wing = flash ? '#1D2340' : dizzy ? '#332C29' : '#573420';
	const tip = flash ? '#1D2340' : dizzy ? '#2A2422' : '#3E2517';
	const headC = flash ? '#1D2340' : dizzy ? '#8E857C' : '#FFF6E6';
	const jit = shock > 0 ? 4 * Math.sin(t * 60) : 0;
	const a = lerp(72, -14.5, easeOutBack(clamp01(open)) * (1 - dizzy * 0.0)) + (shock > 0 ? 0 : 2 * Math.sin(t * 5) * open) + dizzy * 62;
	const W = ({side}: {side: 1 | -1}) => (
		<g transform={`translate(${side * 38},-122) scale(${side},1) rotate(${a}) scale(${lerp(0.62, 1, clamp01(open))},1)`}>
			<path d="M 0,-20 C 70,-46 150,-40 240,-6 L 226,12 L 236,30 L 204,30 L 206,54 L 170,48 L 166,72 L 130,60 L 118,80 L 84,62 L 50,70 C 20,58 0,36 -6,14 Z" fill={tip} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
			<path d="M 0,-18 C 60,-40 130,-34 186,-12 C 150,18 90,34 40,36 C 16,30 0,18 -4,6 Z" fill={wing} />
			{flash ? (
				<g stroke="#F4FBFF" strokeWidth={9} strokeLinecap="round" fill="none">
					<path d="M 4,-2 L 90,-18 L 170,-8 L 226,-2" />
					<path d="M 90,-14 L 100,40 M 130,-12 L 144,36 M 168,-6 L 186,30" strokeWidth={6} />
				</g>
			) : null}
		</g>
	);
	return (
		<g transform={`translate(${x + jit},${y})`}>
			<path d="M -30,-40 L -44,34 L -14,18 L 0,40 L 14,18 L 44,34 L 30,-40 Z" fill={tip} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
			{W({side: -1})}
			{W({side: 1})}
			<path d="M -50,-120 C -56,-60 -34,-18 0,-16 C 34,-18 56,-60 50,-120 C 40,-160 -40,-160 -50,-120 Z" fill={body} stroke={INK} strokeWidth={7} />
			{flash ? (
				<g stroke="#F4FBFF" strokeLinecap="round" fill="none">
					<path d="M 0,-146 L 0,-34" strokeWidth={10} />
					{[0, 1, 2, 3].map((i) => (
						<path key={i} d={`M ${-30 + i * 3},${-124 + i * 22} Q 0,${-136 + i * 22} ${30 - i * 3},${-124 + i * 22}`} strokeWidth={7} />
					))}
				</g>
			) : (
				<g fill="none" stroke="#000" strokeOpacity={0.22} strokeWidth={5} strokeLinecap="round">
					{[0, 1, 2].map((r) => [-20, 0, 20].map((k) => <path key={`${r}${k}`} d={`M ${k - 8},${-100 + r * 26} q 8,10 16,0`} />))}
				</g>
			)}
			{[-18, 18].map((lx) => (
				<path key={lx} d={`M ${lx},-20 L ${lx},-6 M ${lx - 15},4 Q ${lx - 8},-12 ${lx},-6 Q ${lx + 8},-12 ${lx + 15},4`} stroke="#F2B233" strokeWidth={11} strokeLinecap="round" fill="none" />
			))}
			<g transform={`translate(0,-176) rotate(${dizzy ? 12 * Math.sin(t * 3) : 0})`}>
				<path d="M -44,18 C -52,-40 52,-40 44,18 C 36,40 20,30 12,44 L 0,32 L -12,44 C -20,30 -36,40 -44,18 Z" fill={headC} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
				{flash ? (
					<g>
						<circle cx={-16} cy={-4} r={11} fill="#F4FBFF" />
						<circle cx={16} cy={-4} r={11} fill="#F4FBFF" />
						<path d="M -14,20 L 14,20 M -7,14 L -7,26 M 1,14 L 1,26 M 9,14 L 9,26" stroke="#F4FBFF" strokeWidth={5} />
					</g>
				) : (
					<g>
						{[-17, 17].map((ex) =>
							dizzy ? (
								<path key={ex} d={`M ${ex - 8},-12 l 16,16 M ${ex + 8},-12 l -16,16`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
							) : (
								<g key={ex}>
									<circle cx={ex} cy={-4} r={shock > 0 ? 12 : 8} fill="#FFD23F" stroke={INK} strokeWidth={4} />
									<circle cx={ex} cy={-4} r={3.6} fill={INK} />
									<path d={ex < 0 ? `M ${ex - 13},-20 L ${ex + 11},-12` : `M ${ex + 13},-20 L ${ex - 11},-12`} stroke={INK} strokeWidth={7} strokeLinecap="round" />
								</g>
							),
						)}
						<path d="M -13,6 Q 0,-4 13,6 Q 10,22 0,32 Q -10,22 -13,6 Z" fill="#F5A623" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
					</g>
				)}
			</g>
			{dizzy
				? [0, 1, 2].map((i) => {
						const p = ((t * 0.5 + i / 3) % 1 + 1) % 1;
						return <circle key={i} cx={-40 + i * 40 + 12 * Math.sin(p * 6)} cy={-210 - p * 130} r={18 + p * 26} fill="#6A6F78" opacity={0.5 * (1 - p)} />;
					})
				: null}
		</g>
	);
};

// ─────────── Hai bể nước (cắt ngang lòng đất) ───────────
const TX = [150, 630]; // mép trái bể
const TW = 300;
const TY = 1560;
const TH = 440;
export const TANK_HOLE = {x: 90, y: 1500, w: 900, h: 580};
const Tanks: React.FC<{h1: number; h2: number; flow: number; valve: number; t: number; mode: number; family: string; tagL: string; tagR: string; tagO: number; uid: string}> = ({h1, h2, flow, valve, t, mode, family, tagL, tagR, tagO, uid}) => {
	const water = mode > 0.5 ? '#FFC928' : '#3FA9F5';
	const deep = mode > 0.5 ? '#F08A00' : '#1F6FC4';
	const pipeY = TY + TH - 92;
	const tank = (i: number, h: number) => {
		const x = TX[i];
		const top = TY + TH - h * TH;
		const wave = 5 + flow * 7;
		let d = `M ${x},${top}`;
		for (let k = 0; k <= TW; k += 20) {
			d += ` L ${x + k},${(top + wave * Math.sin(k / 34 + t * 4 + i * 2)).toFixed(1)}`;
		}
		return (
			<g key={i}>
				<rect x={x} y={TY - 20} width={TW} height={TH + 20} fill="#E9F6FF" opacity={0.16} />
				<path d={`${d} L ${x + TW},${TY + TH} L ${x},${TY + TH} Z`} fill={`url(#${uid}w)`} />
				<path d={d} fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={0.75} />
				{Array.from({length: mode > 0.5 ? 12 : 7}, (_, k) => {
					const p = ((t * (0.16 + rnd(k) * 0.16) + rnd(k + i * 20)) % 1 + 1) % 1;
					const yy = TY + TH - 16 - p * Math.max(0, h * TH - 40);
					return <circle key={k} cx={x + 26 + rnd(k + i * 9) * (TW - 52)} cy={yy} r={mode > 0.5 ? 9 : 5 + rnd(k) * 6} fill={mode > 0.5 ? '#FFF1A8' : '#FFFFFF'} opacity={mode > 0.5 ? 0.9 : 0.4} stroke={mode > 0.5 ? INK : 'none'} strokeWidth={3} />;
				})}
				<path d={`M ${x},${TY - 20} L ${x},${TY + TH} L ${x + TW},${TY + TH} L ${x + TW},${TY - 20}`} fill="none" stroke={INK} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" />
				<path d={`M ${x + 26},${TY + 10} L ${x + 26},${TY + TH - 60}`} stroke="#FFF" strokeWidth={9} opacity={0.35} strokeLinecap="round" />
				{[0.25, 0.5, 0.75].map((m) => (
					<path key={m} d={`M ${x + TW - 4},${TY + TH * m} l -26,0`} stroke={INK} strokeWidth={6} opacity={0.6} />
				))}
			</g>
		);
	};
	return (
		<g>
			<defs>
				<linearGradient id={`${uid}w`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={water} />
					<stop offset="1" stopColor={deep} />
				</linearGradient>
			</defs>
			<rect x={TANK_HOLE.x} y={TANK_HOLE.y} width={TANK_HOLE.w} height={TANK_HOLE.h} rx={46} fill="#24384F" stroke={INK} strokeWidth={10} />
			<rect x={TANK_HOLE.x + 18} y={TANK_HOLE.y + 18} width={TANK_HOLE.w - 36} height={TANK_HOLE.h - 36} rx={34} fill="#2F4A67" />
			{tank(0, h1)}
			{tank(1, h2)}
			<rect x={TX[0] + TW - 8} y={pipeY} width={TX[1] - TX[0] - TW + 16} height={56} fill={valve > 0.1 ? deep : '#56708C'} />
			<path d={`M ${TX[0] + TW - 6},${pipeY} L ${TX[1] + 6},${pipeY} M ${TX[0] + TW - 6},${pipeY + 56} L ${TX[1] + 6},${pipeY + 56}`} stroke={INK} strokeWidth={12} />
			{valve < 1 ? <rect x={530} y={pipeY - 4} width={20} height={64 * (1 - valve)} fill="#E23B4E" stroke={INK} strokeWidth={5} /> : null}
			<g transform={`translate(540,${pipeY - 8}) rotate(${valve * 90})`}>
				<rect x={-5} y={-34} width={10} height={34} fill={INK} />
				<rect x={-34} y={-48} width={68} height={18} rx={9} fill="#E23B4E" stroke={INK} strokeWidth={6} />
			</g>
			{flow > 0.05
				? [0, 1, 2].map((i) => {
						const p = ((t * 1.5 + i / 3) % 1 + 1) % 1;
						return <path key={i} d={`M ${462 + p * 140},${pipeY + 14} l 18,14 l -18,14`} fill="none" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={flow * Math.sin(Math.PI * p)} />;
					})
				: null}
			{tagO > 0
				? [tagL, tagR].map((txt, i) => {
						const w = txt.length * 23 + 50;
						const cx = TX[i] + TW / 2;
						return (
							<g key={i} transform={`translate(${cx},${TY - 92}) scale(${easeOutBack(clamp01(tagO))})`}>
								<rect x={-w / 2} y={-32} width={w} height={64} rx={20} fill={i ? '#FFFFFF' : '#FFD23F'} stroke={INK} strokeWidth={6} />
								<text y={3} textAnchor="middle" dominantBaseline="central" fontFamily={family} fontWeight={900} fontSize={36} fill={INK}>
									{txt}
								</text>
							</g>
						);
					})
				: null}
		</g>
	);
};

export const Cross: React.FC<{x: number; y: number; s: number; e: number}> = ({x, y, s, e}) =>
	e < 0 ? null : (
		<g transform={`translate(${x},${y}) scale(${s * easeOutBack(clamp01(e / 0.28))})`} strokeLinecap="round">
			<path d="M -44,-44 L 44,44 M 44,-44 L -44,44" stroke={INK} strokeWidth={38} />
			<path d="M -44,-44 L 44,44 M 44,-44 L -44,44" stroke="#F0314A" strokeWidth={23} />
		</g>
	);
export const Tick: React.FC<{x: number; y: number; s: number; e: number}> = ({x, y, s, e}) =>
	e < 0 ? null : (
		<g transform={`translate(${x},${y}) scale(${s * easeOutBack(clamp01(e / 0.28))})`} strokeLinecap="round" strokeLinejoin="round" fill="none">
			<path d="M -46,2 L -12,38 L 50,-38" stroke={INK} strokeWidth={38} />
			<path d="M -46,2 L -12,38 L 50,-38" stroke="#2FCB70" strokeWidth={23} />
		</g>
	);

export const Pill: React.FC<{x: number; y: number; text: string; fs: number; family: string; e: number; bg?: string; fg?: string}> = ({x, y, text, fs, family, e, bg = '#FFFFFF', fg = INK}) => {
	if (e < 0) {
		return null;
	}
	const w = text.length * fs * (text.length > 13 ? 0.66 : 0.62) + fs * 1.3;
	return (
		<g transform={`translate(${x},${y}) scale(${easeOutBack(clamp01(e / 0.3))})`}>
			<rect x={-w / 2} y={-fs * 0.88} width={w} height={fs * 1.76} rx={fs * 0.5} fill={bg} stroke={INK} strokeWidth={fs * 0.15} />
			<text y={fs * 0.06} textAnchor="middle" dominantBaseline="central" fontFamily={family} fontWeight={900} fontSize={fs} fill={fg}>
				{text}
			</text>
		</g>
	);
};

const Kite: React.FC<{x: number; y: number; t: number; s?: number}> = ({x, y, t, s = 1}) => (
	<g transform={`translate(${x},${y}) rotate(${16 + 5 * Math.sin(t * 2)}) scale(${s})`}>
		<path d={`M 0,86 q 24,30 0,58 q -24,28 ${8 * Math.sin(t * 3)},60`} fill="none" stroke={INK} strokeWidth={6} />
		{[0, 1].map((i) => (
			<path key={i} d={`M ${i ? 6 : 4},${122 + i * 50} l -18,-10 l 0,20 Z M ${i ? 6 : 4},${122 + i * 50} l 18,-10 l 0,20 Z`} fill="#FFD23F" stroke={INK} strokeWidth={4} />
		))}
		<path d="M 0,-84 L 58,-6 L 0,88 L -58,-6 Z" fill="#E94F64" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
		<path d="M 0,-84 L 58,-6 L 0,-6 Z M 0,88 L -58,-6 L 0,-6 Z" fill="#FFB3BD" opacity={0.75} />
		<path d="M 0,-84 L 0,88 M -58,-6 L 58,-6" stroke={INK} strokeWidth={5} />
	</g>
);

const Rod: React.FC<{a: Pt; b: Pt}> = ({a, b}) => (
	<g strokeLinecap="round">
		<path d={`M ${a[0]},${a[1]} L ${b[0]},${b[1]}`} stroke={INK} strokeWidth={17} />
		<path d={`M ${a[0]},${a[1]} L ${b[0]},${b[1]}`} stroke="#D5DEE8" strokeWidth={8} />
	</g>
);

const MX = 560; // chim chính

/** Lớp hình trong toạ độ thế giới (đặt giữa nền trời và mặt đất đã vẽ). */
export const ChimDienArt: React.FC<ArtProps> = ({shot, tau, t, dur, b, family, uid}) => {
	const e = (n: string) => tau - b(n);
	const flock = (moods: Array<'calm' | 'cool' | 'sleep' | 'wow'>, main = true) => (
		<g>
			{[370, MX, 752, 872].map((x, i) => (i === 1 && !main ? null : <Sparrow key={i} x={x} y={wy(1, x) - 7} t={t} seed={i + 1} flip={i === 2} mood={moods[i]} s={i === 1 ? 1.12 : 0.98 + 0.06 * (i % 2)} />))}
		</g>
	);
	let front: React.ReactNode = null;
	let wiresFlow = 0;
	let poleSign = 1;
	switch (shot) {
		case 'mo-dau': {
			const z = e('giat');
			poleSign = z > 0 && z < 1.4 ? 1 + 0.22 * Math.abs(Math.sin(z * 7)) : 1;
			const run = clamp01(z / 0.8);
			front = (
				<g>
					{z > 0 && z < 1.3 ? <Bolt pts={wirePts(1, -100, lerp(-100, 1500, run))} t={t} w={7} amp={17} /> : null}
					{z > 0.1 && z < 1.4 ? <Bolt pts={wirePts(0, -100, lerp(-100, 1500, run))} t={t} w={6} amp={15} seed={4} /> : null}
					{flock([tau > b('chim') ? 'sleep' : 'calm', tau > b('chim') + 0.3 ? 'cool' : 'calm', 'calm', 'calm'])}
					{tau > b('chim') ? <Note x={MX + 92} y={wy(1, MX) - 120} e={e('chim')} /> : null}
					{tau > b('chim') ? <Note x={MX + 120} y={wy(1, MX) - 110} e={e('chim') + 0.9} /> : null}
					<Person x={760} t={t} mood={z > 0 && z < 1.3 ? 'wow' : 'think'} look={[-0.6, -1]} handR={z > 0 && z < 1.3 ? [84, -215] : [46, -205]} handL={z > 0 && z < 1.3 ? [-84, -215] : [-72, -112]} />
				</g>
			);
			break;
		}
		case 'doan-ung': {
			const k = e('ung');
			front = (
				<g>
					{flock(['calm', 'calm', 'calm', 'calm'], false)}
					<Sparrow x={MX} y={wy(1, MX) - 7} t={t} seed={2} s={1.12} mood={k > 0.2 ? 'cool' : 'calm'} boots={k < 0 ? 0 : easeOutBack(clamp01(k / 0.35))} />
				</g>
			);
			break;
		}
		case 'sai': {
			const k = tau - 0.15;
			const fly = clamp01(k / 0.7);
			const sh = e('nham');
			front = (
				<g>
					{flock(['calm', 'calm', 'calm', 'calm'], false)}
					<Sparrow x={MX} y={wy(1, MX) - 7} t={t} seed={2} s={1.12} mood={sh > 0 ? 'sweat' : 'wow'} boots={k < 0 ? 1 : 0} />
					{k >= 0 && fly < 1
						? [-1, 1].map((d) => (
								<g key={d} transform={`translate(${MX + d * (16 + 190 * fly)},${wy(1, MX) - 8 - 150 * Math.sin(Math.PI * Math.min(1, fly * 0.8)) + 170 * fly * fly}) rotate(${d * 400 * fly}) scale(1.12)`}>
									<path d="M -9,-30 L 9,-30 L 9,-12 Q 22,-10 22,2 L -10,2 Z" fill="#E23B4E" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
								</g>
							))
						: null}
					<Cross x={MX + 4} y={wy(1, MX) - 62} s={k < 0.95 ? 0.95 : Math.max(0, 0.95 * (1 - (k - 0.95) / 0.15))} e={tau - 0.05} />
					{sh > 0 ? <Bolt pts={[[MX + 120, wy(1, MX) - 190], [MX + 84, wy(1, MX) - 128]]} t={t} w={4} amp={9} /> : null}
				</g>
			);
			break;
		}
		case 'xuong-dat':
		case 'nuoc':
		case 'chenh-lech': {
			const tag = shot === 'nuoc' ? Math.max(0, e('cao') / 0.3) : shot === 'chenh-lech' ? Math.max(0, e('chenh') / 0.3) : 0;
			let h1 = 0.9;
			let h2 = 0.22;
			let flow = 0;
			let valve = 0;
			let mode = 0;
			let tl = 'CAO';
			let tr = 'THẤP';
			if (shot === 'nuoc') {
				valve = easeInOut(e('chay') / 0.35);
				const p = easeInOut(clamp01((tau - b('chay') - 0.2) / Math.max(0.8, b('bang') - b('chay') + 0.1)));
				h1 = lerp(0.9, 0.56, p);
				h2 = lerp(0.22, 0.56, p);
				flow = valve * (p < 0.97 ? 1 : 0);
				if (tau > b('bang')) {
					tl = tr = 'BẰNG NHAU';
				}
			} else if (shot === 'chenh-lech') {
				mode = tau > 0.25 ? 1 : 0;
				const up = easeOut((tau - b('chenh') + 0.1) / 0.5);
				const p = easeInOut(clamp01((tau - b('chay')) / Math.max(1, dur - b('chay') + 0.6)));
				h1 = lerp(lerp(0.56, 0.9, up), 0.66, p);
				h2 = lerp(lerp(0.56, 0.22, up), 0.46, p);
				valve = tau < b('chenh') ? 1 - easeInOut(tau / 0.3) : easeInOut(e('chay') / 0.3);
				flow = e('chay') > 0 ? 1 : 0;
				tl = 'ĐIỆN ÁP CAO';
				tr = 'THẤP';
			}
			return (
				<g>
					<Wires t={t} />
					<Pole x={PA} />
					<Pole x={PB} />
					{shot === 'xuong-dat' ? flock(['calm', 'calm', 'calm', 'calm']) : null}
					{shot === 'xuong-dat' ? <Person x={760} t={t} mood="think" look={[-0.4, 0.9]} /> : null}
					<Tanks h1={h1} h2={h2} flow={flow} valve={valve} t={t} mode={mode} family={family} tagL={tl} tagR={tr} tagO={tag} uid={uid} />
				</g>
			);
		}
		case 'hai-chan': {
			wiresFlow = 0;
			const y = wy(1, MX) - 7;
			const k = e('bang');
			const bar = (cx: number) => (
				<g transform={`translate(${cx},${y + 78})`}>
					<rect x={-19} y={-42} width={38} height={64} rx={6} fill="#24384F" stroke={INK} strokeWidth={4.5} />
					<rect x={-15} y={lerp(18, -22, easeOut(clamp01(k / 0.5)))} width={30} height={lerp(0, 40, easeOut(clamp01(k / 0.5)))} rx={3} fill="#FFC928" />
					<path d="M -11,-34 L -11,14" stroke="#FFF" strokeWidth={3.5} opacity={0.4} strokeLinecap="round" />
				</g>
			);
			const f = e('chan');
			front = (
				<g>
					{flock(['calm', 'calm', 'calm', 'calm'], false)}
					<Sparrow x={MX} y={y} t={t} seed={2} s={1.12} mood="calm" />
					{f > 0
						? [-17, 17].map((dx, i) => (
								<circle key={dx} cx={MX + dx} cy={y} r={15 + 2 * Math.sin(t * 8)} fill="none" stroke="#F0314A" strokeWidth={4.5} opacity={clamp01((f - i * 0.15) / 0.2)} />
							))
						: null}
					{k > -0.2 ? (
						<g opacity={clamp01((k + 0.2) / 0.2)}>
							<path d={`M ${MX - 19},${y + 13} L ${MX - 46},${y + 36} M ${MX + 19},${y + 13} L ${MX + 46},${y + 36}`} stroke={INK} strokeWidth={4} strokeDasharray="6 6" />
							{bar(MX - 48)}
							{bar(MX + 48)}
							<path d={`M ${MX - 13},${y + 58} l 26,0 M ${MX - 13},${y + 70} l 26,0`} stroke={INK} strokeWidth={11} strokeLinecap="round" />
							<path d={`M ${MX - 13},${y + 58} l 26,0 M ${MX - 13},${y + 70} l 26,0`} stroke="#2FCB70" strokeWidth={5.5} strokeLinecap="round" />
						</g>
					) : null}
				</g>
			);
			break;
		}
		case 'chay-thang': {
			wiresFlow = clamp01(tau / 0.3);
			const y = wy(1, MX) - 7;
			const k = e('khong');
			front = (
				<g>
					{flock(['calm', 'calm', 'calm', 'calm'], false)}
					<Sparrow x={MX} y={y} t={t} seed={2} s={1.12} mood="cool" />
					{k > 0 ? (
						<g>
							<path d={`M ${MX - 17},${y - 4} L ${MX - 14},${y - 34} Q ${MX},${y - 72} ${MX + 14},${y - 34} L ${MX + 17},${y - 4}`} fill="none" stroke="#F0314A" strokeWidth={6} strokeDasharray="10 8" opacity={clamp01(k / 0.2)} />
							<Cross x={MX} y={y - 56} s={0.36} e={k - 0.3} />
						</g>
					) : null}
					<Note x={MX + 92} y={y - 104} e={tau} />
				</g>
			);
			break;
		}
		case 'dai-bang':
		case 'dien-giat': {
			const land = shot === 'dai-bang' ? easeOut(tau / 0.8) : 1;
			const open = shot === 'dai-bang' ? (tau < b('sai') ? (tau < 0.8 ? 0.8 - 0.8 * easeInOut(tau / 0.8) : 0) : clamp01(e('sai') / 0.4)) : 1;
			const ex = 600;
			const ey = wy(1, ex) - 7 - 620 * (1 - land);
			const c = shot === 'dai-bang' ? e('cham') : 1;
			const end = shot === 'dien-giat' ? b('vay') : 1e9;
			const shock = c > 0 && tau < end ? 1 : 0;
			const dizzy = shot === 'dien-giat' && tau >= end ? 1 : 0;
			const tx = ex + 266;
			const tipP: Pt = [tx, wy(0, tx)];
			const shoulder: Pt = [ex + 40, ey - 122];
			const foot: Pt = [ex + 18, ey];
			wiresFlow = shock;
			front = (
				<g>
					{shot === 'dien-giat' ? null : null}
					<Eagle x={ex} y={ey} open={dizzy ? 0.25 : open} t={t} shock={shock} dizzy={dizzy} />
					{shock ? (
						<g>
							<Bolt pts={[tipP, [ex + 150, ey - 150], shoulder, [ex + 8, ey - 70], foot]} t={t} w={9} amp={17} />
							<circle cx={tipP[0]} cy={tipP[1]} r={30 + 8 * Math.sin(t * 30)} fill="#FFF6C2" opacity={0.75} />
							<circle cx={foot[0]} cy={foot[1]} r={26 + 8 * Math.sin(t * 26)} fill="#FFF6C2" opacity={0.75} />
						</g>
					) : null}
					{dizzy ? <Sparrow x={860} y={wy(1, 860) - 7} t={t} seed={7} flip mood="wow" s={1} /> : null}
					{dizzy ? <Sparrow x={960} y={wy(1, 960) - 7} t={t} seed={9} flip mood="sweat" s={0.94} /> : null}
				</g>
			);
			break;
		}
		case 'con-nguoi': {
			const g = e('dat');
			const c = e('cham');
			const p = e('qua');
			const px = 560;
			const tipY = lerp(wy(1, 660) + 120, wy(1, 660) + 4, easeInOut(clamp01((c + 0.35) / 0.35)));
			const tip: Pt = [660, tipY];
			const hand: Pt = [px + 62, G - 4 - 262];
			const pathP: Pt[] = [[660, wy(1, 660)], hand, [px + 40, G - 180], [px, G - 100], [px + 18, G], [px + 18, G + 105]];
			wiresFlow = c > 0 ? 1 : 0;
			front = (
				<g>
					{g > 0 ? (
						<g opacity={clamp01(g / 0.3)}>
							<ellipse cx={px} cy={G + 6} rx={150 + 14 * Math.sin(t * 6)} ry={24} fill="none" stroke="#FFE14D" strokeWidth={9} />
							<Pill x={px - 265} y={G - 70} text="NỐI ĐẤT" fs={34} family={family} e={g} bg="#FFD23F" />
						</g>
					) : null}
					<Kite x={790} y={wy(1, 790) + 48} t={t} s={0.9} />
					<Rod a={[hand[0] - 14, hand[1] + 70]} b={tip} />
					<Person x={px} t={t} mood={c > 0 ? 'scared' : 'ok'} look={[0.5, -0.8]} handR={[62, -262]} handL={[44, -206]} />
					{c > 0 && c < 0.9 ? <Bolt pts={pathP.slice(0, 2)} t={t} w={7} amp={14} /> : null}
					{p > 0 ? <Flow pts={pathP} t={t} speed={420} gap={54} r={10} color="#FF5A4D" open={clamp01(p / 0.6)} /> : null}
					{p > 0.5 ? (
						<path d={`M ${px - 22},${G + 92} L ${px + 18},${G + 136} L ${px + 58},${G + 92}`} fill="none" stroke="#FF5A4D" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" opacity={clamp01((p - 0.5) / 0.2)} />
					) : null}
				</g>
			);
			break;
		}
		case 'phong-dien': {
			const px = 560;
			const gap = e('gan');
			const arc = e('phong');
			const tip: Pt = [660, lerp(wy(1, 660) + 170, wy(1, 660) + 62, easeInOut(clamp01((gap + 0.5) / 0.6)))];
			const hand: Pt = [px + 62, G - 4 - 262];
			wiresFlow = 1;
			front = (
				<g>
					<Kite x={790} y={wy(1, 790) + 48} t={t} s={0.9} />
					<Rod a={[hand[0] - 14, hand[1] + 70]} b={tip} />
					<Person x={px} t={t} mood={arc > 0 ? 'scared' : 'ok'} look={[0.5, -0.8]} handR={[62, -262]} handL={[44, -206]} />
					{gap > 0 && arc < 0 ? (
						<g opacity={clamp01(gap / 0.2)} stroke="#F0314A" strokeWidth={6} fill="none" strokeLinecap="round">
							<path d={`M 620,${wy(1, 620) + 12} L 620,${tip[1] - 6} M 606,${wy(1, 620) + 26} l 14,-14 l 14,14 M 606,${tip[1] - 20} l 14,14 l 14,-14`} />
						</g>
					) : null}
					{arc > 0 ? (
						<g>
							<Bolt pts={[[662, wy(1, 662)], tip]} t={t} w={8} amp={22} />
							<Bolt pts={[[662, wy(1, 662)], tip]} t={t} w={4} amp={34} seed={3} />
							<circle cx={tip[0]} cy={tip[1]} r={24 + 8 * Math.sin(t * 30)} fill="#FFF6C2" opacity={0.8} />
						</g>
					) : null}
				</g>
			);
			break;
		}
		case 'lam-gi': {
			const no = e('dung');
			const yes = e('goi');
			const drop = easeInOut(clamp01((yes + 0.2) / 0.4));
			const px = 470;
			front = (
				<g>
					<Kite x={790} y={wy(1, 790) + 48} t={t} s={0.9} />
					<g opacity={1 - drop}>
						<Rod a={[px + 40, G - 190]} b={[px + 128, wy(1, 600) + 70]} />
					</g>
					<Person x={px} t={t} mood={yes > 0 ? 'happy' : 'think'} look={[0.4, yes > 0 ? 0 : -0.8]} handR={yes > 0 ? [66, -236] : [62, -262]} handL={yes > 0 ? [-74, -116] : [42, -196]} phone={yes > 0} />
					{yes < 0 ? <Cross x={px + 112} y={wy(1, 600) + 175} s={0.95} e={no} /> : null}
					{yes > 0 ? (
						<g>
							{[0, 1, 2].map((i) => {
								const q = ((t * 0.9 + i / 3) % 1 + 1) % 1;
								return <path key={i} d={`M ${px + 92 + q * 46},${G - 290 - q * 26} a ${22 + q * 40},${22 + q * 40} 0 0 1 ${6 + q * 12},${40 + q * 46}`} fill="none" stroke="#2FCB70" strokeWidth={8} strokeLinecap="round" opacity={1 - q} />;
							})}
							<g transform={`translate(${lerp(420, 0, easeOutBack(clamp01((yes - 0.15) / 0.5)))},0)`} opacity={yes > 0.15 ? 1 : 0}>
								<Person x={830} t={t} mood="happy" helmet shirt="#2F7FD1" look={[-0.4, -0.2]} handL={[-78, -226]} handR={[70, -116]} />
							</g>
							<Tick x={650} y={G - 400} s={1} e={yes - 0.6} />
						</g>
					) : null}
				</g>
			);
			break;
		}
		case 'do-ban':
		default: {
			const y = wy(1, 250) - 7;
			const k = e('cot');
			front = null;
			const bx = 252;
			const q = e('sao');
			return (
				<g>
					<Wires t={t} flow={0.9} />
					<Pole x={PB} />
					<Pole x={PA} sign={0} />
					<Sparrow x={bx} y={y} t={t} seed={2} s={1.35} flip mood={k > 0 ? 'sweat' : 'calm'} footL={[-20, 0]} footR={k > 0 ? [lerp(12, 60, easeOutBack(clamp01(k / 0.4))), lerp(0, -22, clamp01(k / 0.4))] : [12, 0]} tilt={k > 0 ? 5 : 0} />
					{k > 0 ? <Pill x={PA - 10} y={808} text="CỘT SẮT" fs={30} family={family} e={k} bg="#FFD23F" /> : null}
					{tau > b('day') ? <Pill x={430} y={wy(1, 430) + 62} text="DÂY ĐIỆN" fs={30} family={family} e={e('day')} bg="#FFD23F" /> : null}
					{q > 0
						? [0, 1, 2].map((i) => (
								<text key={i} x={bx + 130 + i * 92} y={y - 190 - (i % 2) * 60 + 10 * Math.sin(t * 4 + i)} fontFamily={family} fontWeight={900} fontSize={120 * easeOutBack(clamp01((q - i * 0.12) / 0.3))} fill="#FFD23F" stroke={INK} strokeWidth={14} paintOrder="stroke" textAnchor="middle">
									?
								</text>
							))
						: null}
				</g>
			);
		}
	}
	return (
		<g>
			<Wires t={t} flow={wiresFlow} />
			<Pole x={PA} sign={poleSign} />
			<Pole x={PB} />
			{front}
		</g>
	);
};
