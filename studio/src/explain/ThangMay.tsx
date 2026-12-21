// Tập "Thang máy đứt cáp có rơi tự do không?" — nhiều sợi cáp, bộ khống chế vượt tốc + phanh kẹp ray, giảm chấn
import React from 'react';
import {clamp01, easeInOut, easeOut, lerp, rnd} from '../cartoon/draw';
import type {ArtProps} from './ChimDien';
import {Boom, Cross, cyc, fade, Full, Gauge, Pill, pop, Quest, Tick, Txt, Waves, Zoom} from './Kit';
import {INK, Person, type PersonMood} from './World';

const SX0 = 230;
const SX1 = 850;
const CW = 420;
const CH = 450;
const RL = 268;
const RR = 812;

/** Giếng thang: tường toà nhà + lòng giếng + 2 ray. off = cuộn dọc (thang đang chạy) */
const Shaft: React.FC<{uid: string; off?: number; pit?: number}> = ({uid, off = 0, pit}) => (
	<g>
		<Full uid={uid} a="#E8DFD0" b="#D6CBB8" y0={0} y1={1800} />
		{Array.from({length: 12}, (_, i) => {
			const y = ((i * 300 + off) % 3600) - 900;
			return y < 250 ? null : (
				<g key={i}>
					<rect x={-400} y={y} width={1900} height={26} fill="#C3B59E" />
					<rect x={60} y={y + 70} width={120} height={64} rx={10} fill="#22303F" stroke={INK} strokeWidth={6} />
					<text x={120} y={y + 104} textAnchor="middle" dominantBaseline="central" fontFamily="sans-serif" fontWeight={900} fontSize={40} fill="#FF7B39">
						{20 - Math.floor(((i * 300 + off) % 3600) / 300) + 3}
					</text>
				</g>
			);
		})}
		<rect x={SX0} y={-1000} width={SX1 - SX0} height={pit ?? 4000} fill="#3B4556" stroke={INK} strokeWidth={10} />
		{Array.from({length: 14}, (_, i) => {
			const y = ((i * 220 + off * 1.0) % 3080) - 800;
			return <rect key={i} x={SX0 + 6} y={y} width={SX1 - SX0 - 12} height={10} fill="#4A5568" />;
		})}
		{[RL, RR].map((x) => (
			<g key={x}>
				<rect x={x - 10} y={-1000} width={20} height={(pit ?? 4000) + 1000} fill="#A9B4C0" stroke={INK} strokeWidth={5} />
			</g>
		))}
	</g>
);

/** Buồng thang (y = nóc). n = số cáp hiện, cut = chỉ số cáp đứt (đã văng) */
const Car: React.FC<{y: number; t: number; n?: number; bundle?: boolean; cut?: number; whip?: number; mood?: PersonMood; spike?: number; person?: boolean; jx?: number}> = ({y, t, n = 6, bundle, cut = -1, whip = 0, mood = 'ok', spike = 0, person = true, jx = 0}) => {
	const x0 = 540 - CW / 2 + jx;
	const xs = Array.from({length: n}, (_, i) => 540 + jx + (n === 1 ? 0 : (i - (n - 1) / 2) * 26));
	return (
		<g>
			{bundle ? (
				<g>
					<path d={`M ${540 + jx},${y - 40} L ${540 + jx},-1200`} stroke={INK} strokeWidth={34} />
					<path d={`M ${540 + jx},${y - 40} L ${540 + jx},-1200`} stroke="#8E969F" strokeWidth={20} />
				</g>
			) : (
				xs.map((x, i) =>
					i === cut ? (
						<g key={i}>
							<path d={`M ${x},-1200 L ${x},${lerp(y - 200, -300, whip)}`} stroke={INK} strokeWidth={14} />
							<path d={`M ${x},${y - 40} Q ${x + 80 * whip},${y - 120} ${x + 160 * whip},${y - 60 + 40 * whip}`} stroke={INK} strokeWidth={14} fill="none" />
							<path d={`M ${x},${y - 40} Q ${x + 80 * whip},${y - 120} ${x + 160 * whip},${y - 60 + 40 * whip}`} stroke="#E0A33A" strokeWidth={6} fill="none" />
						</g>
					) : (
						<g key={i}>
							<path d={`M ${x},${y - 40} L ${x},-1200`} stroke={INK} strokeWidth={14} />
							<path d={`M ${x},${y - 40} L ${x},-1200`} stroke="#B8C0C8" strokeWidth={6} />
						</g>
					),
				)
			)}
			<rect x={540 + jx - 120} y={y - 50} width={240} height={56} rx={10} fill="#6C7B8A" stroke={INK} strokeWidth={8} />
			<rect x={x0} y={y} width={CW} height={CH} rx={14} fill="#8C9AA8" stroke={INK} strokeWidth={10} />
			<rect x={x0 + 22} y={y + 22} width={CW - 44} height={CH - 44} rx={8} fill="#FFF4DA" stroke={INK} strokeWidth={6} />
			<rect x={x0 + 22} y={y + 22} width={CW - 44} height={40} fill="#FFE9A8" stroke={INK} strokeWidth={6} />
			{person ? <Person x={540 + jx} y={y + CH - 26} t={t} s={0.82} mood={mood} bare={spike > 0} spike={spike} look={[0, -0.4]} handL={mood === 'scared' ? [-74, -236] : [-70, -112]} handR={mood === 'scared' ? [74, -236] : [70, -112]} /> : null}
			<rect x={x0 - 22} y={y + CH - 70} width={30} height={60} rx={6} fill="#5C6B7A" stroke={INK} strokeWidth={6} />
			<rect x={x0 + CW - 8} y={y + CH - 70} width={30} height={60} rx={6} fill="#5C6B7A" stroke={INK} strokeWidth={6} />
		</g>
	);
};

const Shield: React.FC<{x: number; y: number; s: number; n: string; e: number; family: string; dim?: boolean}> = ({x, y, s, n, e, family, dim}) =>
	e <= 0 ? null : (
		<g transform={`translate(${x},${y}) scale(${s * pop(e)})`} opacity={dim ? 0.55 : 1}>
			<path d="M 0,-110 C 50,-80 80,-84 96,-84 C 96,10 70,70 0,112 C -70,70 -96,10 -96,-84 C -80,-84 -50,-80 0,-110 Z" fill={dim ? '#5C6B7A' : '#2F7FD1'} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
			<path d="M 0,-84 C 36,-62 58,-62 70,-62 C 68,6 48,48 0,80 Z" fill="#FFFFFF" opacity={0.18} />
			<text y={6} textAnchor="middle" dominantBaseline="central" fontFamily={family} fontWeight={900} fontSize={104} fill="#FFFFFF" stroke={INK} strokeWidth={12} paintOrder="stroke">
				{n}
			</text>
		</g>
	);

/** Bánh khống chế vượt tốc: spin = góc quay, fly = quả văng bung 0..1 */
const Governor: React.FC<{x: number; y: number; s: number; spin: number; fly: number; grip?: number}> = ({x, y, s, spin, fly, grip = 0}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<circle r={96} fill="#D5DEE8" stroke={INK} strokeWidth={12} />
		<g transform={`rotate(${spin})`}>
			{[0, 180].map((a) => (
				<g key={a} transform={`rotate(${a})`}>
					<path d={`M 0,0 L ${lerp(20, 56, fly)},${lerp(-40, -62, fly)}`} stroke={INK} strokeWidth={10} />
					<circle cx={lerp(20, 56, fly)} cy={lerp(-40, -62, fly)} r={22} fill="#F0314A" stroke={INK} strokeWidth={7} />
				</g>
			))}
			<path d="M -80,0 L 80,0" stroke={INK} strokeWidth={6} opacity={0.4} />
		</g>
		<circle r={18} fill={INK} />
		{grip > 0 ? (
			<g>
				<path d={`M ${96 + 40 - 30 * grip},-40 L ${96 + 40 - 30 * grip},40`} stroke={INK} strokeWidth={26} strokeLinecap="round" />
				<path d={`M ${96 + 40 - 30 * grip},-40 L ${96 + 40 - 30 * grip},40`} stroke="#F2B705" strokeWidth={14} strokeLinecap="round" />
			</g>
		) : null}
	</g>
);

const Spring: React.FC<{x: number; y0: number; y1: number; w?: number}> = ({x, y0, y1, w = 70}) => {
	const n = 9;
	const d = Array.from({length: n + 1}, (_, i) => `${i ? 'L' : 'M'} ${x + (i % 2 ? w : -w) * (i === 0 || i === n ? 0 : 1)},${lerp(y1, y0, i / n)}`).join(' ');
	return (
		<g>
			<path d={d} fill="none" stroke={INK} strokeWidth={22} strokeLinejoin="round" />
			<path d={d} fill="none" stroke="#F2B705" strokeWidth={11} strokeLinejoin="round" />
			<rect x={x - w - 20} y={y0 - 14} width={(w + 20) * 2} height={24} rx={8} fill="#6C7B8A" stroke={INK} strokeWidth={6} />
			<rect x={x - w - 30} y={y1 - 8} width={(w + 30) * 2} height={30} rx={8} fill="#5C6B7A" stroke={INK} strokeWidth={6} />
		</g>
	);
};

export const ThangMayArt: React.FC<ArtProps> = ({shot, tau, t, b, family, uid}) => {
	const e = (n: string) => tau - b(n);
	switch (shot) {
		case 'mo-dau': {
			const d = e('dut');
			const w = clamp01(d / 0.35);
			return (
				<g>
					<Shaft uid={uid} />
					{d < 0 ? (
						<Car y={560} t={t} bundle mood="happy" />
					) : (
						<g>
							<path d={`M 540,${lerp(380, -100, easeOut(w))} L 540,-1200`} stroke={INK} strokeWidth={34} />
							<path d={`M 540,${lerp(380, -100, easeOut(w))} L 540,-1200`} stroke="#8E969F" strokeWidth={20} />
							<Car y={560 + 6 * Math.sin(t * 60) * Math.max(0, 1 - d)} t={t} n={0} mood="scared" spike={clamp01(d / 0.3)} />
							<path d={`M 540,520 Q ${540 + 120 * w},${470 - 40 * w} ${540 + 60 * w},${380 - 60 * w}`} stroke={INK} strokeWidth={30} fill="none" />
							<path d={`M 540,520 Q ${540 + 120 * w},${470 - 40 * w} ${540 + 60 * w},${380 - 60 * w}`} stroke="#8E969F" strokeWidth={16} fill="none" />
							<Boom x={800} y={560} text="PHỰT!" fs={86} family={family} e={d} />
						</g>
					)}
				</g>
			);
		}
		case 'doan': {
			const off = t * 2200;
			return (
				<g>
					<Shaft uid={uid} off={off} />
					{Array.from({length: 10}, (_, i) => (
						<path key={i} d={`M ${SX0 + 40 + i * 60},${cyc(t * 3 + rnd(i)) * 1500 - 100} l 0,-${120 + rnd(i) * 100}`} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.5} />
					))}
					<Car y={520} t={t} n={0} mood="scared" spike={1} jx={8 * Math.sin(t * 40)} />
					{[0, 1].map((side) => (
						<g key={side}>
							<rect x={side ? 980 : 20} y={-200} width={80} height={2000} fill="#16243A" />
							{Array.from({length: 12}, (_, i) => (
								<rect key={i} x={(side ? 980 : 20) + 22} y={((i * 170 - t * 600) % 2040 + 2040) % 2040 - 200} width={36} height={60} rx={8} fill="#F4F6F8" />
							))}
						</g>
					))}
					<Pill x={540} y={1150} text="TRONG PHIM" fs={48} family={family} e={e('phim')} bg="#FFD23F" />
				</g>
			);
		}
		case 'nhieu-lop': {
			return (
				<g>
					<Shaft uid={uid} />
					<Car y={560} t={t} n={6} mood="happy" />
					<Shield x={140} y={700} s={0.9} n="1" e={e('lop') + 0} family={family} />
					<Shield x={940} y={700} s={0.9} n="2" e={e('lop') - 0.25} family={family} />
					<Shield x={540} y={1150} s={0.75} n="3" e={e('lop') - 0.5} family={family} />
				</g>
			);
		}
		case 'nhieu-cap': {
			const k4 = e('bon');
			const k8 = e('tam');
			const n = k8 > 0 ? 4 + Math.min(4, Math.floor(k8 / 0.12) + 1) : k4 > 0 ? Math.min(4, Math.floor(k4 / 0.12) + 1) : e('mot') > 0 ? 1 : 1;
			return (
				<g>
					<Shaft uid={uid} />
					<Car y={700} t={t} n={n} mood="ok" />
					<Shield x={140} y={420} s={0.7} n="1" e={1} family={family} />
					<g transform="translate(870,420)">
						<circle r={110} fill="#FFFFFF" stroke={INK} strokeWidth={12} />
						<Txt x={0} y={4} fs={130} family={family} fill="#F0314A" s={1 + ((k8 > 0 ? k8 : k4) > 0 ? 0.15 * Math.max(0, 1 - (k8 > 0 ? k8 : k4) / 0.3) : 0)}>
							{n}
						</Txt>
					</g>
					<Pill x={870} y={580} text="SỢI CÁP" fs={40} family={family} e={tau - 0.2} bg="#FFD23F" />
				</g>
			);
		}
		case 'mot-soi': {
			const d = e('dut');
			const w = easeOut(clamp01(d / 0.4));
			return (
				<g>
					<Shaft uid={uid} />
					<Car y={700} t={t} n={8} cut={d > 0 ? 2 : -1} whip={w} mood={d > 0 && d < 0.8 ? 'wow' : 'happy'} jx={d > 0 ? 6 * Math.sin(t * 50) * Math.max(0, 1 - d / 0.6) : 0} />
					{d > 0 ? <Boom x={300} y={420} text="PHỰT!" fs={64} family={family} e={d} /> : null}
					<Tick x={860} y={520} s={1.4} e={e('giu')} />
					<Pill x={860} y={680} text="CÒN 7 SỢI" fs={44} family={family} e={e('giu') + 0.1} bg="#2FCB70" fg="#FFFFFF" />
				</g>
			);
		}
		case 'khong-che':
		case 'qua-nhanh': {
			const fast = shot === 'qua-nhanh';
			const nh = fast ? clamp01(e('nhanh') / 1.2) : 0;
			const fly = fast ? easeOut(clamp01(e('bung') / 0.4)) : 0;
			const grip = fast ? easeOut(clamp01(e('giu') / 0.3)) : 0;
			const spinRate = (1 + 3 * nh) * (grip > 0.9 ? 0 : 1);
			const spin = t * 200 * spinRate;
			const k = fast ? lerp(0.35, 0.95, nh) : 0.35 + 0.03 * Math.sin(t * 3);
			return (
				<g>
					<Shaft uid={uid} off={t * (fast ? 300 + 900 * nh : 120) * (grip > 0.9 ? 0 : 1)} />
					<path d={`M ${SX1 - 60 + 104},430 L ${SX1 - 60 + 104},1300 M ${SX1 - 60 - 104},430 L ${SX1 - 60 - 104},1300`} stroke={INK} strokeWidth={0} />
					<path d="M 894,430 L 894,1700" stroke={INK} strokeWidth={10} />
					<path d="M 894,430 L 894,1700" stroke="#F2B705" strokeWidth={4} />
					<Car y={760} t={t} n={6} mood={fast && grip <= 0 ? 'wow' : 'ok'} />
					<path d="M 760,960 L 894,960" stroke={INK} strokeWidth={10} />
					<circle cx={894} cy={960} r={14} fill="#F2B705" stroke={INK} strokeWidth={6} />
					<rect x={SX0} y={250} width={SX1 - SX0 + 260} height={70} fill="#6C7B8A" stroke={INK} strokeWidth={8} />
					<Governor x={790} y={430} s={1.1} spin={spin} fly={fly} grip={grip} />
					<g transform="translate(200,520)">
						<Gauge x={0} y={0} r={110} k={k} t={t} />
					</g>
					<Pill x={200} y={680} text="TỐC ĐỘ" fs={40} family={family} e={tau - 0.2} bg="#FFFFFF" />
					{fast ? <Boom x={600} y={560} text="KẸP!" fs={80} family={family} e={e('giu')} /> : null}
				</g>
			);
		}
		case 'kep-ray': {
			const k = e('kep');
			const g = easeOut(clamp01(k / 0.25));
			const stop = e('dung');
			const slide = stop > 0 ? 0 : 1;
			return (
				<g>
					<Full uid={uid} a="#3B4556" b="#2C3442" y0={0} y1={1500} />
					{Array.from({length: 8}, (_, i) => (
						<rect key={i} x={-200} y={((i * 260 + t * 1400 * slide * (k > 0 ? Math.max(0, 1 - k / 0.6) : 1)) % 2080) - 400} width={1500} height={14} fill="#4A5568" />
					))}
					<rect x={240} y={-400} width={90} height={2400} fill="#A9B4C0" stroke={INK} strokeWidth={10} />
					<rect x={262} y={-400} width={20} height={2400} fill="#D5DEE8" />
					<rect x={480} y={200} width={700} height={1100} rx={20} fill="#8C9AA8" stroke={INK} strokeWidth={12} />
					<rect x={520} y={240} width={640} height={1020} rx={12} fill="#FFF4DA" stroke={INK} strokeWidth={8} />
					<rect x={330} y={860} width={160} height={260} rx={14} fill="#5C6B7A" stroke={INK} strokeWidth={10} />
					{[-1, 1].map((d) => (
						<path key={d} d={`M ${285 + d * lerp(130, 58, g)},880 L ${285 + d * lerp(130, 58, g)},1100 L ${285 + d * lerp(170, 98, g)},1100 L ${285 + d * lerp(150, 78, g)},880 Z`} fill="#F0314A" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
					))}
					{k > 0 && stop < 0
						? Array.from({length: 10}, (_, i) => {
								const p = cyc(t * 3 + i / 10);
								return <circle key={i} cx={285 + (i % 2 ? 1 : -1) * (60 + p * 140)} cy={1100 + p * 200} r={10 - p * 6} fill="#FFD23F" />;
							})
						: null}
					<Person x={840} y={1236} t={t} s={1.6} mood={stop > 0 ? 'happy' : k > 0 ? 'wow' : 'scared'} look={[-0.6, 0.2]} />
					<Pill x={285} y={780} text="MÁ PHANH" fs={42} family={family} e={k} bg="#FFD23F" />
					<Tick x={840} y={420} s={1.4} e={stop} />
				</g>
			);
		}
		case 'tu-xua': {
			const k = e('nam');
			return (
				<g>
					<Full uid={uid} a="#F3E2C2" b="#E2C99C" y0={0} y1={1500} />
					<g transform="translate(300,720) rotate(-4)">
						<rect x={-200} y={-250} width={400} height={480} rx={20} fill="#FFF8E8" stroke={INK} strokeWidth={12} />
						<rect x={-200} y={-250} width={400} height={110} rx={20} fill="#C9614A" stroke={INK} strokeWidth={12} />
						{[-120, -40, 40, 120].map((x) => (
							<rect key={x} x={x - 10} y={-280} width={20} height={60} rx={8} fill="#8E969F" stroke={INK} strokeWidth={6} />
						))}
						<Txt x={0} y={60} fs={140} family={family} fill="#7A4A2E" stroke="#FFF8E8" sw={0.05}>
							1852
						</Txt>
					</g>
					<g transform="translate(790,760)">
						{[-150, 150].map((x) => (
							<g key={x}>
								<rect x={x - 16} y={-520} width={32} height={980} fill="#9C7A54" stroke={INK} strokeWidth={8} />
								{Array.from({length: 20}, (_, i) => (
									<path key={i} d={`M ${x + (x < 0 ? 16 : -16)},${-500 + i * 48} l ${x < 0 ? 20 : -20},20 l ${x < 0 ? -20 : 20},20`} fill="#B89A82" stroke={INK} strokeWidth={4} />
								))}
							</g>
						))}
						<path d="M 0,-540 L 0,-120" stroke={INK} strokeWidth={10} />
						<rect x={-130} y={-120} width={260} height={30} rx={6} fill="#7A5236" stroke={INK} strokeWidth={7} />
						<path d="M -110,-90 L -110,120 M 110,-90 L 110,120" stroke="#7A5236" strokeWidth={14} />
						<rect x={-140} y={110} width={280} height={36} rx={6} fill="#7A5236" stroke={INK} strokeWidth={7} />
						{[-1, 1].map((d) => (
							<path key={d} d={`M ${d * 110},-100 L ${d * 136},-80`} stroke="#F0314A" strokeWidth={14} strokeLinecap="round" />
						))}
					</g>
					<Pill x={540} y={1180} text="HƠN 170 NĂM" fs={60} family={family} e={k} bg="#FFD23F" />
				</g>
			);
		}
		case 'giam-chan': {
			const d = e('dem');
			const PIT = 1210;
			const rest = 970;
			const yb = d < 0 ? lerp(520, rest, easeInOut(clamp01(tau / Math.max(0.6, b('dem'))))) : rest + 70 * Math.sin(Math.min(Math.PI, (d / 0.7) * Math.PI)) * Math.exp(-d * 1.5);
			return (
				<g>
					<Shaft uid={uid} pit={PIT + 1000} />
					<rect x={SX0} y={PIT} width={SX1 - SX0} height={300} fill="#5A4B3E" stroke={INK} strokeWidth={8} />
					<Spring x={540} y0={Math.max(yb, rest)} y1={PIT} />
					<Car y={yb - CH} t={t} n={6} mood={d > 0 && d < 0.6 ? 'wow' : 'happy'} />
					{d > 0 ? <Waves x={540} y={yb + 10} e={d} t={t} r0={60} r1={320} n={3} a0={-170} a1={-10} color="#FFFFFF" w={12} /> : null}
					<Pill x={540} y={PIT + 70} text="BỘ GIẢM CHẤN" fs={42} family={family} e={d + 0.3} bg="#FFD23F" />
				</g>
			);
		}
		case 'bi-ket': {
			const c = e('cay');
			const ch = e('chuong');
			const ok = e('cho');
			return (
				<g>
					<Full uid={uid} a="#FFF4DA" b="#F1DFB4" y0={0} y1={1500} />
					<rect x={-200} y={1236} width={1500} height={800} fill="#B9A688" stroke={INK} strokeWidth={8} />
					<rect x={300} y={360} width={480} height={876} fill="#AEB6BF" stroke={INK} strokeWidth={10} />
					<path d="M 540,360 L 540,1236" stroke={INK} strokeWidth={8} />
					<rect x={840} y={560} width={170} height={420} rx={18} fill="#8C9AA8" stroke={INK} strokeWidth={9} />
					{[0, 1, 2, 3].map((i) => (
						<circle key={i} cx={925} cy={620 + i * 62} r={20} fill="#E8EDF2" stroke={INK} strokeWidth={5} />
					))}
					<g transform={`translate(925,900) scale(${1 + (ch > 0 ? 0.1 * Math.max(0, Math.sin(t * 20)) : 0)})`}>
						<circle r={46} fill="#FFD23F" stroke={INK} strokeWidth={8} />
						<path d="M -18,10 Q -18,-24 0,-26 Q 18,-24 18,10 L 24,16 L -24,16 Z M -6,22 Q 0,30 6,22" fill="#FFFFFF" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
					</g>
					{ch > 0 ? <Waves x={925} y={900} e={ch} t={t} r0={60} r1={240} n={3} a0={-60} a1={60} color="#FFD23F" w={12} /> : null}
					<Person x={ch > 0 ? 700 : 420} y={1236} t={t} s={1.35} mood={ok > 0 ? 'happy' : 'think'} look={[0.8, -0.2]} handR={ch > 0 ? [150, -244] : [74, -116]} />
					<Zoom uid={uid} x={220} y={560} r={150} e={c} bg="#AEB6BF">
						<path d="M -30,-140 L -30,140" stroke={INK} strokeWidth={8} />
						<path d="M -70,40 L 30,-70" stroke={INK} strokeWidth={28} strokeLinecap="round" />
						<path d="M -70,40 L 30,-70" stroke="#F0314A" strokeWidth={16} strokeLinecap="round" />
						<Cross x={0} y={0} s={1.3} e={c - 0.25} />
					</Zoom>
					{ch > 0 ? (
						<g transform={`translate(560,520) scale(${pop(e('goi'))})`}>
							<rect x={-70} y={-110} width={140} height={220} rx={24} fill="#22303F" stroke={INK} strokeWidth={8} />
							<rect x={-52} y={-86} width={104} height={150} rx={8} fill="#7FE0A0" />
							<Txt x={0} y={-12} fs={50} family={family} fill="#FFFFFF">
								SOS
							</Txt>
						</g>
					) : null}
					<Tick x={890} y={1100} s={1.1} e={ok} />
				</g>
			);
		}
		default: {
			const q = e('do');
			return (
				<g>
					<Shaft uid={uid} />
					<Car y={560} t={t} n={6} mood="think" />
					<Shield x={140} y={640} s={0.8} n="?" e={q} family={family} dim />
					<Shield x={940} y={640} s={0.8} n="?" e={q - 0.2} family={family} dim />
					<Shield x={540} y={410} s={0.6} n="?" e={q - 0.4} family={family} dim />
					<Quest x={540} y={1110} s={0.6} e={q - 0.6} t={t} family={family} />
				</g>
			);
		}
	}
};
