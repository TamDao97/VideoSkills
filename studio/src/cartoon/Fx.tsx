// Hiệu ứng hạt (tim bay, lấp lánh, pháo giấy, bắn nước, khói "bụp"…) và biểu tượng cảm xúc trên đầu nhân vật.
import React from 'react';
import {EMOJI_FONT, INK, clamp01, easeOut, rnd} from './draw';

const E: React.FC<{x: number; y: number; s: number; ch: string; o?: number; r?: number}> = ({x, y, s, ch, o = 1, r = 0}) => (
	<text x={x} y={y} fontSize={s} textAnchor="middle" dominantBaseline="central" opacity={o} transform={r ? `rotate(${r} ${x} ${y})` : undefined} style={{fontFamily: EMOJI_FONT}}>
		{ch}
	</text>
);

/** Một hiệu ứng tại (x,y) px; e = giây kể từ lúc bắt đầu hiệu ứng. */
export const Effect: React.FC<{name: string; e: number; x: number; y: number; dur: number}> = ({name, e, x, y, dur}) => {
	if (e < 0) {
		return null;
	}
	const fadeOut = clamp01((dur - e) / 0.4);
	switch (name) {
		case 'hearts':
		case 'notes':
		case 'money':
		case 'sparkle':
		case 'stars-up': {
			const chars = name === 'hearts' ? ['❤️', '💕', '💖'] : name === 'notes' ? ['🎵', '🎶'] : name === 'money' ? ['🪙', '💰', '🪙'] : ['✨', '⭐', '✨'];
			return (
				<g opacity={fadeOut}>
					{Array.from({length: 9}).map((_, i) => {
						const life = 2.2;
						const ph = (e + rnd(i) * life) % life;
						if (e < rnd(i) * 0.8) {
							return null;
						}
						const px = x + (rnd(i + 11) - 0.5) * 420 + Math.sin(ph * 3 + i) * 30;
						const py = name === 'sparkle' ? y + (rnd(i + 21) - 0.5) * 420 : y - ph * 260;
						const o = name === 'sparkle' ? Math.sin((ph / life) * Math.PI) : Math.min(1, ph * 3) * (1 - ph / life);
						const s = (name === 'sparkle' ? 50 + 40 * Math.sin((ph / life) * Math.PI) : 70) * (0.7 + rnd(i + 5) * 0.6);
						return <E key={i} x={px} y={py} s={s} ch={chars[i % chars.length]} o={o} />;
					})}
				</g>
			);
		}
		case 'confetti': {
			const colors = ['#FFD23F', '#EE4266', '#3BCEAC', '#540D6E', '#0EAD69', '#FF8C42'];
			return (
				<g opacity={fadeOut}>
					{Array.from({length: 46}).map((_, i) => {
						const sp = 260 + rnd(i) * 260;
						const py = ((e * sp + rnd(i + 3) * 2000) % 2100) - 120;
						const px = rnd(i + 7) * 1080 + Math.sin(e * 2 + i) * 40;
						return <rect key={i} x={px} y={py} width={22} height={34} fill={colors[i % colors.length]} transform={`rotate(${e * 200 * (rnd(i + 1) - 0.5) + i * 40} ${px + 11} ${py + 17})`} />;
					})}
				</g>
			);
		}
		case 'rain':
			return (
				<g stroke="#BFD9FF" strokeWidth={4} opacity={0.55 * fadeOut}>
					{Array.from({length: 60}).map((_, i) => {
						const py = ((e * 1400 + rnd(i) * 2000) % 2000) - 80;
						const px = rnd(i + 5) * 1180 - 50;
						return <path key={i} d={`M ${px},${py} l -14,46`} />;
					})}
				</g>
			);
		case 'bubbles':
			return (
				<g>
					{Array.from({length: 14}).map((_, i) => {
						const ph = (e * (0.35 + rnd(i) * 0.3) + rnd(i + 4)) % 1;
						return <circle key={i} cx={x + (rnd(i + 9) - 0.5) * 500 + Math.sin(e * 3 + i) * 20} cy={y - ph * 700} r={10 + rnd(i + 2) * 16} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.6 * (1 - ph)} />;
					})}
				</g>
			);
		case 'splash': {
			const p = clamp01(e / 0.9);
			if (p >= 1) {
				return null;
			}
			return (
				<g>
					<ellipse cx={x} cy={y} rx={60 + 260 * easeOut(p)} ry={18 + 50 * easeOut(p)} fill="none" stroke="#FFFFFF" strokeWidth={10} opacity={1 - p} />
					{Array.from({length: 14}).map((_, i) => {
						const a = Math.PI * (0.1 + 0.8 * rnd(i));
						const v = 500 + rnd(i + 3) * 500;
						const px = x + Math.cos(a) * v * p * (rnd(i + 6) > 0.5 ? 1 : -1) * 0.6;
						const py = y - Math.sin(a) * v * p + 1200 * p * p;
						return <circle key={i} cx={px} cy={py} r={14 + rnd(i + 8) * 14} fill="#9ED8FF" stroke="#FFFFFF" strokeWidth={3} opacity={1 - p * 0.6} />;
					})}
				</g>
			);
		}
		case 'poof': {
			const p = clamp01(e / 0.7);
			if (p >= 1) {
				return null;
			}
			return (
				<g opacity={1 - p * p}>
					{Array.from({length: 10}).map((_, i) => {
						const a = (i / 10) * Math.PI * 2 + rnd(i);
						const d = 40 + 170 * easeOut(p) * (0.7 + rnd(i + 2) * 0.6);
						return <circle key={i} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d * 0.8} r={70 * (1 - p * 0.5) * (0.7 + rnd(i + 5) * 0.6)} fill="#FFFFFF" stroke="#D9D9E8" strokeWidth={5} />;
					})}
					<circle cx={x} cy={y} r={110 * (1 - p)} fill="#FFFFFF" />
					{Array.from({length: 6}).map((_, i) => (
						<E key={`s${i}`} x={x + Math.cos(i) * 230 * easeOut(p)} y={y + Math.sin(i * 1.7) * 200 * easeOut(p)} s={60} ch="✨" o={1 - p} />
					))}
				</g>
			);
		}
		case 'shine': {
			const r = 900;
			return (
				<g opacity={0.5 * clamp01(e / 0.4) * fadeOut}>
					{Array.from({length: 12}).map((_, i) => {
						const a = ((i / 12) * 360 + e * 25) * (Math.PI / 180);
						const b = a + 0.13;
						return <path key={i} d={`M ${x},${y} L ${x + Math.cos(a) * r},${y + Math.sin(a) * r} L ${x + Math.cos(b) * r},${y + Math.sin(b) * r} Z`} fill="#FFF3B0" />;
					})}
				</g>
			);
		}
		case 'dizzy':
			return (
				<g>
					{[0, 1, 2].map((i) => {
						const a = e * 5 + (i * Math.PI * 2) / 3;
						return <E key={i} x={x + Math.cos(a) * 110} y={y + Math.sin(a) * 30} s={54} ch="⭐" />;
					})}
				</g>
			);
		case 'lightning': {
			const flash = e < 0.35 ? (Math.floor(e * 20) % 2 === 0 ? 0.75 : 0.15) : 0;
			return <rect x={-50} y={-50} width={1180} height={2020} fill="#FFFFFF" opacity={flash} />;
		}
		case 'steam':
			return (
				<g>
					{[0, 1, 2, 3].map((i) => {
						const ph = (e * 1.4 + i * 0.25) % 1;
						return <circle key={i} cx={x + (i % 2 ? 60 : -60) + ph * (i % 2 ? 40 : -40)} cy={y - ph * 200} r={26 + ph * 30} fill="#FFFFFF" opacity={0.85 * (1 - ph)} stroke="#CCCCCC" strokeWidth={3} />;
					})}
				</g>
			);
		default:
			return null;
	}
};

/** Biểu tượng cảm xúc nổi trên đầu nhân vật (x,y = đỉnh đầu). */
export const Emote: React.FC<{name: string; e: number; x: number; y: number}> = ({name, e, x, y}) => {
	if (e < 0) {
		return null;
	}
	const pop = Math.min(1, e / 0.18);
	const s = 0.4 + 0.6 * pop + (pop >= 1 ? 0.06 * Math.sin(e * 9) : 0);
	const map: Record<string, string> = {
		anger: '💢',
		heart: '❤️',
		sweat: '💦',
		surprise: '❗',
		question: '❓',
		idea: '💡',
		sparkle: '✨',
		zzz: '💤',
		music: '🎵',
		shock: '‼️',
	};
	if (name === 'steam') {
		return <Effect name="steam" e={e} x={x} y={y + 60} dur={99} />;
	}
	if (name === 'dizzy') {
		return <Effect name="dizzy" e={e} x={x} y={y + 20} dur={99} />;
	}
	const ch = map[name] ?? name;
	const dx = name === 'sweat' ? 120 : name === 'anger' ? 100 : 0;
	const dy = name === 'sweat' ? 90 + ((e * 40) % 30) : -30;
	return (
		<g transform={`translate(${x + dx},${y + dy}) scale(${s})`}>
			{name === 'surprise' || name === 'question' ? <circle r={58} fill="#FFFFFF" stroke={INK} strokeWidth={5} opacity={0.9} /> : null}
			<E x={0} y={0} s={name === 'surprise' || name === 'question' ? 74 : 92} ch={ch} />
		</g>
	);
};
