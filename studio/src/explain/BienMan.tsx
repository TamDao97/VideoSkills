// Tập "Nước sông ngọt, sao nước biển lại mặn?" — mưa hoà tan khoáng chất, sông chở ra biển, nước bay hơi muối ở lại
import React from 'react';
import {clamp01, easeInOut, lerp, rnd} from '../cartoon/draw';
import type {ArtProps} from './ChimDien';
import {Arrow, Cross, cyc, DarkCloud, fade, Full, Pill, pop, Quest, Tick, Txt, Water} from './Kit';
import {Balance, Drop} from './Kit2';
import {along} from './Nha';
import {G, INK, Person, type Pt} from './World';

/** Hạt muối: khối vuông trắng có mặt */
const Salt: React.FC<{x: number; y: number; r?: number; rot?: number; face?: boolean; o?: number; wave?: number}> = ({x, y, r = 24, rot = 0, face, o = 1, wave = 0}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${r / 24})`} opacity={o}>
		{wave ? <path d={`M 22,2 L 44,${-20 - 12 * Math.sin(wave)}`} stroke={INK} strokeWidth={6} strokeLinecap="round" /> : null}
		<rect x={-24} y={-24} width={48} height={48} rx={9} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
		<path d="M -14,14 L 14,14 L 14,-14" stroke="#CFE0EE" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
		{face ? (
			<g>
				<circle cx={-8} cy={-5} r={3.6} fill={INK} />
				<circle cx={8} cy={-5} r={3.6} fill={INK} />
				<path d="M -7,5 Q 0,12 7,5" stroke={INK} strokeWidth={3.8} fill="none" strokeLinecap="round" />
			</g>
		) : null}
	</g>
);

const Mountain: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<g transform={`translate(${x},${y}) scale(${s})`} strokeLinejoin="round">
		<path d="M -330,0 L -120,-360 L -40,-250 L 60,-440 L 320,0 Z" fill="#8E9AA6" stroke={INK} strokeWidth={12} />
		<path d="M 60,-440 L 320,0 L 130,0 L 90,-200 Z M -120,-360 L -40,-250 L -70,-120 Z" fill="#6B7683" />
		<path d="M 60,-440 L 8,-342 L 40,-356 L 62,-326 L 92,-352 L 114,-348 Z M -120,-360 L -166,-282 L -136,-294 L -112,-274 L -88,-316 Z" fill="#FFFFFF" stroke={INK} strokeWidth={8} />
	</g>
);

const River: React.FC<{d: string; w: number; t: number}> = ({d, w, t}) => (
	<g fill="none" strokeLinecap="round" strokeLinejoin="round">
		<path d={d} stroke={INK} strokeWidth={w + 20} />
		<path d={d} stroke="#5BC1F5" strokeWidth={w} />
		<path d={d} stroke="#FFFFFF" strokeWidth={w * 0.1} strokeDasharray="60 70" strokeDashoffset={-t * 170} opacity={0.75} />
	</g>
);

const Sun: React.FC<{x: number; y: number; r: number; t: number}> = ({x, y, r, t}) => (
	<g transform={`translate(${x},${y})`}>
		{Array.from({length: 12}, (_, i) => <path key={i} transform={`rotate(${i * 30 + t * 14})`} d={`M 0,${-r * 1.28} L 0,${-r * 1.62}`} stroke="#FFB800" strokeWidth={r * 0.2} strokeLinecap="round" />)}
		<circle r={r} fill="#FFD93B" stroke={INK} strokeWidth={r * 0.1} />
		<circle cx={-r * 0.32} cy={-r * 0.1} r={r * 0.1} fill={INK} />
		<circle cx={r * 0.32} cy={-r * 0.1} r={r * 0.1} fill={INK} />
		<path d={`M ${-r * 0.32},${r * 0.24} Q 0,${r * 0.56} ${r * 0.32},${r * 0.24}`} stroke={INK} strokeWidth={r * 0.1} fill="none" strokeLinecap="round" />
	</g>
);

const WCloud: React.FC<{x: number; y: number; s: number; c?: string; face?: 'huyt' | 'lo'; t: number}> = ({x, y, s, c = '#FFFFFF', face, t}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path d="M -190,50 C -260,50 -262,-30 -186,-38 C -176,-120 -66,-140 -22,-80 C 24,-140 136,-116 140,-44 C 226,-50 236,50 166,50 Z" fill={c} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
		{face ? (
			<g>
				{[-50, 40].map((a) => (
					<g key={a}>
						<circle cx={a} cy={-30} r={20} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
						<circle cx={a + (face === 'huyt' ? 8 : 0)} cy={face === 'huyt' ? -38 : -30} r={8} fill={INK} />
					</g>
				))}
				<circle cx={-4} cy={14} r={face === 'huyt' ? 10 : 14} fill="#7C2A2A" stroke={INK} strokeWidth={6} />
				{face === 'huyt' ? <path transform={`translate(${60 + 14 * Math.sin(t * 4)},${-120 - 20 * cyc(t)}) scale(1.4)`} d="M 0,0 a 12,9 0 1 1 -1,-3 L -1,-44 L 18,-38" fill="none" stroke={INK} strokeWidth={6} /> : null}
			</g>
		) : null}
	</g>
);

const Boat: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 0}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
		<Salt x={-26} y={-40} r={20} face />
		<Salt x={26} y={-40} r={20} face />
		<path d="M -84,-26 L 84,-26 L 54,26 L -54,26 Z" fill="#FFF6D8" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
		<path d="M -84,-26 L 0,6 L 84,-26" fill="none" stroke={INK} strokeWidth={6} />
	</g>
);

const Pile: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path d="M -110,0 Q -70,-30 -40,-70 Q 0,-110 36,-66 Q 70,-30 110,0 Z" fill="#FFFFFF" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
		{[[-40, -22], [0, -50], [30, -18], [-10, -16], [56, -10]].map(([a, d], i) => <rect key={i} x={a} y={d} width={12} height={12} rx={2} fill="#CFE0EE" />)}
	</g>
);

export const BienManArt: React.FC<ArtProps> = ({shot, tau, t, b, family, uid}) => {
	const e = (n: string) => tau - b(n);
	switch (shot) {
		case 'mo-dau': {
			const m = e('man');
			return (
				<g>
					<Mountain x={150} y={900} s={1.15} />
					<path d={`M -900,${900} L 380,880 L 640,1010 L 700,1240 L -900,1240 Z`} fill="#7CC98A" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
					<River d="M 150,800 C 60,900 280,930 230,1010 C 190,1080 440,1060 660,1130" w={70} t={t} />
					<Water uid={uid} x0={-900} x1={2100} y0={1090} y1={3000} t={t} flow={60} />
					<g transform={`translate(0,${8 * Math.sin(t * 2.4)})`}>
						<Person x={740} y={1330} s={1.55} float t={t} bare mood={m > 0 ? 'scared' : 'happy'} handL={m > 0 ? [-40, -226] : [-110, -190]} handR={m > 0 ? [40, -226] : [110, -190]} />
						{m > 0 ? Array.from({length: 8}, (_, i) => {
							const p = cyc(t * 1.6 + i / 8);
							return <Drop key={i} x={700 - p * 210} y={1000 - 60 * Math.sin(Math.PI * p) + p * 60} r={15} o={1 - p} />;
						}) : null}
					</g>
					<Water uid={`${uid}b`} x0={-900} x1={2100} y0={1180} y1={3000} t={t + 1} o={0.72} />
					{m > 0 ? <Txt x={760} y={700} fs={110} family={family} fill="#FFFFFF" s={pop(m)} rot={-6}>MẶN!</Txt> : null}
				</g>
			);
		}
		case 'ai-do': {
			const d = e('do');
			const m = e('mua');
			return (
				<g>
					<Full uid={uid} a={m > -0.2 ? '#22315C' : '#BFE6FA'} b={m > -0.2 ? '#3D4F86' : '#8FD0F2'} y0={200} y1={1100} />
					<Water uid={uid} x0={-900} x1={2100} y0={1060} y1={3000} t={t} />
					{m < -0.2 ? (
						<g>
							<g transform={`translate(560,600) rotate(${150 + 8 * Math.sin(t * 12)})`}>
								<path d="M -110,-120 L 110,-120 L 130,200 L -130,200 Z" fill="#EAF6FD" stroke={INK} strokeWidth={13} strokeLinejoin="round" />
								<path d="M -118,0 L 118,0 L 128,192 L -128,192 Z" fill="#FFFFFF" />
								<path d="M -110,-120 Q -100,-220 0,-222 Q 100,-220 110,-120 Z" fill="#8E9AA6" stroke={INK} strokeWidth={13} strokeLinejoin="round" />
								{[-50, 0, 50].map((a) => <circle key={a} cx={a} cy={-170} r={9} fill={INK} />)}
								<g transform="rotate(180 0 100)">
									<Txt x={0} y={100} fs={84} family={family} fill="#3D9BE9">MUỐI</Txt>
								</g>
							</g>
							{Array.from({length: 16}, (_, i) => {
								const p = cyc(t * 1.1 + i / 16);
								return <Salt key={i} x={650 + (rnd(i) - 0.5) * 170} y={lerp(790, 1080, p)} r={11} rot={p * 300} />;
							})}
							<Cross x={600} y={720} s={2} e={d} />
						</g>
					) : (
						<g>
							<path d="M 160,1180 L 330,520 L 860,430 L 830,840 Z" fill="#FFF1B8" opacity={0.42 * fade(m + 0.1)} />
							<WCloud x={580} y={640} s={1.35} c={m > 0 ? '#DCE8F5' : '#7888A8'} face={m > 0.5 ? 'lo' : 'huyt'} t={t} />
							{Array.from({length: 14}, (_, i) => {
								const p = cyc(t * 1.2 + i / 14);
								return <Drop key={i} x={370 + rnd(i) * 420} y={lerp(740, 1070, p)} r={16} o={fade(m)} />;
							})}
							<g transform="translate(150,1160) rotate(-64)">
								<rect x={-150} y={-34} width={170} height={68} rx={16} fill="#F0314A" stroke={INK} strokeWidth={11} />
								<path d="M 20,-34 L 80,-62 L 80,62 L 20,34 Z" fill="#FFD23F" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
							</g>
						</g>
					)}
				</g>
			);
		}
		case 'bao-da': {
			const m = e('mua');
			const n = e('tan');
			return (
				<g>
					<Full uid={uid} a="#9DB4C8" b="#6F88A0" y0={200} y1={900} />
					{Array.from({length: 24}, (_, i) => {
						const p = cyc(t * 1.4 + rnd(i));
						return m > 0 ? <Drop key={i} x={rnd(i * 3) * 1080} y={-80 + p * 960} r={20 + rnd(i) * 10} /> : null;
					})}
					<path d="M -300,900 L 60,850 L 200,900 L 380,830 L 560,890 L 760,820 L 930,890 L 1400,850 L 1400,3000 L -300,3000 Z" fill="#8E8478" stroke={INK} strokeWidth={14} strokeLinejoin="round" />
					<path d="M 60,850 L 120,1050 L 60,1200 M 380,830 L 420,980 L 340,1130 L 400,1300 M 760,820 L 730,1000 L 820,1140" stroke="#5E564C" strokeWidth={12} fill="none" strokeLinejoin="round" strokeLinecap="round" />
					{Array.from({length: 24}, (_, i) => <Salt key={i} x={60 + (i % 8) * 140 + rnd(i) * 40} y={970 + Math.floor(i / 8) * 110 + rnd(i + 4) * 30} r={18} rot={rnd(i) * 80} face={i % 3 === 0} />)}
					{n > 0
						? [0, 1, 2, 3].map((i) => {
								const p = clamp01((n - i * 0.18) / 0.7);
								const x = 210 + i * 220;
								const y = 780 + (i % 2) * 30;
								return (
									<g key={i}>
										<g transform={`translate(${x + p * 24},${y + 8 * Math.sin(t * 4 + i)}) scale(${pop(p * 0.6)})`}>
											<path d="M 0,-130 C 34,-66 92,-30 92,30 A 92,92 0 0 1 -92,30 C -92,-30 -34,-66 0,-130 Z" fill="#4FB3E8" fillOpacity={0.85} stroke={INK} strokeWidth={11} strokeLinejoin="round" />
										</g>
										<Salt x={x + p * 24 - 20} y={lerp(960, y + 24, easeInOut(p))} r={24} face rot={p * 360} />
										<Salt x={x + p * 24 + 32} y={lerp(980, y + 44, easeInOut(p))} r={18} rot={-p * 300} />
									</g>
								);
							})
						: null}
				</g>
			);
		}
		case 'song-cho': {
			const c = e('cho');
			const n = e('nem');
			const P: Pt[] = [[-60, 660], [220, 620], [420, 720], [640, 830], [840, 860], [1160, 900]];
			return (
				<g>
					<Full uid={uid} a="#BFE6FA" b="#DFF3FF" y0={100} y1={600} />
					<Mountain x={150} y={640} s={0.8} />
					<rect x={-900} y={600} width={3000} height={2400} fill="#7CC98A" stroke={INK} strokeWidth={9} />
					<River d="M -120,660 C 100,600 300,640 420,720 C 560,820 700,850 1200,900" w={190} t={t} />
					{[0, 1, 2, 3].map((i) => {
						const [x, y] = along(P, cyc(t * 0.13 + i / 4));
						return <Boat key={i} x={x} y={y + 7 * Math.sin(t * 4 + i)} s={1} rot={6 * Math.sin(t * 3 + i)} />;
					})}
					<Pill x={850} y={690} text="RA BIỂN →" fs={48} family={family} e={c} bg="#3D9BE9" fg="#FFFFFF" />
					<Person x={300} y={1290} s={1.4} t={t} mood={n > 0 ? 'happy' : 'ok'} look={[0.4, 0]} handR={[52, -206]} />
					<path transform="translate(376,1010)" d="M -26,-34 L 26,-34 L 20,34 L -20,34 Z" fill="#9FE0FF" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
					<Pill x={690} y={1100} text="KHÔNG THẤY MẶN" fs={50} family={family} e={n} />
				</g>
			);
		}
		case 'bon-ti': {
			const c = Math.max(0, e('cong'));
			const s = e('so');
			const k = easeInOut(clamp01((s + 0.4) / 1));
			const land = ['M -190,-120 C -140,-210 -40,-220 -20,-150 C -30,-90 -90,-80 -100,-20 C -160,-10 -210,-50 -190,-120 Z', 'M 30,-190 C 120,-220 210,-130 200,-40 C 140,-20 110,-70 60,-60 C 20,-90 10,-150 30,-190 Z', 'M -70,40 C 0,10 40,50 30,110 C 10,180 -40,220 -70,190 C -80,130 -110,90 -70,40 Z', 'M 110,60 C 160,40 200,70 180,120 C 150,150 110,120 110,60 Z'];
			const riv = ['M -150,-150 Q -120,-100 -60,-70', 'M 90,-180 Q 110,-120 60,-66', 'M 170,-130 Q 150,-80 160,-34', 'M -60,60 Q -20,110 26,100', 'M -50,150 Q -30,120 10,146', 'M 160,64 Q 140,90 112,96'];
			return (
				<g>
					<Full uid={uid} a="#16243A" b="#0A1220" y0={200} y1={1300} />
					{Array.from({length: 40}, (_, i) => <circle key={i} cx={rnd(i) * 1080} cy={280 + rnd(i + 7) * 960} r={2 + rnd(i + 2) * 4} fill="#FFFFFF" opacity={0.7} />)}
					<g transform="translate(540,680) scale(1.45)">
						<circle r={236} fill="#2F8FD1" stroke={INK} strokeWidth={10} />
						{land.map((d) => <path key={d} d={d} fill="#6CC551" stroke={INK} strokeWidth={7} strokeLinejoin="round" />)}
						{riv.map((d, i) => (
							<g key={d} fill="none" strokeLinecap="round">
								<path d={d} stroke="#5BC1F5" strokeWidth={9} />
								{c > 0 ? <path d={d} stroke="#FFFFFF" strokeWidth={13} strokeDasharray="14 18" strokeDashoffset={-t * 80} opacity={fade(c - i * 0.06)} /> : null}
							</g>
						))}
						<path d="M -180,-120 Q -130,-200 -50,-216" stroke="#FFFFFF" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.4} />
					</g>
					<g transform={`translate(540,1130) scale(${pop(s + 0.4)})`}>
						<rect x={-470} y={-88} width={940} height={176} rx={36} fill="#FFFFFF" stroke={INK} strokeWidth={12} />
						<Txt x={0} y={5} fs={78} family={family} fill="#F0314A" stroke="#FFFFFF">
							{`${Math.floor(k * 4)}.${k >= 1 ? '000' : String(Math.floor(rnd(Math.floor(t * 20)) * 900) + 99)}.000.000 tấn`}
						</Txt>
					</g>
				</g>
			);
		}
		case 'khe-phun': {
			const k = e('khe');
			const n = e('nha');
			const vent = (x: number, h: number, s: number, i: number) => (
				<g key={x}>
					{k > 0
						? Array.from({length: 10}, (_, j) => {
								const p = cyc(t * 0.45 + j / 10 + i * 0.13);
								return <circle key={j} cx={x + 40 * Math.sin(j * 2 + t * 1.6) * p} cy={1130 - h - p * 460} r={(26 + p * 70) * s} fill={j % 2 ? '#3A3F4E' : '#545B6E'} opacity={(1 - p) * 0.9 * fade(k)} />;
							})
						: null}
					<path d={`M ${x - 110 * s},1180 L ${x - 60 * s},${1130 - h * 0.5} L ${x - 44 * s},${1130 - h} L ${x + 44 * s},${1130 - h} L ${x + 66 * s},${1130 - h * 0.45} L ${x + 116 * s},1180 Z`} fill="#6B5A4E" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
					<ellipse cx={x} cy={1130 - h} rx={44 * s} ry={13} fill="#FF7B39" stroke={INK} strokeWidth={8} />
					{n > 0
						? Array.from({length: 7}, (_, j) => {
								const p = cyc(t * 0.35 + j / 7 + i * 0.2);
								return <Salt key={j} x={x + (rnd(j + i) - 0.5) * 420 * p} y={1110 - h - p * 420} r={19} rot={p * 200} face={j % 2 === 0} o={Math.min(1, (1 - p) * 4) * fade(n)} />;
							})
						: null}
				</g>
			);
			return (
				<g>
					<Full uid={uid} a="#123A66" b="#061428" y0={100} y1={1200} />
					{Array.from({length: 20}, (_, i) => {
						const p = cyc(t * 0.12 + rnd(i));
						return <circle key={i} cx={rnd(i * 3) * 1080} cy={1200 - p * 1000} r={5 + rnd(i) * 9} fill="none" stroke="#7FC4EE" strokeWidth={4} opacity={0.6} />;
					})}
					{vent(330, 330, 1.2, 0)}
					{vent(760, 220, 1, 1)}
					<path d="M -300,1180 Q 100,1130 400,1172 T 1400,1160 L 1400,3000 L -300,3000 Z" fill="#4A3E3A" stroke={INK} strokeWidth={12} />
					{[[930, 1080], [130, 1090], [560, 1110]].map(([x, y], i) => (
						<g key={i} transform={`translate(${x + 26 * Math.sin(t * 1.4 + i)},${y + 12 * Math.sin(t * 3 + i)}) scale(${i === 1 ? -0.9 : 0.9},0.9)`} strokeLinecap="round" strokeLinejoin="round">
							<path d="M 60,-10 C 40,-60 -40,-56 -60,-6 L -90,20 L -56,22 C -30,-6 10,-2 30,20 Q 60,20 60,-10 Z" fill="#FFB3A0" stroke={INK} strokeWidth={8} />
							<path d="M -20,-38 l -6,34 M 6,-42 l 0,36 M 56,-26 q 40,-30 60,-10" stroke={INK} strokeWidth={6} fill="none" />
							<circle cx={42} cy={-14} r={6} fill={INK} />
						</g>
					))}
				</g>
			);
		}
		case 'bay-hoi': {
			const a = e('bay');
			const l = e('lai');
			return (
				<g>
					<Full uid={uid} a="#8FD0F2" b="#DFF3FF" y0={200} y1={900} />
					<Sun x={820} y={470} r={110} t={t} />
					<Water uid={uid} x0={-900} x1={2100} y0={880} y1={3000} t={t} />
					{Array.from({length: 9}, (_, i) => {
						const p = a > -0.2 ? cyc(t * 0.28 + i / 9) : 0;
						return a > -0.2 ? <Drop key={i} x={110 + ((i * 263) % 880) + 20 * Math.sin(t * 2 + i)} y={lerp(860, 330, p)} r={30} face wing t={t + i} o={Math.min(1, p * 8, (1 - p) * 4)} /> : null;
					})}
					{Array.from({length: 14}, (_, i) => (
						<Salt key={i} x={100 + (i % 7) * 146 + (i > 6 ? 60 : 0)} y={1000 + Math.floor(i / 7) * 130 + 12 * Math.sin(t * 2 + i)} r={30 + (l > 0 ? 5 * Math.max(0, Math.sin(t * 6 + i)) : 0)} face rot={8 * Math.sin(t * 2 + i)} wave={l > 0 ? t * 9 + i : 0} />
					))}
					<Pill x={240} y={440} text="NƯỚC BAY LÊN" fs={42} family={family} e={a} />
					<Pill x={540} y={1225} text="MUỐI Ở LẠI" fs={54} family={family} e={l} bg="#FFD23F" />
				</g>
			);
		}
		case 'vong-lap': {
			const st = [tau, e('may'), e('mua'), e('lap')];
			const L: Pt[] = [[800, 1010], [900, 700], [700, 460], [360, 470], [190, 700], [250, 960], [520, 1040], [800, 1010]];
			const deep = clamp01(e('lap') / 2);
			return (
				<g>
					<Full uid={uid} a="#8FD0F2" b="#DFF3FF" y0={200} y1={900} />
					<path d="M -300,980 L 420,960 L 640,1060 L 640,3000 L -300,3000 Z" fill="#7CC98A" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
					<Mountain x={210} y={970} s={0.8} />
					<River d="M 230,860 C 180,940 380,960 400,1010 C 420,1050 560,1060 680,1090" w={52} t={t} />
					<Water uid={uid} x0={600} x1={2100} y0={1050} y1={3000} t={t} />
					<rect x={600} y={1060} width={1500} height={1900} fill="#0E3D6B" opacity={0.6 * deep} />
					{Array.from({length: 12}, (_, i) => <Salt key={i} x={680 + (i % 4) * 110} y={1110 + Math.floor(i / 4) * 66} r={18} face={i % 2 === 0} o={clamp01(deep * 12 - i)} />)}
					{st[1] > -0.2 ? <WCloud x={lerp(820, 270, easeInOut(clamp01(st[1] / 1)))} y={440} s={0.85 * pop(st[1] + 0.2)} c={st[2] > 0 ? '#9FB0C8' : '#FFFFFF'} t={t} /> : null}
					{st[2] > 0
						? Array.from({length: 12}, (_, i) => {
								const p = cyc(t * 1.3 + i / 12);
								return <Drop key={i} x={130 + rnd(i) * 280} y={lerp(510, 760, p)} r={14} />;
							})
						: null}
					{[0, 1, 2, 3].map((i) => {
						const p = cyc(t * 0.35 + i / 4);
						return <Drop key={i} x={850 + 26 * Math.sin(t * 2 + i)} y={lerp(1030, 520, p)} r={20} wing t={t} o={Math.min(1, p * 6, (1 - p) * 4)} />;
					})}
					{st[3] > 0
						? Array.from({length: 22}, (_, i) => {
								const [x, y] = along(L, cyc(i / 22 + t * 0.22));
								return <circle key={i} cx={x} cy={y} r={15} fill="#FFD23F" stroke={INK} strokeWidth={6} opacity={fade(st[3])} />;
							})
						: null}
				</g>
			);
		}
		case 'mot-can': {
			const c = e('can');
			const m = e('muoi');
			const k = easeInOut(clamp01((m + 0.5) / 0.7));
			return (
				<g>
					<Full uid={uid} a="#FFF1D2" b="#F6D58E" y0={200} y1={1100} />
					<rect x={-900} y={1150} width={3000} height={1800} fill="#C98B5B" stroke={INK} strokeWidth={10} />
					<g transform="translate(540,1150)">
						<rect x={-250} y={-170} width={500} height={170} rx={30} fill="#3D9BE9" stroke={INK} strokeWidth={13} />
						<rect x={-150} y={-130} width={300} height={90} rx={16} fill="#16243A" />
						<Txt x={0} y={-83} fs={70} family={family} fill="#7FE0A0" sw={0}>
							{m > -0.5 ? `${Math.round(lerp(1000, 35, k))} g` : c > 0 ? '1 kg' : '0 g'}
						</Txt>
						<rect x={-290} y={-210} width={580} height={36} rx={14} fill="#D5DEE8" stroke={INK} strokeWidth={12} />
					</g>
					<g transform={`translate(540,${lerp(560, 938, clamp01((c + 0.3) / 0.3) ** 2)})`}>
						<path d="M -46,-400 L 46,-400 L 46,-320 Q 124,-280 124,-200 L 124,-20 Q 124,0 100,0 L -100,0 Q -124,0 -124,-20 L -124,-200 Q -124,-280 -46,-320 Z" fill="#EAF6FD" stroke={INK} strokeWidth={13} strokeLinejoin="round" />
						{k < 0.98 ? <path d={`M -117,${lerp(-220, -8, k)} L 117,${lerp(-220, -8, k)} L 117,-22 Q 117,-7 100,-7 L -100,-7 Q -117,-7 -117,-22 Z`} fill="#3D9BE9" /> : null}
						<g opacity={clamp01(k * 2 - 0.6)}>
							<Pile x={0} y={-8} s={0.86} />
						</g>
						{k < 0.6 ? <Txt x={0} y={-120} fs={50} family={family}>BIỂN</Txt> : null}
					</g>
					{m > -0.5 && k < 1 ? [0, 1, 2, 3].map((i) => <Drop key={i} x={450 + i * 60} y={520 - cyc(t * 1.2 + i / 4) * 180} r={18} wing t={t} o={1 - cyc(t * 1.2 + i / 4)} />) : null}
					<Pill x={825} y={700} text="35 g MUỐI" fs={60} family={family} e={m} bg="#FFFFFF" />
				</g>
			);
		}
		case 'bon-muoi-tang': {
			const r = e('rai');
			const k = easeInOut(clamp01((r + 0.1) / Math.max(0.8, b('day') - b('rai') + 0.3)));
			const T = 440;
			const y = lerp(1236, T + 26, k);
			const bd = (x: number, w: number, h: number, c: string) => (
				<g key={x}>
					<rect x={x} y={1240 - h} width={w} height={h} fill={c} stroke={INK} strokeWidth={9} />
					{Array.from({length: Math.floor(h / 40)}, (_, i) => Array.from({length: Math.floor(w / 46)}, (_, j) => <rect key={`${i}${j}`} x={x + 16 + j * 44} y={1240 - h + 14 + i * 40} width={24} height={20} fill={rnd(i * 7 + j + x) > 0.4 ? '#FFE9A8' : '#7FA6C9'} />))}
				</g>
			);
			return (
				<g>
					{bd(20, 160, 260, '#F0A35E')}
					{bd(190, 130, 420, '#8FC9A0')}
					{bd(760, 150, 360, '#C9A2FF')}
					{bd(920, 150, 220, '#F28C8C')}
					<g>
						<rect x={400} y={T} width={290} height={800} fill="#4F7596" stroke={INK} strokeWidth={12} />
						{Array.from({length: 40}, (_, i) => <path key={i} d={`M 414,${T + 14 + i * 19.6} L 676,${T + 14 + i * 19.6}`} stroke={i % 2 ? '#BFE0F5' : '#FFE9A8'} strokeWidth={9} strokeDasharray="26 10" />)}
					</g>
					<Person x={545} y={T} s={0.62} t={t} mood={k > 0.6 ? 'scared' : 'ok'} handL={[-90, -220]} handR={[90, -220]} />
					{r > -0.1 ? (
						<g>
							<path d={`M -300,3000 L -300,${y} ${Array.from({length: 40}, (_, i) => `Q ${-280 + i * 44},${y - 26} ${-258 + i * 44},${y}`).join(' ')} L 1500,3000 Z`} fill="#FFFFFF" fillOpacity={0.93} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
							{Array.from({length: 40}, (_, i) => {
								const yy = y + 60 + rnd(i + 3) * 800;
								return yy > 1290 ? null : <Salt key={i} x={rnd(i * 5) * 1080} y={yy} r={15} rot={rnd(i) * 90} face={i % 4 === 0} />;
							})}
							{k < 1 ? Array.from({length: 24}, (_, i) => <Salt key={`f${i}`} x={rnd(i * 2) * 1080} y={lerp(280, y, cyc(t * 1.2 + rnd(i)))} r={13} rot={t * 200 + i * 40} />) : null}
						</g>
					) : null}
					<Pill x={545} y={900} text="40 TẦNG" fs={84} family={family} e={e('day')} bg="#F0314A" fg="#FFFFFF" />
				</g>
			);
		}
		case 'can-bang': {
			const o = e('khong');
			const l = e('lang');
			const tilt = o > 0 ? 9 * Math.exp(-o * 1.6) * Math.cos(o * 6) : 9;
			return (
				<g>
					<Full uid={uid} a="#CBEAFB" b="#8FD0F2" y0={200} y1={1200} />
					<rect x={-900} y={1150} width={3000} height={1800} fill="#E8CF9A" stroke={INK} strokeWidth={10} />
					<Balance
						x={540}
						y={610}
						s={0.98}
						tilt={tilt}
						left={
							<g>
								<Pile x={0} y={0} s={1.1} />
								<Salt x={0} y={-150 + 40 * cyc(t * 1.5)} r={16} />
							</g>
						}
						right={
							<g>
								<rect x={-110} y={-140} width={220} height={140} fill="#3D9BE9" stroke={INK} strokeWidth={9} />
								<rect x={-105} y={-46} width={210} height={42} fill="#FFFFFF" />
								{[-60, 0, 60].map((a, i) => <Salt key={a} x={a} y={lerp(-120, -60, cyc(t * 0.9 + i / 3))} r={13} />)}
							</g>
						}
					/>
					<Pill x={250} y={480} text="MUỐI ĐỔ VÀO" fs={40} family={family} e={tau - 0.3} />
					<Pill x={830} y={480} text="LẮNG XUỐNG ĐÁY" fs={40} family={family} e={l} bg="#FFD23F" />
					<Tick x={540} y={430} s={1.6} e={o - 0.6} />
				</g>
			);
		}
		default: {
			const w = 10 * Math.sin(t * 2);
			return (
				<g>
					<Full uid={uid} a="#FFE0B0" b="#FFF3DC" y0={200} y1={860} />
					<path d="M -300,900 L 100,690 L 330,800 L 560,660 L 820,790 L 1000,700 L 1400,900 Z" fill="#D9A26C" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
					<Sun x={860} y={450} r={80} t={t} />
					<Water uid={uid} x0={-900} x1={2100} y0={880} y1={3000} t={t} a="#4FC3C9" b="#1E7F8E" />
					<g transform={`translate(520,${900 + w}) rotate(${2 * Math.sin(t * 1.6)})`}>
						<g transform="rotate(-84)">
							<Person x={0} y={260} s={1.45} float t={t} bare mood="happy" look={[0, -0.2]} handL={[-40, -210]} handR={[60, -180]} shirt="#F0314A" />
						</g>
					</g>
					<g transform={`translate(420,${720 + w}) rotate(-6)`}>
						<path d="M -130,-90 L 0,-70 L 130,-90 L 130,80 L 0,100 L -130,80 Z" fill="#FFFFFF" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
						<path d="M 0,-70 L 0,100 M -106,-46 l 80,12 M -106,-10 l 80,12 M -106,26 l 60,9 M 26,-34 l 80,-12 M 26,2 l 80,-12 M 26,38 l 60,-9" stroke={INK} strokeWidth={8} strokeLinecap="round" />
					</g>
					<Water uid={`${uid}b`} x0={-900} x1={2100} y0={966} y1={3000} t={t + 1} o={0.85} a="#4FC3C9" b="#1E7F8E" />
					{Array.from({length: 26}, (_, i) => <Salt key={i} x={-20 + i * 44 + rnd(i) * 14} y={1218 + rnd(i + 3) * 40} r={22 + rnd(i) * 14} rot={rnd(i) * 90} />)}
					<path d="M -300,1240 L 1400,1240 L 1400,3000 L -300,3000 Z" fill="#F4F0E2" stroke={INK} strokeWidth={9} />
					<Quest x={400} y={450} s={0.9} e={e('man')} t={t} family={family} />
				</g>
			);
		}
	}
};
void [Arrow, DarkCloud, G];
