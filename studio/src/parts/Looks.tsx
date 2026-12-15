import React from 'react';
import {AbsoluteFill, Img, interpolate, OffthreadVideo, random, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {useFont} from '../fonts';
import type {Scene, Theme, Word} from '../types';
import {clamp, fitSize, withAlpha} from '../util';

/** Ảnh nhiễu (SVG feTurbulence) dùng làm hạt phim / thớ giấy. */
const noise = (seed: number, freq: number, w = 540, h = 960) =>
	`url("data:image/svg+xml;utf8,${encodeURIComponent(
		`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='2' seed='${seed}' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`,
	)}")`;

/** Hạt phim nhẹ phủ toàn khung (đổi mẫu nhiễu mỗi 2 khung hình). */
export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.09}) => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill
			style={{
				backgroundImage: noise(Math.floor(frame / 2) % 6, 0.85),
				backgroundSize: '540px 960px',
				opacity,
				mixBlendMode: 'overlay',
				pointerEvents: 'none',
			}}
		/>
	);
};

/** Bụi sáng lơ lửng bay lên chậm (giao diện lofi). */
export const Dust: React.FC<{color?: string; count?: number}> = ({color = '#FFF3D6', count = 26}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{Array.from({length: count}).map((_, i) => {
				const size = 4 + random(`s${i}`) * 9;
				const speed = 1.2 + random(`v${i}`) * 2.6;
				const y = 108 - ((random(`y${i}`) * 116 + t * speed) % 116);
				const x = random(`x${i}`) * 100 + 2.5 * Math.sin(t * 0.5 + i);
				const tw = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * (1 + random(`t${i}`)) + i * 1.7));
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: `${x}%`,
							top: `${y}%`,
							width: size,
							height: size,
							borderRadius: '50%',
							background: color,
							opacity: tw,
							boxShadow: `0 0 ${size * 2.2}px ${withAlpha(color, 0.9)}`,
						}}
					/>
				);
			})}
		</AbsoluteFill>
	);
};

/** Câu hook kiểu phim: chữ có chân, không khung, một vạch màu nhấn mảnh bên dưới. */
export const CinemaHook: React.FC<{text: string; end: number; theme: Theme}> = ({text, end, theme}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const font = useFont(theme.font);
	const endF = Math.round(end * fps);
	if (frame > endF + 10) {
		return null;
	}
	const inp = interpolate(frame, [2, 18], [0, 1], clamp);
	const out = interpolate(frame, [endF - 8, endF + 8], [1, 0], clamp);
	const size = text.length <= 28 ? 80 : text.length <= 48 ? 68 : 58;
	return (
		<AbsoluteFill style={{alignItems: 'center'}}>
			<div style={{position: 'absolute', top: '11%', width: '84%', textAlign: 'center', opacity: inp * out, transform: `translateY(${(1 - inp) * 24}px)`}}>
				<div
					style={{
						fontFamily: font.family,
						fontWeight: font.heavy,
						fontSize: size,
						lineHeight: 1.18,
						color: theme.text,
						textWrap: 'balance',
						textShadow: '0 4px 22px rgba(0,0,0,0.85), 0 0 3px rgba(0,0,0,0.8)',
					}}
				>
					{text}
				</div>
				<div style={{width: 140 * inp, height: 4, margin: '28px auto 0', background: theme.primary, borderRadius: 2}} />
			</div>
		</AbsoluteFill>
	);
};

/** Tên sách kiểu phim: "Tên sách · Tác giả" → tên lớn + tác giả nhỏ giữa hai vạch mảnh. */
export const BookTitle: React.FC<{heading: string; theme: Theme; top?: string}> = ({heading, theme, top = '13%'}) => {
	const frame = useCurrentFrame();
	const font = useFont(theme.font);
	const [title, ...rest] = heading.split('·').map((s) => s.trim());
	const author = rest.join(' · ');
	const p = interpolate(frame, [4, 22], [0, 1], clamp);
	const shadow = '0 4px 22px rgba(0,0,0,0.85), 0 0 3px rgba(0,0,0,0.8)';
	return (
		<AbsoluteFill style={{alignItems: 'center'}}>
			<div style={{position: 'absolute', top, width: '86%', textAlign: 'center', opacity: p, transform: `translateY(${(1 - p) * 20}px)`}}>
				<div style={{width: 180 * p, height: 3, margin: '0 auto 26px', background: theme.primary}} />
				<div style={{fontFamily: font.family, fontWeight: font.heavy, fontSize: title.length <= 16 ? 96 : 76, lineHeight: 1.1, color: theme.text, textShadow: shadow}}>
					{title}
				</div>
				{author ? (
					<div style={{marginTop: 18, fontFamily: font.family, fontWeight: font.bold, fontSize: 40, letterSpacing: 1, color: theme.primary, textShadow: shadow}}>
						{author}
					</div>
				) : null}
				<div style={{width: 180 * p, height: 3, margin: '26px auto 0', background: theme.primary}} />
			</div>
		</AbsoluteFill>
	);
};

/* ---------------- Giao diện "paper": trang sách cũ + tô bút dạ ---------------- */

/** Nền giấy ngà có thớ, mép trang tối dần. */
export const PaperBg: React.FC<{theme: Theme}> = ({theme}) => (
	<AbsoluteFill style={{backgroundColor: theme.background}}>
		<AbsoluteFill style={{backgroundImage: noise(3, 0.6), backgroundSize: '540px 960px', opacity: 0.22, mixBlendMode: 'multiply'}} />
		<AbsoluteFill style={{backgroundImage: noise(9, 0.018, 1080, 1920), backgroundSize: '1080px 1920px', opacity: 0.12, mixBlendMode: 'multiply'}} />
		<AbsoluteFill style={{background: `radial-gradient(ellipse at center, transparent 55%, ${withAlpha(theme.secondary, 0.28)} 100%)`}} />
		{/* gáy sách bên trái */}
		<AbsoluteFill style={{background: `linear-gradient(90deg, ${withAlpha(theme.secondary, 0.22)} 0%, transparent 6%)`}} />
	</AbsoluteFill>
);

const norm = (s: string) => s.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, '');

/** Vị trí các từ thuộc cụm cần tô (nhiều cụm ngăn bởi dấu |). */
export const highlightIdx = (words: Word[], phrase?: string): Set<number> => {
	const out = new Set<number>();
	if (!phrase) {
		return out;
	}
	const ws = words.map((w) => norm(w.text));
	for (const part of phrase.split('|')) {
		const target = part.split(/\s+/).map(norm).filter(Boolean);
		if (!target.length) {
			continue;
		}
		for (let i = 0; i + target.length <= ws.length; i++) {
			if (target.every((x, k) => ws[i + k] === x)) {
				target.forEach((_, k) => out.add(i + k));
				break;
			}
		}
	}
	return out;
};

/** Đoạn chữ mực trên giấy: từ chưa đọc mờ, từ đã đọc đậm, cụm quan trọng được bút dạ quét qua đúng lúc đọc. */
export const InkText: React.FC<{words: Word[]; hl: Set<number>; t: number; theme: Theme; size: number; italic?: boolean}> = ({words, hl, t, theme, size, italic}) => {
	const font = useFont(theme.font);
	return (
		<div style={{fontFamily: font.family, fontWeight: font.bold, fontStyle: italic ? 'italic' : 'normal', fontSize: size, lineHeight: 1.42, color: theme.text, textAlign: 'center', textWrap: 'balance'}}>
			{words.map((w, i) => {
				const ink = interpolate(t, [w.start - 0.06, w.start + 0.14], [0.2, 1], clamp);
				const on = hl.has(i);
				const sweep = on ? interpolate(t, [w.start, w.start + Math.max(0.22, w.end - w.start)], [0, 100], clamp) : 0;
				const joined = on && hl.has(i + 1);
				return (
					<React.Fragment key={i}>
						<span
							style={{
								opacity: ink,
								backgroundImage: on
									? `linear-gradient(100deg, ${withAlpha(theme.primary, 0)} 0%, ${withAlpha(theme.primary, 0.85)} 3%, ${withAlpha(theme.primary, 0.72)} 96%, ${withAlpha(theme.primary, 0)} 100%)`
									: undefined,
								backgroundRepeat: 'no-repeat',
								backgroundSize: `${sweep}% 58%`,
								backgroundPosition: '0 88%',
								boxDecorationBreak: 'clone',
								WebkitBoxDecorationBreak: 'clone',
								padding: on ? '0 2px' : undefined,
							}}
						>
							{w.text}
							{joined ? ' ' : ''}
						</span>
						{joined ? '' : ' '}
					</React.Fragment>
				);
			})}
		</div>
	);
};

/** Một cảnh trong giao diện paper: ảnh dán băng keo (nếu có) + đoạn chữ mực + tên sách. */
export const PaperScene: React.FC<{scene: Scene; theme: Theme}> = ({scene, theme}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const font = useFont(theme.font);
	const t = scene.start + frame / fps;
	const words = scene.chunks.flatMap((c) => c.words);
	const isQuote = scene.layout === 'quote';
	const hl = isQuote ? new Set(words.map((_, i) => i)) : highlightIdx(words, scene.highlight);
	const full = words.map((w) => w.text).join(' ');
	const m = scene.media;
	const hasImg = Boolean(m) && !isQuote;
	const size = isQuote
		? fitSize(full, [[40, 104], [70, 90]], 78)
		: hasImg
			? fitSize(full, [[45, 70], [75, 62], [110, 56]], 50)
			: fitSize(full, [[35, 96], [70, 84], [110, 74]], 64);
	const dur = Math.max(1, (scene.end - scene.start) * fps);
	const p = interpolate(frame, [0, dur], [0, 1], clamp);
	const drop = spring({frame, fps, config: {damping: 15, stiffness: 120}});
	const tilt = scene.index % 2 === 0 ? -1.6 : 1.4;
	const page = interpolate(frame, [0, 8], [0, 1], clamp);
	const [title, ...rest] = (scene.heading || '').split('·').map((s) => s.trim());
	const author = rest.join(' · ');
	return (
		<AbsoluteFill>
			<PaperBg theme={theme} />
			<AbsoluteFill style={{opacity: page}}>
			{hasImg ? (
				<div
					style={{
						position: 'absolute',
						top: '9%',
						left: '50%',
						width: 820,
						height: scene.heading ? 760 : 900,
						padding: '20px 20px 26px',
						background: '#FBF8F1',
						boxShadow: '0 18px 40px rgba(60,40,20,0.35), 0 2px 6px rgba(60,40,20,0.25)',
						transform: `translateX(-50%) rotate(${tilt}deg) scale(${1.08 - 0.08 * drop})`,
						opacity: drop,
					}}
				>
					<div style={{width: '100%', height: '100%', overflow: 'hidden'}}>
						{m!.type === 'video' ? (
							<OffthreadVideo src={staticFile(m!.src)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
						) : (
							<Img src={staticFile(m!.src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.04 + 0.07 * p})`, filter: 'sepia(0.18) saturate(0.92)'}} />
						)}
					</div>
					{/* băng keo giấy */}
					<div
						style={{
							position: 'absolute',
							top: -26,
							left: '50%',
							width: 230,
							height: 56,
							background: 'rgba(236,224,196,0.82)',
							boxShadow: '0 2px 5px rgba(60,40,20,0.18)',
							transform: `translateX(-50%) rotate(${-tilt * 1.8}deg)`,
						}}
					/>
				</div>
			) : null}
			{isQuote ? (
				<div style={{position: 'absolute', top: '17%', width: '100%', textAlign: 'center', fontFamily: 'Georgia, serif', fontSize: 300, lineHeight: 1, color: withAlpha(theme.secondary, 0.55)}}>
					“
				</div>
			) : null}
			<AbsoluteFill
				style={{
					justifyContent: hasImg ? 'flex-start' : 'center',
					alignItems: 'center',
					padding: hasImg ? `${scene.heading ? 1060 : 1180}px 8% 0` : '0 9%',
				}}
			>
				<div style={{marginTop: hasImg ? 0 : '-6%', width: '100%'}}>
					<InkText words={words} hl={hl} t={t} theme={theme} size={size} italic={isQuote} />
					{isQuote && scene.author ? (
						<div style={{marginTop: 44, textAlign: 'center', fontFamily: font.family, fontWeight: font.bold, fontSize: 46, color: theme.secondary, opacity: interpolate(frame, [20, 34], [0, 1], clamp)}}>
							— {scene.author}
						</div>
					) : null}
					{scene.heading ? (
						<div style={{marginTop: 40, textAlign: 'center', opacity: interpolate(frame, [10, 26], [0, 1], clamp)}}>
							<div style={{display: 'inline-block', fontFamily: font.family, fontWeight: font.heavy, fontStyle: 'italic', fontSize: 66, color: theme.text, borderBottom: `4px solid ${theme.secondary}`, paddingBottom: 6}}>
								{title}
							</div>
							{author ? <div style={{marginTop: 14, fontFamily: font.family, fontWeight: font.bold, fontSize: 36, color: theme.secondary}}>{author}</div> : null}
						</div>
					) : null}
				</div>
			</AbsoluteFill>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

/** Dòng đầu trang sách: TÊN SÁCH giữa hai vạch mảnh (giao diện paper). */
export const PageHeader: React.FC<{book?: string; theme: Theme}> = ({book, theme}) => {
	const font = useFont(theme.font);
	if (!book) {
		return null;
	}
	return (
		<div style={{position: 'absolute', top: '3.6%', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22}}>
			<div style={{width: 90, height: 2, background: withAlpha(theme.text, 0.35)}} />
			<div style={{fontFamily: font.family, fontWeight: font.bold, fontSize: 30, letterSpacing: 6, color: withAlpha(theme.text, 0.6), textTransform: 'uppercase'}}>{book}</div>
			<div style={{width: 90, height: 2, background: withAlpha(theme.text, 0.35)}} />
		</div>
	);
};
