// Ảnh đại diện (1080x1080) + ảnh bìa Facebook (1640x624) cho kênh hoạt hình, vẽ bằng chính nhân vật của kênh.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CharView, type Pose} from './cartoon/Characters';
import {INK, rnd, shade} from './cartoon/draw';
import {useEmojiFont, useFont} from './fonts';
import type {CharDef, Mood} from './types';

export type BrandChar = {id: string; def: CharDef; mood?: Mood; hold?: string; scale?: number; armL?: number; armR?: number; flip?: boolean};
export type BrandProps = {
	name: string;
	tagline?: string;
	note?: string; // dòng nhỏ: lịch đăng
	handle?: string;
	font?: string;
	bg: [string, string];
	accent: string;
	avatar: BrandChar & {cx?: number; cy: number; zoom: number; extra?: (BrandChar & {x: number; y: number; zoom: number})[]};
	cast: BrandChar[];
	deco?: string[]; // emoji trang trí nền
};

const ARM: Partial<Record<Mood, number>> = {happy: 30, love: 38, surprised: 140, angry: 58, smug: 26, worried: 34};
const pose = (c: BrandChar): Pose => {
	const mood = c.mood ?? 'happy';
	const arm = ARM[mood] ?? 12;
	return {mood, talk: 0, blink: 1, look: 0, armL: c.armL ?? arm, armR: c.armR ?? (c.hold ? 70 : arm), legL: 0, legR: 0, head: 0, hold: c.hold, wing: 0};
};

export const brandSample: BrandProps = {
	name: 'Kênh mẫu',
	bg: ['#FFE3B3', '#FFB703'],
	accent: '#E63946',
	avatar: {id: 'a', def: {kind: 'food', food: 'pho'}, cy: -200, zoom: 2},
	cast: [{id: 'a', def: {kind: 'food', food: 'pho'}}],
};

const Dots: React.FC<{w: number; h: number; color: string; seed?: number}> = ({w, h, color, seed = 1}) => (
	<g>
		{Array.from({length: 26}).map((_, i) => (
			<circle key={i} cx={rnd(i * 3 + seed) * w} cy={rnd(i * 7 + seed + 50) * h} r={10 + rnd(i + seed) * 34} fill={color} opacity={0.18} />
		))}
	</g>
);

export const Avatar: React.FC<BrandProps> = (p) => {
	useEmojiFont();
	const a = p.avatar;
	const id = 'av';
	return (
		<AbsoluteFill>
			<svg width={1080} height={1080}>
				<defs>
					<radialGradient id={`${id}-bg`} cx="50%" cy="40%" r="70%">
						<stop offset="0%" stopColor={shade(p.bg[0], 0.35)} />
						<stop offset="100%" stopColor={p.bg[1]} />
					</radialGradient>
					<clipPath id={`${id}-c`}>
						<circle cx={540} cy={540} r={540} />
					</clipPath>
				</defs>
				<rect width={1080} height={1080} fill={`url(#${id}-bg)`} />
				<g clipPath={`url(#${id}-c)`}>
					<Dots w={1080} h={1080} color="#FFFFFF" seed={3} />
					<circle cx={540} cy={560} r={400} fill="#FFFFFF" opacity={0.22} />
					{(a.extra ?? []).map((e) => (
						<g key={e.id} transform={`translate(${e.x},${e.y}) scale(${e.zoom * (e.flip ? -1 : 1)},${e.zoom})`}>
							<CharView d={e.def} p={pose(e)} id={`x-${e.id}`} />
						</g>
					))}
					<g transform={`translate(${a.cx ?? 540},${540 - a.cy * a.zoom}) scale(${a.zoom * (a.flip ? -1 : 1)},${a.zoom})`}>
						<CharView d={a.def} p={pose(a)} id={`av-${a.id}`} />
					</g>
				</g>
				<circle cx={540} cy={540} r={528} fill="none" stroke={p.accent} strokeWidth={24} />
			</svg>
		</AbsoluteFill>
	);
};

export const Banner: React.FC<BrandProps> = (p) => {
	useEmojiFont();
	const font = useFont(p.font ?? 'baloo2');
	const W = 1640;
	const H = 624;
	const n = p.cast.length;
	const baseY = 600;
	// nhân vật dàn hàng ngang ở giữa (vùng an toàn khi điện thoại cắt hai bên)
	const span = Math.min(1180, 250 * n);
	return (
		<AbsoluteFill style={{fontFamily: font.family}}>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<defs>
					<linearGradient id="bn-bg" x1="0" y1="0" x2="1" y2="1">
						<stop offset="0%" stopColor={p.bg[0]} />
						<stop offset="100%" stopColor={p.bg[1]} />
					</linearGradient>
				</defs>
				<rect width={W} height={H} fill="url(#bn-bg)" />
				<Dots w={W} h={H} color="#FFFFFF" seed={7} />
				{(p.deco ?? []).map((e, i) => (
					<text key={i} x={i % 2 ? 1500 - (i >> 1) * 60 : 140 + (i >> 1) * 60} y={150 + (i >> 1) * 170} fontSize={90} textAnchor="middle" dominantBaseline="central" opacity={0.9} transform={`rotate(${i % 2 ? 12 : -12} ${i % 2 ? 1500 - (i >> 1) * 60 : 140 + (i >> 1) * 60} ${150 + (i >> 1) * 170})`} style={{fontFamily: '"Noto Color Emoji", sans-serif'}}>
						{e}
					</text>
				))}
				<ellipse cx={W / 2} cy={baseY + 10} rx={span / 2 + 120} ry={40} fill="#000000" opacity={0.12} />
				{p.cast.map((c, i) => {
					const x = W / 2 - span / 2 + (span / n) * (i + 0.5);
					const s = c.scale ?? 0.5;
					return (
						<g key={c.id} transform={`translate(${x},${baseY}) scale(${s * (c.flip ? -1 : 1)},${s})`}>
							<CharView d={c.def} p={pose(c)} id={`bn-${c.id}`} />
						</g>
					);
				})}
			</svg>
			<div style={{position: 'absolute', top: 22, width: '100%', textAlign: 'center'}}>
				<div style={{display: 'inline-block', padding: '4px 44px 0', borderRadius: 30, background: '#FFFFFF', border: `7px solid ${INK}`, boxShadow: `0 8px 0 ${INK}`, fontSize: 92, fontWeight: font.heavy, color: INK, lineHeight: 1.15}}>
					{p.name}
				</div>
				{p.tagline ? (
					<div style={{marginTop: 18, fontSize: 38, fontWeight: font.bold, color: INK}}>
						<span style={{background: p.accent, color: '#FFFFFF', padding: '2px 22px', borderRadius: 16}}>{p.tagline}</span>
					</div>
				) : null}
			</div>
			{p.note ? (
				<div style={{position: 'absolute', bottom: 18, right: 40, fontSize: 30, fontWeight: font.bold, color: INK, background: 'rgba(255,255,255,0.85)', padding: '4px 18px', borderRadius: 14}}>{p.note}</div>
			) : null}
		</AbsoluteFill>
	);
};

/** Ảnh bìa kênh YouTube 2560x1440. Vùng an toàn (mọi thiết bị đều thấy) là 1546x423 ở giữa (y 508–931):
 *  tên kênh + khẩu hiệu ở trên, dàn nhân vật đứng hàng ngang bên dưới. Phần ngoài (máy tính / TV mới thấy):
 *  nền chấm tròn, emoji trang trí, sàn sân khấu. */
export const YTBanner: React.FC<BrandProps> = (p) => {
	useEmojiFont();
	const font = useFont(p.font ?? 'baloo2');
	const W = 2560;
	const H = 1440;
	const n = p.cast.length;
	const baseY = 926;
	const span = Math.min(1500, 380 * n);
	const deco = p.deco ?? [];
	// emoji: hai bên dải máy tính (x < 507, x > 2053) + bầu trời phía trên cho TV
	const spots: [number, number, number, number][] = [
		[250, 640, 150, -12], [2310, 640, 150, 12], [380, 860, 110, 10], [2180, 860, 110, -10],
		[520, 260, 130, 8], [2040, 260, 130, -8], [1020, 150, 100, -6], [1540, 150, 100, 6],
	];
	return (
		<AbsoluteFill style={{fontFamily: font.family}}>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<defs>
					<linearGradient id="yt-bg" x1="0" y1="0" x2="1" y2="1">
						<stop offset="0%" stopColor={p.bg[0]} />
						<stop offset="100%" stopColor={p.bg[1]} />
					</linearGradient>
					<linearGradient id="yt-floor" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0%" stopColor={shade(p.bg[1], -0.08)} />
						<stop offset="100%" stopColor={shade(p.bg[1], -0.3)} />
					</linearGradient>
				</defs>
				<rect width={W} height={H} fill="url(#yt-bg)" />
				<Dots w={W} h={H} color="#FFFFFF" seed={11} />
				<Dots w={W} h={H} color="#FFFFFF" seed={29} />
				<path d={`M 0,${baseY + 6} Q ${W / 2},${baseY - 40} ${W},${baseY + 6} L ${W},${H} L 0,${H} Z`} fill="url(#yt-floor)" />
				<path d={`M 0,${baseY + 6} Q ${W / 2},${baseY - 40} ${W},${baseY + 6}`} fill="none" stroke={INK} strokeWidth={8} opacity={0.25} />
				{deco.length
					? spots.map(([x, y, s, r], i) => (
							<text key={i} x={x} y={y} fontSize={s} textAnchor="middle" dominantBaseline="central" opacity={0.92} transform={`rotate(${r} ${x} ${y})`} style={{fontFamily: '"Noto Color Emoji", sans-serif'}}>
								{deco[i % deco.length]}
							</text>
						))
					: null}
				<ellipse cx={W / 2} cy={baseY + 4} rx={span / 2 + 110} ry={30} fill="#000000" opacity={0.14} />
				{p.cast.map((c, i) => {
					const x = W / 2 - span / 2 + (span / n) * (i + 0.5);
					const s = (c.scale ?? 0.5) * 0.68;
					return (
						<g key={c.id} transform={`translate(${x},${baseY}) scale(${s * (c.flip ? -1 : 1)},${s})`}>
							<CharView d={c.def} p={pose(c)} id={`yt-${c.id}`} />
						</g>
					);
				})}
			</svg>
			<div style={{position: 'absolute', top: 510, width: '100%', textAlign: 'center'}}>
				<div style={{display: 'inline-block', padding: '2px 44px 0', borderRadius: 30, background: '#FFFFFF', border: `7px solid ${INK}`, boxShadow: `0 8px 0 ${INK}`, fontSize: 72, fontWeight: font.heavy, color: INK, lineHeight: 1.12}}>
					{p.name}
				</div>
				{p.tagline ? (
					<div style={{marginTop: 8, fontSize: 30, fontWeight: font.bold, color: INK}}>
						<span style={{background: p.accent, color: '#FFFFFF', padding: '2px 22px', borderRadius: 16}}>{p.tagline}</span>
					</div>
				) : null}
			</div>
		</AbsoluteFill>
	);
};
