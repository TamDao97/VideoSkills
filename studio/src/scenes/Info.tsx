import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {useFont} from '../fonts';
import {MotionBg} from '../parts/Background';
import type {Scene, Theme} from '../types';
import {clamp, fitSize, onColor, withAlpha} from '../util';

/** Mục trong danh sách top: số thứ tự lớn + tên mục + mô tả; có ảnh thì hiện thẻ ảnh phía trên. */
export const ListScene: React.FC<{scene: Scene; theme: Theme}> = ({scene, theme}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const font = useFont(theme.font);
	const t = scene.start + frame / fps;
	const hasImg = scene.media?.type === 'image';
	const card = spring({frame, fps, config: {damping: 15, stiffness: 140}});
	const badge = spring({frame: frame - 5, fps, config: {damping: 9, stiffness: 200}});
	const head = spring({frame: frame - 10, fps, config: {damping: 14, stiffness: 160}});
	const sub = interpolate(frame, [18, 30], [0, 1], clamp);
	const dur = Math.max(1, (scene.end - scene.start) * fps);
	const kb = 1.04 + 0.08 * interpolate(frame, [0, dur], [0, 1], clamp);
	const num = scene.number !== undefined && scene.number !== '' ? String(scene.number) : '';
	const heading = scene.heading || '';
	const top = hasImg ? 52 : 26;
	return (
		<AbsoluteFill>
			<MotionBg theme={theme} t={t} />
			{hasImg ? (
				<div
					style={{
						position: 'absolute',
						top: '9%',
						left: '8%',
						width: '84%',
						height: '40%',
						borderRadius: 40,
						overflow: 'hidden',
						boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
						transform: `translateY(${(1 - card) * 120}px) scale(${0.9 + 0.1 * card})`,
						opacity: card,
						border: `6px solid ${withAlpha(theme.text, 0.9)}`,
					}}
				>
					<Img src={staticFile(scene.media!.src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${kb})`}} />
				</div>
			) : null}
			<div style={{position: 'absolute', top: `${top}%`, width: '100%', textAlign: 'center',
					textWrap: 'balance', fontFamily: font.family}}>
				{num ? (
					<div
						style={{
							display: 'inline-block',
							minWidth: 190,
							padding: '6px 34px',
							borderRadius: 36,
							background: theme.primary,
							color: onColor(theme.primary),
							fontWeight: font.heavy,
							fontSize: 150,
							lineHeight: 1.05,
							transform: `scale(${badge}) rotate(${(1 - badge) * -20}deg)`,
							boxShadow: '0 16px 40px rgba(0,0,0,0.45)',
						}}
					>
						{/^\d+$/.test(num) ? `#${num}` : num}
					</div>
				) : null}
				<div
					style={{
						margin: '34px 7% 0',
						fontWeight: font.heavy,
						fontSize: fitSize(heading, [[14, 104], [24, 88], [36, 74]], 64),
						lineHeight: 1.12,
						color: theme.text,
						opacity: head,
						transform: `translateY(${(1 - head) * 50}px)`,
					}}
				>
					{heading}
				</div>
				{scene.subheading ? (
					<div style={{margin: '22px 9% 0', fontWeight: font.bold, fontSize: 46, lineHeight: 1.3, color: withAlpha(theme.text, 0.85), opacity: sub}}>
						{scene.subheading}
					</div>
				) : null}
			</div>
		</AbsoluteFill>
	);
};

const parseValue = (raw: string | number | undefined) => {
	const s = String(raw ?? '').trim();
	const m = s.match(/^([+-]?[\d.,]+)(.*)$/);
	if (!m) {
		return null;
	}
	let numStr = m[1];
	let decimals = 0;
	if (numStr.includes(',')) {
		// kiểu Việt: 1.234,5 → dấu phẩy là thập phân
		decimals = numStr.split(',')[1].length;
		numStr = numStr.replace(/\./g, '').replace(',', '.');
	} else if (/^\d{1,3}(\.\d{3})+$/.test(numStr)) {
		numStr = numStr.replace(/\./g, '');
	} else if (numStr.includes('.')) {
		decimals = numStr.split('.')[1].length;
	}
	const value = Number(numStr);
	return Number.isFinite(value) ? {value, decimals, rest: m[2]} : null;
};

/** Con số lớn đếm tăng dần + đơn vị + nhãn; đơn vị % thì có vòng tròn tiến độ. */
export const StatScene: React.FC<{scene: Scene; theme: Theme}> = ({scene, theme}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const font = useFont(theme.font);
	const t = scene.start + frame / fps;
	const parsed = parseValue(scene.value);
	const p = interpolate(frame, [4, 4 + fps * 1.3], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	const shown = parsed
		? new Intl.NumberFormat('vi-VN', {minimumFractionDigits: parsed.decimals, maximumFractionDigits: parsed.decimals}).format(parsed.value * p) + parsed.rest
		: String(scene.value ?? '');
	const pop = spring({frame, fps, config: {damping: 10, stiffness: 160}});
	const label = interpolate(frame, [fps * 0.9, fps * 1.4], [0, 1], clamp);
	const ring = scene.unit === '%' && parsed && parsed.value <= 100;
	const R = 330;
	const C = 2 * Math.PI * R;
	const size = fitSize(shown + (scene.unit || ''), [[4, 230], [7, 190], [10, 150]], 120);
	return (
		<AbsoluteFill>
			<MotionBg theme={theme} t={t} media={scene.media} />
			{scene.heading ? (
				<div style={{position: 'absolute', top: '13%', width: '100%', textAlign: 'center',
					textWrap: 'balance', fontFamily: font.family, fontWeight: font.heavy, fontSize: 62, color: theme.text, padding: '0 8%', boxSizing: 'border-box'}}>
					{scene.heading}
				</div>
			) : null}
			<div
				style={{
					position: 'absolute',
					top: ring ? '17%' : '22%',
					left: '50%',
					marginLeft: -(R + 30),
					width: 2 * R + 60,
					height: ring ? 2 * R + 60 : 'auto',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
				}}
			>
				{ring ? (
					<svg width={2 * R + 60} height={2 * R + 60} style={{position: 'absolute', top: 0, left: 0, transform: 'rotate(-90deg)'}}>
						<circle cx={R + 30} cy={R + 30} r={R} stroke={withAlpha(theme.text, 0.15)} strokeWidth={34} fill="none" />
						<circle
							cx={R + 30}
							cy={R + 30}
							r={R}
							stroke={theme.primary}
							strokeWidth={34}
							fill="none"
							strokeLinecap="round"
							strokeDasharray={C}
							strokeDashoffset={C * (1 - (parsed!.value / 100) * p)}
						/>
					</svg>
				) : null}
				<div style={{textAlign: 'center',
					textWrap: 'balance', fontFamily: font.family, transform: `scale(${0.6 + 0.4 * pop})`, whiteSpace: 'nowrap'}}>
					<span style={{fontWeight: font.heavy, fontSize: size, color: theme.primary, lineHeight: 1}}>{shown}</span>
					{scene.unit ? <span style={{fontWeight: font.heavy, fontSize: size * 0.45, color: theme.text, marginLeft: 12}}>{scene.unit}</span> : null}
				</div>
			</div>
			{scene.label ? (
				<div
					style={{
						position: 'absolute',
						top: ring ? '57%' : '40%',
						width: '100%',
						padding: '0 9%',
						boxSizing: 'border-box',
						textAlign: 'center',
						textWrap: 'balance',
						fontFamily: font.family,
						fontWeight: font.bold,
						fontSize: 54,
						lineHeight: 1.25,
						color: theme.text,
						opacity: label,
						transform: `translateY(${(1 - label) * 24}px)`,
					}}
				>
					{scene.label}
				</div>
			) : null}
		</AbsoluteFill>
	);
};

/** Các ý gạch đầu dòng hiện lần lượt đúng lúc được nhắc tới trong lời đọc. */
export const PointsScene: React.FC<{scene: Scene; theme: Theme}> = ({scene, theme}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const font = useFont(theme.font);
	const t = scene.start + frame / fps;
	const points = scene.points || [];
	const v0 = scene.voice?.[0] ?? scene.start;
	const v1 = scene.voice?.[1] ?? scene.end;
	const times = scene.point_times && scene.point_times.length === points.length
		? scene.point_times
		: points.map((_, i) => v0 + ((v1 - v0) * 0.85 * i) / Math.max(1, points.length));
	const head = spring({frame, fps, config: {damping: 14, stiffness: 160}});
	return (
		<AbsoluteFill>
			<MotionBg theme={theme} t={t} media={scene.media} />
			<div style={{position: 'absolute', top: '12%', left: '8%', right: '8%', fontFamily: font.family}}>
				{scene.heading ? (
					<>
						<div style={{fontWeight: font.heavy, fontSize: fitSize(scene.heading, [[18, 92], [30, 76]], 64), lineHeight: 1.12, color: theme.text, opacity: head, transform: `translateY(${(1 - head) * -30}px)`}}>
							{scene.heading}
						</div>
						<div style={{height: 12, width: `${32 * head}%`, margin: '26px 0 44px', borderRadius: 6, background: theme.primary}} />
					</>
				) : null}
				{points.map((pt, i) => {
					const local = (times[i] - scene.start) * fps;
					const s = spring({frame: frame - local, fps, config: {damping: 14, stiffness: 170}});
					const isNow = t >= times[i] && (i + 1 >= times.length || t < times[i + 1]);
					return (
						<div
							key={i}
							style={{
								display: 'flex',
								alignItems: 'center',
								gap: 30,
								marginBottom: 34,
								opacity: s,
								transform: `translateX(${(1 - s) * 140}px)`,
							}}
						>
							<div
								style={{
									flex: '0 0 auto',
									width: 92,
									height: 92,
									borderRadius: 28,
									background: isNow ? theme.primary : withAlpha(theme.primary, 0.25),
									color: isNow ? onColor(theme.primary) : theme.text,
									fontWeight: font.heavy,
									fontSize: 54,
									display: 'flex',
									alignItems: 'center',
									justifyContent: 'center',
								}}
							>
								{i + 1}
							</div>
							<div style={{fontWeight: font.bold, fontSize: 54, lineHeight: 1.2, color: isNow ? theme.text : withAlpha(theme.text, 0.78)}}>{pt}</div>
						</div>
					);
				})}
			</div>
		</AbsoluteFill>
	);
};
