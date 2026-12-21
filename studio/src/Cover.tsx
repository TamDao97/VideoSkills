import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {CartoonScene} from './cartoon/CartoonScene';
import {ExplainScene} from './explain/ExplainScene';
import {useFont} from './fonts';
import {MotionBg} from './parts/Background';
import {Grain, PaperBg} from './parts/Looks';
import type {ShortProps} from './types';
import {onColor, stroke, withAlpha} from './util';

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
	const explain = cs?.layout === 'explain';
	const cartoon = cs?.layout === 'cartoon' || explain;
	const look = p.theme.look ?? 'default';
	if (look === 'paper') {
		const ink = p.theme.text;
		const s2 = Math.min(130, size);
		return (
			<AbsoluteFill>
				<PaperBg theme={p.theme} />
				{p.cover?.image ? (
					<div style={{position: 'absolute', top: '8%', left: '50%', width: 760, height: 820, padding: '18px 18px 24px', background: '#FBF8F1', boxShadow: '0 18px 40px rgba(60,40,20,0.35)', transform: 'translateX(-50%) rotate(-2deg)'}}>
						<Img src={staticFile(p.cover.image)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'sepia(0.18)'}} />
						<div style={{position: 'absolute', top: -26, left: '50%', width: 220, height: 54, background: 'rgba(236,224,196,0.85)', transform: 'translateX(-50%) rotate(3deg)'}} />
					</div>
				) : null}
				<div style={{position: 'absolute', top: p.cover?.image ? '57%' : '35%', width: '100%', padding: '0 7%', textAlign: 'center', fontFamily: font.family, fontWeight: font.heavy, fontSize: s2, lineHeight: 1.25, color: ink}}>
					{lines.map((l, i) => (
						<div key={i} style={{margin: '6px 0'}}>
							<span style={i === hi ? {backgroundImage: `linear-gradient(100deg, ${withAlpha(p.theme.primary, 0)} 0%, ${withAlpha(p.theme.primary, 0.9)} 3%, ${withAlpha(p.theme.primary, 0.8)} 96%, ${withAlpha(p.theme.primary, 0)} 100%)`, backgroundRepeat: 'no-repeat', backgroundSize: '100% 55%', backgroundPosition: '0 88%', padding: '0 10px'} : {}}>{l}</span>
						</div>
					))}
				</div>
				{p.handle ? <div style={{position: 'absolute', bottom: '6%', width: '100%', textAlign: 'center', fontFamily: font.family, fontWeight: font.bold, fontSize: 40, letterSpacing: 2, color: withAlpha(ink, 0.6)}}>— {p.handle} —</div> : null}
			</AbsoluteFill>
		);
	}
	if (look === 'cinema') {
		const shadow = '0 6px 30px rgba(0,0,0,0.9), 0 0 4px rgba(0,0,0,0.8)';
		return (
			<AbsoluteFill style={{backgroundColor: p.theme.background}}>
				{p.cover?.image ? <Img src={staticFile(p.cover.image)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : <MotionBg theme={p.theme} t={2} />}
				<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.6) 38%, rgba(0,0,0,0.6) 64%, rgba(0,0,0,0.25) 100%)'}} />
				<Grain opacity={0.1} />
				<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: '0 7%'}}>
					<div style={{width: 160, height: 4, background: p.theme.primary, marginBottom: 34}} />
					<div style={{textAlign: 'center', fontFamily: font.family, fontWeight: font.heavy, fontSize: size, lineHeight: 1.16}}>
						{lines.map((l, i) => (
							<div key={i} style={{color: i === hi ? p.theme.primary : p.theme.text, textShadow: shadow}}>{l}</div>
						))}
					</div>
					<div style={{width: 160, height: 4, background: p.theme.primary, marginTop: 38}} />
				</AbsoluteFill>
				{p.handle ? <div style={{position: 'absolute', bottom: '13%', width: '100%', textAlign: 'center', fontFamily: font.family, fontWeight: font.bold, fontSize: 40, letterSpacing: 2, color: 'rgba(255,255,255,0.8)', textShadow: shadow}}>{p.handle}</div> : null}
			</AbsoluteFill>
		);
	}
	return (
		<AbsoluteFill style={{backgroundColor: p.theme.background}}>
			{explain && cs ? (
				<ExplainScene scene={cs} theme={p.theme} atFrame={Math.round((p.cover?.at ?? (cs.end - cs.start) * 0.6) * p.fps)} />
			) : cartoon && cs ? (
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
