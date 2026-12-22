// Cảnh "explain" (định dạng khoa-hoc): một thế giới 2D cắt ngang, máy quay lướt liền mạch giữa các cảnh,
// hình minh họa riêng của từng tập (scene.art) diễn theo mốc lời đọc (scene.beats), nhãn lớn phía trên.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp01, easeInOut, easeOutBack, lerp} from '../cartoon/draw';
import {useFont} from '../fonts';
import type {Scene, Theme} from '../types';
import {ChimDienArt, TANK_HOLE, type ArtProps} from './ChimDien';
import {Backdrop, Ground, INK, type CamPos} from './World';
import {ChopSamArt} from './ChopSam';
import {MayBayArt} from './MayBay';
import {PhaoHoaArt} from './PhaoHoa';
import {TinhDienArt} from './TinhDien';
import {TruCauArt} from './TruCau';
import {ThangMayArt} from './ThangMay';
import {NuocTangArt} from './NuocTang';
import {TauNoiArt} from './TauNoi';
import {DaoHamArt} from './DaoHam';
import {NoiComArt} from './NoiCom';
import {ViSongArt} from './ViSong';
import {BonCauArt} from './BonCau';
import {TuLanhArt} from './TuLanh';
import {DaNoiArt} from './DaNoi';
import {NgonTayArt} from './NgonTay';
import {TacKeArt} from './TacKe';
import {MeoRoiArt} from './MeoRoi';
import {MuoiDotArt} from './MuoiDot';
import {CatHanhArt} from './CatHanh';
import {GiongNoiArt} from './GiongNoi';
import {NapCongArt} from './NapCong';
import {BienManArt} from './BienMan';

type Art = {View: React.FC<ArtProps>; hole?: {x: number; y: number; w: number; h: number}; under?: string[]};
/** Mỗi tập đăng ký hình của mình ở đây. under = các shot vẽ dưới lòng đất (vẽ đè lên lớp đất). */
const ARTS: Record<string, Art> = {
	'tru-cau': {View: TruCauArt},
	'thang-may': {View: ThangMayArt},
	'nuoc-tang': {View: NuocTangArt},
	'tau-noi': {View: TauNoiArt},
	'dao-ham': {View: DaoHamArt},
	'noi-com': {View: NoiComArt},
	'vi-song': {View: ViSongArt},
	'bon-cau': {View: BonCauArt},
	'tu-lanh': {View: TuLanhArt},
	'da-noi': {View: DaNoiArt},
	'ngon-tay': {View: NgonTayArt},
	'tac-ke': {View: TacKeArt},
	'meo-roi': {View: MeoRoiArt},
	'muoi-dot': {View: MuoiDotArt},
	'cat-hanh': {View: CatHanhArt},
	'giong-noi': {View: GiongNoiArt},
	'nap-cong': {View: NapCongArt},
	'bien-man': {View: BienManArt},
	'may-bay-set': {View: MayBayArt},
	'phao-hoa': {View: PhaoHoaArt},
	'chop-sam': {View: ChopSamArt},
	'tinh-dien': {View: TinhDienArt},
	'chim-dien': {View: ChimDienArt, hole: TANK_HOLE, under: ['xuong-dat', 'nuoc', 'chenh-lech']},
};

const TONES: Record<string, [string, string]> = {
	info: ['#16243A', '#FFFFFF'],
	bad: ['#E0243E', '#FFFFFF'],
	good: ['#1FA85A', '#FFFFFF'],
	ask: ['#FFD23F', '#16243A'],
};

export const ExplainScene: React.FC<{scene: Scene; theme: Theme; atFrame?: number}> = ({scene, theme, atFrame}) => {
	const current = useCurrentFrame();
	const frame = atFrame ?? current;
	const {fps} = useVideoConfig();
	const font = useFont(theme.font);
	const tau = frame / fps;
	const t = scene.start + tau;
	const dur = scene.end - scene.start;
	const uid = `e${scene.index}`;
	const art = ARTS[scene.art ?? ''] ?? ARTS['chim-dien'];
	const shot = scene.shot ?? '';

	// máy quay: từ vị trí cuối cảnh trước → vị trí cảnh này, rồi trôi rất nhẹ tới cam_to
	const cam = scene.cam ?? [540, 960, 1];
	const to = scene.cam_to ?? [cam[0], cam[1], cam[2] * 1.035];
	const from = scene.cam_from ?? cam;
	const move = scene.cam_dur ?? 0.8;
	const k = atFrame !== undefined ? 1 : easeInOut(tau / move);
	const drift = easeInOut(clamp01((tau - move * 0.6) / Math.max(0.5, dur - move * 0.6)));
	const tgt = [0, 1, 2].map((i) => lerp(cam[i], to[i], drift));
	const c: CamPos = {x: lerp(from[0], tgt[0], k), y: lerp(from[1], tgt[1], k), z: Math.exp(lerp(Math.log(from[2]), Math.log(tgt[2]), k))};
	const beats = (scene.beats ?? {}) as Record<string, number>;
	const shakeAt = beats.rung;
	const sh = shakeAt !== undefined && tau > shakeAt ? Math.max(0, 1 - (tau - shakeAt) / 0.5) : 0;
	const tx = 540 + Math.sin(t * 80) * 14 * sh;
	const ty = 960 + Math.cos(t * 67) * 10 * sh;

	const props: ArtProps = {shot, tau, t, dur, b: (n) => beats[n] ?? 1e6, family: font.family, uid};
	const under = art.under?.includes(shot);
	const [bg, fg] = TONES[scene.tone ?? 'info'] ?? TONES.info;
	const he = tau - (beats.nhan ?? 0.1);
	const head = scene.heading ?? '';
	const hs = Math.min(78, Math.floor(1270 / Math.max(10, head.length)));
	return (
		<AbsoluteFill style={{backgroundColor: '#A9DDF8'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
				<g transform={`translate(${tx},${ty}) scale(${c.z}) translate(${-c.x},${-c.y})`}>
					<Backdrop t={t} cam={c} uid={uid} />
					{under ? (
						<>
							<Ground t={t} uid={uid} clear={art.hole} />
							<art.View {...props} />
						</>
					) : (
						<>
							<Ground t={t} uid={uid} />
							<art.View {...props} />
						</>
					)}
				</g>
			</svg>
			{head && atFrame === undefined && he > 0 ? (
				<AbsoluteFill style={{alignItems: 'center'}}>
					<div
						style={{
							position: 'absolute',
							top: 205,
							transform: `translateY(-50%) scale(${easeOutBack(clamp01(he / 0.3))})`,
							background: bg,
							color: fg,
							border: `7px solid ${bg === INK ? '#FFFFFF' : INK}`,
							borderRadius: 28,
							padding: '14px 36px',
							fontFamily: font.family,
							fontWeight: font.heavy,
							fontSize: hs,
							lineHeight: 1.15,
							whiteSpace: 'nowrap',
							boxShadow: '0 10px 0 rgba(22,36,58,0.28)',
						}}
					>
						{head}
					</div>
				</AbsoluteFill>
			) : null}
			{scene.board && tau > (beats.bang_chu ?? 0.2) ? (
				<AbsoluteFill style={{alignItems: 'center'}}>
					<div
						style={{
							position: 'absolute',
							top: 1290,
							transform: `translateY(-50%) scale(${easeOutBack(clamp01((tau - (beats.bang_chu ?? 0.2)) / 0.3)) * (1 + 0.02 * Math.sin(t * 6))})`,
							background: '#FFFFFF',
							color: INK,
							border: `7px solid ${INK}`,
							borderRadius: 28,
							padding: '14px 34px',
							fontFamily: font.family,
							fontWeight: font.heavy,
							fontSize: 58,
							whiteSpace: 'nowrap',
							boxShadow: '0 10px 0 rgba(22,36,58,0.28)',
						}}
					>
						{scene.board}
					</div>
				</AbsoluteFill>
			) : null}
		</AbsoluteFill>
	);
};
