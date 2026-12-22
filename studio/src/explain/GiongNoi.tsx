// Tập "Vì sao giọng mình trong ghi âm nghe lạ thế?" — nghe qua không khí + nghe qua xương
import React from 'react';
import {clamp01, easeInOut, lerp} from '../cartoon/draw';
import type {ArtProps} from './ChimDien';
import {Arrow, Boom, Cross, cyc, fade, Full, Pill, pop, Quest, Tick, Waves} from './Kit';
import {Cat, Room, SKIN, Slider} from './Kit2';
import {along} from './Nha';
import {Flow, G, INK, Person, type Pt} from './World';

const AIR = '#3D9BE9';
const BONE = '#FF9A2E';

const Phone: React.FC<{x: number; y: number; s?: number; rot?: number; t: number; on?: boolean; c?: string}> = ({x, y, s = 1, rot = 0, t, on = true, c = '#4FB3E8'}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
		<rect x={-110} y={-200} width={220} height={400} rx={34} fill="#22303F" stroke={INK} strokeWidth={12} />
		<rect x={-90} y={-164} width={180} height={316} rx={12} fill="#EAF6FD" />
		{Array.from({length: 9}, (_, i) => {
			const h = on ? 24 + 74 * Math.abs(Math.sin(t * 7 + i * 1.3) * Math.sin(t * 3 + i)) : 10;
			return <rect key={i} x={-78 + i * 18} y={-20 - h / 2} width={11} height={h} rx={5} fill={c} />;
		})}
		<circle cx={0} cy={104} r={28} fill="#F0314A" stroke={INK} strokeWidth={7} />
		<path d="M -8,92 L 12,104 L -8,116 Z" fill="#FFFFFF" />
	</g>
);

const AIRP: Pt[] = [[890, 880], [985, 930], [1000, 1040], [920, 1120], [780, 1110], [650, 1030], [560, 920], [505, 800]];
const BONEP: Pt[] = [[610, 1130], [600, 1000], [560, 900], [540, 800], [510, 730]];

/** Đầu nhìn nghiêng, quay phải. cut = cắt thấy xương */
const Head: React.FC<{t: number; talk: number; cut?: boolean; hot?: number; earBlock?: number}> = ({t, talk, cut, hot = 0, earBlock = 0}) => {
	const m = 26 * talk * Math.abs(Math.sin(t * 11));
	const skull = 'M 300,700 C 260,440 440,380 590,384 C 760,390 820,520 806,640 L 800,760 L 760,820 L 700,836 L 690,900 L 600,930 L 520,900 L 500,830 C 400,830 320,800 300,700 Z';
	return (
		<g strokeLinejoin="round" strokeLinecap="round">
			<path d="M 260,2600 L 380,1080 L 640,1130 L 760,1220 L 900,2600 Z" fill="#FF8A3D" stroke={INK} strokeWidth={14} />
			<path d={`M 400,1120 L 390,900 C 240,860 210,640 260,500 C 320,350 520,310 660,340 C 800,370 850,470 846,590 L 850,640 L 916,748 Q 920,776 872,778 L 874,830 Q 900,840 874,864 L ${868 + m * 0.2},${872 + m} Q 884,${900 + m} 866,${920 + m} L ${850},${960 + m} Q 830,${1004 + m} 740,${990 + m * 0.6} L 670,980 L 680,1130 Q 540,1190 400,1120 Z`} fill={SKIN} stroke={INK} strokeWidth={15} />
			<path d="M 262,640 C 190,440 330,280 540,290 C 700,280 830,350 850,470 C 760,430 680,470 600,440 C 560,520 480,520 440,610 C 420,680 400,760 380,800 C 300,780 270,720 262,640 Z" fill="#2B211E" stroke={INK} strokeWidth={14} />
			{cut ? (
				<g>
					<path d={skull} fill="#5A4AA0" stroke={INK} strokeWidth={9} opacity={0.95} />
					<path d={skull} fill="none" stroke={INK} strokeWidth={50} />
					<path d={skull} fill="none" stroke={hot > 0 ? '#FFE0B0' : '#F4F0E2'} strokeWidth={34} />
					{hot > 0 ? <path d={skull} fill="none" stroke={BONE} strokeWidth={34} opacity={0.35 + 0.35 * Math.sin(t * 10)} /> : null}
					<path d="M 400,560 Q 470,470 560,500 Q 640,440 720,530 M 420,640 Q 520,590 600,630 Q 680,600 740,640" stroke="#8A7AD0" strokeWidth={13} fill="none" />
					<path d="M 560,1160 L 556,990 M 640,1150 L 632,990" stroke="#C9604A" strokeWidth={14} fill="none" />
				</g>
			) : null}
			<ellipse cx={776} cy={600} rx={20} ry={27} fill={INK} />
			<path d="M 726,530 Q 776,496 826,524" stroke={INK} strokeWidth={17} fill="none" />
			<path d={`M ${872 - 86},${858 + m * 0.4} L 872,862 L ${868},${874 + m} Z`} fill="#7C2A2A" stroke={INK} strokeWidth={9} />
			<path d="M 440,690 C 420,590 540,580 546,670 C 550,730 500,740 494,790 C 476,826 440,800 450,760 Z" fill={SKIN} stroke={INK} strokeWidth={13} />
			<path d="M 470,690 C 466,630 520,630 516,680 C 512,712 486,712 486,744" fill="none" stroke={INK} strokeWidth={10} />
			{earBlock > 0 ? (
				<g transform={`translate(490,700) scale(${pop(earBlock)})`}>
					<path d="M -40,20 L -220,300" stroke={INK} strokeWidth={110} />
					<path d="M -40,20 L -220,300" stroke={SKIN} strokeWidth={86} />
					<rect x={-90} y={-100} width={170} height={170} rx={66} fill={SKIN} stroke={INK} strokeWidth={13} />
					<path d="M -30,-94 L -30,-20 M 10,-98 L 10,-20 M 46,-88 L 46,-20" stroke={INK} strokeWidth={8} opacity={0.6} />
				</g>
			) : null}
		</g>
	);
};

const Cheeks: React.FC<{x: number; y: number; s: number; o?: number}> = ({x, y, s, o = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
		{[-36, 36].map((a) => <ellipse key={a} cx={a} cy={-226} rx={13} ry={8} fill="#F0314A" opacity={0.6} />)}
	</g>
);

const Cochlea: React.FC<{x: number; y: number; s: number; glow: number; t: number}> = ({x, y, s, glow, t}) => {
	const d = Array.from({length: 90}, (_, i) => {
		const a = (i / 89) * Math.PI * 2 * 2.6 + Math.PI * 0.9;
		const r = lerp(210, 26, i / 89);
		return `${i ? 'L' : 'M'} ${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
	}).join(' ');
	return (
		<g transform={`translate(${x},${y}) scale(${s * (1 + 0.02 * glow * Math.sin(t * 12))})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
			{glow > 0 ? <circle r={330} fill="#FFE14D" opacity={0.25 + 0.12 * Math.sin(t * 9)} /> : null}
			<circle r={228} fill="#F28C8C" stroke={INK} strokeWidth={14} />
			<path d={d} stroke={INK} strokeWidth={82} />
			<path d={d} stroke="#FFC2B8" strokeWidth={62} />
			<path d={d} stroke={glow > 0 ? '#FFD23F' : '#F28C8C'} strokeWidth={13} strokeDasharray="30 22" strokeDashoffset={-t * 90} />
		</g>
	);
};

const Panel: React.FC<{x: number; y: number; w: number; h: number; children: React.ReactNode}> = ({x, y, w, h, children}) => (
	<g transform={`translate(${x},${y})`}>
		<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={36} fill="#2C3E5C" stroke={INK} strokeWidth={13} />
		{children}
	</g>
);

const Mic: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<g transform={`translate(${x},${y}) rotate(24) scale(${s})`}>
		<path d="M -13,20 L -8,110 L 8,110 L 13,20 Z" fill="#22303F" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
		<circle r={30} fill="#B9C5D0" stroke={INK} strokeWidth={8} />
		<path d="M -22,-10 L 22,-10 M -22,8 L 22,8 M -8,-26 L -8,26 M 10,-26 L 10,26" stroke={INK} strokeWidth={3} opacity={0.5} />
	</g>
);

export const GiongNoiArt: React.FC<ArtProps> = ({shot, tau, t, b, family, uid}) => {
	const e = (n: string) => tau - b(n);
	switch (shot) {
		case 'mo-dau': {
			const n = e('nghe');
			const g = e('giat');
			return (
				<g>
					<Room uid={uid} a="#E9DFFB" b="#C9B4F2" floor="#8A6AB8" />
					<Person x={320} s={1.75} t={t} bare mood={g > 0 ? 'scared' : 'ok'} spike={g > 0 ? Math.min(1, g * 5) : 0} look={[0.9, -0.1]} handL={g > 0 ? [-60, -236] : [-78, -120]} handR={[112, -166]} />
					<Cheeks x={320} y={G - 4} s={1.75} o={fade(g)} />
					{n > 0 ? <Waves x={760} y={690} e={n} t={t} r0={150} r1={420} n={4} color={AIR} w={18} /> : null}
					<Phone x={760} y={760} s={1.25} rot={8 + (n > 0 ? 3 * Math.sin(t * 30) : 0)} t={t} on={n > 0} />
					{g > 0 ? <Boom x={330} y={480} text="HẢ?!" fs={100} family={family} e={g} /> : null}
				</g>
			);
		}
		case 'may-hong': {
			const d = e('dt');
			const v = e('dung');
			return (
				<g>
					<Room uid={uid} a="#E9DFFB" b="#C9B4F2" floor="#8A6AB8" />
					<Person x={540} s={1.35} t={t} bare mood={v > 0 ? 'wow' : 'think'} handL={[-60, -170]} handR={[60, -170]} look={[0, 0.4]} />
					<Phone x={540 + (d > 0 && v < 0 ? 12 * Math.sin(t * 34) : 0)} y={990} s={0.42} t={t} />
					<Cross x={540} y={560} s={1.9} e={v < 0 ? tau - b('dt') - 0.55 : 0} />
					{[190, 890].map((x, i) => (
						<g key={x}>
							<Person x={x} y={G - 4 + (v > 0 ? 12 * Math.abs(Math.sin(t * 7 + i)) : 0)} s={1.3} t={t + i} shirt={i ? '#2FCB70' : '#3D9BE9'} cap={i ? '#F0314A' : '#7A4AB8'} mood={v > 0 ? 'happy' : 'ok'} look={[i ? -0.8 : 0.8, 0]} handL={v > 0 && i ? [-96, -210] : [-78, -120]} handR={v > 0 && !i ? [96, -210] : [78, -120]} />
							<Tick x={x} y={700} s={1.4} e={v - i * 0.15} />
						</g>
					))}
				</g>
			);
		}
		case 'duong-1': {
			const r = e('ra');
			const v = e('vao');
			return (
				<g>
					<Full uid={uid} a="#CBEAFB" b="#8FD0F2" y0={200} y1={1300} />
					<Head t={t} talk={1} />
					{r > 0 ? <Waves x={880} y={870} e={r} t={t} r0={20} r1={260} n={4} color={AIR} a0={-60} a1={50} w={20} /> : null}
					{r > 0 ? <path d={`M ${AIRP.map((p) => p.join(',')).join(' L ')}`} fill="none" stroke="#FFFFFF" strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" opacity={0.55} pathLength={1} strokeDasharray={`${clamp01(v > 0 ? 0.6 + v : r * 0.45)} 2`} /> : null}
					{r > 0 ? <Flow pts={AIRP} t={t} speed={420} gap={74} r={15} open={v > 0 ? clamp01(0.6 + v) : clamp01(Math.min(0.62, r * 0.45))} color={AIR} /> : null}
					<Pill x={300} y={1215} text="QUA KHÔNG KHÍ" fs={54} family={family} e={v} bg={AIR} fg="#FFFFFF" />
				</g>
			);
		}
		case 'duong-2': {
			const x = e('xuong');
			return (
				<g>
					<Full uid={uid} a="#3A2F6E" b="#1F1846" y0={200} y1={1300} />
					<Head t={t} talk={1} cut hot={x} />
					{x > 0 ? <Flow pts={BONEP} t={t} speed={460} gap={54} r={17} open={clamp01(x * 1.6)} color={BONE} /> : null}
					{x > 0 ? <Waves x={600} y={1010} e={x} t={t} r0={30} r1={400} n={4} color={BONE} w={18} /> : null}
					<Quest x={200} y={460} s={0.6} e={e('bi')} t={t} family={family} n={x > 0 ? 0 : 2} />
					<Pill x={300} y={1190} text="QUA XƯƠNG" fs={56} family={family} e={x} bg={BONE} />
				</g>
			);
		}
		case 'oc-tai': {
			const g = e('gap');
			const o = e('oc');
			return (
				<g>
					<Full uid={uid} a="#F7B8A8" b="#D9785F" y0={200} y1={1300} />
					<path d="M -200,640 L 240,690" stroke={INK} strokeWidth={196} />
					<path d="M -200,640 L 240,690" stroke="#FFE3D0" strokeWidth={170} />
					<path d="M 252,600 L 262,790" stroke="#D98BB4" strokeWidth={26} strokeLinecap="round" />
					<path d="M 680,2300 C 700,1500 640,1230 590,1090" stroke={INK} strokeWidth={196} fill="none" />
					<path d="M 680,2300 C 700,1500 640,1230 590,1090" stroke="#F4F0E2" strokeWidth={170} fill="none" />
					<Cochlea x={600} y={740} s={1.25} glow={Math.max(0, o)} t={t} />
					{g > -0.3 ? <Flow pts={[[-60, 655], [260, 690], [420, 720]]} t={t} speed={360} gap={70} r={20} color={AIR} /> : null}
					{g > -0.3 ? <Flow pts={[[660, 1700], [650, 1400], [640, 1200], [600, 1010]]} t={t} speed={360} gap={70} r={20} color={BONE} /> : null}
					<Pill x={170} y={500} text="KHÔNG KHÍ" fs={42} family={family} e={tau - 0.1} bg={AIR} fg="#FFFFFF" />
					<Pill x={860} y={1210} text="XƯƠNG" fs={42} family={family} e={tau - 0.2} bg={BONE} />
					<Pill x={600} y={400} text="ỐC TAI" fs={66} family={family} e={o} bg="#FFD23F" />
				</g>
			);
		}
		case 'am-tram': {
			const k = easeInOut(clamp01(e('tram') / 0.6));
			const a = e('am');
			return (
				<g>
					<Full uid={uid} a="#3B2A66" b="#1C1238" y0={200} y1={1240} />
					{a > 0 ? <path d="M 660,-100 L 820,-100 L 1060,1240 L 420,1240 Z" fill="#FFE98A" opacity={0.4 * fade(a)} /> : null}
					<rect x={-900} y={1236} width={3000} height={1700} fill="#5B3F86" stroke={INK} strokeWidth={9} />
					<Panel x={280} y={760} w={440} h={600}>
						<Slider x={-130} y={210} h={420} k={lerp(0.42, 0.92 + 0.02 * Math.sin(t * 10), k)} label="TRẦM" family={family} color={BONE} />
						<Slider x={0} y={210} h={420} k={0.5 + 0.03 * Math.sin(t * 6)} label="VỪA" family={family} color="#2FCB70" />
						<Slider x={130} y={210} h={420} k={0.5 + 0.03 * Math.cos(t * 7)} label="CAO" family={family} color={AIR} />
					</Panel>
					<Arrow x={150} y={420} len={0.01} e={0} />
					<Person x={750} s={1.65} t={t} bare mood={a > 0 ? 'happy' : 'ok'} shirt={a > 0 ? '#16243A' : '#FF8A3D'} handL={a > 0 ? [-120, -210 + 10 * Math.sin(t * 4)] : [-78, -120]} handR={[34, -186]} />
					<Mic x={810} y={905} s={0.95} />
					{a > 0 ? [0, 1, 2, 3].map((i) => {
						const p = cyc(t * 0.5 + i / 4);
						return <path key={i} transform={`translate(${640 + i * 90 + 20 * Math.sin(t * 3 + i)},${700 - p * 260}) scale(${1.1})`} d="M 0,0 a 16,12 0 1 1 -1,-4 L -1,-60 L 30,-50 L 30,-34 L 6,-42" fill="#FFD23F" stroke={INK} strokeWidth={5} opacity={Math.min(1, (1 - p) * 4)} />;
					}) : null}
				</g>
			);
		}
		case 'may-ghi': {
			const m = e('mot');
			const x = easeInOut(clamp01(e('mat') / 0.6));
			return (
				<g>
					<Full uid={uid} a="#CBEAFB" b="#8FD0F2" y0={200} y1={1240} />
					<rect x={-900} y={1236} width={3000} height={1700} fill="#5F8FB0" stroke={INK} strokeWidth={9} />
					<Person x={210} s={1.45} t={t} bare mood="wow" look={[0.9, 0]} />
					<Phone x={560} y={820} s={1.2} t={t} />
					{m > -0.2 ? <Flow pts={[[300, 850], [350, 760], [430, 740]]} t={t} speed={260} gap={52} r={16} color={AIR} /> : null}
					<path d="M 270,960 L 370,960" stroke={BONE} strokeWidth={26} strokeLinecap="round" strokeDasharray="2 40" />
					<Cross x={400} y={962} s={0.85} e={m - 0.3} />
					<Panel x={870} y={760} w={320} h={640}>
						<Slider x={-74} y={230} h={440} k={lerp(0.9, 0.12, x)} label="TRẦM" family={family} color={BONE} fs={38} />
						<Slider x={78} y={230} h={440} k={0.52 + 0.03 * Math.sin(t * 7)} label="CAO" family={family} color={AIR} fs={38} />
					</Panel>
					<Pill x={330} y={440} text="CHỈ NGHE ĐƯỢC 1 ĐƯỜNG" fs={36} family={family} e={m} bg={AIR} fg="#FFFFFF" />
				</g>
			);
		}
		case 'the-gioi': {
			const g = e('gan');
			const m = e('moi');
			return (
				<g>
					<Waves x={540} y={860} e={tau} t={t} r0={60} r1={560} n={6} color={AIR} w={18} />
					<Person x={170} s={1.2} t={t} shirt="#2FCB70" cap="#F0314A" mood={m > 0 ? 'happy' : 'ok'} look={[0.9, 0]} />
					<Person x={910} s={1.2} t={t + 1} shirt="#C9487A" cap="#7A4AB8" mood={m > 0 ? 'happy' : 'ok'} look={[-0.9, 0]} />
					<Person x={540} s={1.45} t={t} bare mood={g > 0 ? 'wow' : 'ok'} handL={[-96, -190]} handR={[96, -190]} />
					<Cat x={330} y={1180} s={0.5} t={t} mood={m > 0 ? 'vui' : 'ok'} />
					{[170, 910].map((x, i) => <Tick key={x} x={x} y={760} s={1.3} e={m - i * 0.12} />)}
					<Pill x={540} y={600} text="AI CŨNG NGHE GIỌNG NÀY" fs={46} family={family} e={m} bg={AIR} fg="#FFFFFF" />
				</g>
			);
		}
		case 'khong-sao': {
			const n = e('nhieu');
			return (
				<g>
					<Room uid={uid} a="#FFE4EC" b="#F9BFD0" floor="#C96F8E" />
					{n > 0
						? [120, 330, 750, 960].map((x, i) => (
								<g key={x} transform={`translate(0,${lerp(500, 0, pop(n - i * 0.1))})`}>
									<Person x={x} y={1180} s={1} t={t + i} shirt={['#2FCB70', '#3D9BE9', '#7A4AB8', '#FFD23F'][i]} cap={['#F0314A', '#16243A', '#FF7B39', '#2563A8'][i]} mood="scared" phone handR={[66, -200]} />
									<Cheeks x={x} y={1180} s={1} />
								</g>
							))
						: null}
					<Person x={540} s={1.75} t={t} bare mood="scared" handL={[-46, -236]} handR={[46, -236]} />
					<Cheeks x={540} y={G - 4} s={1.75} />
					<path transform={`translate(540,${lerp(1000, 812, easeInOut(clamp01((e('nguong') + 0.1) / 0.35)))}) rotate(${3 * Math.sin(t * 6)})`} d="M -110,-60 Q 0,-84 110,-60 Q 134,0 110,60 Q 0,84 -110,60 Q -134,0 -110,-60 Z" fill="#FFFFFF" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
				</g>
			);
		}
		case 'quen-dan': {
			const q = e('quen');
			return (
				<g>
					<Room uid={uid} a="#D7F2E3" b="#A5DDBF" floor="#5FA883" />
					<Person x={540} y={G - 4 + 12 * Math.abs(Math.sin(t * 5))} s={1.85} t={t} bare ears mood={q > -0.2 ? 'happy' : e('la') > 0 ? 'think' : 'ok'} look={[0.5 * Math.sin(t * 5), 0]} handL={[-100, -200]} handR={[100, -200]} />
					{[0, 1, 2].map((i) => {
						const p = cyc(t * 0.45 + i / 3);
						return <path key={i} transform={`translate(${[170, 290, 800][i] + 24 * Math.sin(t * 3 + i)},${760 - p * 300}) scale(1.6)`} d="M 0,0 a 16,12 0 1 1 -1,-4 L -1,-60 L 30,-50 L 30,-34 L 6,-42" fill={['#FFD23F', '#FF7B39', AIR][i]} stroke={INK} strokeWidth={5} opacity={Math.min(1, p * 6, (1 - p) * 4)} />;
					})}
					{q > 0 ? <path transform={`translate(890,480) scale(${1.5 * pop(q) * (1 + 0.06 * Math.sin(t * 8))})`} d="M 0,46 C -90,-10 -60,-76 -20,-66 C -6,-62 0,-48 0,-42 C 0,-48 6,-62 20,-66 C 60,-76 90,-10 0,46 Z" fill="#F0314A" stroke={INK} strokeWidth={9} strokeLinejoin="round" /> : null}
				</g>
			);
		}
		default: {
			const g = e('bit');
			const d = e('do');
			return (
				<g>
					<Full uid={uid} a="#CBEAFB" b="#8FD0F2" y0={200} y1={1300} />
					<g transform="translate(-130,90) scale(0.94)">
						<Head t={t} talk={1} earBlock={g} />
						<Flow pts={AIRP} t={t} speed={360} gap={80} r={14} open={g > 0 ? 0.35 : 1} color={AIR} />
					</g>
					<g opacity={d > 0 ? 1 : 0}>
						<Panel x={890} y={700} w={270} h={560}>
							<Slider x={0} y={190} h={380} k={0.5 + 0.38 * Math.sin(t * 2.6)} label="CAO / TRẦM" family={family} color="#FFD23F" fs={34} />
						</Panel>
						<Quest x={890} y={1090} s={0.55} e={d} t={t} family={family} n={2} />
					</g>
				</g>
			);
		}
	}
};
void along;
