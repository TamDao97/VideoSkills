import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {useFont} from '../fonts';
import type {Scene, Theme} from '../types';
import {activeChunk, clamp, isActive, onColor, stroke} from '../util';

/** Phụ đề chạy theo giọng đọc: karaoke (tô màu từ đang đọc) | pop (cụm ngắn bật lên) | box (nền hộp). */
export const Captions: React.FC<{scenes: Scene[]; theme: Theme}> = ({scenes, theme}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const font = useFont(theme.font);
	if (theme.captions === 'off' || theme.look === 'paper') {
		return null; // giao diện paper: chữ nằm ngay trên trang giấy
	}
	const t = frame / fps;
	const scene = scenes.find((s) => t >= s.start && t < s.end);
	if (!scene || !scene.captions) {
		return null;
	}
	if (scene.layout === 'cartoon' && scene.speaker) {
		return null; // lời thoại nhân vật hiện trong bong bóng thoại
	}
	const c = activeChunk(scene.chunks, t);
	if (!c) {
		return null;
	}
	const style = theme.captions;
	const plain = style === 'plain';
	const cinema = theme.look === 'cinema' && style === 'karaoke';
	const lofi = theme.look === 'lofi' && style === 'box';
	const size = cinema ? 60 : style === 'pop' ? 94 : style === 'box' ? 62 : plain ? 62 : 70;
	const pop = spring({frame: frame - Math.round(c.start * fps), fps, config: {damping: 13, stiffness: 220}, durationInFrames: 9});
	const scale = style === 'pop' ? 0.75 + 0.25 * pop : plain || cinema ? 1 : 0.92 + 0.08 * pop;
	const fade = cinema ? interpolate(frame, [Math.round(c.start * fps) - 1, Math.round(c.start * fps) + 5], [0, 1], clamp) : 1;
	return (
		<AbsoluteFill style={{alignItems: 'center'}}>
			<div
				style={{
					position: 'absolute',
					top: `${theme.caption_y}%`,
					transform: `translateY(-50%) scale(${scale})`,
					width: '88%',
					textAlign: 'center',
					textWrap: 'balance',
					fontFamily: font.family,
					fontWeight: cinema ? font.bold : font.heavy,
					fontSize: size,
					lineHeight: 1.18,
					color: theme.text,
					opacity: fade,
					...(style === 'box' || cinema ? {} : stroke(size * 0.17)),
					textShadow: cinema ? '0 3px 16px rgba(0,0,0,0.95), 0 0 3px rgba(0,0,0,0.9)' : style === 'box' ? 'none' : '0 6px 18px rgba(0,0,0,0.55)',
				}}
			>
				<span
					style={
						style === 'box'
							? {background: lofi ? 'rgba(34,24,64,0.58)' : 'rgba(0,0,0,0.62)', padding: '10px 22px', borderRadius: lofi ? 30 : 18, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', lineHeight: 1.6}
							: {}
					}
				>
					{c.words.map((w, i) => {
						const on = !plain && isActive(w, t);
						return (
							<span
								key={i}
								style={{
									display: 'inline-block',
									margin: '0 0.13em',
									color: on && style !== 'box' ? theme.primary : theme.text,
									background: on && style === 'box' ? theme.primary : 'transparent',
									...(on && style === 'box' ? {color: onColor(theme.primary), borderRadius: 10, padding: '0 8px'} : {}),
									transform: `scale(${on && !cinema ? 1.07 : 1})`,
									transition: 'none',
								}}
							>
								{w.text}
							</span>
						);
					})}
				</span>
			</div>
		</AbsoluteFill>
	);
};

/** Thẻ cuối video (vd. "Xem tiếp Phần 2 ▶"): bật lên từ giây `start` tới hết video. */
export const EndCard: React.FC<{text: string; start: number; theme: Theme}> = ({text, start, theme}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const font = useFont(theme.font);
	const f = frame - Math.round(start * fps);
	if (f < 0) {
		return null;
	}
	const enter = spring({frame: f, fps, config: {damping: 11, stiffness: 160}});
	const pulse = 1 + 0.035 * Math.sin((f / fps) * Math.PI * 2.2);
	return (
		<AbsoluteFill style={{alignItems: 'center'}}>
			<div
				style={{
					position: 'absolute',
					top: '40%',
					maxWidth: '86%',
					background: theme.primary,
					color: onColor(theme.primary),
					fontFamily: font.family,
					fontWeight: font.heavy,
					fontSize: 76,
					lineHeight: 1.15,
					padding: '22px 40px',
					borderRadius: 26,
					textAlign: 'center',
					opacity: Math.min(1, enter * 1.5),
					transform: `scale(${(0.5 + 0.5 * enter) * pulse})`,
					boxShadow: '0 16px 50px rgba(0,0,0,0.55)',
				}}
			>
				{text}
			</div>
		</AbsoluteFill>
	);
};

/** Câu hook chữ lớn vài giây đầu video. */
export const Hook: React.FC<{text: string; end: number; theme: Theme}> = ({text, end, theme}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const font = useFont(theme.font);
	const endF = Math.round(end * fps);
	if (frame > endF + 6) {
		return null;
	}
	const enter = spring({frame, fps, config: {damping: 12, stiffness: 170}});
	const exit = interpolate(frame, [endF - 6, endF + 4], [1, 0], clamp);
	const size = text.length <= 28 ? 92 : text.length <= 48 ? 78 : 64;
	return (
		<AbsoluteFill style={{alignItems: 'center'}}>
			<div
				style={{
					position: 'absolute',
					top: '10%',
					maxWidth: '88%',
					background: theme.primary,
					color: onColor(theme.primary),
					fontFamily: font.family,
					fontWeight: font.heavy,
					fontSize: size,
					lineHeight: 1.14,
					padding: '20px 34px',
					borderRadius: 24,
					textAlign: 'center',
					textWrap: 'balance',
					opacity: exit * Math.min(1, enter * 1.6),
					transform: `scale(${0.55 + 0.45 * enter}) rotate(${(1 - enter) * -5}deg)`,
					boxShadow: '0 14px 44px rgba(0,0,0,0.5)',
				}}
			>
				{text}
			</div>
		</AbsoluteFill>
	);
};

export const ProgressBar: React.FC<{theme: Theme}> = ({theme}) => {
	const frame = useCurrentFrame();
	const {durationInFrames} = useVideoConfig();
	const paper = theme.look === 'paper';
	return (
		<div style={{position: 'absolute', top: 0, left: 0, height: paper ? 7 : 9, width: `${(100 * frame) / Math.max(1, durationInFrames - 1)}%`, background: paper ? theme.secondary : theme.primary, opacity: 0.9}} />
	);
};

export const Watermark: React.FC<{handle: string; logo: string | null; theme: Theme}> = ({handle, logo, theme}) => {
	const font = useFont(theme.font);
	if (theme.look === 'paper') {
		return handle ? (
			<div style={{position: 'absolute', bottom: '3.2%', width: '100%', textAlign: 'center', fontFamily: font.family, fontWeight: font.bold, fontSize: 32, letterSpacing: 2, color: 'rgba(43,33,24,0.55)'}}>
				— {handle} —
			</div>
		) : null;
	}
	return (
		<AbsoluteFill>
			{handle ? (
				<div
					style={{
						position: 'absolute',
						top: '4.2%',
						left: '5%',
						fontFamily: font.family,
						fontWeight: font.bold,
						fontSize: 38,
						color: 'rgba(255,255,255,0.72)',
						textShadow: '0 2px 8px rgba(0,0,0,0.7)',
					}}
				>
					{handle}
				</div>
			) : null}
			{logo ? <Img src={staticFile(logo)} style={{position: 'absolute', top: '3.6%', right: '5%', width: 120, opacity: 0.92}} /> : null}
		</AbsoluteFill>
	);
};
