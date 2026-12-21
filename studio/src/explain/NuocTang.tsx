// Tập "Nước lên tầng 30 bằng cách nào?" — bể ngầm, bơm lên bể mái, trọng lực, bơm tăng áp, chia vùng áp lực
import React from 'react';
import {clamp01, easeInOut, easeOut, lerp} from '../cartoon/draw';
import type {ArtProps} from './ChimDien';
import {Arrow, Cross, cyc, Gauge, Pill, pop, Quest, Tick, Txt, Zoom} from './Kit';
import {Flow, G, INK, Person, type PersonMood} from './World';

const N = 30;
const FH = 24;
const BX0 = 110;
const BX1 = 510;
const TOP = G - N * FH; // mái
const RISER = 452;
const BLUE = '#3E95D1';
const fy = (i: number) => G - i * FH; // đáy tầng i (1..30)

type Band = {from: number; to: number; c: string};
const Building: React.FC<{t: number; bands?: Band[]; dark?: number; tank?: number; base?: number; pump?: number; boost?: number; riser?: number; valves?: number}> = ({t, bands = [], dark = 0, tank = 1, base = 1, pump = 0, boost = 0, riser = 1, valves = 0}) => (
	<g>
		{/* tầng hầm */}
		<rect x={BX0 + 10} y={G + 6} width={BX1 - BX0 - 20} height={120} fill="#4A3A30" stroke={INK} strokeWidth={6} />
		<rect x={140} y={G + 26} width={250} height={90} rx={10} fill="#D5DEE8" stroke={INK} strokeWidth={6} />
		<rect x={146} y={G + 26 + 84 * (1 - base)} width={238} height={84 * base} fill={BLUE} opacity={0.85} />
		<g transform={`translate(440,${G + 80}) translate(${pump > 0 ? 2 * Math.sin(t * 50) : 0},0)`}>
			<rect x={-28} y={-34} width={56} height={56} rx={10} fill="#F2B705" stroke={INK} strokeWidth={6} />
			<circle r={12} cy={-6} fill={pump > 0 ? '#2FCB70' : '#8E969F'} stroke={INK} strokeWidth={4} />
		</g>
		{/* thân nhà */}
		<rect x={BX0} y={TOP} width={BX1 - BX0} height={G - TOP} fill="#F3EBDD" stroke={INK} strokeWidth={8} />
		{bands.map((bd, i) => (
			<rect key={i} x={BX0 + 4} y={fy(bd.to)} width={BX1 - BX0 - 8} height={(bd.to - bd.from + 1) * FH} fill={bd.c} opacity={0.55} />
		))}
		{Array.from({length: N}, (_, i) => (
			<g key={i}>
				<line x1={BX0} x2={BX1} y1={fy(i + 1)} y2={fy(i + 1)} stroke={INK} strokeOpacity={0.35} strokeWidth={3} />
				{[0, 1, 2, 3].map((w) => (
					<rect key={w} x={BX0 + 26 + w * 78} y={fy(i + 1) + 7} width={44} height={FH - 14} rx={3} fill={dark > 0.5 ? '#3B4556' : (i * 7 + w * 3) % 5 ? '#9CCBEA' : '#FFE9A8'} />
				))}
			</g>
		))}
		{/* ống đứng */}
		<rect x={RISER - 11} y={TOP - 50} width={22} height={G - TOP + 120} fill="#D5DEE8" stroke={INK} strokeWidth={5} />
		{riser > 0 ? <rect x={RISER - 6} y={lerp(G + 70, TOP - 50, riser)} width={12} height={(G + 70 - (TOP - 50)) * riser} fill={BLUE} /> : null}
		{/* bể mái */}
		<rect x={150} y={TOP - 110} width={240} height={104} rx={14} fill="#D5DEE8" stroke={INK} strokeWidth={7} />
		<rect x={157} y={TOP - 104 + 92 * (1 - tank)} width={226} height={92 * tank} rx={8} fill={BLUE} opacity={0.85} />
		<path d={`M 390,${TOP - 60} L ${RISER},${TOP - 60} L ${RISER},${TOP - 40}`} stroke={INK} strokeWidth={10} fill="none" />
		<g transform={`translate(${BX1 - 40},${TOP - 34}) translate(${boost > 0 ? 2 * Math.sin(t * 50) : 0},0)`}>
			<rect x={-24} y={-26} width={48} height={40} rx={8} fill={boost > 0 ? '#2FCB70' : '#B9C1C9'} stroke={INK} strokeWidth={5} />
		</g>
		{valves > 0
			? [10, 20].map((f) => (
					<g key={f} transform={`translate(${RISER},${fy(f + 1) + FH / 2}) scale(${pop(valves)})`}>
						<path d="M -22,-16 L 22,16 L 22,-16 L -22,16 Z" fill="#F0314A" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
					</g>
				))
			: null}
	</g>
);

/** Vòi nước trong khung phóng to: mode = strong | weak | spray | none */
const Tap: React.FC<{t: number; mode: 'strong' | 'weak' | 'spray' | 'none'; mood?: PersonMood; person?: boolean}> = ({t, mode, mood = 'happy', person = true}) => (
	<g>
		<rect x={-300} y={70} width={600} height={300} fill="#D5DEE8" />
		<path d="M -170,70 Q -170,150 0,150 Q 170,150 170,70 Z" fill="#FFFFFF" stroke={INK} strokeWidth={9} />
		<path d="M -60,-200 L 10,-200 Q 50,-200 50,-160 L 50,-120" fill="none" stroke={INK} strokeWidth={34} strokeLinecap="round" />
		<path d="M -60,-200 L 10,-200 Q 50,-200 50,-160 L 50,-120" fill="none" stroke="#C3CCD6" strokeWidth={20} strokeLinecap="round" />
		<rect x={-80} y={-250} width={40} height={36} rx={8} fill="#2F7FD1" stroke={INK} strokeWidth={6} />
		{mode === 'strong' ? <rect x={34} y={-114} width={32} height={210} rx={14} fill={BLUE} opacity={0.85} /> : null}
		{mode === 'weak'
			? [0, 1, 2].map((i) => {
					const p = cyc(t * 0.9 + i / 3);
					return <path key={i} d={`M 50,${-110 + p * 200} q -10,18 0,26 q 10,-8 0,-26 Z`} fill={BLUE} stroke={INK} strokeWidth={4} />;
				})
			: null}
		{mode === 'spray'
			? Array.from({length: 14}, (_, i) => {
					const a = ((-40 + (i / 13) * 260) * Math.PI) / 180;
					const p = cyc(t * 2 + i * 0.13);
					return <circle key={i} cx={50 + Math.cos(a) * (40 + p * 200)} cy={-100 + Math.sin(a) * (40 + p * 200) + p * p * 60} r={12 - p * 5} fill={BLUE} opacity={1 - p * 0.5} />;
				})
			: null}
		{mode === 'spray' ? <rect x={30} y={-114} width={40} height={60} rx={14} fill={BLUE} /> : null}
		{person ? <Person x={-170} y={330} t={t} s={0.8} bare mood={mood} look={[0.8, -0.3]} handR={[80, -150]} spike={mode === 'spray' ? 0.8 : 0} /> : null}
	</g>
);

/** Giọt nước có mặt */
const Drop: React.FC<{x: number; y: number; s: number; t: number; tired?: boolean}> = ({x, y, s, t, tired}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path d="M 0,-70 C 30,-30 48,-4 48,20 C 48,48 26,66 0,66 C -26,66 -48,48 -48,20 C -48,-4 -30,-30 0,-70 Z" fill="#6CC6F5" stroke={INK} strokeWidth={7} />
		{[-15, 15].map((ex) => (
			<ellipse key={ex} cx={ex} cy={14} rx={6} ry={tired ? 3 : 8} fill={INK} />
		))}
		<path d={tired ? 'M -12,40 Q 0,32 12,40' : 'M -12,34 Q 0,46 12,34'} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
		{tired ? <path d={`M 40,${-20 + ((t * 40) % 30)} q -8,14 0,18 q 8,-4 0,-18 Z`} fill="#BFE4F8" stroke={INK} strokeWidth={3} /> : null}
		<path d="M -22,-8 Q -24,8 -18,16" stroke="#FFF" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.8} />
	</g>
);

const Bulb: React.FC<{x: number; y: number; s: number; on: boolean; e: number}> = ({x, y, s, on, e}) =>
	e <= 0 ? null : (
		<g transform={`translate(${x},${y}) scale(${s * pop(e)})`}>
			{on ? <circle r={90} fill="#FFE14D" opacity={0.35} /> : null}
			<path d="M -40,20 C -70,-10 -60,-80 0,-82 C 60,-80 70,-10 40,20 L 30,46 L -30,46 Z" fill={on ? '#FFE14D' : '#C3CCD6'} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
			<rect x={-30} y={46} width={60} height={34} rx={6} fill="#8E969F" stroke={INK} strokeWidth={8} />
		</g>
	);

export const NuocTangArt: React.FC<ArtProps> = ({shot, tau, t, b, family, uid}) => {
	const e = (n: string) => tau - b(n);
	const ZX = 800;
	const ZY = 800;
	const ZR = 230;
	switch (shot) {
		case 'mo-dau': {
			const v = e('van');
			return (
				<g>
					<Building t={t} bands={[{from: 30, to: 30, c: '#FFD23F'}]} />
					<Pill x={660} y={TOP - 40} text="TẦNG 30" fs={44} family={family} e={tau - 0.2} bg="#FFD23F" />
					<path d={`M ${BX1},${fy(30) + 14} L ${ZX - ZR + 20},${ZY - 60}`} stroke={INK} strokeWidth={6} strokeDasharray="14 10" opacity={v > 0 ? 1 : 0} />
					<Zoom uid={uid} x={ZX} y={ZY} r={ZR} e={v}>
						<g transform="scale(0.72)">
							<Tap t={t} mode="strong" />
						</g>
					</Zoom>
					<Quest x={ZX} y={1060} s={0.55} e={e('cach')} t={t} family={family} />
				</g>
			);
		}
		case 'doan': {
			const q = e('tu');
			return (
				<g>
					<Building t={t} tank={0} base={0} riser={0} />
					<rect x={BX1} y={G + 50} width={800} height={34} fill="#D5DEE8" stroke={INK} strokeWidth={6} />
					<Flow pts={[[1100, G + 67], [BX1 + 10, G + 67]]} t={t} speed={200} gap={50} r={11} color="#6CC6F5" />
					<Pill x={820} y={G + 130} text="NƯỚC MÁY" fs={40} family={family} e={tau - 0.2} bg="#FFFFFF" />
					<path d={`M 620,${G - 20} L 620,${TOP + 40}`} stroke="#FFFFFF" strokeWidth={14} strokeDasharray="30 20" strokeDashoffset={t * 80} strokeLinecap="round" opacity={q > 0 ? 1 : 0} />
					<Arrow x={620} y={TOP + 100} len={80} rot={-90} w={40} fill="#6CC6F5" e={q} />
					<Quest x={820} y={640} s={0.8} e={q + 0.2} t={t} family={family} />
				</g>
			);
		}
		case 'khong-du': {
			const k = e('yeu');
			const climb = clamp01(tau / 1.4);
			const lvl = 4.5 * easeOut(climb) - (k > 0 ? 1.2 * Math.abs(Math.sin(t * 2)) : 0);
			const r = clamp01(((G + 70) - fy(Math.max(0, lvl))) / (G + 70 - (TOP - 50)));
			return (
				<g>
					<Building t={t} tank={0} base={0} riser={r} />
					<Drop x={RISER + 90} y={fy(Math.max(0, lvl)) - 30} s={0.9} t={t} tired={k > 0} />
					<Gauge x={820} y={560} r={130} k={k > 0 ? 0.15 + 0.03 * Math.sin(t * 4) : lerp(0.5, 0.2, climb)} t={t} />
					<Pill x={820} y={760} text="ÁP LỰC YẾU" fs={44} family={family} e={k} bg="#F0314A" fg="#FFFFFF" />
					<Pill x={820} y={1080} text="VÀI TẦNG THẤP" fs={44} family={family} e={e('vai')} bg="#FFD23F" />
					<Cross x={RISER - 120} y={fy(26)} s={1.1} e={e('vai')} />
				</g>
			);
		}
		case 'be-ngam': {
			const k = easeInOut(clamp01((tau - 0.3) / 1.6));
			return (
				<g>
					<Building t={t} tank={0} base={k} riser={0} />
					<rect x={BX1} y={G + 50} width={800} height={34} fill="#D5DEE8" stroke={INK} strokeWidth={6} />
					<Flow pts={[[1100, G + 67], [380, G + 67]]} t={t} speed={220} gap={50} r={11} color="#6CC6F5" />
					<Pill x={265} y={G - 70} text="BỂ CHỨA" fs={44} family={family} e={e('be')} bg="#FFD23F" />
					<Arrow x={265} y={G - 150} len={90} rot={90} w={34} e={e('be')} />
				</g>
			);
		}
		case 'may-bom': {
			const p = e('bom');
			const up = easeInOut(clamp01(p / 1.0));
			const tk = easeInOut(clamp01((tau - b('mai')) / 1.2));
			return (
				<g>
					<Building t={t} tank={tk} base={1 - 0.3 * up} pump={p > 0 ? 1 : 0} riser={up} />
					{p > 0 ? <Flow pts={[[RISER, G + 70], [RISER, TOP - 60], [390, TOP - 60]]} t={t} speed={500} gap={60} r={11} color="#BFE4F8" open={up} /> : null}
					<Pill x={760} y={G + 60} text="MÁY BƠM" fs={44} family={family} e={p} bg="#F2B705" />
					<path d={`M 640,${G + 60} L 480,${G + 80}`} stroke={INK} strokeWidth={6} strokeDasharray="12 8" opacity={p > 0 ? 1 : 0} />
					<Pill x={760} y={TOP - 60} text="BỂ TRÊN MÁI" fs={44} family={family} e={e('mai')} bg="#FFFFFF" />
				</g>
			);
		}
		case 'troi-xuong': {
			const m = e('mat');
			return (
				<g>
					<Building t={t} tank={1 - 0.15 * clamp01(tau / 6)} dark={m > 0 ? 1 : 0} riser={0} />
					<rect x={160 - 9} y={TOP - 10} width={18} height={G - TOP} fill="#D5DEE8" stroke={INK} strokeWidth={4} />
					<Flow pts={[[160, TOP], [160, G - 10]]} t={t} speed={300} gap={46} r={9} color="#6CC6F5" />
					{[25, 18, 11, 4].map((f) => (
						<Flow key={f} pts={[[160, fy(f) - 10], [420, fy(f) - 10]]} t={t} speed={160} gap={44} r={7} color="#6CC6F5" />
					))}
					<Pill x={790} y={420} text="TRỌNG LỰC" fs={46} family={family} e={e('trong')} bg="#2FCB70" fg="#FFFFFF" />
					<Arrow x={790} y={500} len={150} rot={90} w={50} fill="#6CC6F5" e={e('trong')} />
					<Bulb x={700} y={930} s={0.9} on={m <= 0} e={m + 0.01} />
					<Cross x={700} y={930} s={0.9} e={m - 0.2} />
					<g transform={`translate(900,950) scale(${pop(e('van'))})`}>
						<Zoom uid={uid} x={0} y={0} r={120} e={1}>
							<g transform="scale(0.5)">
								<Tap t={t} mode="strong" person={false} />
							</g>
						</Zoom>
					</g>
					<Tick x={900} y={770} s={0.9} e={e('van') - 0.2} />
				</g>
			);
		}
		case 'sat-mai':
		case 'tang-ap': {
			const fix = shot === 'tang-ap';
			const z = fix ? 1 : e('yeu');
			const bo = fix ? e('bom') : -1;
			return (
				<g>
					<Building t={t} bands={[{from: 27, to: 30, c: fix && bo > 0 ? '#2FCB70' : '#F0314A'}]} boost={bo > 0 ? 1 : 0} />
					<Zoom uid={uid} x={ZX} y={ZY} r={ZR} e={z}>
						<g transform="scale(0.72)">
							<Tap t={t} mode={fix && bo > 0.3 ? 'strong' : 'weak'} mood={fix && bo > 0.3 ? 'happy' : 'think'} />
						</g>
					</Zoom>
					<path d={`M ${BX1},${fy(29)} L ${ZX - ZR + 30},${ZY - 90}`} stroke={INK} strokeWidth={6} strokeDasharray="14 10" opacity={z > 0 ? 1 : 0} />
					{fix ? (
						<g>
							<Pill x={BX1 - 40} y={TOP - 120} text="BƠM TĂNG ÁP" fs={38} family={family} e={bo} bg="#2FCB70" fg="#FFFFFF" />
							<Tick x={ZX + 160} y={ZY - 200} s={1.1} e={e('ok')} />
						</g>
					) : (
						<Pill x={ZX} y={ZY + ZR + 70} text="YẾU NƯỚC" fs={46} family={family} e={z} bg="#F0314A" fg="#FFFFFF" />
					)}
				</g>
			);
		}
		case 'tang-duoi': {
			const z = e('ep');
			return (
				<g>
					<Building t={t} bands={[{from: 1, to: 4, c: '#F0314A'}]} />
					<Flow pts={[[RISER, TOP - 40], [RISER, G - 20]]} t={t} speed={700} gap={50} r={9} color="#6CC6F5" />
					<Zoom uid={uid} x={ZX} y={ZY} r={ZR} e={z}>
						<g transform="scale(0.72)">
							<Tap t={t} mode="spray" mood="wow" />
						</g>
					</Zoom>
					<path d={`M ${BX1},${fy(2)} L ${ZX - ZR + 30},${ZY + 120}`} stroke={INK} strokeWidth={6} strokeDasharray="14 10" opacity={z > 0 ? 1 : 0} />
					<Gauge x={640} y={ZY - 260} r={80} k={z > 0 ? 0.95 : 0.6} t={t} />
				</g>
			);
		}
		case 'chia-vung': {
			const v = e('vung');
			const r = e('rieng');
			const bands: Band[] = v > 0 ? [{from: 1, to: 10, c: '#6CC6F5'}, {from: 11, to: 20, c: '#2FCB70'}, {from: 21, to: 30, c: '#FFD23F'}] : [];
			return (
				<g>
					<Building t={t} bands={bands} valves={r} />
					{v > 0
						? [
								[25, 'VÙNG 3', '#FFD23F'],
								[15, 'VÙNG 2', '#2FCB70'],
								[5, 'VÙNG 1', '#6CC6F5'],
							].map(([f, txt, c], i) => <Pill key={i} x={800} y={fy(f as number)} text={txt as string} fs={46} family={family} e={v - i * 0.15} bg={c as string} />)
						: null}
					<Pill x={800} y={TOP - 40} text="~10 TẦNG / VÙNG" fs={40} family={family} e={e('chuc')} bg="#FFFFFF" />
					<Tick x={800} y={G + 90} s={1} e={r - 0.4} />
				</g>
			);
		}
		default: {
			const q = e('do');
			return (
				<g>
					<Building t={t} dark={1} tank={0.6} />
					<Bulb x={800} y={560} s={1} on={false} e={tau - 0.1} />
					<Cross x={800} y={560} s={1} e={tau - 0.3} />
					<Txt x={800} y={920} fs={110} family={family} fill="#FFD23F" s={pop(q - 0.3) * (1 + 0.04 * Math.sin(t * 5))}>
						TẦNG?
					</Txt>
				</g>
			);
		}
	}
};
