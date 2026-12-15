import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import type {Media, Theme} from '../types';
import {withAlpha} from '../util';

/** Nền chuyển động cho cảnh chữ: các khối màu mờ trôi chậm + lưới nhẹ; có ảnh thì làm mờ ảnh làm nền. */
export const MotionBg: React.FC<{theme: Theme; t: number; media?: Media}> = ({theme, t, media}) => {
	const blobs = [
		{c: theme.primary, x: 22, y: 26, r: 760, sx: 0.21, sy: 0.17, o: 0.32},
		{c: theme.secondary, x: 78, y: 62, r: 900, sx: 0.15, sy: 0.23, o: 0.45},
		{c: theme.secondary, x: 30, y: 88, r: 640, sx: 0.27, sy: 0.13, o: 0.3},
	];
	return (
		<AbsoluteFill style={{backgroundColor: theme.background, overflow: 'hidden'}}>
			{media?.type === 'image' ? (
				<Img
					src={staticFile(media.src)}
					style={{
						position: 'absolute',
						inset: 0,
						width: '100%',
						height: '100%',
						objectFit: 'cover',
						transform: `scale(${1.15 + 0.03 * Math.sin(t * 0.2)})`,
						filter: 'blur(22px) brightness(0.38) saturate(1.2)',
					}}
				/>
			) : null}
			{blobs.map((b, i) => (
				<div
					key={i}
					style={{
						position: 'absolute',
						width: b.r,
						height: b.r,
						left: `calc(${b.x + 9 * Math.sin(t * b.sx + i)}% - ${b.r / 2}px)`,
						top: `calc(${b.y + 7 * Math.cos(t * b.sy + i * 2)}% - ${b.r / 2}px)`,
						borderRadius: '50%',
						background: `radial-gradient(circle, ${withAlpha(b.c, b.o)} 0%, ${withAlpha(b.c, 0)} 70%)`,
						filter: 'blur(40px)',
					}}
				/>
			))}
			{(theme.look ?? 'default') !== 'default' ? null : <AbsoluteFill
				style={{
					backgroundImage:
						'linear-gradient(rgba(255,255,255,0.045) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.045) 2px, transparent 2px)',
					backgroundSize: '120px 120px',
					backgroundPosition: `0 ${(t * 18) % 120}px`,
				}}
			/>}
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.55) 100%)'}} />
		</AbsoluteFill>
	);
};
