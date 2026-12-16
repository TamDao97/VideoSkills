// Ảnh giới thiệu dàn nhân vật hoạt hình (1920x1080) — để người dùng duyệt nhân vật trước khi làm video.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {charHeight, CharView, type Pose} from './cartoon/Characters';
import {INK} from './cartoon/draw';
import {useEmojiFont, useFont} from './fonts';
import type {CharDef, Mood} from './types';

export type CastItem = {id: string; def: CharDef; name: string; role?: string; mood?: Mood; talk?: number; hold?: string; armL?: number; armR?: number};
export type CastProps = {title: string; subtitle?: string; font?: string; bg?: [string, string]; ground?: string; items: CastItem[]};

const ARM: Partial<Record<Mood, number>> = {happy: 30, love: 38, surprised: 140, angry: 58, smug: 26, worried: 34};

export const castSample: CastProps = {
	title: 'Dàn nhân vật',
	items: [{id: 'a', def: {kind: 'food', food: 'pho'}, name: 'Phở', role: 'thử', mood: 'happy'}],
};

export const CastSheet: React.FC<CastProps> = ({title, subtitle, font: fname, bg, ground, items}) => {
	useEmojiFont();
	const font = useFont(fname ?? 'baloo2');
	const n = Math.max(1, items.length);
	const colW = 1920 / n;
	const maxH = Math.max(...items.map((it) => charHeight(it.def) * (it.def.scale ?? 1)));
	const k = Math.min(0.95, 590 / maxH, (colW * 0.95) / 340);
	const baseY = 860;
	const [c1, c2] = bg ?? ['#BDE7FF', '#FFF4D6'];
	return (
		<AbsoluteFill style={{background: `linear-gradient(180deg, ${c1} 0%, ${c2} 100%)`, fontFamily: font.family}}>
			<div style={{position: 'absolute', left: 70, top: 40, fontSize: 64, fontWeight: font.heavy, color: INK}}>{title}</div>
			{subtitle ? <div style={{position: 'absolute', left: 72, top: 128, fontSize: 32, fontWeight: font.bold, color: INK, opacity: 0.7}}>{subtitle}</div> : null}
			<div style={{position: 'absolute', left: 0, right: 0, top: baseY, bottom: 0, background: ground ?? 'rgba(0,0,0,0.07)'}} />
			<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
				{items.map((it, i) => {
					const mood = it.mood ?? 'happy';
					const arm = ARM[mood] ?? 12;
					const p: Pose = {mood, talk: it.talk ?? 0, blink: 1, look: 0, armL: it.armL ?? arm, armR: it.armR ?? (it.hold ? 70 : arm), legL: 0, legR: 0, head: 0, hold: it.hold, wing: 0};
					const s = k * (it.def.scale ?? 1);
					const x = colW * (i + 0.5);
					return (
						<g key={it.id}>
							<ellipse cx={x} cy={baseY} rx={120 * s * 1.4} ry={16} fill="#000000" opacity={0.15} />
							<g transform={`translate(${x},${baseY}) scale(${s})`}>
								<CharView d={it.def} p={p} id={it.id} />
							</g>
						</g>
					);
				})}
			</svg>
			{items.map((it, i) => (
				<div key={it.id} style={{position: 'absolute', left: colW * i, width: colW, top: baseY + 28, textAlign: 'center', color: INK}}>
					<div style={{fontSize: n > 4 ? 38 : 44, fontWeight: font.heavy, lineHeight: 1.1}}>{it.name}</div>
					{it.role ? <div style={{fontSize: n > 4 ? 23 : 26, fontWeight: font.bold, opacity: 0.75, marginTop: 8, padding: '0 18px', lineHeight: 1.25}}>{it.role}</div> : null}
				</div>
			))}
		</AbsoluteFill>
	);
};
