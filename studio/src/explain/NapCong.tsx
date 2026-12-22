// Tập "Vì sao nắp cống thường có hình tròn?" — đường chéo nắp vuông, lăn được, ống tròn chịu lực
import React from 'react';
import {clamp01, easeInOut, lerp, rnd} from '../cartoon/draw';
import type {ArtProps} from './ChimDien';
import {Arrow, Boom, Cross, cyc, fade, Full, Pill, pop, Quest, Tick, Txt} from './Kit';
import {Spin} from './Kit2';
import {G, INK, Person} from './World';

const IRON = '#7C8794';

/** Nắp nhìn thẳng (tròn hoặc vuông). r = nửa cạnh / bán kính */
const Lid: React.FC<{x: number; y: number; r: number; sq?: boolean; rot?: number; c?: string; face?: boolean; k?: number}> = ({x, y, r, sq, rot = 0, c = IRON, face, k = 1}) => {
	const s = r / 100;
	return (
		<g transform={`translate(${x},${y}) scale(${s},${s * k}) rotate(${rot})`}>
			{sq ? <rect x={-100} y={-100} width={200} height={200} rx={10} fill={c} stroke={INK} strokeWidth={10} /> : <circle r={100} fill={c} stroke={INK} strokeWidth={10} />}
			{sq ? <rect x={-80} y={-80} width={160} height={160} rx={6} fill="none" stroke="#5A6470" strokeWidth={6} /> : <circle r={82} fill="none" stroke="#5A6470" strokeWidth={6} />}
			{face
				? null
				: [-48, -16, 16, 48].flatMap((a) => [-48, -16, 16, 48].map((d) => (!sq && Math.hypot(a, d) > 66 ? null : <rect key={`${a}${d}`} x={a - 9} y={d - 9} width={18} height={18} rx={4} fill="#A9B4C0" stroke="#5A6470" strokeWidth={4} />)))}
			{face ? (
				<g>
					<circle cx={-26} cy={-12} r={8} fill={INK} />
					<circle cx={26} cy={-12} r={8} fill={INK} />
					<path d="M -24,20 Q 0,42 24,20" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
				</g>
			) : null}
		</g>
	);
};

/** Đường phố nhìn từ trên xuống */
const Road: React.FC<{uid: string}> = ({uid}) => (
	<g>
		<Full uid={uid} a="#5A6472" b="#4B5460" />
		{Array.from({length: 60}, (_, i) => <circle key={i} cx={-200 + rnd(i) * 1500} cy={rnd(i + 9) * 1900} r={3 + rnd(i + 3) * 5} fill="#7A8592" opacity={0.6} />)}
		<rect x={-900} y={-900} width={1010} height={4000} fill="#C9CFD6" stroke={INK} strokeWidth={9} />
		<rect x={110} y={-900} width={34} height={4000} fill="#E6EAEE" stroke={INK} strokeWidth={8} />
		{Array.from({length: 9}, (_, i) => <path key={i} d={`M -900,${i * 260 - 100} L 106,${i * 260 - 100}`} stroke="#A9B2BC" strokeWidth={7} />)}
		{Array.from({length: 7}, (_, i) => <rect key={i} x={590} y={-60 + i * 300} width={28} height={170} rx={8} fill="#FFFFFF" />)}
	</g>
);

const Worker: React.FC<Omit<React.ComponentProps<typeof Person>, 'helmet' | 'shirt'>> = (p) => <Person {...p} helmet shirt="#FF7B39" />;

const Rat: React.FC<{x: number; y: number; s?: number; t: number; flip?: boolean; so?: boolean}> = ({x, y, s = 1, t, flip, so}) => (
	<g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`} strokeLinejoin="round" strokeLinecap="round">
		<path d={`M -70,-14 C -130,-10 -130,${-60 + 10 * Math.sin(t * 6)} -170,${-46 + 14 * Math.sin(t * 6)}`} stroke={INK} strokeWidth={9} fill="none" />
		<path d="M -76,0 C -90,-70 0,-96 46,-70 L 104,-34 Q 108,-18 88,-14 L 60,0 Z" fill="#8E8E95" stroke={INK} strokeWidth={8} />
		<circle cx={36} cy={-76} r={20} fill="#D9A9B4" stroke={INK} strokeWidth={7} />
		<circle cx={66} cy={-46} r={so ? 12 : 7} fill={so ? '#FFFFFF' : INK} stroke={INK} strokeWidth={5} />
		{so ? <circle cx={68} cy={-46} r={4} fill={INK} /> : null}
		<circle cx={104} cy={-28} r={7} fill="#F0314A" />
	</g>
);

/** Mặt cắt: mặt đường ở y = top, giếng rộng w tại x */
const Shaft: React.FC<{uid: string; top: number; x: number; w: number; lip?: boolean; depth?: number}> = ({uid, top, x, w, lip, depth = 480}) => (
	<g>
		<rect x={-900} y={top} width={3000} height={2600} fill="#7A5236" />
		{Array.from({length: 40}, (_, i) => <ellipse key={i} cx={rnd(i) * 1080} cy={top + 110 + rnd(i + 5) * 700} rx={12 + rnd(i) * 16} ry={9 + rnd(i) * 10} fill="#A98468" stroke={INK} strokeOpacity={0.3} strokeWidth={3} />)}
		<rect x={-900} y={top} width={3000} height={64} fill="#4B5460" stroke={INK} strokeWidth={9} />
		<rect x={x - w / 2 - 42} y={top} width={w + 84} height={depth + 60} fill="#B9C5D0" stroke={INK} strokeWidth={10} />
		<defs>
			<linearGradient id={`${uid}sh`} x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#3A4656" />
				<stop offset="1" stopColor="#141C28" />
			</linearGradient>
		</defs>
		<rect x={x - w / 2} y={top - 6} width={w} height={depth} fill={`url(#${uid}sh)`} stroke={INK} strokeWidth={8} />
		<rect x={x - w / 2 + 4} y={top + depth - 60} width={w - 8} height={56} fill="#4FA0B8" />
		{lip ? (
			<g>
				<rect x={x - w / 2 - 6} y={top + 44} width={44} height={36} fill="#B9C5D0" stroke={INK} strokeWidth={9} />
				<rect x={x + w / 2 - 38} y={top + 44} width={44} height={36} fill="#B9C5D0" stroke={INK} strokeWidth={9} />
			</g>
		) : null}
	</g>
);

export const NapCongArt: React.FC<ArtProps> = ({shot, tau, t, b, family, uid}) => {
	const e = (n: string) => tau - b(n);
	const top = 760;
	switch (shot) {
		case 'mo-dau': {
			const v = e('vuong');
			const q = Math.max(0, tau - 0.5);
			return (
				<g>
					<Road uid={uid} />
					{[[370, 520, 150], [840, 700, 130], [380, 1010, 140], [830, 1130, 150]].map(([x, y, r], i) => (
						<g key={i}>
							<circle cx={x} cy={y} r={r + 24 + 14 * Math.sin(t * 5 + i)} fill="#FFD23F" opacity={0.5 * fade(q - i * 0.25)} />
							<Lid x={x} y={y} r={r * (0.9 + 0.1 * pop(q - i * 0.25))} rot={i * 20} face={i === 1 && e('tron') > 0} />
						</g>
					))}
					{v > 0 ? (
						<g>
							<rect x={-900} y={-900} width={3000} height={4000} fill="#16243A" opacity={0.45 * fade(v)} />
							<Lid x={540} y={800} r={230 * pop(v)} sq rot={5 * Math.sin(t * 3)} c="#FFB84D" />
							<Quest x={540} y={800} s={1.1} e={v - 0.15} t={t} family={family} n={1} />
						</g>
					) : null}
				</g>
			);
		}
		case 'cho-dep': {
			const d = e('doi');
			return (
				<g>
					<rect x={-900} y={1150} width={3000} height={1800} fill="#5A6472" stroke={INK} strokeWidth={9} />
					<g opacity={d > 0 ? 0.35 : 1} transform={`translate(${d > 0 ? -60 * fade(d) : 0},0)`}>
						<Lid x={320} y={880} r={200} rot={0} face />
						<path transform={`translate(320,664) rotate(${4 * Math.sin(t * 3)})`} d="M -100,20 L -116,-90 L -54,-36 L 0,-116 L 54,-36 L 116,-90 L 100,20 Z" fill="#FFD23F" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
						{[[90, 660], [560, 740], [540, 1040], [110, 1060]].map(([x, y], i) => <path key={i} transform={`translate(${x},${y}) scale(${1 + 0.3 * Math.sin(t * 6 + i)})`} d="M 0,-34 Q 5,-5 34,0 Q 5,5 0,34 Q -5,5 -34,0 Q -5,-5 0,-34 Z" fill="#FFFFFF" stroke={INK} strokeWidth={5} />)}
					</g>
					<Cross x={320} y={880} s={2.3} e={e('dep') - 0.45} />
					<Worker x={lerp(1350, 800, easeInOut(clamp01((d + 0.4) / 0.6)))} y={1176} s={1.5} t={t} mood="ok" look={[-0.7, 0]} handL={[-70, -150]} handR={[60, -150]} />
					<Lid x={lerp(1350, 800, easeInOut(clamp01((d + 0.4) / 0.6)))} y={990} r={112} sq />
				</g>
			);
		}
		case 'vuong-nghieng':
		case 'roi-tom': {
			const fallS = shot === 'roi-tom';
			const u = fallS ? 1 : easeInOut(clamp01((e('dung') + 0.1) / 0.7));
			const c = fallS ? 9 : e('cheo');
			const f = fallS ? clamp01((e('roi') + 0.05) / 0.6) : 0;
			const y = fallS ? lerp(top - 205, top + 330, f * f) : lerp(top - 12, top - 205, u);
			const dai = fallS ? e('dai') : -1;
			const W = 500;
			return (
				<g>
					<Shaft uid={uid} top={top} x={400} w={W} depth={620} />
					{fallS ? <Rat x={f > 0.4 ? 560 : 400} y={top + 552} s={0.85} t={t} so={f > 0} /> : <Rat x={420} y={top + 552} s={0.85} t={t} />}
					<Lid x={400} y={y} r={177} sq k={lerp(0.09, 1, u)} rot={0} />
					{u > 0.5 && !fallS ? <Arrow x={620} y={top - 90} len={150} rot={-90} w={36} e={1} /> : null}
					{f >= 0.95 ? Array.from({length: 8}, (_, i) => <circle key={i} cx={400 + (i - 3.5) * 66} cy={top + 520 - Math.abs(Math.sin(e('roi') * 4 + i)) * 130 * Math.max(0, 1 - (e('roi') - 0.6))} r={12} fill="#7FD3EA" stroke={INK} strokeWidth={5} />) : null}
					<g transform="translate(860,560)">
						<rect x={-190} y={-200} width={380} height={400} rx={30} fill="#FFFFFF" stroke={INK} strokeWidth={11} />
						<rect x={-118} y={-138} width={236} height={236} fill="#1C2635" stroke={INK} strokeWidth={10} />
						{c > 0 ? (
							<path d="M -118,-138 L 118,98" stroke="#F0314A" strokeWidth={18} strokeLinecap="round" pathLength={1} strokeDasharray={`${clamp01(c / 0.4)} 2`} />
						) : null}
						{dai > 0 ? <path d="M -118,98 L 118,98" stroke="#FFD23F" strokeWidth={18} strokeLinecap="round" /> : null}
						<text y={150} textAnchor="middle" dominantBaseline="central" fontFamily={family} fontWeight={900} fontSize={36} fill={INK}>
							MIỆNG HỐ
						</text>
					</g>
					{dai > 0 ? (
						<g transform={`translate(850,960) scale(${pop(dai)})`}>
							<rect x={-200} y={-130} width={400} height={250} rx={30} fill="#FFFFFF" stroke={INK} strokeWidth={11} />
							<path d={`M -160,-70 L ${lerp(-160, 160, clamp01(dai / 0.5))},-70`} stroke="#F0314A" strokeWidth={26} strokeLinecap="round" />
							<path d={`M -160,40 L ${lerp(-160, 66, clamp01(dai / 0.5))},40`} stroke="#FFB800" strokeWidth={26} strokeLinecap="round" />
							<text x={-160} y={-28} dominantBaseline="central" fontFamily={family} fontWeight={900} fontSize={34} fill={INK}>đường chéo</text>
							<text x={-160} y={84} dominantBaseline="central" fontFamily={family} fontWeight={900} fontSize={34} fill={INK}>cạnh nắp</text>
						</g>
					) : (
						<Pill x={860} y={830} text="ĐƯỜNG CHÉO" fs={42} family={family} e={fallS ? 0 : c} bg="#F0314A" fg="#FFFFFF" />
					)}
					{fallS ? <Boom x={400} y={top - 160} text="TÕM!" fs={120} family={family} e={dai > -0.1 ? 0 : e('roi') - 0.45} /> : null}
				</g>
			);
		}
		case 'tron-xoay': {
			const d = e('do');
			const rot = tau * 70;
			return (
				<g>
					<Full uid={uid} a="#D6F5E0" b="#9ADDB4" y0={200} y1={1300} />
					<Lid x={540} y={790} r={270} rot={rot} />
					<g transform={`translate(540,790) rotate(${rot})`}>
						<path d="M -262,0 L 262,0" stroke="#F0314A" strokeWidth={18} strokeLinecap="round" />
						<path d="M -234,-26 L -262,0 L -234,26 M 234,-26 L 262,0 L 234,26" stroke="#F0314A" strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />
					</g>
					<g>
						<rect x={204} y={470} width={56} height={640} rx={12} fill="#FFD23F" stroke={INK} strokeWidth={11} />
						<rect x={820} y={470} width={56} height={640} rx={12} fill="#FFD23F" stroke={INK} strokeWidth={11} />
						<rect x={160} y={1096} width={760} height={62} rx={14} fill="#FFD23F" stroke={INK} strokeWidth={11} />
						{Array.from({length: 17}, (_, i) => <path key={i} d={`M ${220 + i * 40},1100 l 0,${i % 4 ? 20 : 34}`} stroke={INK} strokeWidth={6} />)}
					</g>
					<Spin x={540} y={790} r={330} a0={-120} a1={-62} color="#FFFFFF" w={18} />
					<Pill x={540} y={1215} text="LÚC NÀO CŨNG BẰNG NHAU" fs={48} family={family} e={d + 0.05} bg="#FFFFFF" />
					<Tick x={900} y={430} s={1.6} e={d - 0.5} />
				</g>
			);
		}
		case 'khong-lot': {
			const o = e('to');
			const k = e('ket');
			const mid = 540;
			const W = 420;
			const ti = b('ket') - 1.1;
			const u = tau - ti;
			const stand = easeInOut(clamp01((tau - (b('to') + 0.8)) / 0.5));
			const drop = Math.abs(Math.sin(Math.max(0, u) * 4.2)) * Math.max(0, 1 - Math.max(0, u) / 1.6);
			const rock = u > 0 ? 14 * Math.sin(u * 7) * Math.max(0, 1 - u / 2.2) : 0;
			const R = 226;
			const yy = lerp(top - 4, top + 44 - Math.sqrt(R * R - (W / 2 - 38) ** 2), stand);
			return (
				<g>
					<Shaft uid={uid} top={top} x={mid} w={W} lip depth={560} />
					<Rat x={mid} y={top + 494} s={0.95} t={t} so={stand > 0.3 && k < 0} />
					<Lid x={mid} y={yy - drop * 120 * stand} r={R} k={lerp(0.09, 1, stand)} rot={rock} />
					<g opacity={fade(o) * (1 - stand)}>
						<path d={`M ${mid - R},${top - 80} L ${mid + R},${top - 80}`} stroke="#F0314A" strokeWidth={14} strokeLinecap="round" />
						<path d={`M ${mid - W / 2 + 38},${top + 160} L ${mid + W / 2 - 38},${top + 160}`} stroke="#FFD23F" strokeWidth={14} strokeLinecap="round" />
						<Pill x={mid} y={top - 160} text="NẮP" fs={44} family={family} e={o} bg="#F0314A" fg="#FFFFFF" />
						<Pill x={mid} y={top + 230} text="MIỆNG HỐ" fs={44} family={family} e={o - 0.2} bg="#FFD23F" />
					</g>
					<Tick x={880} y={600} s={2} e={k} />
				</g>
			);
		}
		case 'nang': {
			const c = e('can');
			const d = e('duoi');
			return (
				<g>
					<Shaft uid={uid} top={700} x={790} w={340} depth={640} />
					<Lid x={790} y={694} r={212} k={0.1} />
					<g>
						<rect x={90} y={620} width={400} height={80} rx={16} fill="#D5DEE8" stroke={INK} strokeWidth={11} />
						<rect x={60} y={574} width={460} height={34} rx={12} fill="#8E9AA6" stroke={INK} strokeWidth={10} />
						<Lid x={290} y={lerp(180, 530, clamp01((c + 0.35) / 0.35) ** 2)} r={180} k={0.24} />
						<rect x={150} y={634} width={280} height={52} rx={10} fill="#16243A" />
						<Txt x={290} y={661} fs={46} family={family} fill="#7FE0A0" sw={0}>
							{`${Math.round(130 * easeInOut(clamp01(c / 0.4)))} kg`}
						</Txt>
					</g>
					<Worker x={790} y={1290} s={1.2} t={t} mood={d > 0 ? 'scared' : 'ok'} look={[0, -1]} handL={d > 0 ? [-60, -290] : [-78, -120]} handR={d > 0 ? [60, -290] : [78, -120]} />
					{d > 0 ? <Arrow x={790} y={740} len={110} rot={90} w={38} fill="#F0314A" e={0.35 + 0.65 * Math.abs(Math.sin(t * 6))} /> : null}
					{d > 0 ? <Boom x={270} y={960} text="NGUY!" fs={104} family={family} e={d - 0.4} /> : null}
				</g>
			);
		}
		case 'lan-di': {
			const l = e('lan');
			const x = l > -0.1 ? 360 + Math.max(0, l) * 260 : 360;
			const run = Math.sin(t * 9);
			return (
				<g>
					<rect x={-900} y={780} width={3000} height={26} fill="#4B5460" stroke={INK} strokeWidth={8} />
					<rect x={-900} y={806} width={3000} height={470} fill="#8FC9A0" />
					<rect x={-900} y={1236} width={3000} height={1700} fill="#4B5460" stroke={INK} strokeWidth={9} />
					<Worker x={300} y={788} s={1.2} t={t} mood="scared" handL={[-104, -120]} handR={[104, -120]} />
					<Lid x={300} y={654} r={118} sq rot={3 * Math.sin(t * 20)} />
					{[[170, 450], [420, 470], [150, 570]].map(([a, d], i) => <path key={i} d={`M ${a},${d + 20 * cyc(t * 1.4 + i / 3)} q 12,20 0,28 q -12,-8 0,-28 Z`} fill="#7FD3EA" stroke={INK} strokeWidth={5} />)}
					<Pill x={640} y={580} text="Ì ẠCH…" fs={54} family={family} e={tau - 0.2} />
					<Lid x={x + 190} y={1236 - 122} r={118} rot={(x / 118) * 57.3} />
					<Worker x={x} y={1240} s={1.3} t={t} mood="happy" look={[0.8, 0]} handL={[70, -150]} handR={[104, -160 + 8 * run]} />
					{l > 0 ? [0, 1, 2].map((i) => <path key={i} d={`M ${x - 130 - i * 30},${1090 + i * 44} l -110,0`} stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" />) : null}
					<Tick x={900} y={960} s={1.5} e={l - 0.2} />
				</g>
			);
		}
		case 'dat-vua': {
			const d = e('dat');
			const v = e('vua');
			const k = clamp01((v + 0.35) / 0.35);
			const cell = (x: number, sq: boolean) => (
				<g key={x}>
					{sq ? <rect x={x - 178} y={612} width={356} height={356} rx={14} fill="#1C2635" stroke="#B9C5D0" strokeWidth={26} /> : <circle cx={x} cy={790} r={180} fill="#1C2635" stroke="#B9C5D0" strokeWidth={26} />}
				</g>
			);
			const rs = 34 + 24 * Math.sin(t * 2.6);
			return (
				<g>
					<Full uid={uid} a="#6B7683" b="#55606D" />
					{Array.from({length: 50}, (_, i) => <circle key={i} cx={rnd(i) * 1080} cy={300 + rnd(i + 9) * 1000} r={3 + rnd(i + 3) * 5} fill="#8893A0" opacity={0.6} />)}
					{cell(285, false)}
					{cell(795, true)}
					<Lid x={285} y={lerp(560, 790, k * k)} r={lerp(230, 168, k)} rot={d > 0 ? 50 * (1 - k) : 60} />
					<Lid x={795} y={790} r={lerp(200, 166, 0.5)} sq rot={rs} c="#E8A09A" />
					<Tick x={285} y={1080} s={1.8} e={v} />
					<Cross x={795} y={1080} s={1.8} e={v - 0.4} />
					<Pill x={285} y={1205} text="THẢ LÀ KHỚP" fs={46} family={family} e={v} bg="#2FCB70" fg="#FFFFFF" />
					<Pill x={795} y={1205} text="XOAY MÃI…" fs={46} family={family} e={v - 0.4} />
				</g>
			);
		}
		case 'ong-tron': {
			const p = e('ep');
			const c = e('chiu');
			const j = p > 0 ? easeInOut(clamp01(p / 0.8)) : 0;
			const push = 16 * Math.sin(t * 6);
			const ring = (x: number, sq: boolean) => {
				const A = Array.from({length: 8}, (_, i) => i * 45);
				return (
					<g key={x} transform={`translate(${x},800)`}>
						{p > 0 ? A.map((a) => {
							const R = (sq && a % 90 ? 280 : 262) + push;
							return <Arrow key={a} x={Math.cos((a * Math.PI) / 180) * R} y={Math.sin((a * Math.PI) / 180) * R} len={82} rot={a + 180} w={26} e={p} fill="#FF7B39" />;
						}) : null}
						{sq ? (
							<path d={`M -140,-140 Q 0,${-140 + 80 * j} 140,-140 Q ${140 - 80 * j},0 140,140 Q 0,${140 - 80 * j} -140,140 Q ${-140 + 80 * j},0 -140,-140 Z`} fill="#1C2635" stroke={INK} strokeWidth={62} strokeLinejoin="round" />
						) : (
							<circle r={142} fill="#1C2635" stroke={INK} strokeWidth={62} />
						)}
						{sq ? (
							<path d={`M -140,-140 Q 0,${-140 + 80 * j} 140,-140 Q ${140 - 80 * j},0 140,140 Q 0,${140 - 80 * j} -140,140 Q ${-140 + 80 * j},0 -140,-140 Z`} fill="none" stroke="#E8A09A" strokeWidth={40} strokeLinejoin="round" />
						) : (
							<circle r={142} fill="none" stroke="#BFF0CF" strokeWidth={40} />
						)}
						{[-34, 34].map((a) => (sq && j > 0.4 ? <path key={a} d={`M ${a - 12},-22 l 24,24 m 0,-24 l -24,24`} stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" /> : <circle key={a} cx={a} cy={-10} r={11} fill="#FFFFFF" />))}
						<path d={sq && j > 0.4 ? 'M -24,44 Q 0,22 24,44' : 'M -26,28 Q 0,54 26,28'} stroke="#FFFFFF" strokeWidth={10} fill="none" strokeLinecap="round" />
					</g>
				);
			};
			return (
				<g>
					<Full uid={uid} a="#8A5F40" b="#5E3D2A" y0={200} y1={1400} />
					{Array.from({length: 60}, (_, i) => <ellipse key={i} cx={rnd(i) * 1080} cy={280 + rnd(i + 5) * 1100} rx={12 + rnd(i) * 18} ry={9 + rnd(i) * 11} fill="#B08B6E" stroke={INK} strokeOpacity={0.3} strokeWidth={3} />)}
					{ring(280, false)}
					{ring(800, true)}
					<Tick x={280} y={1130} s={1.7} e={c} />
					<Cross x={800} y={1130} s={1.7} e={c} />
				</g>
			);
		}
		case 'mat-nap': {
			const m = e('mat');
			const k = e('bao');
			return (
				<g>
					<rect x={-900} y={1120} width={3000} height={1900} fill="#5A6472" stroke={INK} strokeWidth={9} />
					<ellipse cx={620} cy={1210} rx={210} ry={44} fill="#B9C5D0" stroke={INK} strokeWidth={11} />
					<ellipse cx={620} cy={1206} rx={172} ry={32} fill="#0E1520" stroke={INK} strokeWidth={8} />
					{m > 0 ? (
						<g transform={`translate(620,1180) scale(${pop(m)})`}>
							{[-230, 230].map((x) => (
								<g key={x}>
									<path d={`M ${x - 30},50 L ${x},-200 L ${x + 30},50`} fill="none" stroke={INK} strokeWidth={18} strokeLinejoin="round" />
								</g>
							))}
							<rect x={-280} y={-190} width={560} height={84} rx={12} fill="#FFFFFF" stroke={INK} strokeWidth={11} />
							{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${-250 + i * 112},-184 l 50,0 l -30,72 l -50,0 Z`} fill="#F0314A" />)}
							<g transform="translate(0,-330)">
								<path d="M 0,-110 L 120,96 L -120,96 Z" fill="#FFD23F" stroke={INK} strokeWidth={14} strokeLinejoin="round" />
								<path d="M 0,-40 L 0,28" stroke={INK} strokeWidth={24} strokeLinecap="round" />
								<circle cy={64} r={13} fill={INK} />
							</g>
						</g>
					) : null}
					<Person x={190} y={1190} s={1.45} t={t} mood={k > 0 ? 'ok' : 'scared'} look={[0.8, 0.2]} phone={k > 0} handL={[-88, -200]} handR={k > 0 ? [62, -236] : [104, -200]} />
					<Pill x={380} y={560} text="ALO, HỐ GA MẤT NẮP!" fs={42} family={family} e={k} />
				</g>
			);
		}
		default: {
			const h = e('hinh');
			return (
				<g>
					<Full uid={uid} a="#FFF1D2" b="#F6D58E" y0={200} y1={1300} />
					<rect x={-900} y={440} width={3000} height={44} fill="#8E9AA6" stroke={INK} strokeWidth={10} />
					<rect x={-900} y={1056} width={3000} height={44} fill="#8E9AA6" stroke={INK} strokeWidth={10} />
					<g transform={`translate(540,770) rotate(${tau * 60})`}>
						{Array.from({length: 16}, (_, i) => <path key={i} d={`M ${Math.cos((i * Math.PI) / 8) * 276},${Math.sin((i * Math.PI) / 8) * 276} L ${Math.cos((i * Math.PI) / 8 + 0.2) * 276},${Math.sin((i * Math.PI) / 8 + 0.2) * 276}`} stroke={INK} strokeWidth={16} strokeLinecap="round" />)}
					</g>
					<circle cx={540} cy={770} r={226} fill="#6B4FB3" opacity={0.92} />
					<Quest x={540} y={800} s={1.5 + 0.1 * Math.sin(t * 5)} e={Math.max(tau - 0.1, h)} t={t} family={family} n={1} />
				</g>
			);
		}
	}
};
void G;
