// Tập "Vì sao tắc kè bám được trần nhà?" — rừng lông siêu nhỏ, lực Van der Waals, bóc ngón để nhả
import React from 'react';
import {clamp01, easeInOut, lerp, rnd, shade} from '../cartoon/draw';
import type {ArtProps} from './ChimDien';
import {Arrow, Cross, cyc, fade, Full, Pill, pop, Quest, Tick, Txt, Zoom} from './Kit';
import {Hand, Lens, Room} from './Kit2';
import {Kitchen} from './Nha';
import {INK, Person, type Pt} from './World';

/** Tắc kè nhìn ngang, chân đứng ở y=0, đầu bên phải; up = treo ngược (lật dọc) */
const Gecko: React.FC<{x: number; y: number; s?: number; rot?: number; flip?: boolean; up?: boolean; t: number; run?: number; c?: string; mood?: 'ok' | 'so' | 'vui'; robot?: boolean; glow?: number}> = ({x, y, s = 1, rot = 0, flip, up, t, run = 0, c = '#6CC551', mood = 'ok', robot, glow = 0}) => {
	const foot = (bx: number, fx: number, back: boolean, i: number) => {
		const w = run ? 34 * Math.sin(run * 16 + i * 1.6) : 0;
		const lift = run ? Math.max(0, 22 * Math.cos(run * 16 + i * 1.6)) : 0;
		const X = fx + w;
		const col = back ? shade(c, -0.22) : c;
		return (
			<g key={i} strokeLinecap="round" strokeLinejoin="round">
				<path d={`M ${bx},-66 L ${(bx + X) / 2 - 24},-52 L ${X},${-18 - lift}`} fill="none" stroke={INK} strokeWidth={42} />
				<path d={`M ${bx},-66 L ${(bx + X) / 2 - 24},-52 L ${X},${-18 - lift}`} fill="none" stroke={col} strokeWidth={27} />
				{glow > 0 && !back ? <ellipse cx={X + 8} cy={-4} rx={66} ry={20} fill="#FFE14D" opacity={0.7 * glow} /> : null}
				{[-34, -12, 12, 36].map((d) => (
					<ellipse key={d} cx={X + d + 6} cy={-10 - lift} rx={15} ry={11} fill={col} stroke={INK} strokeWidth={6} />
				))}
			</g>
		);
	};
	const bl = t % 3.1 < 0.12 ? 0.1 : 1;
	return (
		<g transform={`translate(${x},${y}) rotate(${rot}) scale(${flip ? -s : s},${up ? -s : s})`}>
			{foot(-86, -70, true, 1)}
			{foot(96, 130, true, 2)}
			<path d={`M -130,-92 C -230,-100 -290,${-70 + 14 * Math.sin(t * 4)} -372,${-36 + 30 * Math.sin(t * 4 + 1)} C -300,${-34 + 14 * Math.sin(t * 4)} -230,-46 -130,-46 Z`} fill={c} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
			<path d="M -150,-46 C -160,-110 -70,-128 20,-120 C 80,-118 110,-124 140,-140 C 180,-172 270,-150 280,-98 C 282,-62 220,-50 160,-54 C 90,-40 -100,-34 -150,-46 Z" fill={c} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
			<path d="M -136,-52 C -60,-46 90,-48 160,-60 C 120,-74 -90,-80 -136,-52 Z" fill={robot ? '#D5DEE8' : '#E9F7C8'} />
			{robot ? (
				<g>
					{[-90, -40, 10, 60].map((a) => <path key={a} d={`M ${a},-116 L ${a},-60`} stroke={INK} strokeWidth={5} />)}
					<path d="M 200,-150 L 200,-200" stroke={INK} strokeWidth={8} />
					<circle cx={200} cy={-206} r={13} fill={Math.sin(t * 8) > 0 ? '#F0314A' : '#7C2A2A'} stroke={INK} strokeWidth={6} />
				</g>
			) : (
				[[-100, -96], [-56, -108], [-10, -104], [36, -106], [84, -108], [-180, -80], [-230, -72]].map(([a, d]) => <circle key={a} cx={a} cy={d} r={9} fill="#F0803A" />)
			)}
			<circle cx={206} cy={-132} r={31} fill={robot ? '#7FE0F5' : '#FFE98A'} stroke={INK} strokeWidth={8} />
			<ellipse cx={mood === 'so' ? 206 : 212} cy={-132} rx={mood === 'so' ? 7 : 9} ry={(mood === 'so' ? 7 : 19) * bl} fill={INK} />
			<path d={mood === 'so' ? 'M 234,-80 q 12,-12 24,0 q -12,14 -24,0' : 'M 214,-82 Q 250,-66 276,-92'} fill={mood === 'so' ? '#7C2A2A' : 'none'} stroke={INK} strokeWidth={7} strokeLinecap="round" />
			{foot(-110, -150, false, 0)}
			{foot(70, 62, false, 3)}
		</g>
	);
};

const Ceiling: React.FC<{y: number}> = ({y}) => (
	<g>
		<rect x={-900} y={y - 1600} width={3000} height={1600} fill="#E7D3AE" />
		<rect x={-900} y={y - 40} width={3000} height={40} fill="#FFFFFF" stroke={INK} strokeWidth={9} />
	</g>
);

const Octopus: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		{[-3, -2, -1, 1, 2, 3].map((i) => {
			const w = 24 * Math.sin(t * 3 + i);
			const d = `M ${i * 26},40 C ${i * 60},110 ${i * 74 + w},150 ${i * 66 + w},230`;
			return (
				<g key={i} fill="none" strokeLinecap="round">
					<path d={d} stroke={INK} strokeWidth={50} />
					<path d={d} stroke="#F07AA8" strokeWidth={34} />
					{[0.35, 0.6, 0.85].map((k) => (
						<circle key={k} cx={lerp(i * 40, i * 68 + w, k)} cy={lerp(50, 226, k)} r={8} fill="#FFE0EC" stroke={INK} strokeWidth={4} />
					))}
				</g>
			);
		})}
		<path d="M -110,50 C -150,-170 150,-170 110,50 C 60,86 -60,86 -110,50 Z" fill="#F07AA8" stroke={INK} strokeWidth={10} />
		{[-36, 36].map((a) => (
			<g key={a}>
				<circle cx={a} cy={-20} r={24} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
				<circle cx={a + 5} cy={-18} r={10} fill={INK} />
			</g>
		))}
		<path d="M -18,28 Q 0,44 18,28" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
	</g>
);

/** Bàn chân nhìn từ dưới lên: 5 ngón có gờ ngang */
const Sole: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path d="M -50,60 L -36,300 L 36,300 L 50,60 Z" fill="#6CC551" stroke={INK} strokeWidth={9} />
		{[-78, -40, 0, 40, 78].map((a) => (
			<g key={a} transform={`rotate(${a})`}>
				<path d="M -26,-30 L -44,-170 Q -40,-232 0,-234 Q 40,-232 44,-170 L 26,-30 Z" fill="#CFEFB4" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
				{[-206, -184, -162, -140, -118, -96].map((yy) => (
					<path key={yy} d={`M ${-32 + (yy + 210) * 0.06},${yy} Q 0,${yy - 14} ${32 - (yy + 210) * 0.06},${yy}`} stroke="#5FA83F" strokeWidth={8} fill="none" strokeLinecap="round" />
				))}
			</g>
		))}
		<circle r={66} fill="#A9DE8A" stroke={INK} strokeWidth={9} />
	</g>
);

/** Rừng lông mọc từ trên xuống */
const Hairs: React.FC<{y0: number; len: number; t: number; n?: number; x0?: number; x1?: number; k?: number}> = ({y0, len, t, n = 56, x0 = -80, x1 = 1160, k = 1}) => (
	<g strokeLinecap="round" fill="none">
		{Array.from({length: n}, (_, i) => {
			const x = lerp(x0, x1, i / (n - 1)) + rnd(i) * 12;
			const L = len * (0.82 + 0.22 * rnd(i + 7)) * k;
			const w = 16 * Math.sin(t * 1.6 + x / 90);
			return (
				<g key={i}>
					<path d={`M ${x},${y0} Q ${x + 34},${y0 + L * 0.5} ${x + 18 + w},${y0 + L}`} stroke="#7A5A2E" strokeWidth={15} />
					<path d={`M ${x},${y0} Q ${x + 34},${y0 + L * 0.5} ${x + 18 + w},${y0 + L}`} stroke={i % 3 ? '#F2CF86' : '#E3B665'} strokeWidth={8} />
				</g>
			);
		})}
	</g>
);

/** Một sợi lông to, đầu chẻ nhánh có "bàn chân" dẹt */
const Seta: React.FC<{x: number; y: number; h: number; open: number; t: number}> = ({x, y, h, open, t}) => (
	<g transform={`translate(${x},${y})`} strokeLinecap="round" fill="none">
		<path d={`M 0,-300 L 0,${h * 0.45}`} stroke={INK} strokeWidth={122} />
		<path d={`M 0,-300 L 0,${h * 0.45}`} stroke="#F2CF86" strokeWidth={100} />
		<path d={`M -26,-300 L -26,${h * 0.42}`} stroke="#FFE9BC" strokeWidth={16} />
		{Array.from({length: 13}, (_, i) => {
			const k = i / 12 - 0.5;
			const ex = k * 2 * lerp(50, 400, open) + 6 * Math.sin(t * 2 + i);
			const ey = h * (0.98 - 0.12 * Math.abs(k)) ;
			const d = `M ${k * 80},${h * 0.42} Q ${k * lerp(60, 360, open)},${h * 0.66} ${ex},${ey}`;
			return (
				<g key={i}>
					<path d={d} stroke={INK} strokeWidth={30} />
					<path d={d} stroke="#F2CF86" strokeWidth={17} />
					<path d={`M ${ex - 24},${ey + 12} L ${ex + 24},${ey + 12} L ${ex},${ey - 20} Z`} fill="#FFE9BC" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
				</g>
			);
		})}
	</g>
);

/** Ngón chân (hoặc băng dính) bóc dần khỏi trần: k 0..1 */
const Peel: React.FC<{y: number; k: number; x0?: number; x1?: number; R?: number; c: string; hair?: boolean; th?: number}> = ({y, k, x0 = 170, x1 = 960, R = 150, c, hair, th = 74}) => {
	const xs = lerp(x0 + 30, x1 - 210, k);
	const pt = (x: number): [Pt, number] => {
		if (x >= xs) {
			return [[x, y], 0];
		}
		const a = Math.min((xs - x) / R, 4.4);
		return [[xs - R * Math.sin(a), y + R * (1 - Math.cos(a))], a];
	};
	const n = 60;
	const P = Array.from({length: n + 1}, (_, i) => pt(lerp(x0, x1, i / n)));
	const d = (off: number) => P.map(([[px, py], a], i) => `${i ? 'L' : 'M'} ${(px - Math.sin(a) * off * -1).toFixed(1)},${(py + Math.cos(a) * off).toFixed(1)}`).join(' ');
	return (
		<g fill="none" strokeLinecap="round" strokeLinejoin="round">
			{hair
				? P.map(([[px, py], a], i) => {
						const on = a === 0;
						const ox = px + Math.sin(a) * 34;
						const oy = py + Math.cos(a) * 34;
						return <path key={i} d={`M ${ox},${oy} L ${on ? px - 5 : px - Math.sin(a) * 6 + 7},${on ? py : py - Math.cos(a) * 6}`} stroke={on ? '#B5832F' : '#F2CF86'} strokeWidth={6} />;
					})
				: null}
			<path d={d(hair ? 34 + th / 2 : 10)} stroke={INK} strokeWidth={th + 18} />
			<path d={d(hair ? 34 + th / 2 : 10)} stroke={c} strokeWidth={th} />
		</g>
	);
};

export const TacKeArt: React.FC<ArtProps> = ({shot, tau, t, b, family, uid}) => {
	const e = (n: string) => tau - b(n);
	switch (shot) {
		case 'mo-dau': {
			const k = clamp01(tau / Math.max(0.6, b('tran') - 0.1));
			const m = e('tran');
			return (
				<g>
					<Room uid={uid} a="#E3F2DA" b="#C3E2B2" />
					<Ceiling y={440} />
					<rect x={-900} y={400} width={960} height={840} fill="#A9CF95" stroke={INK} strokeWidth={9} />
					{m < 0 ? <Gecko x={62} y={lerp(1150, 720, k)} rot={90} flip s={0.95} t={t} run={tau} /> : <Gecko x={lerp(420, 560, easeInOut(clamp01(m / 0.8)))} y={440} up s={1.1} t={t} run={m < 0.8 ? tau : 0} mood="vui" />}
					<Person x={640} s={1.35} t={t} mood="wow" look={[-0.3, -1]} handL={[-94, -190]} handR={[94, -190]} />
					<Quest x={850} y={690} s={0.75} e={e('hoi')} t={t} family={family} />
				</g>
			);
		}
		case 'keo':
			return (
				<g>
					<Room uid={uid} a="#E3F2DA" b="#C3E2B2" />
					<Gecko x={450} y={1236} s={1.35} t={t} mood={e('khong') > 0 ? 'ok' : 'vui'} />
					<g transform={`translate(700,720) rotate(${-14 + 4 * Math.sin(t * 3)}) scale(${1.5 * pop(tau - 0.05)})`}>
						<path d="M -70,150 L -70,-40 Q -70,-80 -30,-90 L -18,-130 L 18,-130 L 30,-90 Q 70,-80 70,-40 L 70,150 Z" fill="#FFFFFF" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
						<path d="M -20,-130 L -8,-190 L 8,-190 L 20,-130 Z" fill="#F0314A" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
						<rect x={-66} y={-20} width={132} height={110} fill="#3D9BE9" />
						<Txt x={0} y={36} fs={62} family={family}>
							KEO
						</Txt>
					</g>
					<Cross x={700} y={730} s={2.3} e={e('khong')} />
				</g>
			);
		case 'giac-hut':
			return (
				<g>
					<Full uid={uid} a="#BDE7F7" b="#6DB9DE" y0={200} y1={1240} />
					<rect x={-900} y={1236} width={3000} height={1700} fill="#E8CF9A" stroke={INK} strokeWidth={8} />
					<Octopus x={350} y={680} s={1.35} t={t} />
					<Zoom uid={uid} x={820} y={620} r={185} e={e('hut')} bg="#F07AA8">
						{[[-90, -70], [70, -90], [-10, 30], [110, 60], [-110, 100]].map(([a, d], i) => (
							<g key={i}>
								<circle cx={a} cy={d} r={62} fill="#FFD0E0" stroke={INK} strokeWidth={9} />
								<circle cx={a} cy={d} r={28} fill="#C9487A" stroke={INK} strokeWidth={7} />
							</g>
						))}
					</Zoom>
					<Gecko x={760} y={1236} s={0.85} flip t={t} rot={e('sai') > 0 ? 3 * Math.sin(t * 12) : 0} />
					<Cross x={440} y={760} s={2.5} e={e('sai')} />
				</g>
			);
		case 'soi-chan': {
			const l = e('long');
			if (l < 0) {
				return (
					<g>
						<Full uid={uid} a="#D9F0FF" b="#A9D8F2" y0={200} y1={1300} />
						<Sole x={540} y={800} s={1.5 + 0.35 * easeInOut(clamp01(tau / 1.6))} />
						<Lens x={lerp(820, 600, easeInOut(clamp01(tau / 0.9)))} y={lerp(980, 640, easeInOut(clamp01(tau / 0.9)))} r={190} />
					</g>
				);
			}
			return (
				<g>
					<Full uid={uid} a="#FFF1D2" b="#F1D08F" y0={400} y1={1500} />
					<rect x={-900} y={-900} width={3000} height={1330} fill="#A9DE8A" />
					<path d="M -900,430 L 2100,430" stroke={INK} strokeWidth={10} />
					<Hairs y0={430} len={560} t={t} k={pop(l, 0.5)} />
					{e('toc') > 0 ? (
						<g transform={`translate(${lerp(1500, 800, easeInOut(clamp01(e('toc') / 0.5)))},0)`}>
							<rect x={-150} y={-200} width={300} height={2600} fill="#4A3428" stroke={INK} strokeWidth={14} />
							<rect x={-110} y={-200} width={40} height={2600} fill="#7A5844" />
							{Array.from({length: 16}, (_, i) => (
								<path key={i} d={`M -150,${i * 140 - 60} Q 0,${i * 140} 150,${i * 140 - 60}`} stroke="#2B1C15" strokeWidth={8} fill="none" />
							))}
						</g>
					) : null}
					<Pill x={760} y={820} text="1 SỢI TÓC NGƯỜI" fs={46} family={family} e={e('toc') - 0.35} />
					<Pill x={270} y={1100} text="LÔNG TẮC KÈ" fs={46} family={family} e={l - 0.4} bg="#CFEFB4" />
				</g>
			);
		}
		case 'nua-trieu': {
			const c = e('che');
			const k = easeInOut(clamp01((e('dem') + 0.3) / 1));
			if (c < 0) {
				return (
					<g>
						<Full uid={uid} a="#FFF1D2" b="#F1D08F" y0={400} y1={1500} />
						<rect x={-900} y={-900} width={3000} height={1330} fill="#A9DE8A" />
						<path d="M -900,430 L 2100,430" stroke={INK} strokeWidth={10} />
						<Hairs y0={430} len={700} t={t} n={80} />
						<g transform={`translate(540,780) scale(${pop(e('dem') + 0.3)})`}>
							<rect x={-400} y={-110} width={800} height={220} rx={40} fill="#16243A" stroke="#FFD23F" strokeWidth={12} />
							<Txt x={0} y={6} fs={150} family={family} fill="#FFD23F">
								{Math.round(k * 500).toString() + '.000'}
							</Txt>
						</g>
					</g>
				);
			}
			return (
				<g>
					<Full uid={uid} a="#CBEAFB" b="#8FC7EA" y0={200} y1={1300} />
					<Seta x={540} y={340} h={820} open={easeInOut(clamp01(c / 0.9))} t={t} />
					<Pill x={250} y={560} text="1 SỢI LÔNG" fs={46} family={family} e={c} />
				</g>
			);
		}
		case 'ap-sat': {
			const a = easeInOut(clamp01(e('ap') / 0.6));
			const h = e('hut');
			const wall = (x: number) => 960 + 22 * Math.sin(x / 70) + 12 * Math.sin(x / 31);
			return (
				<g>
					<Full uid={uid} a="#CBEAFB" b="#8FC7EA" y0={200} y1={1300} />
					<path d={`M -200,2600 ${Array.from({length: 76}, (_, i) => `L ${-200 + i * 20},${wall(-200 + i * 20)}`).join(' ')} L 1300,2600 Z`} fill="#D9B98C" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
					<Txt x={540} y={1140} fs={78} family={family} fill="#FFFFFF">
						MẶT TƯỜNG
					</Txt>
					{[150, 345, 540, 735, 930].map((x, i) => {
						const y = lerp(wall(x) - 330, wall(x) - 26, a) + (h > 0 ? 5 * Math.sin(t * 9 + i) : 0);
						return (
							<g key={x}>
								{h > 0 ? <ellipse cx={x} cy={wall(x) - 4} rx={96} ry={36} fill="#FFE14D" opacity={0.55 + 0.25 * Math.sin(t * 8 + i)} /> : null}
								<path d={`M ${540 + (x - 540) * 0.6},100 Q ${x},${y - 320} ${x},${y - 60}`} stroke={INK} strokeWidth={56} fill="none" />
								<path d={`M ${540 + (x - 540) * 0.6},100 Q ${x},${y - 320} ${x},${y - 60}`} stroke="#F2CF86" strokeWidth={38} fill="none" />
								<path d={`M ${x - 80},${y} Q ${x},${y + 16} ${x + 80},${y} L ${x + 18},${y - 84} L ${x - 18},${y - 84} Z`} fill="#FFE9BC" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
								<circle cx={x - 14} cy={y - 30} r={6} fill={INK} />
								<circle cx={x + 16} cy={y - 30} r={6} fill={INK} />
								<path d={`M ${x - 9},${y - 17} q 10,8 20,0`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
							</g>
						);
					})}
					{h > 0 ? [250, 445, 640, 835].map((x, i) => <Arrow key={x} x={x} y={760 + 10 * Math.sin(t * 8 + i)} len={120} rot={90} w={34} e={h - i * 0.08} />) : null}
				</g>
			);
		}
		case 'van-der': {
			const n = e('ten');
			const y = e('yeu');
			const weak = (x: number, yy: number) => (n > 0 ? [0, 60, 120, 180, 240, 300].map((a) => <Arrow key={`${x}${a}`} x={x + 230 * Math.cos((a * Math.PI) / 180)} y={yy + 200 * Math.sin((a * Math.PI) / 180)} len={56} rot={a + 180} w={16} e={n} fill={y > 0 ? '#D5DEE8' : '#FFD23F'} />) : null);
			return (
				<g>
					<Room uid={uid} a="#EDE6FA" b="#CFC0EE" floor="#A66B40" />
					<g transform="translate(260,700)">
						<path d="M -90,-100 L 90,-100 L 74,110 L -74,110 Z" fill="#3D9BE9" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
						<path d="M 84,-60 Q 160,-50 140,20 Q 124,60 78,56" fill="none" stroke={INK} strokeWidth={26} />
						<path d="M 84,-60 Q 160,-50 140,20 Q 124,60 78,56" fill="none" stroke="#3D9BE9" strokeWidth={9} />
					</g>
					<g transform="translate(800,690) rotate(-8)">
						<rect x={-130} y={-110} width={260} height={200} rx={14} fill="#F0314A" stroke={INK} strokeWidth={11} />
						<path d="M -130,64 L 130,64" stroke="#FFFFFF" strokeWidth={22} />
						<path d="M -96,-110 L -96,60" stroke={INK} strokeWidth={8} />
					</g>
					<Hand x={540} y={1060} s={0.72} arm={400} />
					{weak(260, 700)}
					{weak(800, 690)}
					{weak(540, 1000)}
					<Pill x={540} y={400} text="VAN DER WAALS" fs={66} family={family} e={n} bg="#FFD23F" />
					<g opacity={y > 0 ? 1 : 0}>
						<Pill x={800} y={960} text="yếu xìu…" fs={48} family={family} e={y} />
					</g>
				</g>
			);
		}
		case 'cong-lai': {
			const m = e('trieu');
			const f = clamp01((e('mot') - 0.5) / 0.7);
			return (
				<g>
					<Room uid={uid} a="#E3F2DA" b="#C3E2B2" />
					<Ceiling y={440} />
					{m < 0 ? (
						<g>
							<path d="M 540,440 Q 560,500 548,560" stroke={INK} strokeWidth={16} fill="none" strokeLinecap="round" />
							<path d="M 540,440 Q 560,500 548,560" stroke="#F2CF86" strokeWidth={8} fill="none" strokeLinecap="round" />
							<Gecko x={500} y={lerp(620, 1236, f * f)} s={1.15} rot={f < 1 ? 10 * Math.sin(t * 9) : 0} up={f < 1} t={t} mood="so" />
							<Pill x={790} y={520} text="1 NHÁNH" fs={48} family={family} e={e('mot')} />
						</g>
					) : (
						<g>
							{Array.from({length: 60}, (_, i) => (
								<path key={i} d={`M ${120 + i * 14.4},440 l ${4 * Math.sin(t * 6 + i)},${22 * pop(m - i * 0.004)}`} stroke={i % 2 ? '#FFB800' : '#F2CF86'} strokeWidth={8} strokeLinecap="round" />
							))}
							<Gecko x={540} y={462} up s={1.4} t={t} mood="vui" glow={0.6 + 0.4 * Math.sin(t * 7)} />
							<Pill x={540} y={860} text="HÀNG TRIỆU NHÁNH" fs={58} family={family} e={m} bg="#FFD23F" />
							<Tick x={540} y={1040} s={1.8} e={m - 0.5} />
						</g>
					)}
				</g>
			);
		}
		case 'go-ra': {
			const c = e('chay');
			const p = cyc(Math.max(0, c + 0.1) * 0.75);
			const fw = p < 0.5;
			const x = c > -0.1 ? lerp(-260, 1340, fw ? p * 2 : 2 - p * 2) : 540;
			return (
				<g>
					<Room uid={uid} a="#E3F2DA" b="#C3E2B2" />
					<Ceiling y={440} />
					{c > 0 ? [0, 1, 2].map((i) => <path key={i} d={`M ${x + (fw ? -420 : 420)},${480 + i * 44} l ${fw ? -200 : 200},0`} stroke="#FFFFFF" strokeWidth={13} strokeLinecap="round" opacity={0.9} />) : null}
					<Gecko x={x} y={440} up flip={!fw} s={1.1} t={t} run={c > -0.1 ? tau : 0} mood="vui" />
					<Person x={540} s={1.5} t={t} mood="wow" look={[(x - 540) / 540, -1]} handL={[-94, -190]} handR={[94, -190]} />
					<Quest x={820} y={760} s={0.7} e={e('chay') + 0.4} t={t} family={family} n={2} />
				</g>
			);
		}
		case 'boc': {
			const k = easeInOut(clamp01((e('cuon') + 0.1) / 2.4));
			return (
				<g>
					<Full uid={uid} a="#E3F2DA" b="#B9DDA4" y0={300} y1={1300} />
					<rect x={-900} y={-900} width={3000} height={1330} fill="#E7D3AE" />
					<path d="M -900,430 L 2100,430" stroke={INK} strokeWidth={12} />
					<Peel y={436} k={k} c="#6CC551" hair />
					<Pill x={300} y={720} text="NGÓN CHÂN TẮC KÈ" fs={42} family={family} e={tau - 0.2} bg="#CFEFB4" />
					<g>
						<rect x={90} y={880} width={900} height={28} rx={8} fill="#C98B5B" stroke={INK} strokeWidth={8} />
						<Peel y={918} k={k} x0={190} x1={900} R={95} c="#FFD23F" th={18} />
						<Pill x={300} y={1080} text="BĂNG DÍNH" fs={42} family={family} e={tau - 0.35} bg="#FFD23F" />
					</g>
					<Tick x={250} y={830} s={1.4} e={e('nha')} />
				</g>
			);
		}
		case 'hoc-theo': {
			const r = e('robot');
			const d = e('dan');
			return (
				<g>
					<Full uid={uid} a="#BFE3F5" b="#8FC4E2" y0={200} y1={1300} />
					{[0, 1, 2].map((i) => (
						<g key={i}>
							<rect x={40} y={-120 + i * 480} width={470} height={450} fill="#DDF3FF" stroke={INK} strokeWidth={14} />
							<path d={`M 90,${200 + i * 480} L 260,${-60 + i * 480} M 170,${240 + i * 480} L 360,${-40 + i * 480}`} stroke="#FFFFFF" strokeWidth={26} opacity={0.8} />
						</g>
					))}
					{r > 0 ? <Gecko x={300} y={lerp(1300, 800, easeInOut(clamp01(r / 1.6)))} rot={-90} s={1.05} t={t} run={r < 1.6 ? tau * 0.6 : 0} c="#B9C5D0" robot /> : null}
					<rect x={560} y={-900} width={1200} height={3600} fill="#F6D58E" stroke={INK} strokeWidth={12} />
					{d > 0 ? (
						<g>
							<rect x={700} y={520} width={220} height={220} rx={18} fill="#2F7FD1" stroke={INK} strokeWidth={12} />
							<path d="M 730,560 l 160,0 M 730,600 l 160,0 M 730,640 l 160,0 M 730,680 l 160,0" stroke="#7FC4EE" strokeWidth={10} />
							<path d="M 810,740 L 810,840" stroke={INK} strokeWidth={14} />
							<g transform={`translate(810,850) rotate(${5 * Math.sin(t * 3)})`}>
								<path d="M -100,0 L 100,0 L 84,230 L -84,230 Z" fill="#F0314A" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
								<path d="M -46,0 Q -46,-60 0,-60 Q 46,-60 46,0" fill="none" stroke={INK} strokeWidth={16} />
								<Txt x={0} y={120} fs={64} family={family}>
									NẶNG
								</Txt>
							</g>
							<Tick x={930} y={500} s={1.4} e={d - 0.4} />
						</g>
					) : null}
				</g>
			);
		}
		default: {
			const g = e('truot');
			const s = g > 0 ? cyc(g * 0.45) : 0;
			const q = easeInOut(s);
			return (
				<g>
					<Kitchen uid={uid} cy={1160} />
					<g transform="translate(560,820) rotate(24)">
						<rect x={-430} y={-40} width={860} height={150} rx={40} fill="#6B4FB3" stroke={INK} strokeWidth={14} />
						<Txt x={0} y={36} fs={130} family={family} fill="#FFD23F" rot={-24}>
							?
						</Txt>
						<Gecko x={lerp(-210, 250, q)} y={-42} s={0.95} flip t={t} run={g > 0 ? tau * 1.4 : 0} mood={g > 0 ? 'so' : 'ok'} />
						{g > 0 ? [0, 1, 2].map((i) => <path key={i} d={`M ${lerp(-210, 250, q) - 330 - i * 26},${-70 - i * 46} l -120,0`} stroke="#FFFFFF" strokeWidth={13} strokeLinecap="round" opacity={1 - s} />) : null}
					</g>
					<Quest x={800} y={440} s={0.8} e={tau - 0.6} t={t} family={family} />
				</g>
			);
		}
	}
};
void fade;
