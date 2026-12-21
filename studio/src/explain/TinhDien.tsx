// Tập "Vì sao chạm tay nắm cửa bị giật?" — tĩnh điện
import React from 'react';
import {clamp01, easeInOut, easeOut, lerp, rnd} from '../cartoon/draw';
import type {ArtProps} from './ChimDien';
import {BODY, Boom, Cross, cyc, El, fade, Full, Pill, pop, Quest, Tick, Txt} from './Kit';
import {Bolt, Flow, G, INK, Person, type Pt} from './World';

const SWEATER = '#E8654A';
const KNOB: Pt = [776, 940];

/** Căn phòng cắt ngang: tường, cửa sổ, sàn gỗ (bên dưới vẫn là lòng đất) */
const Room: React.FC<{t: number; sky?: 'lanh' | 'mua' | 'hanh'; door?: boolean; face?: number; rug?: boolean; rugX?: number; win?: boolean}> = ({t, sky = 'lanh', door = true, face = 0, rug = true, rugX = 0, win = true}) => {
	const glass = sky === 'mua' ? ['#7E93A8', '#A9B9C6'] : sky === 'hanh' ? ['#8FD0F7', '#E8F6FF'] : ['#B5CBDD', '#E6EEF5'];
	return (
		<g>
			<rect x={-2000} y={-1500} width={5200} height={1500 + G - 2} fill="#F8E4C4" />
			{Array.from({length: 26}, (_, i) => (
				<rect key={i} x={-1500 + i * 160} y={-1500} width={80} height={1500 + G - 2} fill="#F3DAB4" />
			))}
			<rect x={-2000} y={G - 60} width={5200} height={58} fill="#FFF6E6" stroke={INK} strokeWidth={5} />
			{win ? (
				<g>
					<rect x={70} y={430} width={310} height={370} rx={10} fill="#FFFFFF" stroke={INK} strokeWidth={8} />
					<rect x={96} y={456} width={258} height={318} fill={glass[1]} stroke={INK} strokeWidth={5} />
					<rect x={98} y={458} width={254} height={160} fill={glass[0]} />
					{sky === 'hanh' ? <circle cx={290} cy={520} r={34} fill="#FFD95A" /> : null}
					{sky !== 'mua' ? (
						<g stroke="#6B4A35" strokeWidth={9} strokeLinecap="round" fill="none">
							<path d="M 190,772 L 194,640 L 160,580 M 194,650 L 232,590 M 176,610 L 150,612 M 214,616 L 240,624" />
						</g>
					) : (
						Array.from({length: 16}, (_, i) => {
							const p = cyc(t * 1.3 + rnd(i));
							return <path key={i} d={`M ${106 + rnd(i * 3) * 236},${462 + p * 270} l -6,34`} stroke="#FFFFFF" strokeWidth={4} opacity={0.75} strokeLinecap="round" />;
						})
					)}
					{sky === 'lanh'
						? Array.from({length: 9}, (_, i) => {
								const p = cyc(t * 0.22 + rnd(i));
								return <circle key={i} cx={110 + rnd(i * 3) * 226 + 10 * Math.sin(t + i)} cy={466 + p * 296} r={5} fill="#FFF" />;
							})
						: null}
					<path d="M 225,456 L 225,774 M 96,618 L 354,618" stroke={INK} strokeWidth={13} />
					<path d="M 225,456 L 225,774 M 96,618 L 354,618" stroke="#FFF" strokeWidth={6} />
					<rect x={52} y={794} width={346} height={24} rx={6} fill="#FFF" stroke={INK} strokeWidth={7} />
				</g>
			) : null}
			{door ? (
				<g>
					<rect x={712} y={560} width={324} height={G - 560} fill="#7A4A2A" stroke={INK} strokeWidth={8} />
					<rect x={736} y={584} width={276} height={G - 586} fill="#B9743F" stroke={INK} strokeWidth={6} />
					{[620, 900].map((y, i) => (
						<rect key={y} x={face > 0 ? 830 : 826} y={y} width={150} height={i ? 290 : 230} rx={8} fill="#A86534" stroke={INK} strokeOpacity={0.6} strokeWidth={5} />
					))}
					{face > 0 ? (
						<g transform={`translate(892,740) scale(${pop(face)})`}>
							{[-40, 40].map((x) => (
								<g key={x}>
									<ellipse cx={x} cy={0} rx={23} ry={27} fill="#FFF" stroke={INK} strokeWidth={6} />
									<circle cx={x - 10} cy={5} r={9} fill={INK} />
									<path d={x < 0 ? `M ${x - 28},-36 L ${x + 22},-22` : `M ${x + 28},-36 L ${x - 22},-22`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
								</g>
							))}
							<path d="M -48,54 Q 6,92 52,38" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
						</g>
					) : null}
					<rect x={KNOB[0] - 20} y={KNOB[1] - 46} width={40} height={112} rx={14} fill="#D9DEE5" stroke={INK} strokeWidth={6} />
					<circle cx={KNOB[0]} cy={KNOB[1]} r={27} fill="#F2C14A" stroke={INK} strokeWidth={7} />
					<circle cx={KNOB[0] - 8} cy={KNOB[1] - 9} r={7} fill="#FFF" opacity={0.85} />
					<circle cx={KNOB[0]} cy={KNOB[1] + 46} r={6} fill={INK} />
				</g>
			) : null}
			<rect x={-2000} y={G - 4} width={5200} height={46} fill="#C58A55" stroke={INK} strokeWidth={7} />
			{Array.from({length: 30}, (_, i) => (
				<path key={i} d={`M ${-1500 + i * 160 + (i % 2) * 40},${G + 2} l 0,34`} stroke={INK} strokeOpacity={0.45} strokeWidth={5} />
			))}
			{rug ? (
				<g transform={`translate(${rugX},0)`}>
					<rect x={90} y={G - 24} width={590} height={26} rx={12} fill="#B8324A" stroke={INK} strokeWidth={6} />
					{Array.from({length: 9}, (_, i) => (
						<path key={i} d={`M ${130 + i * 62},${G - 11} l 14,-8 l 14,8 l -14,8 Z`} fill="#FFD23F" />
					))}
				</g>
			) : null}
		</g>
	);
};

const FX = 565; // chỗ người đứng
const reach: Pt = [(KNOB[0] - 22 - FX) / 1.6, (KNOB[1] - (G - 26)) / 1.6];

/** Cận cảnh: bàn tay chỉ từ bên trái + tay nắm cửa bên phải */
const Hand: React.FC<{dx: number}> = ({dx}) => (
	<g transform={`translate(${dx},0)`} strokeLinejoin="round">
		<path d="M -1200,690 L -150,690 L -150,1010 L -1200,1010 Z" fill={SWEATER} stroke={INK} strokeWidth={14} />
		<path d="M -190,670 L -120,670 Q -100,670 -100,690 L -100,1010 Q -100,1030 -120,1030 L -190,1030 Z" fill="#F08A70" stroke={INK} strokeWidth={14} />
		<path d="M -104,700 Q 30,650 150,706 L 392,722 Q 470,730 470,790 Q 470,850 392,856 L 196,862 Q 220,1010 60,1010 L -104,1004 Z" fill="#F5C79B" stroke={INK} strokeWidth={14} />
		<path d="M 60,866 Q 150,850 196,862 M 40,930 Q 130,910 200,920" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" opacity={0.7} />
		<path d="M 396,742 Q 456,748 454,786 Q 430,796 394,786 Z" fill="#FFE3CB" stroke={INK} strokeWidth={8} />
	</g>
);
const BigKnob: React.FC<{uid: string}> = ({uid}) => (
	<g>
		<defs>
			<radialGradient id={`${uid}kn`} cx="38%" cy="32%" r="75%">
				<stop offset="0" stopColor="#FFF3C9" />
				<stop offset="0.45" stopColor="#F2C14A" />
				<stop offset="1" stopColor="#B07A16" />
			</radialGradient>
		</defs>
		<rect x={1010} y={-1500} width={2000} height={5000} fill="#B9743F" stroke={INK} strokeWidth={14} />
		<rect x={968} y={560} width={60} height={470} rx={26} fill="#D9DEE5" stroke={INK} strokeWidth={14} />
		<rect x={900} y={740} width={90} height={100} fill="#C8962B" stroke={INK} strokeWidth={14} />
		<ellipse cx={810} cy={790} rx={128} ry={168} fill={`url(#${uid}kn)`} stroke={INK} strokeWidth={14} />
		<path d="M 740,700 Q 760,660 800,654" stroke="#FFF" strokeWidth={18} strokeLinecap="round" fill="none" opacity={0.9} />
	</g>
);

export const TinhDienArt: React.FC<ArtProps> = ({shot, tau, t, dur, b, family, uid}) => {
	const e = (n: string) => tau - b(n);
	switch (shot) {
		case 'mo-dau': {
			const r = easeInOut(clamp01((tau + 0.1) / 0.55));
			const z = e('tach');
			const hit = z > 0;
			const back = hit ? easeOut(clamp01(z / 0.25)) * 46 : 0;
			const h: Pt = hit ? [lerp(reach[0], 84, clamp01(z / 0.15)), lerp(reach[1], -226, clamp01(z / 0.15))] : [lerp(78, reach[0], r), lerp(-120, reach[1], r)];
			return (
				<g>
					<Room t={t} />
					<Person x={FX - back} y={G - 26 - (hit ? 60 * Math.sin(Math.PI * clamp01(z / 0.4)) : 0)} s={1.6} t={t} bare shirt={SWEATER} mood={hit ? 'scared' : 'ok'} spike={hit ? 1 : 0} look={[0.7, hit ? 0.2 : 0]} handR={h} handL={hit ? [-88, -216] : [-72, -112]} />
					{hit && z < 0.75 ? (
						<g>
							<circle cx={KNOB[0] - 40} cy={KNOB[1]} r={74 + 14 * Math.sin(t * 40)} fill="#FFF6C2" opacity={0.8} />
							<Bolt pts={[[KNOB[0] - 20, KNOB[1]], [KNOB[0] - 108, KNOB[1] - 26]]} t={t} w={8} amp={22} />
							<Bolt pts={[[KNOB[0] - 20, KNOB[1]], [KNOB[0] - 80, KNOB[1] - 80]]} t={t} w={4} amp={16} seed={3} />
						</g>
					) : null}
					<Boom x={866} y={752} text="TÁCH!" fs={60} family={family} e={z} />
				</g>
			);
		}
		case 'doan-ro':
		case 'sai': {
			const w = shot === 'doan-ro' ? e('ro') : 1;
			const cut = shot === 'sai' ? tau - 0.15 : -1;
			const you = e('ban');
			const wire = `M ${KNOB[0]},${KNOB[1] + 40} C ${KNOB[0] - 10},1080 900,1060 910,1160 S 700,1200 690,${G - 70}`;
			return (
				<g>
					<Room t={t} />
					{w > 0 && cut < 0.9 ? (
						<g fill="none" strokeLinecap="round" opacity={cut > 0.5 ? 1 - (cut - 0.5) / 0.4 : 1}>
							<path d={wire} stroke={INK} strokeWidth={22} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp01(w / 0.45)} />
							<path d={wire} stroke="#F0314A" strokeWidth={11} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp01(w / 0.45)} />
							{w > 0.4 && cut < 0 ? <Bolt pts={[[KNOB[0] - 46, KNOB[1] - 50], [KNOB[0] - 14, KNOB[1] - 8]]} t={t} w={5} amp={12} /> : null}
						</g>
					) : null}
					<Person x={FX - 130} y={G - 26} s={1.6} t={t} bare shirt={SWEATER} mood={you > 0 ? 'wow' : 'think'} look={[you > 0 ? 0 : 0.8, you > 0 ? -0.7 : 0.2]} handR={you > 0 ? [80, -190] : [44, -206]} handL={you > 0 ? [-80, -190] : [-72, -112]} />
					{shot === 'doan-ro' ? <Quest x={790} y={770} s={0.8} e={w - 0.3} t={t} family={family} n={2} /> : null}
					{shot === 'sai' ? <Cross x={870} y={1080} s={1.3} e={you > 0 ? -1 : tau - 0.05} /> : null}
					{you > 0 ? (
						<g transform={`translate(${FX - 130},${560 + 16 * Math.sin(t * 8)}) scale(${pop(you)})`}>
							<path d="M -38,-150 L 38,-150 L 38,-40 L 86,-40 L 0,66 L -86,-40 L -38,-40 Z" fill="#F0314A" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
						</g>
					) : null}
				</g>
			);
		}
		case 'tham': {
			const sw = 70 * Math.sin(t * 4.2);
			const start = Math.min(b('keo'), 1.4);
			return (
				<g>
					<Full uid={uid} a="#FBEBD0" b="#EFCF9F" y0={200} y1={1150} />
					{/* thảm */}
					<rect x={-2000} y={1090} width={5200} height={3200} fill="#8E2238" />
					{Array.from({length: 70}, (_, i) => {
						const x = -420 + i * 28;
						const near = Math.abs(x - 540 - sw) < 440;
						const lean = near ? Math.cos(t * 4.2) * 26 : 0;
						const h = near ? 170 + rnd(i) * 26 : 210 + rnd(i) * 40;
						return <path key={i} d={`M ${x},1130 Q ${x + lean * 0.3},${1130 - h * 0.5} ${x + lean},${1130 - h}`} fill="none" stroke={['#D2405C', '#B8324A', '#E35C74'][i % 3]} strokeWidth={22} strokeLinecap="round" />;
					})}
					<rect x={-2000} y={1110} width={5200} height={60} fill="#6F1A2C" opacity={0.5} />
					{/* chân + dép */}
					<g transform={`translate(${sw},0)`}>
						<path d="M 250,-900 L 250,640 Q 230,810 320,820 L 800,820 Q 880,810 850,740 Q 800,670 640,650 Q 500,630 470,520 L 470,-900 Z" fill="#F5C79B" stroke={INK} strokeWidth={14} strokeLinejoin="round" />
						<path d="M 232,-900 L 232,330 L 488,330 L 488,-900 Z" fill="#3A5C86" stroke={INK} strokeWidth={14} />
						<path d="M 820,720 Q 836,730 840,752" stroke={INK} strokeWidth={10} strokeLinecap="round" fill="none" />
						<path d="M 480,822 Q 500,600 640,612 Q 740,630 770,822 Z" fill="#2F7FD1" stroke={INK} strokeWidth={14} strokeLinejoin="round" />
						<rect x={196} y={806} width={712} height={92} rx={40} fill="#1F5E9E" stroke={INK} strokeWidth={14} />
						<path d="M 240,872 L 864,872" stroke="#4FA0E8" strokeWidth={10} strokeLinecap="round" strokeDasharray="30 26" />
					</g>
					{/* hạt điện nhảy từ thảm lên đế dép */}
					{Array.from({length: 11}, (_, i) => {
						const t0 = start + i * 0.17;
						const p = easeInOut(clamp01((tau - t0) / 0.4));
						const x0 = 190 + ((i * 5) % 11) * 70;
						const x1 = 258 + i * 58 + sw;
						return <El key={i} x={lerp(x0, x1, p)} y={lerp(985 + (i % 2) * 26, 850, p) - 60 * Math.sin(Math.PI * p)} r={26} t={t} seed={i} mood={p > 0 && p < 1 ? 'hoang' : 'vui'} />;
					})}
				</g>
			);
		}
		case 'day-nguoi':
		case 'nghin-von': {
			const meter = shot === 'nghin-von';
			const px = meter ? 285 : 400;
			const s = meter ? 2 : 2.35;
			const k = meter ? 1 : clamp01((tau + 0.2) / Math.max(1.5, b('pin') - 0.1));
			const step = meter ? 0 : Math.abs(Math.sin(t * 5)) * 16;
			const n = Math.round(k * BODY.length);
			const m = e('nghin');
			const needle = meter ? lerp(-88, 74, easeInOut(clamp01((m + 0.5) / 0.9))) + (m > 0.4 ? 4 * Math.sin(t * 34) : 0) : -88;
			return (
				<g>
					<Room t={t} door={false} win={!meter} rugX={meter ? -120 : 0} />
					<Person x={px} y={G - 26 - step} s={s} t={t} bare shirt={SWEATER} mood={meter && m > 0 ? 'wow' : 'happy'} spike={k * 0.7} look={[meter ? 0.8 : 0.2, 0]} handR={[78, -126 + (meter ? 0 : 14 * Math.sin(t * 5))]} handL={[-78, -126 - (meter ? 0 : 14 * Math.sin(t * 5))]} />
					{BODY.slice(0, n).map((p, i) => (
						<El key={i} x={px + p[0] * s + 3 * Math.sin(t * 9 + i)} y={G - 26 - step + p[1] * s + 3 * Math.cos(t * 8 + i * 2)} r={17} t={t} seed={i} />
					))}
					{meter ? (
						<g transform="translate(740,800)">
							<path d="M -260,40 A 260,260 0 0 1 260,40 L 260,110 Q 260,130 240,130 L -240,130 Q -260,130 -260,110 Z" fill="#FFFFFF" stroke={INK} strokeWidth={14} strokeLinejoin="round" />
							{[['#5CCB7F', -180, -120], ['#FFD23F', -120, -60], ['#F0314A', -60, 0]].map(([c, a0, a1]) => {
								const P = (a: number) => `${Math.cos((a * Math.PI) / 180) * 205},${40 + Math.sin((a * Math.PI) / 180) * 205}`;
								return <path key={String(c)} d={`M ${P(Number(a0))} A 205,205 0 0 1 ${P(Number(a1))}`} fill="none" stroke={String(c)} strokeWidth={46} />;
							})}
							<g transform={`translate(0,40) rotate(${needle})`}>
								<path d="M -11,0 L 0,-190 L 11,0 Z" fill={INK} />
							</g>
							<circle cx={0} cy={40} r={24} fill={INK} />
							<Txt x={0} y={98} fs={48} family={family} fill={INK} stroke="#FFF">
								VÔN
							</Txt>
							<Boom x={-10} y={250} text="HÀNG NGHÌN!" fs={50} family={family} e={m} rot={-3} />
						</g>
					) : (
						<g transform="translate(850,820)">
							<rect x={-44} y={-262} width={88} height={40} rx={12} fill="#8996A6" stroke={INK} strokeWidth={11} />
							<rect x={-100} y={-230} width={200} height={460} rx={34} fill="#24384F" stroke={INK} strokeWidth={13} />
							{Array.from({length: 6}, (_, i) => (
								<rect key={i} x={-78} y={148 - i * 70} width={156} height={56} rx={12} fill={k * 6 > i + 0.3 ? (i < 2 ? '#FF9F1C' : '#FFD93B') : '#3A5370'} />
							))}
						</g>
					)}
				</g>
			);
		}
		case 'tia-set': {
			const z = e('nhay');
			const c = e('tach');
			const dx = lerp(-190, 40, easeInOut(clamp01((tau + 0.1) / Math.max(0.6, b('nhay')))));
			const tip: Pt = [468 + dx, 790];
			return (
				<g>
					<Full uid={uid} a="#F8E4C4" b="#E9C48F" y0={300} y1={1500} />
					<BigKnob uid={uid} />
					<Hand dx={dx} />
					{c > -0.05 && c < 0.8 ? <circle cx={(tip[0] + 684) / 2} cy={790} r={170 + 22 * Math.sin(t * 40)} fill="#FFF6C2" opacity={0.75} /> : null}
					{z > 0.05 ? (
						<g>
							<Bolt pts={[tip, [684, 780]]} t={t * 0.6} w={13} amp={46} />
							<Bolt pts={[tip, [690, 730]]} t={t * 0.6} w={6} amp={40} seed={5} />
						</g>
					) : null}
					{Array.from({length: 10}, (_, i) => {
						const p = easeInOut(clamp01((z - i * 0.07) / 0.35));
						const x0 = 396 + dx - (i % 5) * 62;
						const y0 = 764 + (i % 2) * 52;
						return <El key={i} x={lerp(x0, 770 + (i % 4) * 34, p)} y={lerp(y0, 700 + i * 19, p) - 90 * Math.sin(Math.PI * p)} r={24} t={t} seed={i} mood={p > 0 && p < 1 ? 'hoang' : 'vui'} />;
					})}
					<Boom x={570} y={480} text="TÁCH!" fs={96} family={family} e={c} />
				</g>
			);
		}
		case 'it-hat': {
			const q = e('qua');
			const p = cyc(tau / 1.5);
			const dy = lerp(395, 905, p * p);
			return (
				<g>
					<Full uid={uid} a="#BFE5FA" b="#EAF7FD" y0={0} y1={1240} />
					<rect x={-2000} y={G - 4} width={5200} height={3000} fill="#6B4430" />
					<rect x={-2000} y={G - 4} width={5200} height={34} fill="#57B368" stroke={INK} strokeWidth={7} />
					{/* trái: rất cao, nhưng chỉ một giọt */}
					<path d={`M -1500,360 L 190,360 Q 236,362 232,400 L 190,470 L 168,${G - 2} L -1500,${G - 2} Z`} fill="#A9785A" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
					<path d="M -1500,360 L 190,360 Q 236,362 232,392 L -1500,392 Z" fill="#57B368" stroke={INK} strokeWidth={8} />
					<path d={`M 340,${dy - 34} q 30,40 0,58 q -30,-18 0,-58 Z`} fill="#FFD93B" stroke={INK} strokeWidth={6} />
					<Person x={340} y={G - 4} s={1} t={t} bare shirt={SWEATER} mood="happy" look={[0, -0.6]} handL={[-72, -112]} handR={[72, -112]} />
					{p < 0.25 && tau > 1.4 ? <path d="M 318,888 l -24,-26 M 362,888 l 24,-26 M 340,880 l 0,-34" stroke="#FFB800" strokeWidth={9} strokeLinecap="round" opacity={1 - p * 4} /> : null}
					{/* phải: thấp hơn nhưng cả một dòng thác */}
					<g>
						<path d={`M 2400,690 L 930,690 L 900,${G - 2} L 2400,${G - 2} Z`} fill="#A9785A" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
						<path d={`M 2400,680 L 860,680 Q 640,690 640,900 L 630,${G + 4} L 930,${G + 4} L 936,800 L 2400,790 Z`} fill="#FFC928" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
						{Array.from({length: 14}, (_, i) => {
							const u = cyc(t * 1.6 + rnd(i));
							return <path key={i} d={`M ${665 + rnd(i * 3) * 240},${800 + u * 380} l 0,56`} stroke="#FFF1A8" strokeWidth={12} strokeLinecap="round" opacity={0.9 * Math.sin(Math.PI * u)} />;
						})}
						{Array.from({length: 8}, (_, i) => (
							<circle key={i} cx={620 + i * 46} cy={G - 6 + 8 * Math.sin(t * 9 + i * 2)} r={34} fill="#FFF6D6" stroke={INK} strokeWidth={6} />
						))}
					</g>
					<path d="M 540,330 L 540,1230" stroke={INK} strokeWidth={10} strokeDasharray="26 22" strokeLinecap="round" />
					<Pill x={290} y={1268} text="TĨNH ĐIỆN" fs={42} family={family} e={tau - 0.2} bg="#FFD23F" />
					<Pill x={790} y={1268} text="Ổ CẮM ĐIỆN" fs={42} family={family} e={tau - 0.5} bg="#F0314A" fg="#FFFFFF" />
					<Tick x={430} y={760} s={1.1} e={q} />
				</g>
			);
		}
		case 'mua-am':
		case 'hanh-kho': {
			const dry = shot === 'hanh-kho';
			const px = dry ? 400 : 540;
			const s = 1.95;
			const y = G - 26;
			const wet = dry ? 1 - clamp01((tau - b('mat') + 0.6) / 0.8) : fade(e('nuoc'), 0.5);
			const run = e('ro');
			const P = (x: number, yy: number): Pt => [px + x * s, y + yy * s];
			const right: Pt[] = [P(0, -334), P(62, -300), P(70, -240), P(58, -196), P(62, -110), P(48, -60), P(56, 0), [px + 250, G + 8], [px + 250, G + 130]];
			const left = right.map((p): Pt => [2 * px - p[0], p[1]]);
			const packed = dry ? fade(e('ket') + 0.4, 0.4) : 1 - fade(run, 1);
			const body = (
				<Person x={px} y={y} s={s} t={0.6} bare shirt={SWEATER} mood={dry ? (e('cho') > 0 ? 'scared' : 'ok') : 'happy'} spike={dry ? 0.8 * fade(e('ket')) : 0} look={[dry ? 0.7 : 0, 0]} handR={[78, -120]} handL={[-78, -120]} />
			);
			return (
				<g>
					<defs>
						<filter id={`${uid}wet`} x="-20%" y="-20%" width="140%" height="140%">
							<feMorphology in="SourceAlpha" operator="dilate" radius="13" result="m" />
							<feFlood floodColor="#4DB8F5" />
							<feComposite in2="m" operator="in" />
						</filter>
					</defs>
					<Room t={t} sky={dry ? 'hanh' : 'mua'} door={dry} face={dry ? e('cho') : 0} rug={false} />
					{wet > 0 ? (
						<g opacity={wet * 0.85}>
							<rect x={-2000} y={G - 18} width={5200} height={16} fill="#4DB8F5" />
							<g filter={`url(#${uid}wet)`}>{body}</g>
						</g>
					) : null}
					{dry && e('mat') > -0.6 && e('mat') < 1.6
						? Array.from({length: 9}, (_, i) => {
								const p = cyc((e('mat') + 0.6) * 0.6 + i / 9);
								return <path key={i} d={`M ${px - 190 + i * 48},${y - 120 - p * 420} q 16,-18 0,-36 q -16,-18 0,-36`} stroke="#7CCBF7" strokeWidth={11} strokeLinecap="round" fill="none" opacity={Math.sin(Math.PI * p) * 0.9} />;
							})
						: null}
					{body}
					{BODY.map((p, i) => (
						<El key={i} x={px + p[0] * s + (dry ? 5 : 2) * Math.sin(t * (dry ? 24 : 8) + i)} y={y + p[1] * s + (dry ? 5 : 2) * Math.cos(t * (dry ? 21 : 7) + i * 2)} r={16} t={t} seed={i} mood={dry ? 'kho' : 'vui'} o={packed} />
					))}
					{!dry && run > 0 ? (
						<g>
							<Flow pts={right} t={t} speed={330} gap={70} r={13} open={clamp01(run / 0.9)} />
							<Flow pts={left} t={t} speed={330} gap={70} r={13} open={clamp01(run / 0.9)} />
						</g>
					) : null}
					{!dry ? <Pill x={px + 290} y={700} text="LỚP NƯỚC" fs={40} family={family} e={e('nuoc')} bg="#4DB8F5" fg="#FFFFFF" /> : null}
				</g>
			);
		}
		case 'meo': {
			const z = e('nhay');
			const ok = e('khong');
			const dx = lerp(-240, 0, easeInOut(clamp01((tau - b('cam') + 0.3) / 0.8)));
			return (
				<g>
					<Full uid={uid} a="#DDF3E4" b="#A9DDBB" y0={300} y1={1500} />
					<BigKnob uid={uid} />
					<g transform={`translate(${dx},0)`} strokeLinejoin="round">
						<path d="M -1200,690 L -60,690 L -60,990 L -1200,990 Z" fill={SWEATER} stroke={INK} strokeWidth={14} />
						<path d="M 250,790 L 560,790" stroke={INK} strokeWidth={62} strokeLinecap="round" />
						<path d="M 250,790 L 560,790" stroke="#C9D2DC" strokeWidth={36} strokeLinecap="round" />
						{[430, 490, 540].map((x, i) => (
							<rect key={x} x={x} y={806} width={30} height={i === 1 ? 34 : 50} fill="#C9D2DC" stroke={INK} strokeWidth={10} />
						))}
						<circle cx={250} cy={790} r={92} fill="#C9D2DC" stroke={INK} strokeWidth={14} />
						<path d="M -80,700 Q 60,640 200,690 Q 300,720 290,776 Q 286,820 220,824 Q 240,960 120,984 L -80,980 Z" fill="#F5C79B" stroke={INK} strokeWidth={14} />
						<path d="M 220,824 Q 130,826 96,800 M 214,884 Q 130,890 80,866 M 180,946 Q 110,950 70,926" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" opacity={0.75} />
						{ok > 0 ? (
							<g transform={`translate(76,756) scale(${pop(ok)})`} fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round">
								<path d="M -44,0 Q -32,-20 -18,0 M 12,0 Q 26,-20 40,0 M -20,22 Q 0,46 20,22" />
							</g>
						) : null}
					</g>
					{z > 0 ? (
						<g>
							<circle cx={640} cy={790} r={96 + 16 * Math.sin(t * 40)} fill="#FFF6C2" opacity={0.8} />
							<Bolt pts={[[586 + dx, 790], [690, 780]]} t={t} w={11} amp={34} />
							<Bolt pts={[[586 + dx, 780], [700, 720]]} t={t} w={5} amp={26} seed={3} />
						</g>
					) : null}
					<Tick x={250} y={520} s={1.7} e={ok} />
				</g>
			);
		}
		default: {
			const q = e('do');
			const s = 1.75;
			return (
				<g>
					<Full uid={uid} a="#141B38" b="#28345C" y0={200} y1={1300} />
					<rect x={-2000} y={1200} width={5200} height={3200} fill="#3B2B33" />
					<path d="M -2000,1200 L 3200,1200" stroke={INK} strokeWidth={9} />
					<g>
						<rect x={90} y={430} width={230} height={280} rx={10} fill="#3C4F86" stroke={INK} strokeWidth={10} />
						<circle cx={240} cy={510} r={34} fill="#FFF3C4" />
						<path d="M 205,430 L 205,710 M 90,570 L 320,570" stroke={INK} strokeWidth={10} />
					</g>
					<Person x={560} y={1196} s={s} t={t} bare shirt="#F4F6F8" mood="ok" handL={[-62, -372]} handR={[62, -372]} />
					<g transform={`translate(${560 + 5 * Math.sin(t * 9)},1196) scale(${s})`} strokeLinejoin="round">
						<path d="M -70,-226 Q 0,-204 70,-226 L 88,-330 Q 84,-384 46,-396 L -46,-396 Q -84,-384 -88,-330 Z" fill={SWEATER} stroke={INK} strokeWidth={7} />
						{[0, 1, 2, 3].map((i) => (
							<path key={i} d={`M ${-74 - i * 4},${-250 - i * 34} Q 0,${-230 - i * 34} ${74 + i * 4},${-250 - i * 34}`} fill="none" stroke="#F9B29F" strokeWidth={7} strokeDasharray="12 8" />
						))}
						<path d="M -50,-396 Q -110,-440 -134,-360 L -104,-344 Q -96,-372 -78,-356 Z M 50,-396 Q 110,-440 134,-360 L 104,-344 Q 96,-372 78,-356 Z" fill="#D4553B" stroke={INK} strokeWidth={7} />
					</g>
					{Array.from({length: 12}, (_, i) => {
						const on = rnd(Math.floor(t * 7) * 13 + i) > 0.5;
						const a = (i / 12) * Math.PI * 2;
						const x = 560 + Math.cos(a) * (165 + rnd(i) * 40);
						const y = 660 + Math.sin(a) * (170 + rnd(i + 4) * 40);
						return on ? <Bolt key={i} pts={[[x, y], [x + Math.cos(a) * 46, y + Math.sin(a) * 46]]} t={t} seed={i} w={4} amp={12} /> : null;
					})}
					<Quest x={905} y={410} s={0.55} e={q} t={t} family={family} />
				</g>
			);
		}
	}
};
