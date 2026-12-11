import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {useFont} from '../fonts';
import {MotionBg} from '../parts/Background';
import type {Scene, Theme, Word} from '../types';
import {clamp, fitSize, onColor, stroke, withAlpha} from '../util';

const Label: React.FC<{text: string; theme: Theme; top: string; delay?: number}> = ({text, theme, top, delay = 0}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const font = useFont(theme.font);
	const s = spring({frame: frame - delay, fps, config: {damping: 14, stiffness: 160}});
	return (
		<div style={{position: 'absolute', top, width: '100%', display: 'flex', justifyContent: 'center'}}>
			<div
				style={{
					padding: '12px 30px',
					borderRadius: 999,
					background: theme.primary,
					color: onColor(theme.primary),
					fontFamily: font.family,
					fontWeight: font.heavy,
					fontSize: 46,
					transform: `scale(${0.6 + 0.4 * s})`,
					opacity: s,
				}}
			>
				{text}
			</div>
		</div>
	);
};

/** Chữ động theo lời đọc: từng từ bật lên đúng lúc được đọc, từ đang đọc đổi màu. */
export const TextScene: React.FC<{scene: Scene; theme: Theme}> = ({scene, theme}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const font = useFont(theme.font);
	const t = scene.start + frame / fps;
	const chunks = scene.chunks;
	let idx = chunks.findLastIndex((c) => c.start <= t + 0.04);
	if (idx < 0) {
		idx = 0;
	}
	const c = chunks[idx];
	const text = c ? c.words.map((w) => w.text).join(' ') : '';
	const size = fitSize(text, [[10, 150], [16, 128], [24, 108], [34, 92]], 80);
	return (
		<AbsoluteFill>
			<MotionBg theme={theme} t={t} media={scene.media} />
			{scene.heading ? <Label text={scene.heading} theme={theme} top="20%" /> : null}
			<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: '0 7%'}}>
				<div
					style={{
						marginTop: '-12%',
						textAlign: 'center',
						textWrap: 'balance',
						fontFamily: font.family,
						fontWeight: font.heavy,
						fontSize: size,
						lineHeight: 1.12,
						color: theme.text,
						...stroke(size * 0.06, 'rgba(0,0,0,0.6)'),
					}}
				>
					{c?.words.map((w: Word, i) => {
						const local = (w.start - scene.start) * fps;
						const s = spring({frame: frame - local, fps, config: {damping: 11, stiffness: 210}, durationInFrames: 10});
						const shown = t >= w.start - 0.03;
						const on = t >= w.start && t < w.end + 0.05;
						return (
							<span
								key={`${idx}-${i}`}
								style={{
									display: 'inline-block',
									margin: '0 0.12em',
									opacity: shown ? 0.35 + 0.65 * Math.min(1, s * 1.4) : 0.22,
									transform: shown ? `translateY(${(1 - s) * 26}px) scale(${0.82 + 0.18 * s})` : 'none',
									color: on ? theme.primary : theme.text,
								}}
							>
								{w.text}
							</span>
						);
					})}
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

/** Cảnh tiêu đề: chữ lớn bay vào từng từ + thanh gạch chân + dòng phụ. */
export const TitleScene: React.FC<{scene: Scene; theme: Theme}> = ({scene, theme}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const font = useFont(theme.font);
	const t = scene.start + frame / fps;
	const heading = scene.heading || scene.chunks.flatMap((c) => c.words.map((w) => w.text)).join(' ');
	const words = heading.split(/\s+/);
	const size = fitSize(heading, [[14, 140], [24, 118], [40, 100], [60, 84]], 72);
	const bar = spring({frame: frame - words.length * 3 - 4, fps, config: {damping: 16, stiffness: 120}});
	const sub = interpolate(frame, [words.length * 3 + 8, words.length * 3 + 20], [0, 1], clamp);
	return (
		<AbsoluteFill>
			<MotionBg theme={theme} t={t} media={scene.media} />
			<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: '0 7%'}}>
				<div style={{marginTop: '-14%', textAlign: 'center',
					textWrap: 'balance', fontFamily: font.family}}>
					<div style={{fontWeight: font.heavy, fontSize: size, lineHeight: 1.1, color: theme.text}}>
						{words.map((w, i) => {
							const s = spring({frame: frame - i * 3, fps, config: {damping: 12, stiffness: 180}});
							return (
								<span
									key={i}
									style={{display: 'inline-block', margin: '0 0.12em', opacity: s, transform: `translateY(${(1 - s) * 70}px) rotate(${(1 - s) * 6}deg)`}}
								>
									{w}
								</span>
							);
						})}
					</div>
					<div style={{height: 14, width: `${46 * bar}%`, margin: '34px auto 0', borderRadius: 8, background: theme.primary}} />
					{scene.subheading ? (
						<div
							style={{
								marginTop: 34,
								fontWeight: font.bold,
								fontSize: 52,
								lineHeight: 1.25,
								color: withAlpha(theme.text, 0.88),
								opacity: sub,
								transform: `translateY(${(1 - sub) * 20}px)`,
							}}
						>
							{scene.subheading}
						</div>
					) : null}
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

/** Trích dẫn: dấu ngoặc lớn, chữ sáng dần theo lời đọc, tên tác giả hiện cuối. */
export const QuoteScene: React.FC<{scene: Scene; theme: Theme}> = ({scene, theme}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const font = useFont(theme.font);
	const t = scene.start + frame / fps;
	const spoken = scene.chunks.flatMap((c) => c.words);
	const custom = scene.quote && scene.quote.trim() !== spoken.map((w) => w.text).join(' ').trim();
	const v0 = scene.voice?.[0] ?? scene.start;
	const v1 = scene.voice?.[1] ?? scene.end;
	const words: Word[] = custom
		? scene.quote!.split(/\s+/).map((text, i, arr) => {
				const a = v0 + ((v1 - v0) * 0.8 * i) / arr.length;
				return {text, start: a, end: a + 0.3};
			})
		: spoken;
	const full = words.map((w) => w.text).join(' ');
	const size = fitSize(full, [[50, 86], [90, 72], [140, 62]], 54);
	const mark = spring({frame, fps, config: {damping: 12, stiffness: 120}});
	const author = interpolate(t, [v0 + (v1 - v0) * 0.55, v0 + (v1 - v0) * 0.55 + 0.4], [0, 1], clamp);
	return (
		<AbsoluteFill>
			<MotionBg theme={theme} t={t} media={scene.media} />
			<div
				style={{
					position: 'absolute',
					top: '9%',
					left: '7%',
					fontFamily: 'Georgia, serif',
					fontSize: 380,
					lineHeight: 1,
					color: theme.primary,
					opacity: 0.9 * mark,
					transform: `scale(${0.5 + 0.5 * mark})`,
				}}
			>
				“
			</div>
			<AbsoluteFill style={{justifyContent: 'center', padding: '0 9%'}}>
				<div style={{marginTop: '-8%', fontFamily: font.family, fontWeight: font.bold, fontSize: size, lineHeight: 1.28, color: theme.text}}>
					{words.map((w, i) => (
						<span key={i} style={{opacity: t >= w.start - 0.02 ? 1 : 0.22}}>
							{w.text}{' '}
						</span>
					))}
				</div>
				{scene.author ? (
					<div
						style={{
							marginTop: 46,
							fontFamily: font.family,
							fontWeight: font.heavy,
							fontSize: 48,
							color: theme.primary,
							opacity: author,
							transform: `translateX(${(1 - author) * -30}px)`,
						}}
					>
						— {scene.author}
					</div>
				) : null}
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
