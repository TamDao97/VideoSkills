import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {CartoonScene} from './cartoon/CartoonScene';
import {useFont} from './fonts';
import {MotionBg} from './parts/Background';
import type {ShortProps} from './types';
import {onColor, stroke} from './util';

/** Ảnh bìa 9:16: ảnh của video + tiêu đề chữ lớn ở vùng giữa (vùng an toàn khi hiện trên lưới kênh). */
export const Cover: React.FC<ShortProps> = (p) => {
	const font = useFont(p.theme.font);
	const title = p.cover?.title || p.hook?.text || '';
	const plain = title.replace(/\|/g, ' ');
	// tách tiêu đề thành 1–3 dòng có độ dài gần bằng nhau; dòng cuối tô màu nhấn
	const words = plain.split(/\s+/).filter(Boolean);
	const nLines = plain.length > 30 ? 3 : plain.length > 12 ? 2 : 1;
	const target = plain.length / nLines;
	const lines: string[] = [];
	let cur = '';
	for (const w of words) {
		const next = cur ? `${cur} ${w}` : w;
		if (cur && next.length > target * 1.15 && lines.length < nLines - 1) {
			lines.push(cur);
			cur = w;
		} else {
			cur = next;
		}
	}
	if (cur) {
		lines.push(cur);
	}
	// kịch bản có thể tự ngắt dòng bằng dấu |
	if (title.includes('|')) {
		lines.splice(0, lines.length, ...title.split('|').map((l) => l.trim()).filter(Boolean));
	}
	const longest = Math.max(...lines.map((l) => l.length), 1);
	const size = Math.min(150, Math.floor(880 / (0.62 * longest)));
	const hi = lines.length > 1 ? lines.length - 1 : 0;
	const cs = p.cover?.scene != null ? p.scenes[p.cover.scene] : undefined;
	const cartoon = cs?.layout === 'cartoon';
	return (
		<AbsoluteFill style={{backgroundColor: p.theme.background}}>
			{cartoon && cs ? (
				<CartoonScene
					scene={{...cs, iris_in: false, iris_out: false, camera: undefined, speaker: null}}
					theme={p.theme}
					characters={p.characters ?? {}}
					atFrame={Math.round((p.cover?.at ?? Math.min(2.2, (cs.end - cs.start) * 0.6)) * p.fps)}
				/>
			) : p.cover?.image ? (
				<Img src={staticFile(p.cover.image)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
			) : (
				<MotionBg theme={p.theme} t={2} />
			)}
			<AbsoluteFill
				style={{
					background: cartoon
						? 'linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.25) 30%, rgba(0,0,0,0) 42%)'
						: 'linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.55) 40%, rgba(0,0,0,0.55) 62%, rgba(0,0,0,0.2) 100%)',
				}}
			/>
			<AbsoluteFill style={{justifyContent: cartoon ? 'flex-start' : 'center', alignItems: 'center', padding: cartoon ? '10% 6% 0' : '0 6%'}}>
				<div style={{textAlign: 'center', fontFamily: font.family, fontWeight: font.heavy, fontSize: size, lineHeight: 1.22}}>
					{lines.map((l, i) => (
						<div key={i} style={{margin: '10px 0'}}>
							<span
								style={
									i === hi
										? {background: p.theme.primary, color: onColor(p.theme.primary), padding: '2px 22px', borderRadius: 20, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone'}
										: {color: p.theme.text, ...stroke(size * 0.12)}
								}
							>
								{l}
							</span>
						</div>
					))}
				</div>
			</AbsoluteFill>
			{p.handle ? (
				<div style={{position: 'absolute', bottom: '13%', width: '100%', textAlign: 'center', fontFamily: font.family, fontWeight: font.bold, fontSize: 44, color: 'rgba(255,255,255,0.85)', textShadow: '0 2px 10px rgba(0,0,0,0.8)'}}>
					{p.handle}
				</div>
			) : null}
		</AbsoluteFill>
	);
};
