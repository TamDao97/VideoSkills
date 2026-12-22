// Tập "Vì sao ngâm nước lâu ngón tay lại nhăn?" — thần kinh ra lệnh co mạch, da bị kéo lõm
import React from 'react';
import {clamp01, easeInOut, lerp, rnd} from '../cartoon/draw';
import type {ArtProps} from './ChimDien';
import {Arrow, Cross, cyc, fade, Full, Pill, pop, Quest, Tick, Txt, Water, Zoom} from './Kit';
import {Balance, Drop, Hand, Room, SKIN, Table} from './Kit2';
import {along} from './Nha';
import {Bolt, INK, Person, type Pt} from './World';

const Raisin: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (
	<g transform={`translate(${x},${y}) rotate(${5 * Math.sin(t * 3)}) scale(${s})`}>
		<path d="M -96,-10 C -110,-60 -60,-92 -30,-78 C 0,-100 60,-90 78,-58 C 112,-40 108,20 86,40 C 70,80 10,84 -18,72 C -60,88 -104,48 -96,-10 Z" fill="#6B3A6E" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
		<path d="M -70,-40 Q -50,-56 -34,-44 M 30,-62 Q 50,-60 62,-40 M -78,24 Q -64,40 -50,34 M 46,46 Q 64,40 72,22 M -20,58 Q 0,64 18,56 M -16,-66 Q -4,-54 10,-66" stroke="#3E1F42" strokeWidth={8} strokeLinecap="round" fill="none" />
		<circle cx={-26} cy={-10} r={9} fill="#FFF" />
		<circle cx={28} cy={-10} r={9} fill="#FFF" />
		<circle cx={-24} cy={-9} r={4.5} fill={INK} />
		<circle cx={30} cy={-9} r={4.5} fill={INK} />
		<path d="M -14,24 Q 2,12 18,24" stroke="#FFF" strokeWidth={7} strokeLinecap="round" fill="none" />
	</g>
);

/** Bồn tắm nhìn ngang, vẽ đè lên người */
const Tub: React.FC<{t: number; y?: number}> = ({t, y = 960}) => (
	<g>
		<path d={`M 60,${y} L 1020,${y} L 960,${y + 270} Q 950,${y + 290} 900,${y + 290} L 180,${y + 290} Q 130,${y + 290} 120,${y + 270} Z`} fill="#FFFFFF" stroke={INK} strokeWidth={13} strokeLinejoin="round" />
		<path d={`M 150,${y + 250} L 930,${y + 250}`} stroke="#D5E4EA" strokeWidth={26} strokeLinecap="round" />
		<rect x={26} y={y - 26} width={1028} height={52} rx={26} fill="#FFFFFF" stroke={INK} strokeWidth={13} />
		{Array.from({length: 13}, (_, i) => (
			<circle key={i} cx={110 + i * 72} cy={y - 44 - rnd(i) * 26 + 5 * Math.sin(t * 2 + i)} r={30 + rnd(i + 4) * 26} fill="#FFFFFF" stroke="#BFE3F5" strokeWidth={6} opacity={0.96} />
		))}
	</g>
);

/** Chậu nước trong suốt; vẽ sau bàn tay */
const Basin: React.FC<{x: number; y: number; w: number; h: number; t: number; uid: string}> = ({x, y, w, h, t, uid}) => (
	<g>
		<Water uid={`${uid}b${x}`} x0={x - w / 2 + 14} x1={x + w / 2 - 14} y0={y - h * 0.8} y1={y - 8} t={t} o={0.55} amp={5} />
		<path d={`M ${x - w / 2},${y - h} L ${x - w / 2 + 18},${y - 22} Q ${x - w / 2 + 22},${y} ${x - w / 2 + 50},${y} L ${x + w / 2 - 50},${y} Q ${x + w / 2 - 22},${y} ${x + w / 2 - 18},${y - 22} L ${x + w / 2},${y - h}`} fill="#DFF3FF" fillOpacity={0.25} stroke={INK} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" />
	</g>
);

const Brain: React.FC<{x: number; y: number; s: number; talk: number}> = ({x, y, s, talk}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path d="M -120,20 C -160,-20 -130,-80 -90,-80 C -80,-126 -20,-130 0,-104 C 26,-134 90,-120 94,-78 C 140,-74 156,-10 118,20 C 120,66 60,86 34,64 C 10,90 -40,86 -50,62 C -90,76 -128,56 -120,20 Z" fill="#FF9DB5" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
		<path d="M 0,-100 L 0,-60 M -80,-50 Q -56,-60 -46,-40 M 50,-66 Q 76,-60 74,-36 M -96,20 Q -76,4 -60,20 M 66,34 Q 86,30 92,8" stroke="#D9607F" strokeWidth={9} strokeLinecap="round" fill="none" />
		<circle cx={-26} cy={-14} r={10} fill={INK} />
		<circle cx={30} cy={-14} r={10} fill={INK} />
		<path d="M -44,-40 l 28,10 M 48,-40 l -28,10" stroke={INK} strokeWidth={8} strokeLinecap="round" />
		<ellipse cx={4} cy={24} rx={16} ry={8 + 12 * talk} fill="#7C2A2A" stroke={INK} strokeWidth={6} />
		<g transform="translate(96,40) rotate(20)">
			<path d="M 0,-16 L 90,-54 L 90,54 L 0,16 Z" fill="#FFD23F" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
			<rect x={-34} y={-20} width={40} height={40} rx={8} fill="#F0314A" stroke={INK} strokeWidth={9} />
		</g>
	</g>
);

/** Cắt ngang da đầu ngón tay */
const Skin: React.FC<{uid: string; t: number; nuoc: number; day: number; co: number; lom: number; family: string}> = ({uid, t, nuoc, day, co, lom, family}) => {
	const sy = (x: number, k = 1) => 560 + k * lom * 170 * (0.5 - 0.5 * Math.cos(x / 62));
	const line = (off: number, k: number) => Array.from({length: 74}, (_, i) => `${i ? 'L' : 'M'} ${-200 + i * 20},${(sy(-200 + i * 20, k) + off).toFixed(1)}`).join(' ');
	const vw = lerp(96, 40, co);
	const V = 'M -200,1080 C 100,1020 240,1140 540,1080 S 960,1020 1300,1090';
	return (
		<g>
			<Full uid={uid} a="#7CCBF2" b="#4FB3E8" y0={100} y1={600} />
			{Array.from({length: 12}, (_, i) => (
				<circle key={i} cx={rnd(i) * 1080} cy={300 + rnd(i + 5) * 230 + 14 * Math.sin(t * 2 + i)} r={8 + rnd(i + 9) * 12} fill="#FFFFFF" opacity={0.5} />
			))}
			<path d={`${line(0, 1)} L 1300,3600 L -200,3600 Z`} fill="#F9D9AE" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
			<path d={`${line(120, 0.7)} L 1300,3600 L -200,3600 Z`} fill="#F2A08C" stroke="#D9785F" strokeWidth={7} />
			<path d={`${line(330, 0.3)} L 1300,3600 L -200,3600 Z`} fill="#E8806F" opacity={0.6} />
			{/* ống mồ hôi */}
			{[195, 585, 975].map((x, i) => {
				const y0 = sy(x);
				const pts: Pt[] = [[x, y0], [x + 22, y0 + 90], [x - 20, y0 + 180], [x + 18, y0 + 270], [x, 930]];
				const d = `M ${pts[0][0]},${pts[0][1]} ${pts.slice(1).map((p) => `L ${p[0]},${p[1]}`).join(' ')}`;
				return (
					<g key={x} strokeLinecap="round" strokeLinejoin="round" fill="none">
						<path d={d} stroke="#C9604A" strokeWidth={46} />
						<path d={d} stroke="#FFE3D0" strokeWidth={30} />
						{nuoc > 0 ? <path d={d} stroke="#3D9BE9" strokeWidth={24} pathLength={1} strokeDasharray={`${clamp01(nuoc / 1.2 - i * 0.1)} 2`} /> : null}
						{nuoc > 0.4
							? [0, 0.5].map((o) => {
									const [px, py] = along(pts, cyc(t * 0.5 + o + i * 0.2));
									return <Drop key={o} x={px} y={py} r={15} />;
								})
							: null}
					</g>
				);
			})}
			{/* mạch máu */}
			<path d={V} fill="none" stroke={INK} strokeWidth={vw + 26} />
			<path d={V} fill="none" stroke="#F0314A" strokeWidth={vw} />
			{Array.from({length: 9}, (_, i) => {
				const [px, py] = along([[-100, 1070], [160, 1062], [380, 1100], [540, 1080], [760, 1055], [960, 1058], [1200, 1084]], cyc(t * 0.12 * (1 - 0.6 * co) + i / 9));
				return <ellipse key={i} cx={px} cy={py} rx={vw * 0.26} ry={vw * 0.18} fill="#B3142B" />;
			})}
			{co > 0 ? [300, 780].map((x) => [-1, 1].map((d) => <Arrow key={`${x}${d}`} x={x} y={1082 + d * 150} len={92} rot={d > 0 ? -90 : 90} w={30} e={co * 2} />)) : null}
			{/* dây thần kinh */}
			{day > 0 ? (
				<g>
					<path d="M 390,1500 L 390,980 M 390,1240 L 300,1000 M 390,1200 L 500,1000 M 760,1500 L 760,980 M 760,1240 L 680,1010 M 760,1200 L 860,1000" stroke={INK} strokeWidth={26} fill="none" strokeLinecap="round" />
					<path d="M 390,1500 L 390,980 M 390,1240 L 300,1000 M 390,1200 L 500,1000 M 760,1500 L 760,980 M 760,1240 L 680,1010 M 760,1200 L 860,1000" stroke="#FFD93B" strokeWidth={13} fill="none" strokeLinecap="round" />
					<Bolt pts={[[390, 1500], [390, 1000]]} t={t} w={5} amp={14} o={0.5 + 0.5 * Math.sin(t * 12)} />
					<Bolt pts={[[760, 1500], [760, 1000]]} t={t} w={5} amp={14} seed={3} o={0.5 + 0.5 * Math.cos(t * 12)} />
				</g>
			) : null}
			<Pill x={385} y={720} text="LỖ MỒ HÔI" fs={38} family={family} e={nuoc} bg="#BFE6FF" />
			<Pill x={800} y={1225} text="DÂY THẦN KINH" fs={38} family={family} e={day} bg="#FFD93B" />
			<Pill x={150} y={1110} text="MẠCH MÁU" fs={38} family={family} e={co * 2} bg="#FFC2C9" />
		</g>
	);
};

const Tyre: React.FC<{x: number; y: number; t: number; hot: number}> = ({x, y, t, hot}) => (
	<g transform={`translate(${x},${y})`}>
		<rect x={-170} y={-300} width={340} height={600} rx={120} fill="#3B434E" stroke={INK} strokeWidth={14} />
		{Array.from({length: 7}, (_, i) => {
			const yy = -330 + cyc(i / 7 + t * 0.25) * 660;
			return Math.abs(yy) > 270 ? null : (
				<g key={i}>
					<path d={`M -160,${yy - 26} L -20,${yy + 26} M 160,${yy - 26} L 20,${yy + 26}`} stroke={INK} strokeWidth={30} strokeLinecap="round" />
					{hot > 0 ? <path d={`M -160,${yy - 26} L -20,${yy + 26} M 160,${yy - 26} L 20,${yy + 26}`} stroke="#5BC1F5" strokeWidth={17} strokeLinecap="round" opacity={fade(hot)} /> : null}
				</g>
			);
		})}
		<rect x={-14} y={-290} width={28} height={580} fill={INK} />
		{hot > 0 ? <rect x={-7} y={-286} width={14} height={572} fill="#5BC1F5" opacity={fade(hot)} /> : null}
		{hot > 0
			? Array.from({length: 10}, (_, i) => {
					const p = cyc(t * 1.1 + i / 10);
					const d = i % 2 ? 1 : -1;
					return <Drop key={i} x={d * (170 + p * 110)} y={-200 + rnd(i) * 440 + p * p * 60} r={16} o={1 - p} />;
				})
			: null}
	</g>
);

const Finger: React.FC<{x: number; y: number; s?: number; wr: number; w?: number; t: number; hot?: number; tint?: string}> = ({x, y, s = 1, wr, w = 1, t, hot = 0, tint = SKIN}) => (
	<g transform={`translate(${x},${y}) scale(${s * w},${s})`}>
		<path d="M -130,330 L -130,-160 C -130,-330 130,-330 130,-160 L 130,330" fill={tint} stroke={INK} strokeWidth={14} strokeLinejoin="round" />
		{[-210, -150, -90, -30, 30].map((yy, i) => (
			<g key={yy} fill="none" strokeLinecap="round" opacity={clamp01(wr * 1.4)}>
				<path d={`M ${-104 + (i === 0 ? 34 : 0)},${yy} q 26,${-34 * wr} 52,0 q 26,${36 * wr} 52,0 q 26,${-34 * wr} 52,0 ${i === 0 ? '' : `q 22,${30 * wr} 48,0`}`} stroke="#B87950" strokeWidth={17} />
				{hot > 0 ? <path d={`M ${-104 + (i === 0 ? 34 : 0)},${yy} q 26,${-34 * wr} 52,0 q 26,${36 * wr} 52,0 q 26,${-34 * wr} 52,0 ${i === 0 ? '' : `q 22,${30 * wr} 48,0`}`} stroke="#5BC1F5" strokeWidth={10} opacity={fade(hot)} /> : null}
			</g>
		))}
		<path d="M -120,190 Q 0,216 120,190" stroke="#D99A6C" strokeWidth={9} fill="none" />
		{hot > 0
			? Array.from({length: 8}, (_, i) => {
					const p = cyc(t * 1.1 + i / 8);
					const d = i % 2 ? 1 : -1;
					return <Drop key={i} x={d * (130 + p * 90)} y={-210 + rnd(i + 3) * 250 + p * p * 60} r={16} o={1 - p} />;
				})
			: null}
	</g>
);

export const NgonTayArt: React.FC<ArtProps> = ({shot, tau, t, b, family, uid}) => {
	const e = (n: string) => tau - b(n);
	switch (shot) {
		case 'mo-dau': {
			const w = easeInOut(clamp01(e('teo') / 0.8));
			return (
				<g>
					<Room uid={uid} a="#D8F0EE" b="#A9DDD8" tile floor="#8FB9C9" />
					<Hand x={760} y={730} s={1.25} rot={6 + 2 * Math.sin(t * 2)} wr={w} arm={400} />
					<Person x={300} y={1210} s={1.3} t={t} bare mood={w > 0.2 ? 'wow' : 'happy'} look={[0.9, -0.3]} handL={[-90, -200]} handR={[96, -210]} />
					<Tub t={t} />
					{e('nho') > 0 ? <Raisin x={300} y={560} s={1.15 * pop(e('nho'))} t={t} /> : null}
				</g>
			);
		}
		case 'doan': {
			const k = easeInOut(clamp01(e('phong') / 0.6));
			return (
				<g>
					<Full uid={uid} a="#CBEAFB" b="#8FD0F2" y0={200} y1={1300} />
					{Array.from({length: 12}, (_, i) => {
						const p = cyc(tau * 0.7 + i / 12);
						const d = i % 2 ? 1 : -1;
						return <Drop key={i} x={540 + d * lerp(500, 150, p)} y={420 + rnd(i) * 560} r={24} o={Math.min(1, (1 - p) * 4)} />;
					})}
					<Finger x={540} y={880} s={1.3 + 0.12 * k} w={1 + 0.4 * k} wr={0.15} t={t} tint="#FBD9A8" />
					{Array.from({length: 14}, (_, i) => (
						<ellipse key={i} cx={420 + rnd(i) * 240} cy={640 + rnd(i + 20) * 460} rx={11 + 8 * k} ry={8 + 6 * k} fill="#E0A872" />
					))}
					<Quest x={250} y={420} s={0.6} e={tau - 0.2} t={t} family={family} n={2} />
					<Cross x={540} y={820} s={2.4} e={e('sai')} />
				</g>
			);
		}
		case 'than-kinh': {
			const w = easeInOut(clamp01((tau - 0.6) / 1.6));
			return (
				<g>
					<Room uid={uid} a="#E6EEF8" b="#C6D6EA" />
					<Table y={1120} />
					<Hand x={290} y={690} s={0.92} rot={180} wr={w} arm={560} nerve={0.85} t={t} />
					<Hand x={790} y={690} s={0.92} rot={180} flip wr={0} arm={560} nerve={fade(e('dut'))} cut nc="#8E9AA6" t={t} />
					<Basin uid={uid} x={290} y={1118} w={440} h={330} t={t} />
					<Basin uid={uid} x={790} y={1118} w={440} h={330} t={t} />
					<Pill x={290} y={1210} text="BÌNH THƯỜNG" fs={40} family={family} e={tau - 0.2} />
					<Pill x={790} y={1210} text="HỎNG DÂY" fs={40} family={family} e={e('dut')} bg="#F0314A" fg="#FFFFFF" />
					<Boomless x={790} y={860} e={e('tron')} />
				</g>
			);
		}
		case 'ra-lenh': {
			const l = e('lenh');
			const w = easeInOut(clamp01(e('teo') / 0.5));
			return (
				<g>
					<Full uid={uid} a="#4B3B8F" b="#2A1F5C" y0={200} y1={1300} />
					<path d="M 250,700 C 260,980 520,1220 760,1330" fill="none" stroke={INK} strokeWidth={36} />
					<path d="M 250,700 C 260,980 520,1220 760,1330" fill="none" stroke="#FFD93B" strokeWidth={18} />
					{l > 0 ? <Bolt pts={[[250, 700], [300, 920], [470, 1130], [760, 1330]]} t={t} w={7} amp={22} /> : null}
					<Hand x={770} y={820} s={1.05} rot={4} wr={w} arm={560} nerve={l > 0 ? 1 : 0.3} t={t} />
					<Brain x={270} y={560} s={1.35 + (l > 0 ? 0.06 * Math.sin(t * 14) : 0)} talk={l > 0 ? Math.abs(Math.sin(t * 12)) : 0} />
					{l > 0 ? (
						<g transform={`translate(610,420) rotate(-6) scale(${pop(l)})`}>
							<Txt x={0} y={0} fs={96} family={family} fill="#FFD23F">
								NHĂN LẠI!
							</Txt>
						</g>
					) : null}
				</g>
			);
		}
		case 'soi-trong':
			return <Skin uid={uid} t={t} family={family} nuoc={Math.max(0, e('nuoc'))} day={Math.max(0, e('day'))} co={easeInOut(clamp01(e('co') / 0.7))} lom={0} />;
		case 'lom-xuong':
			return (
				<g>
					<Skin uid={uid} t={t} family={family} nuoc={3} day={3} co={1} lom={0.25 * easeInOut(clamp01(e('xep') / 0.5)) + 0.75 * easeInOut(clamp01(e('lom') / 0.8))} />
					{[195, 585, 975].map((x) => (
						<Arrow key={x} x={x} y={400} len={150} rot={90} w={44} e={e('lom')} />
					))}
				</g>
			);
		case 'de-lam-gi':
			return (
				<g>
					<Room uid={uid} a="#D8F0EE" b="#A9DDD8" tile floor="#8FB9C9" />
					<Hand x={215} y={760} s={0.95} rot={-8} flip wr={1} arm={420} />
					<Hand x={865} y={760} s={0.95} rot={8} wr={1} arm={420} />
					<Person x={540} s={1.5} t={t} bare mood="think" look={[0.6 * Math.sin(t * 2), -0.2]} handL={[-150, -130]} handR={[150, -130]} />
					<Quest x={540} y={560} s={0.95} e={e('hoi')} t={t} family={family} />
				</g>
			);
		case 'lop-xe': {
			const h = e('ranh');
			return (
				<g>
					<Full uid={uid} a="#9DB4C8" b="#6F88A0" y0={200} y1={1100} />
					<rect x={-600} y={1060} width={2400} height={1600} fill="#4A5563" stroke={INK} strokeWidth={10} />
					<ellipse cx={540} cy={1130} rx={620} ry={52} fill="#7CC7F0" opacity={0.75} />
					{Array.from({length: 26}, (_, i) => {
						const p = cyc(t * 1.6 + rnd(i));
						return <path key={i} d={`M ${rnd(i * 3) * 1080},${-60 + p * 1150} l -10,46`} stroke="#E1F1FC" strokeWidth={6} strokeLinecap="round" opacity={0.6} />;
					})}
					<Tyre x={285} y={780} t={t} hot={h} />
					<Finger x={800} y={800} s={1.05} wr={1} t={t} hot={h} />
					<Tick x={285} y={480} s={1.7} e={e('bam')} />
					<Tick x={800} y={480} s={1.7} e={e('bam') - 0.15} />
				</g>
			);
		}
		case 'nhat-bi': {
			const g = Math.max(0, e('thi'));
			const lane = (x: number, wr: number, sp: number, slip: boolean, name: string, bg: string) => {
				const p = cyc(g * sp);
				const up = Math.sin(Math.PI * p);
				const drop = slip && Math.floor(g * sp) % 2 === 0 && p > 0.3 ? (p - 0.3) / 0.7 : 0;
				const n = Math.max(0, Math.floor(g * sp * (slip ? 0.5 : 1)));
				const y = 760 - up * 160;
				return (
					<g key={name}>
						<Hand x={x} y={y - 30} s={0.62} rot={180} wr={wr} arm={900} />
						{p < 0.55 && g > 0 ? <circle cx={x + 18} cy={drop ? lerp(y + 170, 1060, drop * drop) : y + 170} r={26} fill="#F0314A" stroke={INK} strokeWidth={7} /> : null}
						<Basin uid={`${uid}${x}`} x={x} y={1118} w={440} h={300} t={t} />
						{Array.from({length: 9}, (_, i) => (
							<circle key={i} cx={x - 150 + (i % 5) * 72 + (i > 4 ? 36 : 0)} cy={1082 - (i > 4 ? 46 : 0)} r={26} fill={['#F0314A', '#FFD23F', '#2FCB70', '#3D9BE9', '#C9A2FF'][i % 5]} stroke={INK} strokeWidth={7} />
						))}
						<g transform={`translate(${x},390)`}>
							<rect x={-100} y={-64} width={200} height={128} rx={26} fill="#16243A" stroke="#FFFFFF" strokeWidth={8} />
							<Txt x={0} y={4} fs={96} family={family} fill="#FFD23F">
								{n}
							</Txt>
						</g>
						<Pill x={x} y={1210} text={name} fs={44} family={family} e={tau - 0.1} bg={bg} />
					</g>
				);
			};
			return (
				<g>
					<Room uid={uid} a="#E6EEF8" b="#C6D6EA" />
					<Table y={1120} />
					{lane(290, 1, 1.5, false, 'TAY NHĂN', '#BFF0CF')}
					{lane(790, 0, 1.1, true, 'TAY TRƠN', '#FFFFFF')}
					<Tick x={440} y={390} s={1.2} e={e('nhanh')} />
				</g>
			);
		}
		case 'tranh-cai': {
			const k = Math.sin(t * 2.2) * 7;
			return (
				<g>
					<Full uid={uid} a="#FFF1D2" b="#F6D58E" y0={200} y1={1300} />
					<rect x={-600} y={1120} width={2400} height={1600} fill="#C98B5B" stroke={INK} strokeWidth={9} />
					<Balance x={540} y={590} s={0.96} tilt={k} left={<Hand x={0} y={-105} s={0.5} wr={1} arm={210} />} right={<Hand x={0} y={-105} s={0.5} flip wr={0} arm={210} />} />
					<Pill x={250} y={1210} text="TAY NHĂN" fs={42} family={family} e={tau - 0.1} />
					<Pill x={830} y={1210} text="TAY TRƠN" fs={42} family={family} e={tau - 0.1} />
					<Quest x={540} y={440} s={0.8} e={e('luan')} t={t} family={family} />
				</g>
			);
		}
		case 'phep-thu':
			return (
				<g>
					<Room uid={uid} a="#E0F5EC" b="#B5E3CF" />
					<Person x={250} y={1190} s={1.55} t={t} bare shirt="#FFFFFF" mood={e('ok') > 0 ? 'happy' : 'ok'} look={[0.8, 0.2]} handL={[-92, -130]} handR={[96, -160]} />
					<g transform="translate(400,930) rotate(8)">
						<rect x={-60} y={-80} width={120} height={160} rx={10} fill="#C98B5B" stroke={INK} strokeWidth={8} />
						<rect x={-46} y={-60} width={92} height={128} fill="#FFFFFF" />
						<path d="M -30,-30 l 60,0 M -30,0 l 60,0 M -30,30 l 40,0" stroke="#8E9AA6" strokeWidth={7} strokeLinecap="round" />
					</g>
					<g transform="translate(190,860) scale(0.55)">
						<rect x={-26} y={-80} width={52} height={160} fill="#F0314A" />
						<rect x={-80} y={-26} width={160} height={52} fill="#F0314A" />
					</g>
					<Table y={1120} />
					<Hand x={770} y={680} s={0.95} rot={180} flip wr={easeInOut(clamp01(e('chau') / 1.2))} arm={560} nerve={1} nc={e('ok') > 0 ? '#2FCB70' : '#FFB800'} t={t} />
					<Basin uid={uid} x={770} y={1118} w={460} h={330} t={t} />
					<Tick x={930} y={470} s={1.7} e={e('ok')} />
				</g>
			);
		default:
			return (
				<g>
					<Room uid={uid} a="#D8F0EE" b="#A9DDD8" tile floor="#8FB9C9" />
					<Zoom uid={uid} x={280} y={520} r={195} e={e('teo')} bg="#8FD0F2">
						<Hand x={0} y={70} s={0.66} wr={1} />
					</Zoom>
					<Zoom uid={uid} x={800} y={520} r={195} e={e('teo') - 0.25} bg="#8FD0F2">
						<path d="M -70,220 L -70,40 C -90,-40 -80,-90 -40,-100 L 60,-90 C 90,-60 80,20 76,220 Z" fill={SKIN} stroke={INK} strokeWidth={10} />
						{[-52, -18, 12, 40, 64].map((x, i) => (
							<g key={x}>
								<ellipse cx={x} cy={-116 + i * 5} rx={i === 0 ? 26 : 17} ry={i === 0 ? 34 : 24} fill={SKIN} stroke={INK} strokeWidth={8} />
								<path d={`M ${x - 11},${-124 + i * 5} q 6,-7 11,0 q 6,7 11,0 M ${x - 11},${-110 + i * 5} q 6,-7 11,0 q 6,7 11,0`} stroke="#B87950" strokeWidth={5} fill="none" />
							</g>
						))}
						<path d="M -40,-40 q 20,-14 40,0 q 20,14 40,0 M -46,0 q 24,-14 46,0 q 24,14 46,0" stroke="#B87950" strokeWidth={8} fill="none" strokeLinecap="round" />
					</Zoom>
					<Zoom uid={uid} x={540} y={930} r={235} e={e('bung')} bg="#8FD0F2" ring="#FFD23F">
						<path d="M -190,260 C -230,60 -190,-120 -170,-260 L 170,-260 C 190,-120 230,60 190,260 Z" fill={SKIN} stroke={INK} strokeWidth={12} />
						<path d="M -10,50 q 10,16 20,0" stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />
						<path d="M -120,-120 Q -140,0 -110,90" stroke="#FFE9CF" strokeWidth={20} strokeLinecap="round" fill="none" />
						<Quest x={10} y={-70} s={0.6} e={e('bung') - 0.2} t={t} family={family} n={1} />
					</Zoom>
				</g>
			);
	}
};

/** Vài tia lấp lánh: da vẫn láng */
const Boomless: React.FC<{x: number; y: number; e: number}> = ({x, y, e}) =>
	e <= 0 ? null : (
		<g>
			{[[-90, -20], [80, -60], [20, 70], [-50, 90]].map(([a, c], i) => (
				<path key={i} transform={`translate(${x + a},${y + c}) scale(${pop(e - i * 0.12) * (1 + 0.2 * Math.sin(e * 9 + i))})`} d="M 0,-34 Q 5,-5 34,0 Q 5,5 0,34 Q -5,5 -34,0 Q -5,-5 0,-34 Z" fill="#FFFFFF" stroke={INK} strokeWidth={5} />
			))}
		</g>
	);
