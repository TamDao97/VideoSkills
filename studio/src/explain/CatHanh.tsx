// Tập "Vì sao cắt hành lại chảy nước mắt?" — vách ngăn vỡ, chất cay bay lên mắt, nhát dao phun sương
import React from 'react';
import {clamp01, easeInOut, lerp, rnd} from '../cartoon/draw';
import type {ArtProps} from './ChimDien';
import {Boom, Cross, cyc, fade, Full, Pill, pop, Quest, Tick, Txt, Zoom} from './Kit';
import {Drop, Room, SKIN, Table} from './Kit2';
import {Counter, Kitchen, Steam} from './Nha';
import {G, INK, Person} from './World';

type OM = 'ngu' | 'gian' | 'ranh' | 'hien' | 'so';
const Onion: React.FC<{x: number; y: number; s?: number; rot?: number; mood?: OM; t: number; c?: string; scarf?: boolean; shield?: number}> = ({x, y, s = 1, rot = 0, mood = 'hien', t, c = '#C9609A', scarf, shield = 0}) => {
	const bl = t % 2.9 < 0.12 ? 0.1 : 1;
	return (
		<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
			<path d="M -14,-190 C -60,-250 -50,-300 -70,-330 M 0,-196 C 4,-270 0,-310 10,-350 M 14,-190 C 54,-240 60,-280 84,-306" fill="none" stroke={INK} strokeWidth={30} />
			<path d="M -14,-190 C -60,-250 -50,-300 -70,-330 M 0,-196 C 4,-270 0,-310 10,-350 M 14,-190 C 54,-240 60,-280 84,-306" fill="none" stroke="#6CC551" strokeWidth={16} />
			<path d="M 0,-206 C 30,-170 60,-160 110,-120 C 176,-60 160,30 90,62 C 40,82 -40,82 -90,62 C -160,30 -176,-60 -110,-120 C -60,-160 -30,-170 0,-206 Z" fill={c} stroke={INK} strokeWidth={11} />
			<path d="M -20,-170 C -90,-110 -100,-20 -60,56 M 20,-170 C 90,-110 100,-20 60,56 M 0,-180 L 0,-110" fill="none" stroke="#9A3C70" strokeWidth={6} opacity={0.6} />
			<path d="M -110,-60 Q -124,-20 -100,16" stroke="#FFFFFF" strokeWidth={14} fill="none" opacity={0.6} />
			<path d="M -26,72 l -8,26 M 0,76 l 0,28 M 26,72 l 10,24" stroke={INK} strokeWidth={8} />
			{[-40, 40].map((e) => (
				<g key={e} transform={`translate(${e},-34)`}>
					{mood === 'ngu' ? (
						<path d="M -18,0 Q 0,16 18,0" fill="none" stroke={INK} strokeWidth={9} />
					) : (
						<>
							<ellipse rx={mood === 'so' ? 22 : 18} ry={(mood === 'so' ? 24 : 20) * bl} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
							<circle cx={4} cy={2} r={mood === 'so' ? 7 : 10} fill={INK} />
							{mood === 'gian' || mood === 'ranh' ? <path d={`M ${e < 0 ? -26 : 26},-38 L ${e < 0 ? 20 : -20},-18`} stroke={INK} strokeWidth={11} /> : null}
						</>
					)}
				</g>
			))}
			{mood === 'gian' ? (
				<path d="M -32,34 Q 0,6 32,34 Z" fill="#7C2A2A" stroke={INK} strokeWidth={7} />
			) : mood === 'ranh' ? (
				<path d="M -36,14 Q 10,44 42,2" fill="none" stroke={INK} strokeWidth={9} />
			) : mood === 'so' ? (
				<ellipse cy={26} rx={14} ry={16} fill="#7C2A2A" stroke={INK} strokeWidth={7} />
			) : (
				<path d="M -20,14 Q 0,32 20,14" fill="none" stroke={INK} strokeWidth={9} />
			)}
			{scarf ? (
				<g>
					<path d="M -128,50 Q 0,110 128,50 L 118,14 Q 0,66 -118,14 Z" fill="#3D9BE9" stroke={INK} strokeWidth={9} />
					<path d="M 60,60 L 96,150 L 136,132 L 104,44 Z" fill="#3D9BE9" stroke={INK} strokeWidth={9} />
				</g>
			) : null}
			{shield > 0 ? (
				<g transform={`translate(-150,20) scale(${pop(shield)})`}>
					<path d="M -70,-90 Q 0,-116 70,-90 Q 78,50 0,104 Q -78,50 -70,-90 Z" fill="#3D9BE9" stroke={INK} strokeWidth={11} />
					<path d="M 0,-104 L 0,98 M -72,-10 L 72,-10" stroke="#FFFFFF" strokeWidth={13} />
				</g>
			) : null}
		</g>
	);
};

/** Nửa củ hành úp mặt cắt ra ngoài */
const Half: React.FC<{x: number; y: number; s?: number; flip?: boolean}> = ({x, y, s = 1, flip}) => (
	<g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
		<path d="M 0,-150 C -40,-120 -130,-90 -130,0 C -130,60 -60,74 0,74 Z" fill="#C9609A" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
		{[104, 80, 56, 32].map((r, i) => (
			<path key={r} d={`M 0,${-r - 14} C ${-r * 0.4},${-r * 0.8} ${-r},${-r * 0.6} ${-r},4 C ${-r},${r * 0.5} ${-r * 0.5},${r * 0.62} 0,${r * 0.62} Z`} fill={i % 2 ? '#F9DCEB' : '#FFFFFF'} stroke="#D98BB4" strokeWidth={5} />
		))}
	</g>
);

/** Dao: mũi bên trái, lưỡi xuống dưới, gốc ở giữa lưỡi */
const Knife: React.FC<{x: number; y: number; s?: number; rot?: number; dull?: boolean}> = ({x, y, s = 1, rot = 0, dull}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
		<rect x={150} y={-92} width={190} height={58} rx={24} fill="#7A4A2E" stroke={INK} strokeWidth={10} />
		<circle cx={200} cy={-63} r={8} fill="#FFD23F" />
		<circle cx={280} cy={-63} r={8} fill="#FFD23F" />
		<path d={dull ? 'M 160,-96 L -200,-96 Q -230,-30 -180,-6 L -150,0 L -120,-14 L -84,2 L -50,-12 L -10,2 L 30,-14 L 70,0 L 110,-12 L 160,0 Z' : 'M 160,-96 L -130,-96 Q -210,-80 -236,0 L 160,0 Z'} fill={dull ? '#A9A298' : '#E6EEF5'} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
		{dull ? <path d="M -140,-60 l 40,10 M 20,-50 l 50,-8 M -40,-70 l 30,12" stroke="#8A5A3A" strokeWidth={9} strokeLinecap="round" /> : <path d="M -170,-30 L 140,-30" stroke="#FFFFFF" strokeWidth={13} strokeLinecap="round" />}
	</g>
);

/** Đám hơi cay màu xanh, mặt ranh mãnh */
const Gas: React.FC<{x: number; y: number; s?: number; t: number; o?: number; sad?: boolean}> = ({x, y, s = 1, t, o = 1, sad}) => (
	<g transform={`translate(${x},${y + 6 * Math.sin(t * 4 + x)}) scale(${s})`} opacity={o}>
		<path d="M -72,30 C -112,24 -106,-34 -64,-34 C -60,-88 10,-92 24,-50 C 74,-70 108,-10 68,24 C 64,62 10,66 -6,46 C -26,66 -66,60 -72,30 Z" fill="#B6E86A" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
		<path d={sad ? 'M -34,-14 l 22,-8 M 34,-14 l -22,-8' : 'M -36,-24 l 24,12 M 36,-24 l -24,12'} stroke={INK} strokeWidth={7} strokeLinecap="round" />
		<circle cx={-20} cy={0} r={6.5} fill={INK} />
		<circle cx={20} cy={0} r={6.5} fill={INK} />
		<path d={sad ? 'M -14,26 Q 0,14 14,26' : 'M -18,18 Q 4,34 22,12'} stroke={INK} strokeWidth={6.5} fill="none" strokeLinecap="round" />
	</g>
);

const ChefHat: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path d="M -52,-300 L -52,-346 C -96,-352 -88,-412 -44,-404 C -30,-440 30,-440 44,-404 C 88,-412 96,-352 52,-346 L 52,-300 Z" fill="#FFFFFF" stroke={INK} strokeWidth={6.5} strokeLinejoin="round" />
		<path d="M -52,-322 L 52,-322" stroke={INK} strokeWidth={5} opacity={0.4} />
	</g>
);

/** Dòng nước mắt phun */
const Tears: React.FC<{x: number; y: number; s: number; t: number; o?: number}> = ({x, y, s, t, o = 1}) => (
	<g opacity={o}>
		{[-1, 1].map((d) =>
			Array.from({length: 7}, (_, i) => {
				const p = cyc(t * 1.3 + i / 7 + (d > 0 ? 0.07 : 0));
				return <Drop key={`${d}${i}`} x={x + s * d * (22 + p * 96)} y={y - s * 246 - s * 74 * Math.sin(Math.PI * Math.min(1, p * 1.5)) + s * p * p * 200} r={15 * s * 0.8} o={Math.min(1, (1 - p) * 4)} />;
			}),
		)}
	</g>
);

/** Sương phun từ (x,y) */
const Mist: React.FC<{x: number; y: number; k: number; n: number; r: number; t: number; seed?: number}> = ({x, y, k, n, r, t, seed = 0}) =>
	k <= 0 ? null : (
		<g>
			{Array.from({length: n}, (_, i) => {
				const a = -Math.PI * (0.08 + 0.84 * rnd(i + seed));
				const R = r * (0.35 + 0.65 * rnd(i * 2 + seed)) * easeInOut(clamp01(k));
				return <circle key={i} cx={x + Math.cos(a) * R} cy={y + Math.sin(a) * R + 5 * Math.sin(t * 2 + i)} r={5 + rnd(i + 6) * 11} fill={i % 3 ? '#B6E86A' : '#E9FBC6'} stroke={INK} strokeWidth={3.5} opacity={clamp01(k * 3)} />;
			})}
		</g>
	);

/** Hai ngăn trong tế bào */
const Cell: React.FC<{uid: string; t: number; tau: number; chat: number; enz: number; dao: number; tron: number; family: string}> = ({uid, t, chat, enz, dao, tron, family}) => {
	const cut = clamp01(dao / 0.45);
	const mixk = easeInOut(clamp01(tron / 0.9));
	return (
		<g>
			<Full uid={uid} a="#F9DCEB" b="#EBA9CB" y0={200} y1={1300} />
			{[[-330, 420], [1410, 420], [-330, 1200], [1410, 1200], [540, -160], [540, 1720]].map(([x, y], i) => <rect key={i} x={x - 380} y={y - 380} width={760} height={740} rx={120} fill="#FFF1F8" stroke="#D98BB4" strokeWidth={16} />)}
			<defs>
				<clipPath id={`${uid}cell`}>
					<rect x={100} y={330} width={880} height={820} rx={130} />
				</clipPath>
			</defs>
			<rect x={100} y={330} width={880} height={820} rx={130} fill="#FFFFFF" stroke={INK} strokeWidth={18} />
			<g clipPath={`url(#${uid}cell)`}>
				<rect x={100} y={330} width={440} height={820} fill="#FFE98A" />
				<rect x={540} y={330} width={440} height={820} fill="#D9C2FF" />
				<rect x={100} y={330} width={880} height={820} fill="#B6E86A" opacity={0.85 * mixk} />
				{tron > 0 ? Array.from({length: 18}, (_, i) => {
					const p = cyc(t * 0.5 + rnd(i));
					return <circle key={i} cx={140 + rnd(i * 3) * 800} cy={1140 - p * 800} r={14 + rnd(i) * 26} fill="#E9FBC6" stroke={INK} strokeWidth={6} opacity={mixk * 0.9} />;
				}) : null}
			</g>
			{cut < 1 ? (
				<path d={`M 540,${lerp(330, 1150, cut)} L 540,1150`} stroke={INK} strokeWidth={34} />
			) : null}
			{cut < 1 ? <path d={`M 540,${lerp(330, 1150, cut)} L 540,1150`} stroke="#D98BB4" strokeWidth={16} /> : null}
			{cut > 0 && dao < 1.1
				? Array.from({length: 14}, (_, i) => {
						const q = clamp01((dao - 0.03 * i) / 0.8);
						return q <= 0 ? null : <rect key={i} x={540 + (i % 2 ? 1 : -1) * q * (90 + rnd(i) * 190) - 14} y={370 + i * 56 + q * q * 160} width={28} height={34} transform={`rotate(${q * 220 * (i % 2 ? 1 : -1)} ${540 + (i % 2 ? 1 : -1) * q * 150} ${380 + i * 56})`} fill="#D98BB4" stroke={INK} strokeWidth={6} opacity={1 - q} />;
					})
				: null}
			{Array.from({length: 7}, (_, i) => {
				const hx = 200 + (i % 3) * 115 + (i > 5 ? 100 : 0);
				const hy = 520 + Math.floor(i / 3) * 190;
				const x = lerp(hx, 220 + ((i * 137) % 640), mixk) + 12 * Math.sin(t * 2 + i);
				return (
					<g key={`c${i}`} transform={`translate(${x},${hy + 12 * Math.cos(t * 2.3 + i)}) scale(${pop(chat - i * 0.05)})`}>
						<circle r={46} fill="#F2B705" stroke={INK} strokeWidth={9} />
						<circle cx={-14} cy={-6} r={5.5} fill={INK} />
						<circle cx={14} cy={-6} r={5.5} fill={INK} />
						<path d={mixk > 0.3 ? 'M -12,16 Q 0,4 12,16' : 'M -12,12 Q 0,24 12,12'} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
					</g>
				);
			})}
			{Array.from({length: 5}, (_, i) => {
				const hx = 650 + (i % 2) * 200;
				const hy = 500 + Math.floor(i / 2) * 210 + (i % 2) * 60;
				const x = lerp(hx, 860 - ((i * 171) % 660), mixk) + 12 * Math.cos(t * 2 + i);
				const m = 22 + 16 * Math.sin(t * 9 + i);
				const P = (d: number) => `${Math.cos((d * Math.PI) / 180) * 62},${Math.sin((d * Math.PI) / 180) * 62}`;
				return (
					<g key={`e${i}`} transform={`translate(${x},${hy + 12 * Math.sin(t * 2.1 + i)}) scale(${-pop(enz - i * 0.06)},${pop(enz - i * 0.06)})`}>
						<path d={`M 0,0 L ${P(m)} A 62,62 0 1 1 ${P(-m)} Z`} fill="#8A5FD6" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
						<circle cx={6} cy={-30} r={9} fill="#FFFFFF" />
						<circle cx={8} cy={-30} r={4.5} fill={INK} />
					</g>
				);
			})}
			<g opacity={1 - mixk}>
				<Pill x={320} y={1075} text="1 CHẤT" fs={48} family={family} e={chat - 0.2} bg="#FFD23F" />
				<Pill x={760} y={1075} text="EN-ZIM" fs={48} family={family} e={enz - 0.2} bg="#C9A2FF" />
			</g>
			{dao > -0.1 && cut < 1 ? <Knife x={540} y={lerp(300, 1190, cut)} s={1.5} rot={-90} /> : null}
		</g>
	);
};

const Eye: React.FC<{x: number; y: number; s: number; red: number; t: number; lid?: number}> = ({x, y, s, red, t, lid = 0}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path d="M -300,0 Q 0,-250 300,0 Q 0,220 -300,0 Z" fill="#FFFFFF" stroke={INK} strokeWidth={14} strokeLinejoin="round" />
		{red > 0 ? <path d="M -280,0 q 60,-20 90,6 M -250,30 q 50,-6 90,20 M 280,0 q -60,-20 -90,6 M 250,30 q -50,-6 -90,20 M -200,-60 q 40,4 60,30 M 200,-60 q -40,4 -60,30" stroke="#F0314A" strokeWidth={8} fill="none" strokeLinecap="round" opacity={red} /> : null}
		<circle cx={10 * Math.sin(t * 3)} cy={-6} r={104} fill="#8A5A3A" stroke={INK} strokeWidth={12} />
		<circle cx={10 * Math.sin(t * 3)} cy={-6} r={50} fill={INK} />
		<circle cx={-30 + 10 * Math.sin(t * 3)} cy={-40} r={22} fill="#FFFFFF" />
		{lid > 0 ? <path d={`M -300,0 Q 0,-250 300,0 Q 0,${lerp(-250, 40, lid)} -300,0 Z`} fill={SKIN} stroke={INK} strokeWidth={12} strokeLinejoin="round" /> : null}
		{[-200, -110, 0, 110, 200].map((a) => <path key={a} d={`M ${a},${-122 + Math.abs(a) * 0.32} l ${a * 0.18},-58`} stroke={INK} strokeWidth={14} strokeLinecap="round" />)}
	</g>
);

export const CatHanhArt: React.FC<ArtProps> = ({shot, tau, t, b, family, uid}) => {
	const e = (n: string) => tau - b(n);
	const board = (y: number, x = 540, w = 640) => <rect x={x - w / 2} y={y - 40} width={w} height={50} rx={18} fill="#E0A872" stroke={INK} strokeWidth={10} />;
	switch (shot) {
		case 'mo-dau': {
			const k = e('khoc');
			const ch = Math.abs(Math.sin(t * 9));
			return (
				<g>
					<Kitchen uid={uid} cy={1090} shelf={false} />
					<Person x={400} y={1230} s={1.85} t={t} bare mood={k > 0 ? 'scared' : 'ok'} look={[0.5, 0.6]} handL={[-60, -110]} handR={[96, -130]} />
					<ChefHat x={400} y={1230} s={1.85} />
					<Counter cy={1090} />
					{board(1090, 640, 700)}
					{k > 0 ? <Tears x={400} y={1230} s={1.85} t={t} /> : null}
					{e('cat') < 0.1 ? <Onion x={760} y={985} s={0.95} t={t} mood="hien" /> : (
						<g>
							<Half x={740} y={980} s={0.95} />
							<Half x={790} y={980} s={0.95} flip />
						</g>
					)}
					<Knife x={620} y={lerp(1040, 900, ch)} s={0.62} rot={-6} />
					<Quest x={830} y={560} s={0.7} e={k - 0.5} t={t} family={family} />
				</g>
			);
		}
		case 'hien-kho': {
			const c = e('cat');
			return (
				<g>
					<Kitchen uid={uid} cy={1110} shelf={false} />
					{board(1110)}
					<Onion x={540} y={960} s={1.7} t={t} mood={c > 0 ? 'gian' : 'ngu'} rot={c > 0 ? 3 * Math.sin(t * 40) * Math.max(0, 1 - c) : 0} />
					{c < 0 ? [0, 1, 2].map((i) => {
						const p = cyc(t * 0.4 + i / 3);
						return (
							<Txt key={i} x={770 + p * 90} y={760 - p * 230} fs={60 + p * 50} family={family} fill="#BFE0FF" s={Math.min(1, (1 - p) * 4)}>
								Z
							</Txt>
						);
					}) : null}
					<Knife x={540} y={c > -0.4 ? lerp(-60, 640, easeInOut(clamp01((c + 0.4) / 0.4))) : -60} s={1.25} rot={-4} />
					{c > 0 ? [0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${540 + Math.cos((i * Math.PI) / 5 + Math.PI) * 340},${860 + Math.sin((i * Math.PI) / 5 + Math.PI) * 300} l ${Math.cos((i * Math.PI) / 5 + Math.PI) * 70},${Math.sin((i * Math.PI) / 5 + Math.PI) * 60}`} stroke="#F0314A" strokeWidth={18} strokeLinecap="round" opacity={0.6 + 0.4 * Math.sin(t * 16)} />) : null}
				</g>
			);
		}
		case 'hai-ngan':
			return <Cell uid={uid} t={t} tau={tau} family={family} chat={Math.max(0, e('chat'))} enz={Math.max(0, e('enzim'))} dao={-1} tron={0} />;
		case 'vo-vach':
			return <Cell uid={uid} t={t} tau={tau} family={family} chat={9} enz={9} dao={e('dao')} tron={Math.max(0, e('tron'))} />;
		case 'bay-len': {
			const s = e('sinh');
			const y = e('bay');
			return (
				<g>
					<Kitchen uid={uid} cy={1110} shelf={false} />
					{board(1110)}
					<Half x={510} y={1000} s={0.95} />
					<Half x={570} y={1000} s={0.95} flip />
					<Eye x={540} y={500} s={0.95} red={fade(y - 0.8, 0.4)} t={t} />
					{s > 0
						? [0, 1, 2, 3, 4].map((i) => {
								const p = y > 0 ? clamp01((y - i * 0.13) / 0.8) : 0;
								const hx = 300 + i * 120;
								return <Gas key={i} x={lerp(hx, 420 + i * 60, easeInOut(p))} y={lerp(820 - (i % 2) * 60, 540, easeInOut(p))} s={pop(s - i * 0.08) * lerp(1, 0.6, p)} t={t} />;
							})
						: null}
				</g>
			);
		}
		case 'bao-dong': {
			const d = e('dong');
			const x = e('xa');
			return (
				<g>
					<Full uid={uid} a={SKIN} b="#EDB286" y0={200} y1={1300} />
					{d > 0 && x < 0.6 ? <rect x={-900} y={-900} width={3000} height={4000} fill="#F0314A" opacity={0.22 + 0.2 * Math.sin(t * 14)} /> : null}
					<path d="M 190,430 Q 520,280 890,440" stroke={INK} strokeWidth={50} fill="none" strokeLinecap="round" />
					<Eye x={540} y={760} s={1.42} red={1} t={t} lid={x > 0 ? 0.12 : 0} />
					<g transform="translate(870,560)">
						<ellipse rx={86} ry={56} fill="#7CC7F0" stroke={INK} strokeWidth={11} />
						<path d="M -20,48 Q -60,110 -120,120" stroke={INK} strokeWidth={34} fill="none" />
						<path d="M -20,48 Q -60,110 -120,120" stroke="#7CC7F0" strokeWidth={16} fill="none" />
					</g>
					<Pill x={840} y={400} text="TUYẾN LỆ" fs={46} family={family} e={d} bg="#BFE6FF" />
					{x > 0 ? (
						<g opacity={fade(x)}>
							<path d={`M 130,770 Q 540,1080 960,770 ${[1, 2, 3, 4, 5, 6].map((i) => `q ${i % 2 ? 26 : -26},130 0,260`).join(" ")} L 130,2330 ${[1, 2, 3, 4, 5, 6].map((i) => `q ${i % 2 ? 26 : -26},-130 0,-260`).join(" ")} Z`} fill="#5BC1F5" opacity={0.72} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
							{[250, 430, 660, 840].map((x, i) => <path key={x} d={`M ${x},${1010 - (i % 3 ? 0 : 60)} q 18,130 0,260 q -18,130 0,260 q 18,130 0,260`} stroke="#FFFFFF" strokeWidth={13} strokeDasharray="90 120" strokeDashoffset={-t * 420} strokeLinecap="round" fill="none" opacity={0.75} />)}
							{Array.from({length: 10}, (_, i) => {
								const p = cyc(t * 0.9 + i / 10);
								return <Drop key={i} x={190 + rnd(i) * 700} y={lerp(930, 1900, p)} r={26} o={Math.min(1, (1 - p) * 4)} />;
							})}
						</g>
					) : null}
					{[0, 1, 2, 3].map((i) => {
						const p = x > 0 ? clamp01((x - i * 0.1) / 1.1) : 0;
						return <Gas key={i} x={lerp(290 + i * 170, 260 + i * 190, p)} y={lerp(700 + (i % 2) * 120, 2150, p * p)} s={0.72} t={t} sad={x > 0} />;
					})}
					{d > 0 && x < 0.3 ? <Boom x={270} y={1100} text="CAY!" fs={90} family={family} e={d} /> : null}
				</g>
			);
		}
		case 'tu-ve': {
			const c = e('chay');
			const bug = c > 0 ? 330 - c * 420 : 330 - 40 * Math.max(0, 1 - tau);
			return (
				<g>
					<Onion x={690} y={1120} s={1.5} t={t} mood={c > 0 ? 'ranh' : 'gian'} shield={Math.max(0, e('khien'))} />
					<path d={`M 420,${G - 6} Q 560,${G - 60} 690,${G - 50} Q 840,${G - 60} 960,${G - 6} L 960,${G + 40} L 420,${G + 40} Z`} fill="#5E3D2A" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
					<Onion x={1010} y={1200} s={0.7} t={t + 1} />
					<g transform={`translate(${bug},${G - 30}) scale(${c > 0 ? -1.25 : 1.25},1.25)`}>
						{[-150, -100, -50, 0].map((a, i) => <circle key={a} cx={a} cy={-10 - 14 * Math.abs(Math.sin(t * (c > 0 ? 16 : 5) + i))} r={38} fill={i % 2 ? '#8ED06A' : '#6CC551'} stroke={INK} strokeWidth={8} />)}
						<circle cx={56} cy={-36} r={52} fill="#8ED06A" stroke={INK} strokeWidth={9} />
						<path d="M 40,-84 q -10,-40 -34,-46 M 72,-84 q 10,-40 34,-46" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
						{[40, 78].map((a) => (c > 0 ? <path key={a} d={`M ${a - 10},-48 l 18,8 l -18,8`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" /> : <circle key={a} cx={a} cy={-42} r={8} fill={INK} />))}
						<path d={c > 0 ? 'M 48,-8 q 12,-14 24,0' : 'M 46,-16 q 14,14 28,0'} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
					</g>
					{c > 0 ? <Tears x={bug - 60} y={G + 190} s={0.9} t={t} /> : null}
					{c > 0 ? <Gas x={bug + 170} y={1040} s={0.7} t={t} /> : null}
				</g>
			);
		}
		case 'quay-cham': {
			const s = e('suong');
			const k = clamp01((s + 0.25) / 0.6);
			return (
				<g>
					<Full uid={uid} a="#1C2B45" b="#0E1728" y0={200} y1={1300} />
					<rect x={-900} y={1110} width={3000} height={1900} fill="#33435F" stroke={INK} strokeWidth={10} />
					{board(1112, 600, 720)}
					<Mist x={620} y={870} k={s / 1.5} n={110} r={560} t={t} />
					<g>
						<Half x={612 - 34 * k} y={1000} s={1.1} />
						<Half x={628 + 34 * k} y={1000} s={1.1} flip />
					</g>
					<Knife x={690} y={lerp(560, 960, easeInOut(k))} s={1.05} rot={-5} />
					<g transform={`translate(190,${900 + 4 * Math.sin(t * 2)})`}>
						<path d="M 0,110 L -80,330 M 0,110 L 80,330" stroke={INK} strokeWidth={20} strokeLinecap="round" />
						<rect x={-130} y={-80} width={230} height={190} rx={20} fill="#5A6675" stroke={INK} strokeWidth={12} />
						<path d="M 100,-30 L 170,-60 L 170,90 L 100,60 Z" fill="#8E9AA6" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
						<circle cx={-70} cy={-120} r={54} fill="#8E9AA6" stroke={INK} strokeWidth={11} />
						<circle cx={50} cy={-120} r={54} fill="#8E9AA6" stroke={INK} strokeWidth={11} />
						<circle cx={-90} cy={-40} r={13} fill={Math.sin(t * 7) > 0 ? '#F0314A' : '#7C2A2A'} />
					</g>
					<Pill x={250} y={590} text="QUAY CHẬM" fs={44} family={family} e={e('quay')} bg="#F0314A" fg="#FFFFFF" />
				</g>
			);
		}
		case 'dao-sac': {
			const c = e('cun');
			const s = e('sac');
			const pn = (y: number, dull: boolean, ev: number) => {
				const k = clamp01((ev + 0.1) / (dull ? 0.7 : 0.9));
				return (
					<g>
						{board(y, 540, 760)}
						<Mist x={520} y={y - 160} k={ev / 0.8} n={dull ? 80 : 8} r={dull ? 300 : 190} t={t} seed={dull ? 0 : 50} />
						<g transform={`translate(0,${dull ? y * 0.22 * k : 0}) scale(1,${dull ? 1 - 0.22 * k : 1})`}>
							<Half x={510 - 16 * k} y={y - 108} s={0.95} />
							<Half x={530 + 16 * k} y={y - 108} s={0.95} flip />
						</g>
						<Knife x={580} y={lerp(y - 330, y - (dull ? 200 : 60), easeInOut(k)) + (dull && ev > 0 ? 8 * Math.sin(t * 40) : 0)} s={0.78} rot={-4} dull={dull} />
					</g>
				);
			};
			return (
				<g>
					<Full uid={uid} a="#FFE0D9" b="#FFC9BD" />
					<rect x={-900} y={770} width={3000} height={3000} fill="#D6F5E0" />
					<path d="M -900,770 L 2100,770" stroke={INK} strokeWidth={14} />
					{pn(725, true, c)}
					{pn(1210, false, s)}
					<Cross x={170} y={560} s={1.5} e={c} />
					<Pill x={190} y={690} text="DAO CÙN" fs={44} family={family} e={c} bg="#F0314A" fg="#FFFFFF" />
					<Tick x={170} y={1030} s={1.5} e={s} />
					<Pill x={190} y={1160} text="DAO SẮC" fs={44} family={family} e={s} bg="#2FCB70" fg="#FFFFFF" />
				</g>
			);
		}
		case 'tu-lanh': {
			const u = e('tu');
			const n = e('nhieu');
			const k = clamp01((n + 0.3) / 0.35);
			return (
				<g>
					<Kitchen uid={uid} cy={1110} shelf={false} />
					<rect x={40} y={400} width={400} height={720} rx={40} fill="#DDEFF8" stroke={INK} strokeWidth={13} />
					<path d="M 40,640 L 440,640" stroke={INK} strokeWidth={11} />
					<path d="M 390,470 L 390,580 M 390,700 L 390,860" stroke={INK} strokeWidth={22} strokeLinecap="round" />
					<g transform="translate(200,520)" stroke="#5BC1F5" strokeWidth={13} strokeLinecap="round">
						{[0, 60, 120].map((a) => <path key={a} d="M -52,0 L 52,0 M 34,-16 L 52,0 L 34,16 M -34,-16 L -52,0 L -34,16" transform={`rotate(${a})`} fill="none" />)}
					</g>
					{board(1112, 730, 560)}
					{n > 0 ? <Mist x={730} y={900} k={n / 0.8} n={120} r={520} t={t} seed={9} /> : null}
					<g transform={`translate(${lerp(300, 730, easeInOut(clamp01((u + 0.2) / 0.6)))},${980 - 90 * Math.sin(Math.PI * clamp01((u + 0.2) / 0.6))})`}>
						<Onion x={0} y={0} s={1.05} t={t} scarf mood={n > 0 ? 'ranh' : 'so'} c="#9A7FC9" rot={n < 0 ? 2 * Math.sin(t * 40) : 0} />
					</g>
					{n > -0.4 ? <Knife x={800} y={lerp(420, 800, k)} s={0.85} rot={-6} /> : null}
					<Cross x={240} y={880} s={2} e={n - 0.2} />
				</g>
			);
		}
		case 'kinh': {
			const k = e('kinh');
			const ch = Math.abs(Math.sin(t * 11));
			return (
				<g>
					<Kitchen uid={uid} cy={1090} shelf={false} />
					<Person x={420} y={1230} s={1.95} t={t} bare mood={k > 0 ? 'happy' : 'ok'} look={[0.3, 0.3]} handL={[-60, -110]} handR={[96, -130]} />
					<ChefHat x={420} y={1230} s={1.95} />
					{k > 0 ? (
						<g transform={`translate(420,${lerp(400, 756, easeInOut(clamp01(k / 0.25)))}) scale(1.95)`}>
							<path d="M -62,-4 L 62,-4" stroke={INK} strokeWidth={20} />
							<path d="M -62,-4 L 62,-4" stroke="#F0314A" strokeWidth={10} />
							{[-26, 26].map((a) => (
								<g key={a}>
									<rect x={a - 25} y={-24} width={50} height={40} rx={18} fill="#9FE0FF" fillOpacity={0.9} stroke={INK} strokeWidth={7} />
									<path d={`M ${a - 12},-10 l 10,-6`} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />
									<path d={`M ${a - 9},2 q 9,-13 18,0`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
								</g>
							))}
						</g>
					) : null}
					<Counter cy={1090} />
					{board(1090, 660, 700)}
					<Half x={760} y={980} s={0.9} />
					<Half x={800} y={980} s={0.9} flip />
					<Knife x={640} y={lerp(1040, 910, ch)} s={0.62} rot={-6} />
					{[0, 1, 2].map((i) => {
						const p = cyc(t * 0.55 + i / 3);
						const [x, y] = p < 0.6 ? [lerp(780, 560, p / 0.6), lerp(860, 730, p / 0.6)] : [lerp(560, 800, (p - 0.6) / 0.4), lerp(730, 1040, ((p - 0.6) / 0.4) ** 2)];
						return <Gas key={i} x={x} y={y} s={0.55} t={t} sad={p > 0.6} o={Math.min(1, (1 - p) * 6)} />;
					})}
					<Tick x={860} y={500} s={1.7} e={k - 0.3} />
				</g>
			);
		}
		default:
			return (
				<g>
					<Kitchen uid={uid} cy={1140} />
					<g transform="translate(540,1080)">
						<path d="M 300,-30 L 620,-90" stroke={INK} strokeWidth={56} strokeLinecap="round" />
						<path d="M 300,-30 L 620,-90" stroke="#3B434E" strokeWidth={36} strokeLinecap="round" />
						<path d="M -340,-70 L 340,-70 Q 320,50 220,54 L -220,54 Q -320,50 -340,-70 Z" fill="#3B434E" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
						<ellipse cy={-70} rx={340} ry={62} fill="#5A6675" stroke={INK} strokeWidth={12} />
						{Array.from({length: 15}, (_, i) => (
							<ellipse key={i} cx={-250 + rnd(i) * 500} cy={-90 + rnd(i + 5) * 40 - 5 * Math.abs(Math.sin(t * 9 + i))} rx={42} ry={18} fill="none" stroke={i % 2 ? '#F2B03A' : '#D98A2B'} strokeWidth={13} />
						))}
					</g>
					<Onion x={540} y={930} s={1.05} t={t} mood="hien" c="#F2B03A" />
					<path d="M 200,1012 Q 540,1080 880,1012 L 880,1040 Q 540,1100 200,1040 Z" fill="#3B434E" opacity={0} />
					<Steam x={540} y={960} t={t} n={4} w={520} h={260} o={fade(e('chin') + 0.2)} />
					<Quest x={540} y={480} s={0.95} e={e('het')} t={t} family={family} />
				</g>
			);
	}
};
void [Room, Table, Zoom];
