// Tập "Vì sao muỗi cứ đốt bạn mà tha người bên cạnh?" — hơi thở, hơi ấm, mùi da
import React from 'react';
import {clamp01, easeInOut, lerp, rnd} from '../cartoon/draw';
import type {ArtProps} from './ChimDien';
import {BODY, Cross, cyc, fade, Full, Pill, pop, Quest, Tick, Txt} from './Kit';
import {Balance, Cal, Hand, Lens, Room, SKIN, Table} from './Kit2';
import {along} from './Nha';
import {G, INK, Person, type Pt} from './World';

const FL = 1236;

/** Muỗi (đầu bên phải). sex: cái = nơ đỏ, đực = nơ cổ xanh + râu lông */
const Mosq: React.FC<{x: number; y: number; s?: number; rot?: number; flip?: boolean; t: number; sex?: 'cai' | 'duc'; eggs?: number; mood?: 'ranh' | 'vui' | 'dau'; o?: number}> = ({x, y, s = 1, rot = 0, flip, t, sex = 'cai', eggs = 0, mood = 'ranh', o = 1}) => {
	const w = 26 * Math.sin(t * 60);
	return (
		<g transform={`translate(${x},${y + 7 * Math.sin(t * 5 + x)}) rotate(${rot}) scale(${flip ? -s : s},${s})`} strokeLinecap="round" strokeLinejoin="round" opacity={o}>
			{[-40, -10, 20].map((lx, i) => (
				<path key={lx} d={`M ${lx},24 l ${-26 + i * 10},44 l ${-6 + i * 12},52`} fill="none" stroke={INK} strokeWidth={7} />
			))}
			{[-8, 26].map((a, i) => (
				<ellipse key={a} cx={-40} cy={-74} rx={34} ry={86} transform={`rotate(${a - 40 + w * (i ? 1 : -1)} 0 -10)`} fill="#DDF3FF" fillOpacity={0.8} stroke={INK} strokeWidth={6} />
			))}
			<path d={eggs > 0 ? 'M 10,-16 C -60,-70 -230,-60 -240,24 C -230,110 -60,90 10,34 Z' : 'M 10,-14 C -60,-34 -150,-10 -200,44 C -130,60 -50,50 10,32 Z'} fill={sex === 'cai' ? '#8C6FA8' : '#5F86A8'} stroke={INK} strokeWidth={9} />
			{eggs > 0
				? Array.from({length: 11}, (_, i) => <ellipse key={i} cx={-70 - (i % 4) * 40 + (i > 3 ? 14 : 0)} cy={-14 + Math.floor(i / 4) * 32} rx={14} ry={11} fill="#FFF6D8" stroke={INK} strokeWidth={5} opacity={clamp01(eggs * 3 - i * 0.2)} />)
				: [-60, -100, -140].map((a, i) => <path key={a} d={`M ${a},${-20 + i * 12} l -8,${54 - i * 8}`} stroke="#FFFFFF" strokeWidth={9} opacity={0.75} />)}
			<circle cx={22} cy={8} r={40} fill={sex === 'cai' ? '#7A5D96' : '#4F7596'} stroke={INK} strokeWidth={9} />
			<path d="M 100,22 L 196,66" stroke={INK} strokeWidth={13} />
			<path d="M 100,22 L 196,66" stroke={sex === 'cai' ? '#F0314A' : '#C7D3DF'} strokeWidth={5} />
			<circle cx={76} cy={0} r={43} fill={sex === 'cai' ? '#9B7FB8' : '#7BA0C0'} stroke={INK} strokeWidth={9} />
			{sex === 'duc' ? (
				<path d="M 90,-40 Q 120,-90 164,-92 M 100,-66 l 28,8 M 112,-80 l 30,12 M 70,-44 Q 80,-96 116,-120 M 72,-76 l 28,4 M 84,-98 l 28,8" fill="none" stroke={INK} strokeWidth={6} />
			) : (
				<path d="M 92,-40 Q 116,-76 150,-74 M 72,-44 Q 84,-86 112,-100" fill="none" stroke={INK} strokeWidth={6} />
			)}
			{[62, 96].map((ex) => (
				<g key={ex}>
					{mood === 'vui' ? <path d={`M ${ex - 11},-2 q 11,-16 22,0`} fill="none" stroke={INK} strokeWidth={6} /> : mood === 'dau' ? <path d={`M ${ex - 9},-14 l 18,18 m 0,-18 l -18,18`} stroke={INK} strokeWidth={6} /> : (
						<>
							<circle cx={ex} cy={-6} r={14} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
							<circle cx={ex + 4} cy={-4} r={6} fill={INK} />
							<path d={`M ${ex - 16},${ex < 80 ? -26 : -16} L ${ex + 14},${ex < 80 ? -16 : -26}`} stroke={INK} strokeWidth={6} />
						</>
					)}
				</g>
			))}
			{sex === 'cai' ? (
				<path d="M 60,-44 L 24,-66 L 26,-26 Z M 60,-44 L 92,-72 L 96,-34 Z" fill="#F0314A" stroke={INK} strokeWidth={6} />
			) : (
				<path d="M 50,42 L 22,26 L 22,62 Z M 50,42 L 80,28 L 78,62 Z" fill="#3D9BE9" stroke={INK} strokeWidth={6} />
			)}
		</g>
	);
};

/** Nốt đốt trên người (toạ độ Person) */
const Bites: React.FC<{x: number; y: number; s: number; n: number; e: number}> = ({x, y, s, n, e}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		{[BODY[17], BODY[20], [30, -276] as Pt, [-24, -228] as Pt, BODY[2], BODY[3], BODY[0], [-62, -140] as Pt, [64, -150] as Pt, BODY[21], [8, -286] as Pt].slice(0, n).map(([a, c], i) => (
			<g key={i} transform={`translate(${a},${c}) scale(${pop(e - i * 0.07)})`}>
				<circle r={12} fill="#FF9AA8" />
				<circle r={6.5} fill="#E0243E" />
			</g>
		))}
	</g>
);

const Swarm: React.FC<{x: number; y: number; r: number; n: number; t: number; s?: number; o?: number}> = ({x, y, r, n, t, s = 0.3, o = 1}) => (
	<g opacity={o}>
		{Array.from({length: n}, (_, i) => {
			const a = t * (1.1 + rnd(i) * 0.9) * (i % 2 ? 1 : -1) + i * 2.1;
			const R = r * (0.6 + 0.5 * rnd(i + 5));
			const px = x + Math.cos(a) * R;
			return <Mosq key={i} x={px} y={y + Math.sin(a * 1.3) * R * 0.6} s={s} flip={px > x} t={t + i * 0.37} />;
		})}
	</g>
);

const Night: React.FC<{uid: string; t: number; heat?: number}> = ({uid, t, heat = 0}) => (
	<g>
		<Full uid={uid} a="#22315C" b="#3D4F86" y0={200} y1={FL} />
		<rect x={90} y={350} width={300} height={360} rx={12} fill="#0F1B3C" stroke="#E7D3AE" strokeWidth={22} />
		<circle cx={300} cy={450} r={46} fill="#FFF1B8" />
		{[[150, 420], [200, 560], [330, 620], [130, 650]].map(([a, c], i) => <circle key={i} cx={a} cy={c} r={5 + 2 * Math.sin(t * 3 + i)} fill="#FFFFFF" />)}
		<path d="M 240,350 L 240,710 M 90,530 L 390,530" stroke="#E7D3AE" strokeWidth={14} />
		<rect x={-900} y={FL} width={3000} height={1700} fill="#5B4636" stroke={INK} strokeWidth={9} />
		{heat > 0 ? <rect x={-900} y={-900} width={3000} height={4000} fill="#1B0F5C" opacity={0.82 * heat} /> : null}
	</g>
);

const Badge: React.FC<{x: number; y: number; n: string; on: number; family: string; label: string}> = ({x, y, n, on, family, label}) => (
	<g transform={`translate(${x},${y})`}>
		<circle r={56} fill={on > 0 ? '#FFD23F' : '#5A6C9A'} stroke={INK} strokeWidth={10} />
		<Txt x={0} y={3} fs={66} family={family} fill={on > 0 ? '#FFFFFF' : '#9FB0D8'}>
			{n}
		</Txt>
		<g transform="translate(0,96)">
			<Pill x={0} y={0} text={label} fs={30} family={family} e={on} />
		</g>
	</g>
);

const CO2: React.FC<{t: number; o?: number}> = ({t, o = 1}) => (
	<g opacity={o}>
		{Array.from({length: 9}, (_, i) => {
			const p = cyc(t * 0.3 + i / 9);
			const [x, y] = along([[730, 850], [600, 800], [460, 850], [300, 780], [160, 820]], p);
			return (
				<g key={i} transform={`translate(${x},${y + 16 * Math.sin(t * 3 + i)}) scale(${0.5 + p * 0.9})`} opacity={Math.min(1, p * 8, (1 - p) * 5)}>
					<circle cx={-30} r={18} fill="#F0314A" stroke={INK} strokeWidth={5} />
					<circle cx={30} r={18} fill="#F0314A" stroke={INK} strokeWidth={5} />
					<circle r={24} fill="#5A6675" stroke={INK} strokeWidth={5} />
				</g>
			);
		})}
	</g>
);

const Melon: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<g transform={`translate(${x},${y}) rotate(-12) scale(${s})`}>
		<path d="M -80,-20 A 80,80 0 0 0 80,-20 Z" fill="#2FA85A" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
		<path d="M -62,-20 A 62,62 0 0 0 62,-20 Z" fill="#F0314A" />
		{[-34, 0, 32].map((a) => <ellipse key={a} cx={a} cy={a ? 0 : 14} rx={4.5} ry={8} fill={INK} />)}
	</g>
);

export const MuoiDotArt: React.FC<ArtProps> = ({shot, tau, t, b, family, uid}) => {
	const e = (n: string) => tau - b(n);
	switch (shot) {
		case 'mo-dau': {
			const d = e('dot');
			const k = e('khong');
			const sc = Math.sin(t * 22) * 10;
			return (
				<g>
					<Room uid={uid} a="#FFE4B8" b="#F7B978" floor="#A66B40" />
					<rect x={-900} y={1130} width={3000} height={110} fill="#C98B5B" stroke={INK} strokeWidth={10} />
					<Person x={300} y={1150} s={1.45} t={t} bare mood={d > 0 ? 'scared' : 'ok'} look={[0.6, 0]} handL={d > 0 ? [-20 + sc, -150] : [-78, -120]} handR={d > 0 ? [36, -232 - sc] : [78, -120]} />
					<Bites x={300} y={1150} s={1.45} n={11} e={d} />
					<Person x={780} y={1150} s={1.45} t={t} shirt="#3D9BE9" mood="happy" look={[-0.3, 0]} handL={[-30, -176]} handR={[40, -176]} />
					<Melon x={786} y={900} s={0.8} />
					<Swarm x={300} y={800} r={230} n={d > 0 ? 7 : 3} t={t} />
					<Tick x={960} y={620} s={1.4} e={k} />
				</g>
			);
		}
		case 'mau-ngot': {
			const n = e('ngot');
			return (
				<g>
					<Room uid={uid} a="#F9DCE4" b="#F2B3C3" floor="#A66B40" />
					<Table y={1090} />
					<g transform={`translate(720,1090) scale(${1.4 * pop(tau - 0.05)})`}>
						<path d="M -100,-230 L 100,-230 L 80,0 L -80,0 Z" fill="#DFF3FF" fillOpacity={0.7} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
						<path d="M -92,-160 L 92,-160 L 76,-8 L -76,-8 Z" fill="#E0243E" />
						{n > 0
							? [0, 1, 2].map((i) => {
									const p = clamp01((n - i * 0.15) / 0.35);
									return <rect key={i} x={-50 + i * 38} y={lerp(-520, -110 + i * 26, p * p)} width={44} height={44} rx={7} transform={`rotate(${i * 17} 0 -100)`} fill="#FFFFFF" stroke={INK} strokeWidth={7} />;
								})
							: null}
					</g>
					<Mosq x={330} y={760} s={1.7} t={t} mood="vui" />
					<g transform="translate(720,560)">
						<Txt x={0} y={0} fs={92} family={family} fill="#F0314A" s={pop(n)}>
							NGỌT?
						</Txt>
					</g>
					<Cross x={720} y={890} s={2.4} e={e('sai')} />
				</g>
			);
		}
		case 'muoi-cai': {
			const c = e('cai');
			const g = e('trung');
			return (
				<g>
					<Full uid={uid} a="#D7F2E3" b="#9AD9B8" y0={200} y1={1240} />
					<rect x={-900} y={1236} width={3000} height={1700} fill="#4FA873" stroke={INK} strokeWidth={8} />
					<Mosq x={540} y={680} s={2 + 0.15 * pop(c)} t={t} eggs={g > 0 ? g + 0.2 : 0} />
					<Pill x={540} y={960} text="MUỖI CÁI" fs={60} family={family} e={c} bg="#F0314A" fg="#FFFFFF" />
					<Mosq x={860} y={1090 + 0} s={0.75} flip rot={c > 0 ? 10 * Math.sin(t * 7) : 0} t={t + 0.4} sex="duc" mood="vui" />
					<Pill x={820} y={1210} text="MUỖI ĐỰC" fs={36} family={family} e={c - 0.3} bg="#BFE0FF" />
					<Pill x={190} y={880} text="TRỨNG" fs={46} family={family} e={g} bg="#FFF6D8" />
				</g>
			);
		}
		case 'hoi-tho': {
			const h = e('tho');
			return (
				<g>
					<Night uid={uid} t={t} />
					{h > 0 ? <CO2 t={t} o={fade(h)} /> : null}
					<Person x={830} s={1.6} t={t} bare mood={h > 0 ? 'ok' : 'happy'} look={[-0.9, 0.1]} />
					{h > 0 ? <ellipse cx={756} cy={852} rx={26 + 12 * Math.sin(t * 4)} ry={16} fill="#CFE0FF" opacity={0.6} /> : null}
					<Mosq x={h > 0 ? lerp(60, 330, clamp01(h / 2)) : 60} y={860} s={0.95} t={t} />
					{['1', '2', '3'].map((n, i) => (
						<Badge key={n} x={500 + i * 190} y={400} n={n} on={i === 0 ? h : 0} family={family} label={i ? '' : 'HƠI THỞ'} />
					))}
				</g>
			);
		}
		case 'hoi-am': {
			const a = e('am');
			const m = e('mui');
			const hv = fade(a + 0.1, 0.3) * (1 - fade(m, 0.4));
			return (
				<g>
					<Night uid={uid} t={t} heat={hv} />
					{hv < 0.5 ? <CO2 t={t} o={0.6} /> : null}
					<Person x={830} s={1.6} t={t} bare mood="ok" look={[-0.9, 0.1]} />
					{hv > 0 ? (
						<g opacity={hv} style={{mixBlendMode: 'normal'}}>
							{([[90, '#6A1FB0'], [64, '#E0243E'], [40, '#FF7B39'], [18, '#FFE14D']] as [number, string][]).map(([w, c]) => (
								<g key={w} transform={`translate(830,${G - 4}) scale(1.6)`} stroke={c} strokeWidth={w} strokeLinecap="round" fill="none">
									<path d="M -20,-20 L -20,-95 M 20,-20 L 20,-95 M 0,-110 L 0,-180 M -40,-172 L -78,-120 M 40,-172 L 78,-120" />
									<path d="M -14,-252 L 14,-252" strokeWidth={w * 1.45} />
								</g>
							))}
						</g>
					) : null}
					{m > 0
						? Array.from({length: 7}, (_, i) => {
								const p = cyc(t * 0.35 + i / 7);
								return <path key={i} d={`M ${720 - p * 330},${800 + i * 58} q -20,-34 -40,0 q -20,34 -40,0 q -20,-34 -40,0`} stroke={['#C9F27B', '#FFB8E6', '#FFD23F'][i % 3]} strokeWidth={13} fill="none" strokeLinecap="round" opacity={Math.min(1, p * 6, (1 - p) * 3)} />;
							})
						: null}
					<Mosq x={lerp(330, 480, clamp01(tau / 3))} y={860} s={0.95} t={t} mood={m > 0 ? 'vui' : 'ranh'} />
					<Badge x={500} y={400} n="1" on={9} family={family} label="HƠI THỞ" />
					<Badge x={690} y={400} n="2" on={Math.max(0, a)} family={family} label="HƠI ẤM" />
					<Badge x={880} y={400} n="3" on={Math.max(0, m)} family={family} label="MÙI DA" />
				</g>
			);
		}
		case 'tat-tay': {
			const d = e('deo');
			const c = e('chon') + 1;
			const cols = ['#F0803A', '#3D9BE9', '#2FCB70', '#C9A2FF'];
			return (
				<g>
					<Room uid={uid} a="#E6EEF8" b="#C6D6EA" floor="#9FB0C2" />
					{cols.map((cl, i) => (
						<g key={cl} transform={`translate(${150 + i * 260},0)`}>
							<Hand x={0} y={520} s={0.55} arm={520} skin={['#F5C79B', '#E0A872', '#FAD9B8', '#C98B5B'][i]} />
							<g transform={`translate(0,${lerp(330, 0, easeInOut(clamp01((d + 0.1 - i * 0.12) / 0.5)))})`} opacity={d + 0.1 - i * 0.12 > 0 ? 1 : 0}>
								<path d="M -42,600 L 42,600 L 42,800 L -42,800 Z" fill={cl} fillOpacity={0.88} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
								<path d="M -30,640 l 60,0 M -30,690 l 60,0 M -30,740 l 60,0" stroke="#FFFFFF" strokeWidth={7} opacity={0.6} />
							</g>
						</g>
					))}
					<rect x={-900} y={806} width={3000} height={2200} fill="#7F93AA" stroke={INK} strokeWidth={9} />
					<g>
						<path d="M 540,1190 L 540,1040 M 180,1000 L 900,1000" stroke={INK} strokeWidth={186} strokeLinecap="round" fill="none" />
						<path d="M 540,1190 L 540,1040 M 180,1000 L 900,1000" stroke="#DDF3FF" strokeWidth={164} strokeLinecap="round" fill="none" />
						{[[170, cols[0]], [910, cols[1]]].map(([x, cl]) => (
							<path key={x as number} transform={`translate(${x},1000)`} d="M -40,-56 L 40,-56 L 40,30 Q 40,60 0,60 Q -40,60 -40,30 Z" fill={cl as string} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
						))}
						{Array.from({length: 8}, (_, i) => {
							const q = clamp01((c - i * 0.09) / 1.1);
							const [x, y] = c > 0 ? along([[540, 1170], [540, 1020], [i === 3 ? 820 : 270, 1000]], easeInOut(q)) : [540 + (rnd(i) - 0.5) * 110, 1150 + (rnd(i + 4) - 0.5) * 90];
							return <Mosq key={i} x={x + (rnd(i + 8) - 0.5) * 90} y={y + (rnd(i + 2) - 0.5) * 76} s={0.26} flip={i !== 3} t={t + i * 0.3} />;
						})}
					</g>
				</g>
			);
		}
		case 'mot-tram': {
			const v = easeInOut(clamp01((e('vot') + 0.35) / 0.8));
			const c = e('be');
			return (
				<g>
					<Full uid={uid} a="#25395C" b="#16243A" y0={200} y1={1300} />
					<path d="M 120,1130 L 960,1130" stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" />
					<rect x={220} y={1130 - 720 * v} width={230} height={720 * v} fill="#F0314A" stroke={INK} strokeWidth={10} />
					<rect x={650} y={1130 - 8} width={230} height={8} fill="#3D9BE9" />
					<Swarm x={335} y={620} r={250} n={Math.round(10 * v)} t={t} s={0.3} />
					{c > 0 ? <Mosq x={800} y={980} s={0.34} flip t={t} mood="dau" /> : null}
					<Txt x={680} y={620} fs={190} family={family} fill="#FFD23F" s={pop(e('vot'))} rot={-6}>
						×100
					</Txt>
					<Pill x={335} y={1205} text="HÚT MUỖI NHẤT" fs={40} family={family} e={tau - 0.2} />
					<Pill x={765} y={1205} text="ÍT BỊ NHẤT" fs={40} family={family} e={c} bg="#BFE0FF" />
				</g>
			);
		}
		case 'a-xit': {
			const n = e('nhieu');
			const d = e('dau');
			const acid = (x: number, y: number, k: number, i: number) => (
				<g key={i} transform={`translate(${x},${y}) scale(${k}) rotate(${20 * Math.sin(t + i)})`}>
					<path d="M 0,-34 L 30,-17 L 30,17 L 0,34 L -30,17 L -30,-17 Z" fill="#A06BE0" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
					<circle cx={-9} cy={-4} r={4.5} fill={INK} />
					<circle cx={11} cy={-4} r={4.5} fill={INK} />
					<path d="M -8,9 Q 1,17 10,9" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />
				</g>
			);
			return (
				<g>
					<Full uid={uid} a="#FFEFE0" b="#FFD9BC" y0={200} y1={900} />
					<rect x={-900} y={900} width={1440} height={2200} fill="#F2B48C" stroke={INK} strokeWidth={12} />
					<rect x={540} y={900} width={1500} height={2200} fill={SKIN} stroke={INK} strokeWidth={12} />
					{[100, 270, 440, 640, 810, 980].map((x) => <path key={x} d={`M ${x - 26},900 Q ${x - 20},1010 ${x},1060 Q ${x + 20},1010 ${x + 26},900`} fill="#C97C58" stroke={INK} strokeWidth={8} />)}
					<path d="M -200,900 C 0,820 60,850 160,840 S 360,810 540,850 L 540,900 Z" fill="#FFD23F" fillOpacity={0.8} stroke={INK} strokeWidth={9} />
					<path d="M 540,886 C 700,868 900,872 1300,884 L 1300,900 L 540,900 Z" fill="#FFD23F" fillOpacity={0.8} stroke={INK} strokeWidth={9} />
					<path d="M 540,-900 L 540,3000" stroke="#FFFFFF" strokeWidth={16} />
					{n > 0
						? Array.from({length: 18}, (_, i) => {
								const p = cyc(t * 0.18 + i / 18);
								return acid(50 + rnd(i) * 440, lerp(860, 400, p), pop(n - i * 0.03) * Math.min(1, (1 - p) * 4) * 1.05, i);
							})
						: null}
					{n > 0
						? [0, 1].map((i) => {
								const p = cyc(t * 0.18 + i / 2);
								return acid(690 + i * 200, lerp(860, 420, p), Math.min(1, (1 - p) * 4) * 0.95, i + 40);
							})
						: null}
					{n > 0 ? <Swarm x={280} y={470} r={180} n={5} t={t} s={0.26} /> : null}
					<Pill x={270} y={1180} text="NGƯỜI HÚT MUỖI" fs={42} family={family} e={tau - 0.1} bg="#F0314A" fg="#FFFFFF" />
					<Pill x={810} y={1180} text="NGƯỜI ÍT BỊ ĐỐT" fs={42} family={family} e={tau - 0.1} />
					<Pill x={270} y={985} text="LỚP DẦU TRÊN DA" fs={42} family={family} e={d} bg="#FFD23F" />
				</g>
			);
		}
		case 'nhieu-nam': {
			const l = Math.max(0, e('lat'));
			const y = 1 + Math.min(2, Math.floor(l / 0.45));
			return (
				<g>
					<Cal x={250} y={560} s={1.35} top="NĂM" big={String(y)} family={family} rot={l > 0 && l < 1.35 ? 7 * Math.sin(l * 28) : -4} />
					<Person x={660} s={1.6} t={t} mood={e('van') > 0 ? 'think' : 'scared'} shirt={['#FF8A3D', '#2FCB70', '#C9487A'][y - 1]} handL={e('van') > 0 ? [-78, -110] : [-90, -230]} handR={e('van') > 0 ? [78, -110] : [90, -230]} look={[0, -0.4]} />
					<Bites x={660} y={G - 4} s={1.6} n={4 + y * 2} e={tau} />
					<Swarm x={660} y={760} r={280} n={8} t={t} s={0.36} />
				</g>
			);
		}
		case 'chua-chac': {
			const n = e('nhieu');
			const cols = ['#F0314A', '#FFD23F', '#2FCB70', '#3D9BE9', '#C9A2FF', '#FF7B39', '#7FE0C4'];
			return (
				<g>
					<Room uid={uid} a="#E0F5EC" b="#B5E3CF" />
					<rect x={-100} y={600} width={1300} height={30} fill="#A66B40" stroke={INK} strokeWidth={8} />
					{cols.map((c, i) => (
						<g key={c} transform={`translate(${110 + i * 144},596) scale(${pop(n - i * 0.06) * 1.05})`}>
							<path d="M -20,-130 L 20,-130 L 20,-90 L 52,-20 Q 56,0 36,0 L -36,0 Q -56,0 -52,-20 L -20,-90 Z" fill="#FFFFFF" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
							<path d="M -38,-46 L 38,-46 L 49,-18 Q 52,-4 36,-4 L -36,-4 Q -52,-4 -49,-18 Z" fill={c} />
							<rect x={-26} y={-146} width={52} height={24} rx={7} fill="#C98B5B" stroke={INK} strokeWidth={7} />
						</g>
					))}
					<Table y={1130} />
					<Person x={330} y={1150} s={1.5} t={t} bare shirt="#FFFFFF" mood="think" look={[0.6, 0.2]} handR={[110, -170]} />
					<Table y={1130} />
					<g transform="translate(700,1128) scale(1.7)">
						<path d="M -20,-130 L 20,-130 L 20,-90 L 52,-20 Q 56,0 36,0 L -36,0 Q -56,0 -52,-20 L -20,-90 Z" fill="#FFFFFF" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
						<path d="M -38,-46 L 38,-46 L 49,-18 Q 52,-4 36,-4 L -36,-4 Q -52,-4 -49,-18 Z" fill="#A06BE0" />
					</g>
					<Lens x={600 + 24 * Math.sin(t * 2)} y={950} r={90} />
					<Quest x={850} y={760} s={0.75} e={e('tim')} t={t} family={family} />
				</g>
			);
		}
		case 'phong-muoi': {
			const row = (i: number, y: number, ev: number, txt: string, pic: React.ReactNode) => (
				<g key={i} transform={`translate(540,${y}) scale(${lerp(0.94, 1, pop(ev))})`} opacity={ev > 0 ? 1 : 0.35}>
					<rect x={-470} y={-140} width={940} height={280} rx={36} fill={ev > 0 ? '#FFFFFF' : '#D5E4EA'} stroke={INK} strokeWidth={11} />
					<g transform="translate(-300,0)">{pic}</g>
					<text x={-120} y={6} dominantBaseline="central" fontFamily={family} fontWeight={900} fontSize={50} fill={INK}>
						{txt}
					</text>
					<Tick x={395} y={0} s={1.25} e={ev - 0.15} />
				</g>
			);
			return (
				<g>
					<Full uid={uid} a="#CFEFDD" b="#8FD3AE" y0={200} y1={1300} />
					{row(0, 470, e('ao'), 'ÁO DÀI TAY', <path d="M -40,-92 Q 0,-66 40,-92 L 118,-50 L 132,80 L 84,86 L 74,-4 L 66,100 L -66,100 L -74,-4 L -84,86 L -132,80 L -118,-50 Z" fill="#FF8A3D" stroke={INK} strokeWidth={10} strokeLinejoin="round" />)}
					{row(1, 780, e('man'), 'NGỦ MÀN', (
						<g>
							<rect x={-116} y={44} width={232} height={44} rx={12} fill="#3D9BE9" stroke={INK} strokeWidth={9} />
							<rect x={-100} y={16} width={64} height={32} rx={14} fill="#FFFFFF" stroke={INK} strokeWidth={8} />
							<path d="M 0,-116 L -130,96 L 130,96 Z" fill="#FFFFFF" fillOpacity={0.55} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
							{[-60, -20, 20, 60].map((a) => <path key={a} d={`M 0,-110 L ${a * 1.7},94`} stroke="#9FB0C2" strokeWidth={4} />)}
							<Mosq x={-116} y={-60} s={0.3} t={t} mood="dau" />
						</g>
					))}
					{row(2, 1090, e('do'), 'ĐỔ NƯỚC ĐỌNG', (
						<g>
							<g transform={`rotate(${e('do') > 0 ? 125 * easeInOut(clamp01(e('do') / 0.5)) : 0})`}>
								<path d="M -78,-46 L 78,-46 L 58,62 L -58,62 Z" fill="#8E9AA6" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
								<ellipse cy={-46} rx={78} ry={18} fill={e('do') > 0.25 ? '#6B7683' : '#4FB3E8'} stroke={INK} strokeWidth={9} />
							</g>
							{e('do') > 0.15 ? <path d="M 40,50 Q 90,60 96,110 Q 40,124 0,108 Q 10,70 40,50 Z" fill="#4FB3E8" stroke={INK} strokeWidth={7} /> : null}
						</g>
					))}
				</g>
			);
		}
		default:
			return (
				<g>
					<Room uid={uid} a="#FFF1D2" b="#FBDFA6" />
					<Mosq x={510} y={760} s={2} t={t} sex="duc" mood="vui" />
					<Table y={1100} />
					<ellipse cx={540} cy={1112} rx={200} ry={34} fill="#FFFFFF" stroke={INK} strokeWidth={10} />
					<ellipse cx={540} cy={1108} rx={130} ry={18} fill="#E6EEF5" stroke={INK} strokeWidth={5} />
					<g transform="translate(290,1000)" stroke={INK} strokeLinecap="round">
						<path d="M 0,90 L 0,-20 M -24,-90 L -24,-40 Q -24,-16 0,-16 Q 24,-16 24,-40 L 24,-90 M 0,-90 L 0,-16" strokeWidth={14} fill="none" />
					</g>
					<g transform="translate(790,1000)">
						<path d="M 0,90 L 0,-96 Q 34,-60 28,0 L 0,6" fill="#D5DEE8" stroke={INK} strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" />
					</g>
					<Quest x={540} y={1000} s={0.7} e={e('an')} t={t} family={family} />
				</g>
			);
	}
};
void Balance;
