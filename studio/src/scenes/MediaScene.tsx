import React from 'react';
import {AbsoluteFill, Img, interpolate, Loop, OffthreadVideo, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {useFont} from '../fonts';
import {BookTitle} from '../parts/Looks';
import type {Scene, Theme} from '../types';
import {clamp, enterProgress, onColor} from '../util';

/** Cảnh ảnh / video toàn màn hình, chuyển động máy quay chậm (Ken Burns), chữ tiêu đề tùy chọn. */
export const MediaScene: React.FC<{scene: Scene; theme: Theme; showHeading: boolean}> = ({scene, theme, showHeading}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const font = useFont(theme.font);
	const dur = Math.max(1, (scene.end - scene.start) * fps);
	const p = interpolate(frame, [0, dur], [0, 1], clamp);
	const ease = p * p * (3 - 2 * p) * 0.35 + p * 0.65;
	const cinema = theme.look === 'cinema';
	const zoomIn = scene.index % 2 === 0;
	const amt = cinema ? 0.08 : 0.13;
	const scale = zoomIn ? 1.03 + amt * ease : 1.03 + amt - amt * ease;
	const dir = scene.index % 4 < 2 ? 1 : -1;
	const tx = dir * (ease - 0.5) * (cinema ? 2 : 3.2);
	const enter = enterProgress(frame, cinema ? 12 : 6);
	const m = scene.media!;
	const fill: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'};
	const headIn = spring({frame: frame - 4, fps, config: {damping: 14, stiffness: 160}});
	return (
		<AbsoluteFill style={{opacity: cinema ? enter : 0.25 + 0.75 * enter}}>
			<AbsoluteFill style={{transform: `scale(${scale + (1 - enter) * 0.05}) translateX(${tx}%)`}}>
				{m.type === 'video' ? (
					<Loop durationInFrames={Math.max(1, Math.floor((m.duration || 600) * fps) - 1)}>
						<OffthreadVideo src={staticFile(m.src)} muted style={fill} />
					</Loop>
				) : (
					<Img src={staticFile(m.src)} style={fill} />
				)}
			</AbsoluteFill>
			<AbsoluteFill
				style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.6) 100%)'}}
			/>
			{cinema ? (
				<AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(255,170,90,0.06) 30%, rgba(10,5,0,0.55) 100%)'}} />
			) : null}
			{showHeading && scene.heading && cinema ? <BookTitle heading={scene.heading} theme={theme} /> : null}
			{showHeading && scene.heading && !cinema ? (
				<AbsoluteFill style={{alignItems: 'center'}}>
					<div
						style={{
							position: 'absolute',
							top: '14%',
							maxWidth: '86%',
							padding: '14px 30px',
							borderRadius: 18,
							background: theme.primary,
							color: onColor(theme.primary),
							fontFamily: font.family,
							fontWeight: font.heavy,
							fontSize: scene.heading.length <= 24 ? 74 : 58,
							lineHeight: 1.15,
							textAlign: 'center',
							textWrap: 'balance',
							transform: `translateY(${(1 - headIn) * -40}px)`,
							opacity: headIn,
							boxShadow: '0 12px 36px rgba(0,0,0,0.45)',
						}}
					>
						{scene.heading}
					</div>
				</AbsoluteFill>
			) : null}
		</AbsoluteFill>
	);
};
