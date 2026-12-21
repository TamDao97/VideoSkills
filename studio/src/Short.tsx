import React from 'react';
import {AbsoluteFill, Audio, interpolate, OffthreadVideo, Sequence, staticFile, useVideoConfig} from 'remotion';
import {useFont} from './fonts';
import {Captions, EndCard, Hook, ProgressBar, Watermark} from './parts/Overlays';
import {ListScene, PointsScene, StatScene} from './scenes/Info';
import {QuoteScene, TextScene, TitleScene} from './scenes/Kinetic';
import {MediaScene} from './scenes/MediaScene';
import {CartoonScene} from './cartoon/CartoonScene';
import {ExplainScene} from './explain/ExplainScene';
import {CinemaHook, Dust, Grain, PageHeader, PaperScene} from './parts/Looks';
import type {CharDef, Scene, ShortProps, Theme} from './types';
import {clamp} from './util';

const SceneView: React.FC<{scene: Scene; theme: Theme; hookOnTop: boolean; characters: Record<string, CharDef>; hookEnd?: number}> = ({scene, theme, hookOnTop, characters, hookEnd = 0}) => {
	if (theme.look === 'paper' && ['image', 'video', 'text', 'title', 'quote'].includes(scene.layout)) {
		return <PaperScene scene={scene} theme={theme} />;
	}
	switch (scene.layout) {
		case 'reup':
			return null; // hình nằm ở lớp video nền
		case 'cartoon':
			return <CartoonScene scene={scene} theme={theme} characters={characters} hookEnd={hookEnd} />;
		case 'explain':
			return <ExplainScene scene={scene} theme={theme} />;
		case 'image':
		case 'video':
			return scene.media ? (
				<MediaScene scene={scene} theme={theme} showHeading={!(hookOnTop && scene.index === 0)} />
			) : (
				<TextScene scene={scene} theme={theme} />
			);
		case 'title':
			return <TitleScene scene={scene} theme={theme} />;
		case 'list':
			return <ListScene scene={scene} theme={theme} />;
		case 'stat':
			return <StatScene scene={scene} theme={theme} />;
		case 'quote':
			return <QuoteScene scene={scene} theme={theme} />;
		case 'points':
			return <PointsScene scene={scene} theme={theme} />;
		case 'text':
		default:
			return <TextScene scene={scene} theme={theme} />;
	}
};

export const Short: React.FC<ShortProps> = (p) => {
	const {fps, durationInFrames} = useVideoConfig();
	const font = useFont(p.theme.font);
	const first = p.scenes[0];
	// Hook chữ lớn chỉ đặt lên cảnh ảnh/video; cảnh chữ đã tự nói lên nội dung
	const look = p.theme.look ?? 'default';
	const hookOnTop =
		look !== 'paper' &&
		Boolean(p.hook?.text) && (Boolean(p.base) || Boolean(p.transparent) || first?.layout === 'cartoon' || first?.layout === 'explain' || (Boolean(first?.media) && (first.layout === 'image' || first.layout === 'video')));
	return (
		<AbsoluteFill style={{backgroundColor: p.transparent ? 'transparent' : p.theme.background, fontFamily: font.family}}>
			{p.base ? <OffthreadVideo src={staticFile(p.base)} muted style={{width: '100%', height: '100%'}} /> : null}
			{p.scenes.map((s) => {
				const from = Math.round(s.start * fps);
				const dur = Math.max(1, Math.round(s.end * fps) - from);
				return (
					<Sequence key={s.index} from={from} durationInFrames={dur} premountFor={fps}>
						<SceneView scene={s} theme={p.theme} hookOnTop={hookOnTop} characters={p.characters ?? {}} hookEnd={hookOnTop && p.hook ? p.hook.end : 0} />
					</Sequence>
				);
			})}
			{look === 'lofi' ? <Dust /> : null}
			{look === 'cinema' ? <Grain /> : look === 'paper' ? <Grain opacity={0.05} /> : null}
			{look === 'paper' ? <PageHeader book={p.book} theme={p.theme} /> : null}
			<Captions scenes={p.scenes} theme={p.theme} />
			{hookOnTop && p.hook ? (
				look === 'cinema' ? <CinemaHook text={p.hook.text} end={p.hook.end} theme={p.theme} /> : <Hook text={p.hook.text} end={p.hook.end} theme={p.theme} />
			) : null}
			{p.endcard ? <EndCard text={p.endcard.text} start={p.endcard.start} theme={p.theme} /> : null}
			{p.theme.progress_bar ? <ProgressBar theme={p.theme} /> : null}
			<Watermark handle={p.handle} logo={p.logo} theme={p.theme} />
			{p.voice ? <Audio src={staticFile(p.voice)} /> : null}
			{p.music ? (
				<Audio
					src={staticFile(p.music.src)}
					loop
					volume={(f) =>
						p.music!.volume *
						interpolate(f, [0, fps * 0.8, durationInFrames - fps * 1.5, durationInFrames], [0, 1, 1, 0], clamp)
					}
				/>
			) : null}
		</AbsoluteFill>
	);
};
