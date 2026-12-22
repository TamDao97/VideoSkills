// Tập "Tủ lạnh lấy cái lạnh ở đâu ra?" — gom hơi nóng bên trong, thải ra ngoài qua vòng chất làm lạnh
import React from 'react';
import {clamp01, easeInOut, easeOut, lerp, rnd} from '../cartoon/draw';
import type {ArtProps} from './ChimDien';
import {Arrow, Cross, cyc, fade, Full, Pill, pop, Quest, Thermo, Tick, Txt, Waves} from './Kit';
import {along, Heat, mix, Steam} from './Nha';
import {INK, Person, type Pt} from './World';

const FL = 1200;

const Room: React.FC<{uid: string; a?: string; b?: string; floor?: string}> = ({uid, a = '#FFF1D2', b = '#FBDFA6', floor = '#C98B5B'}) => (
	<g>
		<Full uid={uid} a={a} b={b} y0={200} y1={1250} />
		<rect x={-600} y={FL} width={2400} height={1400} fill={floor} stroke={INK} strokeWidth={8} />
		<rect x={-600} y={FL - 26} width={2400} height={26} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
	</g>
);

/** Đồ ăn trong tủ (gốc: giữa đáy) */
const Food: React.FC<{k: 'chai' | 'tao' | 'sua' | 'trung' | 'dua'; x: number; y: number; s?: number}> = ({k, x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`} stroke={INK} strokeWidth={7} strokeLinejoin="round">
		{k === 'chai' ? (
			<>
				<path d="M -14,-150 L 14,-150 L 14,-118 Q 32,-104 32,-80 L 32,0 L -32,0 L -32,-80 Q -32,-104 -14,-118 Z" fill="#7FC4EE" />
				<rect x={-18} y={-166} width={36} height={20} rx={5} fill="#2F7FD1" />
				<rect x={-32} y={-70} width={64} height={36} fill="#FFFFFF" />
			</>
		) : k === 'tao' ? (
			<>
				<path d="M 0,-62 C 30,-84 58,-54 46,-20 C 38,4 16,4 0,-2 C -16,4 -38,4 -46,-20 C -58,-54 -30,-84 0,-62 Z" fill="#F0314A" />
				<path d="M 0,-62 Q 2,-80 14,-86" fill="none" />
			</>
		) : k === 'sua' ? (
			<>
				<path d="M -34,-100 L -18,-132 L 18,-132 L 34,-100 L 34,0 L -34,0 Z" fill="#FFFFFF" />
				<path d="M -34,-66 L 34,-66 L 34,-28 L -34,-28 Z" fill="#2FCB70" />
			</>
		) : k === 'trung' ? (
			<>
				{[-44, 0, 44].map((e) => (
					<ellipse key={e} cx={e} cy={-34} rx={20} ry={26} fill="#FFE3C2" />
				))}
				<rect x={-74} y={-26} width={148} height={26} rx={8} fill="#B9A688" />
			</>
		) : (
			<>
				<path d="M -76,-60 L 76,-60 A 76,70 0 0 1 -76,-60 Z" fill="#2FCB70" transform="translate(0,-4)" />
				<path d="M -60,-60 L 60,-60 A 60,54 0 0 1 -60,-60 Z" fill="#F0314A" transform="translate(0,-4)" />
			</>
		)}
	</g>
);

const Shelves: React.FC<{x: number; w: number; ys: number[]}> = ({x, w, ys}) => (
	<g>
		{ys.map((y) => (
			<rect key={y} x={x} y={y} width={w} height={14} fill="#CFE8F6" stroke={INK} strokeWidth={5} />
		))}
	</g>
);

/** Tủ lạnh nhìn từ trước (gốc: giữa đáy, 440x860). open 0..1 */
const Fridge: React.FC<{x: number; y: number; s?: number; open?: number; cold?: number; t: number}> = ({x, y, s = 1, open = 0, t, cold = 0}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<ellipse cx={0} cy={2} rx={240} ry={16} fill="#000" opacity={0.18} />
		<rect x={-220} y={-860} width={440} height={850} rx={30} fill="#7FC4EE" stroke={INK} strokeWidth={12} />
		{open > 0 ? (
			<g>
				<rect x={-186} y={-590} width={372} height={546} rx={14} fill="#F4FBFF" stroke={INK} strokeWidth={9} />
				<rect x={-186} y={-590} width={372} height={60} rx={14} fill="#FFFBE0" />
				<Shelves x={-186} w={372} ys={[-420, -240]} />
				<Food k="chai" x={-120} y={-420} s={0.8} />
				<Food k="sua" x={-30} y={-420} s={0.9} />
				<Food k="tao" x={90} y={-420} />
				<Food k="trung" x={-80} y={-240} />
				<Food k="chai" x={110} y={-240} s={0.9} />
				<Food k="dua" x={0} y={-50} />
			</g>
		) : null}
		<rect x={-220} y={-860} width={440} height={240} rx={30} fill="#8FD0F5" stroke={INK} strokeWidth={12} />
		<rect x={150} y={-790} width={26} height={120} rx={12} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
		<path d="M -180,-820 L -180,-680" stroke="#FFFFFF" strokeWidth={16} strokeLinecap="round" opacity={0.6} />
		{open < 1 ? (
			<g transform={`translate(-220,0) scale(${1 - open},1)`}>
				<rect x={0} y={-620} width={440} height={610} rx={30} fill="#8FD0F5" stroke={INK} strokeWidth={12} />
				<rect x={370} y={-540} width={26} height={240} rx={12} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
				<path d="M 40,-570 L 40,-180" stroke="#FFFFFF" strokeWidth={16} strokeLinecap="round" opacity={0.6} />
			</g>
		) : null}
		{open > 0 ? <path d={`M -220,-620 L ${-220 - 190 * open},${-620 + 50 * open} L ${-220 - 190 * open},${-10 + 50 * open} L -220,-10 Z`} fill="#A9DDF8" stroke={INK} strokeWidth={11} strokeLinejoin="round" /> : null}
		{cold > 0
			? Array.from({length: 9}, (_, i) => {
					const p = cyc(t * 0.35 + i / 9);
					return <ellipse key={i} cx={-150 + rnd(i) * 300 - 60 * p} cy={-60 - rnd(i + 2) * 460 + p * 190} rx={50 + 70 * p} ry={24 + 26 * p} fill="#FFFFFF" opacity={cold * 0.75 * Math.sin(Math.PI * p)} />;
				})
			: null}
	</g>
);

// Vòng ống của tủ cắt ngang: dàn lạnh (trong) → máy nén (dưới) → dàn nóng (sau lưng) → khe hẹp (trên) → dàn lạnh
const EVAP: Pt[] = [[660, 420], [540, 420], [540, 500], [660, 500], [660, 580], [540, 580], [540, 660], [660, 660], [660, 740], [540, 740], [540, 820], [660, 820], [660, 1060]];
const COND: Pt[] = [[700, 1100], [930, 1100], [930, 960], [820, 960], [820, 880], [930, 880], [930, 800], [820, 800], [820, 720], [930, 720], [930, 640], [820, 640], [820, 560], [930, 560], [930, 480], [820, 480], [820, 400]];
const VALVE: Pt[] = [[820, 400], [820, 350], [740, 350], [660, 350], [660, 420]];
const line = (p: Pt[]) => p.map(([x, y], i) => `${i ? 'L' : 'M'} ${x},${y}`).join(' ');

const Pipe: React.FC<{pts: Pt[]; c: string; w?: number}> = ({pts, c, w = 30}) => (
	<g fill="none" strokeLinejoin="round" strokeLinecap="round">
		<path d={line(pts)} stroke={INK} strokeWidth={w + 16} />
		<path d={line(pts)} stroke={c} strokeWidth={w} />
	</g>
);
const Drops: React.FC<{pts: Pt[]; t: number; n: number; speed?: number; r?: number; c?: string}> = ({pts, t, n, speed = 0.16, r = 9, c = '#FFFFFF'}) => (
	<g>
		{Array.from({length: n}, (_, i) => {
			const [x, y] = along(pts, cyc(t * speed + i / n));
			return <circle key={i} cx={x} cy={y} r={r} fill={c} stroke={INK} strokeWidth={3} />;
		})}
	</g>
);

type CutP = {t: number; loop?: number; warm?: number; comp?: boolean; pipes?: boolean; food?: boolean; flow?: boolean};
/** Tủ lạnh cắt ngang nhìn từ bên hông (x 90–960, y 310–1180) */
const CutFridge: React.FC<CutP> = ({t, warm = 0, comp = true, pipes = true, food = true, flow}) => {
	const jig = comp ? 3 * Math.sin(t * 55) : 0;
	return (
		<g>
			<path d="M 120,310 L 740,310 Q 766,310 766,336 L 766,1180 L 120,1180 Q 94,1180 94,1154 L 94,336 Q 94,310 120,310 Z" fill="#8FD0F5" stroke={INK} strokeWidth={13} strokeLinejoin="round" />
			<rect x={150} y={366} width={560} height={590} rx={14} fill={mix('#D9F1FC', '#FFC79B', warm)} stroke={INK} strokeWidth={9} />
			<rect x={470} y={990} width={296} height={160} rx={10} fill="#5A6675" stroke={INK} strokeWidth={8} />
			<Shelves x={150} w={340} ys={[570, 760]} />
			{food ? (
				<g>
					<Food k="chai" x={220} y={570} s={1.05} />
					<Food k="sua" x={320} y={570} s={1.1} />
					<Food k="tao" x={420} y={570} s={1} />
					<Food k="trung" x={250} y={760} s={1.1} />
					<Food k="chai" x={410} y={760} s={1.05} />
					<Food k="dua" x={290} y={946} s={1.3} />
				</g>
			) : null}
			{pipes ? (
				<g>
					<Pipe pts={EVAP} c="#4FB3E8" />
					<Pipe pts={COND} c="#F0503A" />
					<Pipe pts={VALVE} c="#F2B705" w={16} />
					<path d="M 700,322 L 780,322 L 752,350 L 780,378 L 700,378 L 728,350 Z" fill="#FFD23F" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
					{flow ? (
						<g>
							<Drops pts={EVAP} t={t} n={12} c="#D9F1FC" />
							<Drops pts={COND} t={t} n={15} c="#FFD23F" />
						</g>
					) : null}
				</g>
			) : null}
			<g transform={`translate(${620 + jig},1080)`}>
				<path d="M -92,56 L -92,-10 Q -92,-66 0,-66 Q 92,-66 92,-10 L 92,56 Z" fill="#39424E" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
				<path d="M -62,-8 Q -60,-38 -20,-44" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.5} />
			</g>
		</g>
	);
};

const Penguin: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (
	<g transform={`translate(${x},${y}) scale(${s})`} stroke={INK} strokeWidth={8} strokeLinejoin="round">
		<path d="M -36,0 l -26,14 l 54,0 Z M 36,0 l 26,14 l -54,0 Z" fill="#FF9F1C" />
		<path d="M 0,-210 C 66,-210 84,-140 84,-80 C 84,-20 50,4 0,4 C -50,4 -84,-20 -84,-80 C -84,-140 -66,-210 0,-210 Z" fill="#22303F" />
		<path d="M 0,-150 C 40,-166 54,-120 54,-74 C 54,-26 30,-8 0,-8 C -30,-8 -54,-26 -54,-74 C -54,-120 -40,-166 0,-150 Z" fill="#FFFFFF" />
		<path d="M -14,-126 L 14,-126 L 0,-104 Z" fill="#FF9F1C" />
		<circle cx={-22} cy={-142} r={7} fill={INK} stroke="none" />
		<circle cx={22} cy={-142} r={7} fill={INK} stroke="none" />
		<g transform={`rotate(${-30 + 34 * Math.sin(t * 12)} 78 -90)`}>
			<path d="M 74,-96 L 130,-120 L 134,-100 L 78,-70 Z" fill="#22303F" />
			<path d="M 126,-118 L 168,-210 Q 236,-170 210,-100 Z" fill="#FFD23F" />
		</g>
	</g>
);

const Flake: React.FC<{x: number; y: number; r: number; rot: number; o?: number}> = ({x, y, r, rot, o = 1}) => (
	<g transform={`translate(${x},${y}) rotate(${rot})`} opacity={o} stroke="#FFFFFF" strokeWidth={r * 0.2} strokeLinecap="round">
		{[0, 60, 120].map((a) => (
			<path key={a} transform={`rotate(${a})`} d={`M ${-r},0 L ${r},0 M ${-r * 0.7},${-r * 0.3} L ${-r * 0.45},0 L ${-r * 0.7},${r * 0.3} M ${r * 0.7},${-r * 0.3} L ${r * 0.45},0 L ${r * 0.7},${r * 0.3}`} fill="none" />
		))}
	</g>
);

/** Tủ lạnh nhìn bên hông (gốc: góc dưới bên phải = lưng tủ) */
const Side: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<rect x={-300} y={-700} width={270} height={692} rx={20} fill="#8FD0F5" stroke={INK} strokeWidth={11} />
		<path d="M -300,-500 L -30,-500" stroke={INK} strokeWidth={9} />
		<rect x={-318} y={-440} width={20} height={150} rx={8} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
		<path d={`M -14,-640 ${Array.from({length: 9}, (_, i) => `L ${i % 2 ? -4 : -24},${-600 + i * 62}`).join(' ')}`} fill="none" stroke={INK} strokeWidth={16} strokeLinejoin="round" />
		<path d={`M -14,-640 ${Array.from({length: 9}, (_, i) => `L ${i % 2 ? -4 : -24},${-600 + i * 62}`).join(' ')}`} fill="none" stroke="#F0503A" strokeWidth={8} strokeLinejoin="round" />
	</g>
);

export const TuLanhArt: React.FC<ArtProps> = ({shot, tau, t, b, family, uid}) => {
	const e = (n: string) => tau - b(n);
	switch (shot) {
		case 'mo-dau': {
			const m = e('mo');
			const mat = e('mat');
			const k = easeOut(clamp01(m / 0.35));
			return (
				<g>
					<Room uid={uid} a={mix('#FFB25E', '#FFF1D2', mat > 0 ? clamp01(mat / 0.6) : 0)} />
					<rect x={40} y={400} width={300} height={320} rx={16} fill="#FFD95A" stroke={INK} strokeWidth={12} />
					<circle cx={190} cy={560} r={78 + 6 * Math.sin(t * 5)} fill="#FF7B39" />
					<path d="M 190,400 L 190,720 M 40,560 L 340,560" stroke="#FFFFFF" strokeWidth={16} />
					<path d="M 190,400 L 190,720 M 40,560 L 340,560" stroke={INK} strokeWidth={4} />
					<Fridge x={780} y={FL + 20} s={0.92} open={k} cold={clamp01(m / 0.6)} t={t} />
					<Person x={300} y={FL + 30} s={1.45} t={t} mood={mat > 0 ? 'happy' : 'scared'} look={[0.8, 0]} handR={m > -0.3 ? [150, -190] : [78, -120]} />
					{mat < 0
						? [0, 1, 2, 3].map((i) => {
								const p = cyc(t * 0.9 + i * 0.25);
								return <path key={i} d={`M ${220 + i * 52},${800 + p * 120} q -14,24 0,34 q 14,-10 0,-34 Z`} fill="#5BB9EE" stroke={INK} strokeWidth={5} opacity={1 - p} />;
							})
						: null}
				</g>
			);
		}
		case 'doan': {
			const k = e('khong');
			return (
				<g>
					<Room uid={uid} />
					<Fridge x={330} y={FL + 20} s={0.92} t={t} />
					<g transform={`translate(790,600) scale(${pop(e('may'))})`}>
						<circle cx={-170} cy={230} r={34} fill="#FFFFFF" stroke={INK} strokeWidth={8} />
						<circle cx={-210} cy={310} r={18} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
						<ellipse rx={260} ry={230} fill="#FFFFFF" stroke={INK} strokeWidth={10} />
						<path d="M -190,130 Q 0,170 190,130 L 150,160 Q 0,204 -150,160 Z" fill="#D9F1FC" />
						<Penguin x={-50} y={130} s={1.05} t={t} />
						<Cross x={0} y={0} s={2.6} e={k} />
					</g>
				</g>
			);
		}
		case 'chuyen-nong': {
			const g = e('gom');
			const o = e('ra');
			return (
				<g>
					<Room uid={uid} />
					<CutFridge t={t} warm={1 - clamp01((o - 0.2) / 1.6)} comp={false} pipes={false} />
					{Array.from({length: 14}, (_, i) => {
						const hx = 200 + rnd(i) * 460;
						const hy = 420 + rnd(i + 20) * 480;
						const d = easeInOut(clamp01((g - i * 0.05) / 0.5));
						const out = easeInOut(clamp01((o - i * 0.07) / 0.7));
						const x = lerp(lerp(hx + 14 * Math.sin(t * 3 + i), 620, d), 880 + rnd(i + 3) * 140, out);
						const y = lerp(lerp(hy + 12 * Math.cos(t * 2.5 + i), 560 + rnd(i + 7) * 200, d), 420 + rnd(i + 11) * 620 - 20 * Math.sin(t * 2 + i), out);
						return <Heat key={i} x={x} y={y} r={26} face />;
					})}
					<Arrow x={690} y={660} len={230} w={64} e={o} />
					<Pill x={290} y={1070} text="HƠI NÓNG" fs={46} family={family} e={g} bg="#F0314A" fg="#FFFFFF" />
				</g>
			);
		}
		case 'mo-hoi': {
			const m = e('mat');
			const y0 = 900;
			return (
				<g>
					<Full uid={uid} a="#D8F0FB" b="#A9DDF8" y0={200} y1={1000} />
					<path d={`M -200,${y0 + 40} Q 200,${y0 - 40} 540,${y0} Q 860,${y0 + 40} 1300,${y0 - 20} L 1300,2400 L -200,2400 Z`} fill={mix('#F2A777', '#F5C79B', clamp01(m / 1))} stroke={INK} strokeWidth={12} />
					<path d={`M -200,${y0 + 190} Q 300,${y0 + 130} 700,${y0 + 190} T 1300,${y0 + 160}`} fill="none" stroke="#E08D5C" strokeWidth={12} opacity={0.6} />
					{[190, 540, 880].map((x, i) => {
						const k = clamp01((tau - 0.4 - i * 0.15) / 2.6);
						return <path key={x} d={`M ${x},${y0 - 190 * (1 - k * 0.8)} C ${x + 90 * (1 - k * 0.6)},${y0 - 60} ${x + 90 * (1 - k * 0.6)},${y0 + 8} ${x},${y0 + 8} C ${x - 90 * (1 - k * 0.6)},${y0 + 8} ${x - 90 * (1 - k * 0.6)},${y0 - 60} ${x},${y0 - 190 * (1 - k * 0.8)} Z`} fill="#5BB9EE" stroke={INK} strokeWidth={9} opacity={1 - k * 0.5} />;
					})}
					{Array.from({length: 12}, (_, i) => {
						const p = cyc(tau * 0.45 + i / 12);
						const x = [190, 540, 880][i % 3] + 40 * Math.sin(p * 6 + i);
						return <Heat key={i} x={x} y={lerp(y0 + 90, 340, p)} r={24} o={Math.sin(Math.PI * p)} face={i % 2 === 0} />;
					})}
					<Steam x={540} y={680} t={t} n={4} w={780} h={260} sw={20} />
					<Pill x={540} y={1100} text="DA MÁT HẲN" fs={56} family={family} e={m} bg="#7FC4EE" />
					<Pill x={540} y={380} text="BAY HƠI = MANG NHIỆT ĐI" fs={48} family={family} e={e('mang')} bg="#FFD23F" />
				</g>
			);
		}
		case 'trong-ong': {
			const h = e('hut');
			const src: Pt[] = [[220, 480], [320, 500], [420, 540], [250, 720], [410, 680], [290, 900]];
			return (
				<g>
					<Room uid={uid} />
					<CutFridge t={t} comp={false} />
					<Drops pts={EVAP} t={t} n={14} speed={0.12} c="#D9F1FC" />
					{h > 0
						? src.map(([x, y], i) =>
								[0, 1].map((j) => {
									const p = cyc(h * 0.6 + i * 0.17 + j * 0.5);
									return <Heat key={`${i}${j}`} x={lerp(x, 545, easeInOut(p))} y={lerp(y, 440 + i * 70, p)} r={17} o={Math.min(1, (1 - p) * 5, p * 5) * fade(h)} />;
								}),
							)
						: null}
					<Pill x={420} y={325} text="ỐNG KÍN" fs={46} family={family} e={e('ong')} bg="#7FC4EE" />
				</g>
			);
		}
		case 'may-nen': {
			const p = e('ep');
			const n = e('nong');
			const c = 0.5 - 0.5 * Math.cos(Math.max(0, p) * 7);
			const top = p > 0 ? lerp(520, 830, c) : 520;
			const hot = clamp01(n / 0.7);
			return (
				<g>
					<Full uid={uid} a="#DCE8F0" b="#B9C5D0" y0={200} y1={1300} />
					<path d="M -40,960 L 330,960" stroke={INK} strokeWidth={104} />
					<path d="M -40,960 L 330,960" stroke="#4FB3E8" strokeWidth={82} />
					<path d="M 750,960 L 1140,960" stroke={INK} strokeWidth={104} />
					<path d="M 750,960 L 1140,960" stroke={mix('#4FB3E8', '#F0503A', hot)} strokeWidth={82} />
					<rect x={300} y={430} width={480} height={650} rx={26} fill="#8E9AA6" stroke={INK} strokeWidth={13} />
					<rect x={340} y={470} width={400} height={570} fill={mix('#CFE8F6', '#FF9A6B', hot)} stroke={INK} strokeWidth={9} />
					{Array.from({length: 22}, (_, i) => {
						const h = 1020 - top - 90;
						return <circle key={i} cx={370 + rnd(i) * 340 + 9 * Math.sin(t * (6 + 8 * hot) + i)} cy={top + 80 + rnd(i + 30) * h} r={17} fill={mix('#4FB3E8', '#FF4A2E', hot)} stroke={INK} strokeWidth={5} />;
					})}
					<rect x={500} y={300} width={80} height={top - 280} fill="#D5DEE8" stroke={INK} strokeWidth={10} />
					<rect x={344} y={top - 20} width={392} height={76} rx={10} fill="#39424E" stroke={INK} strokeWidth={10} />
					{[0, 1, 2].map((i) => (
						<React.Fragment key={i}>
							<circle cx={cyc(t * 0.7 + i / 3) * 330 - 20} cy={960} r={15} fill="#D9F1FC" stroke={INK} strokeWidth={5} />
							<circle cx={780 + cyc(t * 0.9 + i / 3) * 330} cy={960} r={13} fill="#FFD23F" stroke={INK} strokeWidth={5} opacity={fade(p)} />
						</React.Fragment>
					))}
					<Pill x={160} y={850} text="HƠI LẠNH" fs={42} family={family} e={tau - 0.2} bg="#7FC4EE" />
					<Pill x={915} y={850} text="NÓNG!" fs={52} family={family} e={n} bg="#F0314A" fg="#FFFFFF" />
					<Pill x={540} y={1165} text="MÁY NÉN" fs={54} family={family} e={tau - 0.3} bg="#FFD23F" />
				</g>
			);
		}
		case 'toa-nhiet': {
			const n = e('nha');
			const l = e('long');
			return (
				<g>
					<Room uid={uid} />
					<CutFridge t={t} />
					<Drops pts={COND} t={t} n={16} speed={0.12} c={l > 0 ? '#7FC4EE' : '#FFD23F'} r={l > 0 ? 11 : 9} />
					{n > 0
						? Array.from({length: 12}, (_, i) => {
								const p = cyc(n * 0.55 + i / 12);
								return <Heat key={i} x={930 + p * 170} y={450 + (i % 6) * 100 - p * 50} r={20} o={(1 - p) * fade(n)} />;
							})
						: null}
					<Pill x={965} y={345} text="DÀN NÓNG" fs={42} family={family} e={tau - 0.9} bg="#F0314A" fg="#FFFFFF" />
				</g>
			);
		}
		case 'van-gian': {
			const l = e('lanh');
			const cold = clamp01(l / 0.6);
			return (
				<g>
					<Full uid={uid} a="#DCE8F0" b="#B9C5D0" y0={200} y1={1300} />
					<path d="M -60,560 L 380,560 Q 470,560 480,730 L 600,730 Q 620,500 720,500 L 1200,500 L 1200,1060 L 720,1060 Q 620,1060 600,830 L 480,830 Q 470,1000 380,1000 L -60,1000 Z" fill={mix('#CFE8F6', '#8FD0F5', cold)} stroke={INK} strokeWidth={16} strokeLinejoin="round" />
					<path d="M -60,570 L 376,570 Q 460,572 474,740 L 474,820 Q 460,988 376,990 L -60,990 Z" fill="#F5A14B" />
					{Array.from({length: 18}, (_, i) => {
						const p = cyc(t * 0.35 + rnd(i));
						const y = lerp(610 + rnd(i + 3) * 340, 780, easeInOut(clamp01((p - 0.6) / 0.4)));
						return <circle key={i} cx={-40 + p * 520} cy={y} r={22} fill="#FFD23F" stroke={INK} strokeWidth={5} />;
					})}
					{Array.from({length: 20}, (_, i) => {
						const p = cyc(t * 0.8 + i / 20);
						const y = 780 + (rnd(i + 8) - 0.5) * 2 * 240 * easeOut(p);
						return cold > 0.3 && i % 2 ? <Flake key={i} x={590 + p * 560} y={y} r={26} rot={t * 80 + i * 20} o={cold} /> : <circle key={i} cx={590 + p * 560} cy={y} r={15} fill={mix('#FFD23F', '#FFFFFF', cold)} stroke={INK} strokeWidth={5} />;
					})}
					<Pill x={540} y={640} text="KHE HẸP" fs={44} family={family} e={e('khe')} bg="#FFD23F" />
					<Pill x={800} y={410} text="LẠNH NGẮT!" fs={56} family={family} e={l} bg="#2F7FD1" fg="#FFFFFF" />
				</g>
			);
		}
		case 'vong-lap': {
			const u = e('u');
			return (
				<g>
					<Room uid={uid} />
					<CutFridge t={t} flow />
					{u > 0 ? <Waves x={620} y={1080} e={u + 0.4} t={t} r0={90} r1={330} n={4} a0={150} a1={300} color="#FFD23F" w={16} /> : null}
					<Txt x={330} y={1080} fs={110} family={family} s={pop(u)} rot={-6 + 2 * Math.sin(t * 20)} fill="#FFD23F">
						Ù Ù Ù
					</Txt>
					{[
						{x: 600, y: 620, n: '1'},
						{x: 620, y: 1086, n: '2'},
						{x: 876, y: 760, n: '3'},
						{x: 740, y: 350, n: '4'},
					].map((q, i) => (
						<g key={q.n} transform={`translate(${q.x},${q.y}) scale(${pop(tau - 0.3 - i * 0.25)})`}>
							<circle r={42} fill="#FFFFFF" stroke={INK} strokeWidth={9} />
							<text y={3} textAnchor="middle" dominantBaseline="central" fontFamily={family} fontWeight={900} fontSize={54} fill={INK}>
								{q.n}
							</text>
						</g>
					))}
				</g>
			);
		}
		case 'am-am': {
			const a = e('am');
			return (
				<g>
					<Room uid={uid} />
					<Fridge x={720} y={FL + 20} s={0.95} t={t} />
					{a > 0 ? <ellipse cx={516} cy={770} rx={110 + 8 * Math.sin(t * 5)} ry={210} fill="#FF7B39" opacity={0.4 * fade(a)} /> : null}
					{a > 0
						? Array.from({length: 7}, (_, i) => {
								const p = cyc(a * 0.5 + i / 7);
								return <Heat key={i} x={500 - p * 150} y={960 - i * 60 - p * 60} r={18} o={Math.sin(Math.PI * p)} />;
							})
						: null}
					<Person x={290} y={FL + 30} s={1.55} t={t} mood={a > 0 ? 'wow' : 'ok'} look={[0.8, 0]} handR={[142, -262]} />
					<Pill x={300} y={480} text="ÂM ẤM!" fs={58} family={family} e={a} bg="#F0314A" fg="#FFFFFF" />
				</g>
			);
		}
		case 'cach-tuong': {
			const c = e('chua');
			const w = (x: number) => <path d={`M ${x},240 L ${x + 90},240 L ${x + 90},${FL} L ${x},${FL} Z`} fill="#B9523E" stroke={INK} strokeWidth={11} />;
			return (
				<g>
					<Room uid={uid} />
					{w(400)}
					<Side x={400} y={FL} s={0.98} />
					{Array.from({length: 7}, (_, i) => (
						<Heat key={i} x={372 + 10 * Math.sin(t * 9 + i)} y={560 + i * 86 + 14 * Math.sin(t * 5 + i * 2)} r={20} face />
					))}
					<Cross x={250} y={400} s={1.5} e={e('dung')} />
					{c > 0 ? (
						<g opacity={fade(c)}>
							{w(980)}
							<Side x={880} y={FL} s={0.98} />
							{Array.from({length: 9}, (_, i) => {
								const p = cyc(t * 0.5 + i / 9);
								return <Heat key={i} x={930 + 12 * Math.sin(p * 8 + i)} y={lerp(1120, 330, p)} r={20} o={Math.min(1, p * 6, (1 - p) * 6)} />;
							})}
						</g>
					) : null}
					<Tick x={720} y={400} s={1.5} e={c - 0.3} />
				</g>
			);
		}
		default: {
			const k = 0.5 + 0.35 * Math.sin(t * 2.4);
			return (
				<g>
					<Room uid={uid} />
					<rect x={40} y={360} width={250} height={300} rx={16} fill="#5DB7F0" stroke={INK} strokeWidth={12} />
					<path d="M 165,360 L 165,660 M 40,510 L 290,510" stroke={INK} strokeWidth={12} />
					<Fridge x={610} y={FL - 20} s={0.8} open={easeOut(clamp01(e('mo') / 0.4))} cold={fade(e('mo'))} t={t} />
					<Thermo x={960} y={960} h={420} k={k} />
					<Person x={190} y={FL - 14} s={1.25} t={t} mood="think" look={[0.7, -0.2]} />
					<Pill x={940} y={1110} text="PHÒNG" fs={44} family={family} e={tau - 0.2} />
					<Quest x={610} y={390} s={0.75} e={e('do')} t={t} family={family} />
				</g>
			);
		}
	}
};
