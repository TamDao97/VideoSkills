// Tập "Vì sao mèo rơi hay tiếp đất bằng chân?" — gập lưng, xoay từng nửa thân
import React from 'react';
import {clamp01, easeInOut, lerp, rnd} from '../cartoon/draw';
import type {ArtProps} from './ChimDien';
import {Arrow, Cross, cyc, fade, Full, Pill, pop, Quest, Tick, Txt, Waves, Zoom} from './Kit';
import {Cal, Cat, Room, SKIN, Spin} from './Kit2';
import {INK, Person} from './World';

const FL = 1236;

/** Nền trời lao ngược lên = đang rơi */
const Falling: React.FC<{uid: string; t: number}> = ({uid, t}) => (
	<g>
		<Full uid={uid} a="#BFE6FA" b="#7CC3EA" y0={200} y1={1300} />
		{Array.from({length: 16}, (_, i) => {
			const y = 2000 - cyc(t * (0.5 + rnd(i) * 0.4) + rnd(i + 4)) * 2300;
			return <path key={i} d={`M ${rnd(i * 3) * 1080},${y} l 0,${120 + rnd(i) * 120}`} stroke="#FFFFFF" strokeWidth={11} strokeLinecap="round" opacity={0.65} />;
		})}
	</g>
);

const Beard: React.FC<{x: number; y: number; s: number; c: string}> = ({x, y, s, c}) => <path transform={`translate(${x},${y}) scale(${s})`} d="M -48,-236 Q -30,-226 0,-232 Q 30,-226 48,-236 Q 46,-170 0,-146 Q -46,-170 -48,-236 Z M -14,-208 Q 0,-200 14,-208 Q 0,-220 -14,-208 Z" fill={c} fillRule="evenodd" stroke={INK} strokeWidth={5} strokeLinejoin="round" />;

const Hat: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<rect x={-46} y={-420} width={92} height={118} rx={8} fill="#2B2B31" stroke={INK} strokeWidth={6} />
		<rect x={-46} y={-332} width={92} height={18} fill="#F0314A" />
		<rect x={-80} y={-312} width={160} height={18} rx={9} fill="#2B2B31" stroke={INK} strokeWidth={6} />
	</g>
);

export const MeoRoiArt: React.FC<ArtProps> = ({shot, tau, t, b, family, uid}) => {
	const e = (n: string) => tau - b(n);
	switch (shot) {
		case 'mo-dau': {
			const n = e('nga');
			const T = Math.max(0.6, b('dap') - b('nga'));
			const k = clamp01(n / T);
			const roll = n < 0 ? 180 : k < 0.25 ? lerp(180, 0, easeInOut(k / 0.25)) : k < 0.55 ? 0 : lerp(0, 180, easeInOut((k - 0.55) / 0.35));
			const rr = n < 0 ? 180 : k < 0.25 ? lerp(180, 0, easeInOut(k / 0.25)) : k < 0.65 ? 0 : lerp(0, 180, easeInOut((k - 0.65) / 0.35));
			const slip = easeInOut(clamp01((e('truot') + 0.1) / 0.5));
			const y = n < 0 ? 468 : lerp(468, FL - 102 * 1.05, k * k);
			const land = e('dap');
			const sq = land > 0 ? Math.max(0, 1 - land / 0.25) * 0.18 : 0;
			return (
				<g>
					<Room uid={uid} a="#FFE9D6" b="#F9CBA6" floor="#A66B40" />
					<rect x={620} y={590} width={420} height={650} rx={14} fill="#C98B5B" stroke={INK} strokeWidth={12} />
					<path d="M 830,620 L 830,1210" stroke={INK} strokeWidth={9} />
					{[800, 860].map((x) => <circle key={x} cx={x} cy={900} r={13} fill="#FFD23F" stroke={INK} strokeWidth={6} />)}
					<rect x={600} y={576} width={460} height={34} rx={10} fill="#E0A872" stroke={INK} strokeWidth={10} />
					<Person x={130} s={1.25} t={t} bare mood={land > 0.1 ? 'wow' : n > 0 ? 'scared' : 'ok'} look={[0.9, n > 0 ? 0 : -0.6]} handL={n > 0 ? [-60, -240] : [-78, -120]} handR={n > 0 ? [60, -240] : [78, -120]} />
					<g transform={`translate(0,${sq * 60})`}>
						<Cat x={lerp(800, 540, slip)} y={y} s={1.05} flip f={roll} r={rr} t={t} mood={land > 0.15 ? 'ngau' : n > 0 ? 'so' : 'ok'} rot={n < 0 ? -10 * slip : 0} />
					</g>
					{land > 0 && land < 0.5 ? [-1, 1].map((d) => <path key={d} d={`M ${540 + d * 150},${FL - 14} q ${d * 60},-40 ${d * 110 * (1 + land)},0`} stroke="#FFFFFF" strokeWidth={14} fill="none" strokeLinecap="round" opacity={1 - land * 2} />) : null}
				</g>
			);
		}
		case 'dap-gi': {
			const w = Math.sin(t * 13);
			return (
				<g>
					<Falling uid={uid} t={t} />
					<ellipse cx={540} cy={640} rx={410} ry={230} fill="none" stroke="#FFFFFF" strokeWidth={12} strokeDasharray="34 30" opacity={fade(e('trong'))} />
					<Cat x={540} y={640} s={1.35} f={0} r={0} lf={1 + 0.5 * w} lr={1 - 0.5 * w} rot={5 * Math.sin(t * 4)} t={t} mood="so" />
					<Quest x={840} y={420} s={0.75} e={e('hoi')} t={t} family={family} />
					<g transform={`translate(${540 + 12 * Math.sin(t * 9)},0) rotate(${3 * Math.sin(t * 9)} 540 1240)`}>
						<g transform="translate(-300,0)">
							<path d="M 300,1190 L 300,1290 M 220,1300 L 380,1300" stroke={INK} strokeWidth={18} strokeLinecap="round" />
							<Person x={300} y={1230} s={0.98} t={t} mood="think" handL={[-104, -170 - 40 * w]} handR={[104, -170 + 40 * w]} />
							<rect x={200} y={1130} width={200} height={46} rx={20} fill="#F0314A" stroke={INK} strokeWidth={10} />
						</g>
					</g>
				</g>
			);
		}
		case 'anh-1894': {
			const c = e('chup');
			const rolls: [number, number][] = [[0, 0], [70, 0], [120, 40], [170, 110], [180, 180]];
			const fl = [0, 0.3, 0.6, 0.9, 1.2].some((d) => c > d && c < d + 0.09);
			const m = e('roi') > 0 ? 'think' : 'ok';
			return (
				<g>
					<Full uid={uid} a="#E9D7B0" b="#C9AC78" y0={200} y1={1300} />
					<rect x={-600} y={FL} width={2400} height={1600} fill="#8A6A42" stroke={INK} strokeWidth={9} />
					<g>
						<rect x={30} y={330} width={1020} height={270} fill="#3A2C1C" stroke={INK} strokeWidth={10} />
						{Array.from({length: 17}, (_, i) => [344, 562].map((y) => <rect key={`${i}${y}`} x={48 + i * 60} y={y} width={30} height={22} rx={5} fill="#E9D7B0" />))}
						{rolls.map(([f, r], i) => {
							const q = c - i * 0.3;
							return (
								<g key={i}>
									<rect x={46 + i * 200} y={380} width={188} height={170} fill={q > 0 ? '#F6E7C4' : '#5A4630'} />
									{q > 0 ? (
										<g style={{filter: 'sepia(0.85) saturate(0.7)'}}>
											<Cat x={130 + i * 200} y={420 + i * 18} s={0.36} f={f} r={r} t={i} mood={i === 4 ? 'ok' : 'so'} />
										</g>
									) : null}
								</g>
							);
						})}
					</g>
					<g transform="translate(540,900)">
						<path d="M -20,90 L -130,340 M 20,90 L 130,340 M 0,90 L 0,340" stroke={INK} strokeWidth={20} strokeLinecap="round" />
						<rect x={-120} y={-90} width={240} height={190} rx={14} fill="#A66B40" stroke={INK} strokeWidth={12} />
						<circle r={64} cy={4} fill="#2B2B31" stroke={INK} strokeWidth={12} />
						<circle r={34} cy={4} fill="#7FC4EE" stroke="#FFD23F" strokeWidth={9} />
						<rect x={60} y={-150} width={80} height={60} rx={10} fill={fl ? '#FFFFFF' : '#D5DEE8'} stroke={INK} strokeWidth={9} />
					</g>
					{[210, 870].map((x, i) => (
						<g key={x}>
							<Person x={x} s={1.2} t={t + i} bare mood={m} shirt={i ? '#5B4A7A' : '#3F5E4A'} look={[i ? -0.8 : 0.8, -0.8]} handL={e('roi') > 0 && i ? [-46, -300 + 6 * Math.sin(t * 10)] : [-78, -120]} handR={e('roi') > 0 && !i ? [46, -300 + 6 * Math.sin(t * 10)] : [78, -120]} />
							<Beard x={x} y={FL} s={1.2} c={i ? '#8E8E95' : '#6B4A2E'} />
							<Hat x={x} y={FL} s={1.2} />
						</g>
					))}
					<Quest x={210} y={740} s={0.5} e={e('roi')} t={t} family={family} n={1} />
					<Quest x={870} y={740} s={0.5} e={e('roi') - 0.2} t={t} family={family} n={1} />
					{fl ? <rect x={-600} y={-600} width={2400} height={3600} fill="#FFFFFF" opacity={0.6} /> : null}
				</g>
			);
		}
		case 'tai': {
			const g = e('tai');
			const d = e('duoi');
			return (
				<g>
					<Full uid={uid} a="#5B4A9E" b="#33286B" y0={200} y1={1300} />
					<path d="M 250,560 L 200,250 L 450,430 Z M 830,560 L 880,250 L 630,430 Z" fill="#F4A24C" stroke={INK} strokeWidth={16} strokeLinejoin="round" />
					<path d="M 276,510 L 250,330 L 400,440 Z M 804,510 L 830,330 L 680,440 Z" fill="#FFB3B3" />
					<ellipse cx={540} cy={780} rx={390} ry={390} fill="#F4A24C" stroke={INK} strokeWidth={16} />
					<path d="M 540,410 l 0,110 M 440,424 l 18,96 M 640,424 l -18,96" stroke="#B8651B" strokeWidth={26} strokeLinecap="round" />
					<ellipse cx={340} cy={800} rx={62} ry={76} fill="#FFFFFF" stroke={INK} strokeWidth={13} />
					<circle cx={350} cy={d > 0 ? 830 : 800} r={32} fill={INK} />
					<ellipse cx={540} cy={990} rx={150} ry={90} fill="#FFF3E0" />
					<path d="M 510,930 L 570,930 L 540,962 Z" fill="#F0314A" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
					<path d="M 480,1010 Q 512,1044 540,1000 Q 568,1044 600,1010" stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" />
					<Zoom uid={uid} x={760} y={700} r={235} e={tau - 0.15} bg="#FFD9C9">
						<g fill="none" strokeLinecap="round">
							{[[0, -70, 70, 110, 0], [-60, -10, 110, 60, -30], [70, 0, 60, 100, 40]].map(([cx, cy, rx, ry, a], i) => (
								<g key={i} transform={`rotate(${a} ${cx} ${cy})`}>
									<ellipse cx={cx} cy={cy} rx={rx} ry={ry} stroke={INK} strokeWidth={46} />
									<ellipse cx={cx} cy={cy} rx={rx} ry={ry} stroke={['#F28C8C', '#F7B267', '#C9A2FF'][i]} strokeWidth={30} />
									<ellipse cx={cx} cy={cy} rx={rx} ry={ry} stroke="#5BC1F5" strokeWidth={12} strokeDasharray="60 40" strokeDashoffset={-t * 120} />
								</g>
							))}
						</g>
						<circle cx={0} cy={80} r={58} fill="#F28C8C" stroke={INK} strokeWidth={10} />
						{g > 0 ? <circle r={230} fill="#FFE14D" opacity={0.18 + 0.14 * Math.sin(t * 8)} /> : null}
					</Zoom>
					<Pill x={760} y={985} text="BỘ PHẬN THĂNG BẰNG" fs={36} family={family} e={g} bg="#FFD23F" />
					<Arrow x={210} y={980} len={250} rot={90} w={64} e={d} />
					<Pill x={210} y={930} text="PHÍA DƯỚI" fs={42} family={family} e={d} />
				</g>
			);
		}
		case 'gap-lung': {
			const g = easeInOut(clamp01(e('gap') / 0.6));
			const h = e('hai');
			return (
				<g>
					<Falling uid={uid} t={t} />
					<Cat x={540} y={760} s={1.7} f={0} r={0} bend={-30 * g} tint={h > 0 ? 1 : 0} t={t} mood="ok" />
					{h > 0 ? <path d="M 540,480 L 540,1010" stroke="#FFFFFF" strokeWidth={14} strokeDasharray="36 26" strokeLinecap="round" /> : null}
					<Pill x={270} y={1080} text="NỬA SAU" fs={52} family={family} e={h} bg="#FF9A4D" />
					<Pill x={810} y={1080} text="NỬA TRƯỚC" fs={52} family={family} e={h - 0.15} bg="#6FB6F2" />
				</g>
			);
		}
		case 'nua-truoc': {
			const c = easeInOut(clamp01(e('co') / 0.5));
			const x = easeInOut(clamp01(e('xoay') / 0.9));
			return (
				<g>
					<Falling uid={uid} t={t} />
					<Cat x={540} y={760} s={1.7} f={lerp(0, 100, x)} r={lerp(0, -12, x)} lf={lerp(1, 0.15, c)} lr={lerp(1, 1.5, c)} bend={-30} tint={1} t={t} mood="ok" />
					<Spin x={770} y={730} r={300} a0={-120} a1={lerp(-120, 20, x)} color="#6FB6F2" w={30} />
					<Spin x={280} y={800} r={250} a0={-150} a1={lerp(-150, -170, x)} color="#FF9A4D" w={20} />
					<Pill x={800} y={1120} text="CO CHÂN → NHANH" fs={42} family={family} e={e('xoay')} bg="#6FB6F2" />
					<Pill x={280} y={1220} text="DUỖI CHÂN → CHẬM" fs={42} family={family} e={e('xoay') - 0.4} bg="#FF9A4D" />
				</g>
			);
		}
		case 'nua-sau': {
			const c = easeInOut(clamp01(e('doi') / 0.8));
			const x = easeInOut(clamp01(e('xoay') / 0.9));
			return (
				<g>
					<Falling uid={uid} t={t} />
					<Cat x={540} y={760} s={1.7} f={lerp(100, 180, x)} r={lerp(-12, 180, x)} lf={lerp(0.15, 1.3, c)} lr={lerp(1.5, x > 0.9 ? 1 : 0.15, c)} bend={lerp(-30, 0, x)} tint={1} t={t} mood={x > 0.95 ? 'ngau' : 'ok'} />
					<Spin x={280} y={760} r={290} a0={-60} a1={lerp(-60, -200, x)} color="#FF9A4D" w={30} />
					<Tick x={540} y={450} s={1.9} e={e('xoay') - 0.95} />
				</g>
			);
		}
		case 'truot-bang': {
			const c = e('co');
			const d = e('dang');
			const ph = tau * 3 + (c > 0 ? Math.min(c, b('dang') - b('co')) * 15 : 0) + (d > 0 ? -0.6 * Math.min(d, 1.2) : 0);
			const sx = Math.cos(ph);
			const inn = d > 0 ? 1 - easeInOut(clamp01(d / 0.4)) : easeInOut(clamp01((c + 0.1) / 0.35));
			return (
				<g>
					<Full uid={uid} a="#CFE4FA" b="#9CC4EC" y0={200} y1={1100} />
					{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${-100 + i * 240},1100 L ${20 + i * 240},${700 - (i % 2) * 90} L ${140 + i * 240},1100 Z`} fill="#FFFFFF" opacity={0.6} />)}
					<rect x={-600} y={1100} width={2400} height={1700} fill="#E6F6FF" stroke={INK} strokeWidth={9} />
					<ellipse cx={540} cy={1236} rx={300} ry={44} fill="none" stroke="#9CCBE8" strokeWidth={12} />
					<g transform={`translate(540,0) scale(${Math.sign(sx || 1) * Math.max(0.32, Math.abs(sx))},1)`}>
						<Person x={0} y={1230} s={1.9} t={t} mood="happy" shirt="#C9487A" bare handL={[lerp(-150, -18, inn), lerp(-196, -150, inn)]} handR={[lerp(150, 18, inn), lerp(-196, -150, inn)]} />
						<path d="M -100,1238 L 0,1238 M 10,1238 L 110,1238" stroke="#8E9AA6" strokeWidth={14} strokeLinecap="round" />
					</g>
					<Spin x={540} y={940} r={310} a0={200} a1={200 + (inn > 0.5 ? 280 : 120)} color={inn > 0.5 ? '#F0314A' : '#FFD23F'} w={inn > 0.5 ? 30 : 20} ky={0.3} />
					<Pill x={540} y={440} text={d > 0 ? 'DANG TAY = CHẬM' : 'CO TAY = NHANH'} fs={58} family={family} e={d > 0 ? d : c} bg={d > 0 ? '#FFFFFF' : '#FFD23F'} />
				</g>
			);
		}
		case 'xuong': {
			const g = e('deo');
			const n = e('don');
			const amp = 46 + 22 * Math.sin(t * 5);
			const sp = Array.from({length: 17}, (_, i) => [250 + i * 34, 560 - amp * Math.sin((i / 16) * Math.PI * 2 + t * 2.4)] as const);
			return (
				<g>
					<Full uid={uid} a="#25395C" b="#16243A" y0={200} y1={1300} />
					<g>
						<path d={`M 170,${600} C 60,620 60,480 120,440`} stroke="#E9F2FF" strokeWidth={16} fill="none" strokeLinecap="round" strokeDasharray="20 14" />
						{[290, 700].map((x) => [0, 60].map((o) => <path key={`${x}${o}`} d={`M ${x + o},590 l -10,100 l 16,90`} stroke="#E9F2FF" strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />))}
						{sp.map(([x, y], i) => (
							<g key={i}>
								<rect x={x - 15} y={y - 24} width={30} height={48} rx={11} fill={g > 0 ? '#FFD93B' : '#E9F2FF'} stroke={INK} strokeWidth={6} />
								{i > 4 && i < 13 ? <path d={`M ${x},${y + 22} q 12,40 -6,78`} stroke="#E9F2FF" strokeWidth={9} fill="none" strokeLinecap="round" /> : null}
							</g>
						))}
						<g transform={`translate(870,${520 + 10 * Math.sin(t * 2.4)})`}>
							<path d="M -60,-30 L -62,-92 L -18,-62 L 18,-62 L 62,-92 L 60,-30 Q 70,40 0,66 Q -70,40 -60,-30 Z" fill="#E9F2FF" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
							<ellipse cx={-24} cy={-14} rx={17} ry={20} fill={INK} />
							<ellipse cx={24} cy={-14} rx={17} ry={20} fill={INK} />
							<path d="M -8,18 L 8,18 L 0,30 Z" fill={INK} />
						</g>
						<Pill x={540} y={400} text="LƯNG DẺO NHƯ LÒ XO" fs={48} family={family} e={g} bg="#FFD93B" />
					</g>
					<g opacity={fade(n)}>
						<circle cx={540} cy={930} r={62} fill={SKIN} stroke={INK} strokeWidth={9} />
						<path d="M 510,985 L 510,1030 Q 330,1050 300,1130 L 290,1280 L 790,1280 L 780,1130 Q 750,1050 570,1030 L 570,985 Z" fill={SKIN} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
						<path d="M 530,1080 Q 450,1050 340,1096 M 550,1080 Q 630,1050 740,1096" stroke={INK} strokeWidth={40} fill="none" strokeLinecap="round" />
						<path d="M 530,1080 Q 450,1050 340,1096 M 550,1080 Q 630,1050 740,1096" stroke={n > 0 ? '#F0314A' : '#FFFFFF'} strokeWidth={24} fill="none" strokeLinecap="round" />
					</g>
					<Pill x={540} y={1190} text="XƯƠNG ĐÒN CỦA NGƯỜI" fs={42} family={family} e={n} bg="#F0314A" fg="#FFFFFF" />
				</g>
			);
		}
		case 'meo-con': {
			const n = e('nga');
			const g = e('gioi');
			const k = clamp01(n / 0.35);
			const k2 = clamp01(g / 0.4);
			const pro = g > -0.35;
			return (
				<g>
					<Room uid={uid} a="#FFE9D6" b="#F9CBA6" floor="#A66B40" />
					<rect x={560} y={960} width={420} height={280} rx={60} fill="#C9A2FF" stroke={INK} strokeWidth={12} />
					<rect x={140} y={1180} width={430} height={60} rx={28} fill="#7FE0C4" stroke={INK} strokeWidth={11} />
					{pro ? (
						<Cat x={lerp(700, 350, easeInOut(k2))} y={lerp(880, 1104, k2 * k2)} s={0.78} kid flip f={k2 < 1 ? 360 - 180 * k2 : 180} r={k2 < 1 ? 360 - 180 * k2 : 180} t={t} mood={k2 >= 1 ? 'ngau' : 'so'} />
					) : (
						<Cat x={lerp(700, 350, k)} y={lerp(880, 1120, k * k)} s={0.78} kid flip f={lerp(180, 10, k)} r={lerp(180, 10, k)} t={t} mood={n > 0 ? 'dau' : 'ok'} rot={k > 0 ? 8 : 4 * Math.sin(t * 8)} />
					)}
					<Cal x={540} y={520} s={1.1} top="TUẦN" big={pro ? '9' : '3'} family={family} rot={3 * Math.sin(t * 2)} />
					<Tick x={350} y={860} s={1.6} e={g - 0.45} />
				</g>
			);
		}
		case 'dung-thu': {
			const c = e('cam');
			const l = e('luoi');
			return (
				<g>
					<Full uid={uid} a="#F2B48C" b="#E08E62" y0={200} y1={1300} />
					{Array.from({length: 14}, (_, r) => Array.from({length: 8}, (_, i) => <rect key={`${r}${i}`} x={-60 + i * 160 + (r % 2) * 80} y={240 + r * 76} width={146} height={62} rx={6} fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={0.3} />))}
					<rect x={330} y={420} width={640} height={700} rx={12} fill="#9FD8F5" stroke="#FFFFFF" strokeWidth={40} />
					<rect x={310} y={400} width={680} height={740} rx={16} fill="none" stroke={INK} strokeWidth={11} />
					<Cat x={640} y={1010} s={1.1} flip t={t} mood={l > 0 ? 'vui' : 'ok'} />
					<rect x={290} y={1120} width={720} height={50} rx={12} fill="#FFFFFF" stroke={INK} strokeWidth={11} />
					{l > 0 ? (
						<g opacity={fade(l, 0.4)} stroke="#5A6675" strokeWidth={7}>
							{Array.from({length: 10}, (_, i) => <path key={i} d={`M ${350 + i * 66},440 L ${350 + i * 66},1100 M 350,${450 + i * 72} L 950,${450 + i * 72}`} />)}
						</g>
					) : null}
					<Zoom uid={uid} x={250} y={620} r={205} e={c} bg="#FFFFFF" ring="#F0314A">
						<Cat x={0} y={10} s={0.85} f={0} r={0} t={t} mood="so" />
						<path d="M -160,-160 L 160,160" stroke="#F0314A" strokeWidth={36} />
					</Zoom>
					<Pill x={650} y={480} text="LƯỚI CHẮN" fs={50} family={family} e={l} bg="#BFF0CF" />
				</g>
			);
		}
		default: {
			const h = e('hut');
			const k = clamp01((h + 0.25) / 0.3);
			return (
				<g>
					<Room uid={uid} a="#FFE9D6" b="#F9CBA6" floor="#A66B40" />
					<path d="M 620,1090 L 600,1240 M 900,1090 L 920,1240" stroke={INK} strokeWidth={30} strokeLinecap="round" />
					<rect x={560} y={1040} width={400} height={60} rx={20} fill="#C98B5B" stroke={INK} strokeWidth={11} />
					<Cat x={lerp(740, 320, easeInOut(k))} y={lerp(928, 1110, k * k)} s={1.05} flip f={lerp(180, 40, k)} r={lerp(180, 10, k)} lf={k > 0.5 ? 0.4 : 1} lr={k > 0.5 ? 0.6 : 1} t={t} mood={k >= 1 ? 'dau' : 'ok'} />
					{k >= 1 ? <Waves x={210} y={1010} e={h} t={t} r0={10} r1={90} n={3} color="#FFD23F" a0={-150} a1={-30} /> : null}
					<g opacity={fade(e('thap'))}>
						<path d="M 1010,1040 L 1010,1230 M 985,1040 L 1035,1040 M 985,1230 L 1035,1230" stroke="#F0314A" strokeWidth={13} strokeLinecap="round" />
					</g>
					<Quest x={540} y={620} s={1.1} e={e('thap')} t={t} family={family} />
				</g>
			);
		}
	}
};
void [Cross, Txt];
