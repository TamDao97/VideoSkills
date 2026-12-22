// Tập "Lò vi sóng không có lửa, sao thức ăn vẫn nóng?" — vi sóng làm phân tử nước xoay, sinh nhiệt; lớp ngoài nóng trước
import React from 'react';
import {clamp01, easeInOut, easeOut, lerp, rnd} from '../cartoon/draw';
import type {ArtProps} from './ChimDien';
import {Boom, Cross, cyc, fade, Full, Pill, pop, Quest, Thermo, Tick, Waves} from './Kit';
import {along, Bowl, Clock, Heat, Ice, Kitchen, mix, Mol, Steam} from './Nha';
import {INK, type Pt} from './World';

/** Lò vi sóng nhìn từ trước (gốc: giữa đáy, rộng 840, cao 470). open 0..1 mở cửa; on = đang chạy. children vẽ trong khoang (gốc: giữa đĩa xoay) */
const Oven: React.FC<{x: number; y: number; s?: number; t: number; on?: boolean; open?: number; clock?: string; children?: React.ReactNode}> = ({x, y, s = 1, t, on, open = 0, clock = '1:00', children}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<ellipse cx={0} cy={4} rx={400} ry={16} fill="#000" opacity={0.18} />
		{[-320, 320].map((fx) => (
			<rect key={fx} x={fx - 34} y={-22} width={68} height={26} rx={8} fill="#39424E" stroke={INK} strokeWidth={6} />
		))}
		<rect x={-420} y={-490} width={840} height={474} rx={30} fill="#E9F1F7" stroke={INK} strokeWidth={11} />
		<rect x={-380} y={-452} width={560} height={398} rx={18} fill={on || open > 0 ? '#FFE9A8' : '#5A6675'} stroke={INK} strokeWidth={9} />
		{on ? <circle cx={-100} cy={-260} r={210} fill="#FFFFFF" opacity={0.35} /> : null}
		<ellipse cx={-100} cy={-86} rx={190} ry={22} fill="#CFE8F6" stroke={INK} strokeWidth={7} />
		<g transform="translate(-100,-90)">{children}</g>
		{open < 1 ? (
			<g transform={`translate(-380,0) scale(${1 - open},1)`}>
				<rect x={0} y={-452} width={560} height={398} rx={18} fill="#22303F" opacity={0.28} />
				<rect x={0} y={-452} width={560} height={398} rx={18} fill="none" stroke={INK} strokeWidth={9} />
				<path d="M 60,-420 L 24,-330 M 130,-420 L 40,-200" stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" opacity={0.45} />
				<rect x={508} y={-380} width={26} height={250} rx={12} fill="#B9C5D0" stroke={INK} strokeWidth={7} />
			</g>
		) : null}
		{open > 0 ? <path d={`M -380,-452 L ${-380 - 150 * open},${-452 + 50 * open} L ${-380 - 150 * open},${-54 + 50 * open} L -380,-54 Z`} fill="#B9C5D0" stroke={INK} strokeWidth={10} strokeLinejoin="round" /> : null}
		<rect x={214} y={-446} width={170} height={78} rx={12} fill="#12402A" stroke={INK} strokeWidth={7} />
		<text x={299} y={-404} textAnchor="middle" dominantBaseline="central" fontFamily="monospace" fontWeight={900} fontSize={54} fill="#7FE0A0" opacity={on ? 0.75 + 0.25 * Math.sin(t * 6) : 1}>
			{clock}
		</text>
		{Array.from({length: 9}, (_, i) => (
			<rect key={i} x={216 + (i % 3) * 58} y={-342 + Math.floor(i / 3) * 54} width={48} height={42} rx={10} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
		))}
		<rect x={216} y={-164} width={164} height={92} rx={18} fill="#2FCB70" stroke={INK} strokeWidth={7} />
		<path d="M 284,-140 L 284,-96 L 322,-118 Z" fill="#FFFFFF" />
	</g>
);

/** Lửa hoạt hình */
const Fire: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (
	<g transform={`translate(${x},${y}) scale(${s},${s * (1 + 0.06 * Math.sin(t * 14))})`}>
		<path d="M 0,-150 C 24,-100 78,-84 78,-20 C 78,34 40,60 0,60 C -40,60 -78,34 -78,-20 C -78,-56 -50,-66 -44,-100 C -24,-92 -8,-110 0,-150 Z" fill="#FF7B39" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
		<path d="M 0,-64 C 12,-36 40,-28 40,8 C 40,36 20,50 0,50 C -20,50 -40,36 -40,8 C -40,-14 -14,-28 0,-64 Z" fill="#FFD23F" />
	</g>
);

/** Lò cắt ngang: khoang kim loại bên trái, bộ phát bên phải */
const CutOven: React.FC<{t: number; emit: number; hot: number}> = ({t, emit, hot}) => (
	<g>
		<rect x={50} y={380} width={980} height={760} rx={34} fill="#E9F1F7" stroke={INK} strokeWidth={13} />
		<rect x={92} y={424} width={660} height={672} rx={12} fill="#7A8797" stroke={INK} strokeWidth={9} />
		<rect x={116} y={448} width={612} height={624} fill="#3B4A60" stroke="#D5DEE8" strokeWidth={14} />
		<rect x={776} y={424} width={212} height={672} rx={12} fill="#B9C5D0" stroke={INK} strokeWidth={9} />
		<rect x={712} y={600} width={90} height={150} fill="#3B4A60" />
		<path d="M 716,600 L 800,600 M 716,750 L 800,750" stroke={INK} strokeWidth={9} />
		<g transform={`translate(${emit > 0 ? 3 * Math.sin(t * 50) : 0},0)`}>
			<rect x={800} y={580} width={150} height={190} rx={18} fill="#F0314A" stroke={INK} strokeWidth={10} />
			{[0, 1, 2, 3].map((i) => (
				<path key={i} d={`M 812,${612 + i * 42} L 938,${612 + i * 42}`} stroke={INK} strokeWidth={8} />
			))}
		</g>
		<path d="M 875,770 L 875,1000" stroke={INK} strokeWidth={14} />
		<rect x={810} y={960} width={130} height={96} rx={12} fill="#5A6675" stroke={INK} strokeWidth={8} />
		<rect x={404} y={1030} width={36} height={50} fill="#8E9AA6" stroke={INK} strokeWidth={7} />
		<rect x={196} y={1010} width={452} height={26} rx={12} fill="#CFE8F6" stroke={INK} strokeWidth={8} />
		<Bowl x={422} y={1008} s={0.95} t={t} hot={hot} spin={t} />
	</g>
);

/** Miếng thịt cắt ngang. warm = độ sâu lớp nóng 0..1 */
const Meat: React.FC<{uid: string; x: number; y: number; s: number; warm: number; core?: string}> = ({uid, x, y, s, warm, core = '#8FC7EA'}) => {
	const d = 'M -340,20 C -350,-150 -210,-220 -40,-210 C 140,-230 330,-170 344,-10 C 350,140 200,200 20,200 C -170,210 -330,170 -340,20 Z';
	return (
		<g transform={`translate(${x},${y}) scale(${s})`}>
			<clipPath id={`${uid}meat`}>
				<path d={d} />
			</clipPath>
			<path d={d} fill={core} />
			<g clipPath={`url(#${uid}meat)`} fill="none">
				<path d={d} stroke="#FFD9A0" strokeWidth={400 * warm + 90} opacity={warm > 0 ? 0.8 : 0} />
				<path d={d} stroke="#FF9A4D" strokeWidth={300 * warm} />
				<path d={d} stroke="#FF5A36" strokeWidth={190 * warm} />
			</g>
			<path d={d} fill="none" stroke={INK} strokeWidth={14} />
			<path d="M -270,-60 Q -230,-150 -120,-164" stroke="#FFFFFF" strokeWidth={16} strokeLinecap="round" fill="none" opacity={0.55} />
		</g>
	);
};

const Wave: React.FC<{x0: number; x1: number; y: number; t: number; amp?: number; o?: number; color?: string; w?: number}> = ({x0, x1, y, t, amp = 34, o = 1, color = '#FFD23F', w = 14}) => {
	const n = Math.max(4, Math.round(Math.abs(x1 - x0) / 14));
	const d = Array.from({length: n + 1}, (_, i) => {
		const x = lerp(x0, x1, i / n);
		return `${i ? 'L' : 'M'} ${x.toFixed(1)},${(y + amp * Math.sin(x / 34 + t * 14)).toFixed(1)}`;
	}).join(' ');
	return (
		<g fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={o}>
			<path d={d} stroke={INK} strokeWidth={w * 1.9} />
			<path d={d} stroke={color} strokeWidth={w} />
		</g>
	);
};

const Glass: React.FC<{x: number; y: number; s: number; t: number; hot?: number}> = ({x, y, s, t, hot = 0}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<Steam x={0} y={-190} t={t} n={2} w={50} h={90} o={hot} />
		<path d="M -58,-150 L 58,-150 L 48,-6 L -48,-6 Z" fill="#5BB9EE" />
		<path d="M -66,-190 L -52,0 L 52,0 L 66,-190" fill="#FFFFFF" fillOpacity={0.25} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
		{hot > 0 ? [0, 1, 2].map((i) => <circle key={i} cx={-24 + i * 24} cy={-20 - cyc(t * 1.3 + i * 0.33) * 110} r={8} fill="#FFFFFF" opacity={0.8} />) : null}
	</g>
);

export const ViSongArt: React.FC<ArtProps> = ({shot, tau, t, b, family, uid}) => {
	const e = (n: string) => tau - b(n);
	switch (shot) {
		case 'mo-dau': {
			const h = e('nong');
			return (
				<g>
					<Kitchen uid={uid} shelf={false} />
					<Oven x={540} y={1124} s={1.15} t={t} on={h < 0} open={easeOut(clamp01(h / 0.3))} clock={h < 0 ? `0:0${Math.max(1, 9 - Math.floor(tau * 2.2))}` : '0:00'}>
						<Bowl x={0} y={0} s={1.15} t={t} hot={clamp01(h / 0.4)} spin={t * 2} />
					</Oven>
					<Boom x={820} y={510} text="TING!" fs={92} family={family} e={h} />
				</g>
			);
		}
		case 'doan': {
			const k = e('khong');
			const mx = 330 + 200 * Math.sin(tau * 1.6);
			const my = 760 + 60 * Math.cos(tau * 2.1);
			return (
				<g>
					<Kitchen uid={uid} shelf={false} />
					<Oven x={540} y={1124} s={1.1} t={t}>
						<Bowl x={0} y={0} s={1.1} t={t} />
					</Oven>
					{k < 0 ? (
						<g transform={`translate(${mx},${my})`}>
							<path d="M 84,84 L 180,190" stroke={INK} strokeWidth={46} strokeLinecap="round" />
							<path d="M 84,84 L 180,190" stroke="#F0314A" strokeWidth={26} strokeLinecap="round" />
							<circle r={112} fill="#EAF6FD" fillOpacity={0.55} stroke={INK} strokeWidth={26} />
							<circle r={112} fill="none" stroke="#FFD23F" strokeWidth={10} />
							<path d="M -70,-30 Q -56,-70 -16,-78" stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" fill="none" />
						</g>
					) : null}
					<g transform={`translate(800,440) scale(${pop(e('lua'))})`}>
						<path d="M -60,120 L -150,220 L 10,140 Z" fill="#FFFFFF" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
						<ellipse rx={190} ry={150} fill="#FFFFFF" stroke={INK} strokeWidth={9} />
						<path d="M -62,104 L 24,132" stroke="#FFFFFF" strokeWidth={14} />
						<Fire x={0} y={30} s={1} t={t} />
						<Cross x={0} y={0} s={1.8} e={k} />
					</g>
				</g>
			);
		}
		case 'cat-ngang': {
			const p = e('phat');
			return (
				<g>
					<Kitchen uid={uid} cy={1140} shelf={false} />
					<CutOven t={t} emit={p} hot={0} />
					<Waves x={760} y={675} e={e('song')} t={t} r0={40} r1={560} n={5} a0={138} a1={222} color="#FFD23F" w={18} />
					<Pill x={800} y={510} text="BỘ PHÁT" fs={48} family={family} e={p} bg="#FFD23F" />
					<Pill x={420} y={560} text="VI SÓNG" fs={54} family={family} e={e('song') - 0.3} bg="#FFFFFF" />
				</g>
			);
		}
		case 'doi-vach': {
			const pts: Pt[] = [[720, 675], [560, 470], [350, 1060 - 60], [140, 640], [420, 470], [700, 860], [470, 910]];
			const k = clamp01(tau / Math.max(1.5, b('gap') + 0.2));
			return (
				<g>
					<Kitchen uid={uid} cy={1140} shelf={false} />
					<CutOven t={t} emit={1} hot={fade(e('gap'))} />
					{Array.from({length: 40}, (_, i) => {
						const q = k - i * 0.012;
						if (q <= 0) {
							return null;
						}
						const [x, y] = along(pts, q);
						return <circle key={i} cx={x} cy={y} r={20 - i * 0.42} fill={i ? '#FFD23F' : '#FFFFFF'} opacity={1 - i / 42} />;
					})}
					{[0, 1, 2].map((j) =>
						Array.from({length: 14}, (_, i) => {
							const [x, y] = along(pts, cyc(tau * 0.4 + 0.25 + j * 0.27) - i * 0.014);
							return <circle key={`${j}${i}`} cx={x} cy={y} r={14 - i * 0.8} fill="#FFD23F" opacity={(0.7 - i * 0.05) * clamp01(tau - 1)} />;
						}),
					)}
					{pts.slice(1, 6).map(([x, y], i) => {
						const d = tau - (Math.max(1.5, b('gap') + 0.2) * (i + 1)) / 6;
						return d > 0 && d < 0.35 ? <circle key={i} cx={x} cy={y} r={30 + d * 160} fill="none" stroke="#FFFFFF" strokeWidth={12} opacity={1 - d / 0.35} /> : null;
					})}
				</g>
			);
		}
		case 'phan-tu':
		case 'sinh-nhiet': {
			const heat = shot === 'sinh-nhiet';
			const z = e('xoay');
			const h = heat ? easeInOut(clamp01((tau - b('va')) / 0.7)) : 0;
			const spinK = heat ? 1 : clamp01(z / 0.6);
			const pos: Pt[] = [[210, 470], [540, 430], [860, 500], [330, 730], [690, 740], [170, 980], [500, 1010], [850, 1000]];
			return (
				<g>
					<Full uid={uid} a={mix('#7FD0F5', '#FFB25E', h)} b={mix('#2F7FD1', '#F0503A', h)} y0={250} y1={1300} />
					{Array.from({length: 24}, (_, i) => (
						<circle key={i} cx={rnd(i) * 1080} cy={300 + cyc(rnd(i + 5) - t * 0.06) * 1050} r={8 + rnd(i + 9) * 16} fill="#FFFFFF" opacity={0.16} />
					))}
					{!heat && e('song') > 0
						? [600, 880].map((y, i) => <Wave key={y} x0={-60} x1={lerp(-60, 1140, clamp01(e('song') / 0.5))} y={y} t={t + i} o={0.6} />)
						: null}
					{pos.map(([x, y], i) => {
						const j = heat ? 26 + 34 * h : 10 + 14 * spinK;
						const dx = j * Math.sin(t * (3 + rnd(i) * 3) * (1 + h) + i * 2);
						const dy = j * Math.cos(t * (2.6 + rnd(i + 3) * 3) * (1 + h) + i);
						const rot = 14 * Math.sin(t * 1.5 + i) + spinK * 150 * Math.sin(t * (9 + rnd(i) * 4) + i * 1.7);
						return <Mol key={i} x={x + dx} y={y + dy} r={heat ? 72 : 78} rot={rot} t={t} seed={i} mood={spinK > 0.5 ? 'chong-mat' : 'vui'} body={mix('#3D9BE9', '#FF7B39', h)} />;
					})}
					{heat && e('va') > 0
						? [0, 1, 2, 3].map((i) => {
								const c: Pt[] = [[380, 590], [780, 620], [340, 880], [690, 900]];
								const p = cyc(tau * 1.6 + i * 0.27);
								return (
									<g key={i} transform={`translate(${c[i][0]},${c[i][1]}) rotate(${i * 20}) scale(${0.4 + p})`} opacity={1 - p}>
										{Array.from({length: 8}, (_, k) => (
											<path key={k} d="M 26,0 L 74,0" transform={`rotate(${k * 45})`} stroke="#FFE14D" strokeWidth={16} strokeLinecap="round" />
										))}
									</g>
								);
							})
						: null}
					{heat ? <Pill x={540} y={1190} text="NÓNG LÊN!" fs={64} family={family} e={e('nong')} bg="#F0314A" fg="#FFFFFF" /> : <Pill x={540} y={1190} text="HÀNG TỈ LẦN MỖI GIÂY" fs={56} family={family} e={e('ti')} bg="#FFD23F" />}
				</g>
			);
		}
		case 'bat-mat': {
			const xuyen = e('xuyen');
			const tr = e('truyen');
			const wall = mix('#EAF6FD', '#FFB98F', clamp01(tr / 1.2));
			return (
				<g>
					<Full uid={uid} a="#3B4A60" b="#2A3547" y0={250} y1={1300} />
					<rect x={-100} y={1090} width={1280} height={40} fill="#CFE8F6" stroke={INK} strokeWidth={9} />
					<path d="M 130,560 C 140,900 330,1086 420,1086 L 660,1086 C 750,1086 940,900 950,560 L 880,560 C 868,850 710,1010 640,1010 L 440,1010 C 370,1010 212,850 200,560 Z" fill={wall} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
					<path d="M 204,640 C 226,870 380,1006 440,1006 L 640,1006 C 700,1006 854,870 876,640 Q 700,610 540,640 Q 380,670 204,640 Z" fill="#F5A94B" stroke={INK} strokeWidth={9} />
					{[[330, 720], [470, 860], [560, 720], [700, 820], [780, 700], [420, 730]].map(([x, y], i) => (
						<ellipse key={i} cx={x} cy={y} rx={34} ry={20} fill={i % 2 ? '#3FA36B' : '#F0314A'} stroke={INK} strokeWidth={6} transform={`rotate(${i * 25} ${x} ${y})`} />
					))}
					{xuyen > 0
						? [
								{a: [-40, 700], c: [330, 780], r: 12},
								{a: [1120, 700], c: [750, 780], r: 168},
								{a: [-40, 940], c: [400, 890], r: -6},
								{a: [1120, 940], c: [680, 890], r: 186},
							].map((q, i) => {
								const k = cyc(xuyen * 0.9 + i * 0.2);
								const [x, y] = [lerp(q.a[0], q.c[0], k), lerp(q.a[1], q.c[1], k)];
								return (
									<g key={i}>
										<path d={`M ${q.a[0]},${q.a[1]} L ${q.c[0]},${q.c[1]}`} stroke="#FFD23F" strokeWidth={12} strokeDasharray="30 20" strokeDashoffset={-t * 220} strokeLinecap="round" />
										<circle cx={x} cy={y} r={20} fill="#FFFFFF" stroke="#FFD23F" strokeWidth={9} />
										<Heat x={q.c[0]} y={q.c[1]} r={26 + 6 * Math.sin(t * 9 + i)} />
									</g>
								);
							})
						: null}
					{tr > 0
						? Array.from({length: 8}, (_, i) => {
								const side = i % 2 ? 1 : -1;
								const p = cyc(tr * 0.7 + i / 8);
								return <Heat key={i} x={540 + side * lerp(200, 380, p)} y={lerp(720, 800, rnd(i)) - (i % 3) * 20} r={18} o={1 - p * 0.4} />;
							})
						: null}
					<Pill x={540} y={440} text="VI SÓNG XUYÊN QUA BÁT" fs={50} family={family} e={xuyen} bg="#FFD23F" />
					<Pill x={540} y={1195} text="CANH NÓNG → BÁT NÓNG" fs={52} family={family} e={tr} bg="#F0314A" fg="#FFFFFF" />
				</g>
			);
		}
		case 'hieu-lam': {
			const s = e('sai');
			const a = e('trong');
			return (
				<g>
					<Full uid={uid} a="#FFF1D2" b="#FBDFA6" y0={250} y1={1300} />
					<ellipse cx={540} cy={980} rx={460} ry={70} fill="#FFFFFF" stroke={INK} strokeWidth={11} />
					<Meat uid={uid} x={540} y={760} s={1.05} warm={0} core="#F2A3A0" />
					<circle cx={540} cy={760} r={90 + 8 * Math.sin(t * 7)} fill="#FF5A36" opacity={0.85 * fade(a)} />
					{a > 0
						? [0, 60, 120, 180, 240, 300].map((d) => (
								<g key={d} transform={`translate(540,760) rotate(${d}) translate(${110 + 14 * Math.sin(t * 6)},0) scale(${pop(a)})`}>
									<path d="M 0,-16 L 90,-16 L 90,-40 L 150,0 L 90,40 L 90,16 L 0,16 Z" fill="#FFD23F" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
								</g>
							))
						: null}
					<Cross x={540} y={760} s={3.6} e={s} />
					<Boom x={800} y={1130} text="SAI!" fs={92} family={family} e={s} />
				</g>
			);
		}
		case 'lop-ngoai': {
			const n = e('ngoai');
			const tr = e('truyen');
			const w = 0.42 * easeOut(clamp01(n / 0.8)) + 0.34 * easeInOut(clamp01(tr / 1.8));
			return (
				<g>
					<Full uid={uid} a="#FFF1D2" b="#FBDFA6" y0={250} y1={1300} />
					<ellipse cx={540} cy={980} rx={460} ry={70} fill="#FFFFFF" stroke={INK} strokeWidth={11} />
					<Meat uid={uid} x={540} y={760} s={1.05} warm={w} />
					{tr > 0
						? [0, 45, 90, 135, 180, 225, 270, 315].map((d, i) => (
								<Heat key={d} x={540 + Math.cos((d * Math.PI) / 180) * lerp(280, 110, cyc(tr * 0.6 + i * 0.13))} y={760 + Math.sin((d * Math.PI) / 180) * lerp(160, 60, cyc(tr * 0.6 + i * 0.13))} r={18} />
							))
						: null}
					<Pill x={540} y={450} text="NGOÀI NÓNG TRƯỚC" fs={54} family={family} e={n} bg="#F0314A" fg="#FFFFFF" />
					<Pill x={540} y={765} text="GIỮA CÒN LẠNH" fs={42} family={family} e={e('lanh')} bg="#7FC4EE" />
				</g>
			);
		}
		case 'dao-deu': {
			const d = e('dao');
			const c = e('cho');
			const m = clamp01(d / 2.2);
			const a = t * 3.4;
			const sx = 400 + 120 * Math.cos(a);
			const sy = 780 + 90 * Math.sin(a);
			return (
				<g>
					<Full uid={uid} a="#FFF1D2" b="#FBDFA6" y0={250} y1={1300} />
					<circle cx={400} cy={780} r={320} fill="#000" opacity={0.1} />
					<circle cx={400} cy={770} r={310} fill="#FFFFFF" stroke={INK} strokeWidth={13} />
					<circle cx={400} cy={770} r={250} fill={mix('#8FC7EA', '#F7923F', easeInOut(clamp01((m - 0.35) / 0.2)))} stroke={INK} strokeWidth={9} />
					<circle cx={400} cy={770} r={210} fill="none" stroke={mix('#FF5A36', '#F7923F', m)} strokeWidth={76} />
					<path d={`M ${400 + 130},${770} A 130,110 0 1 1 ${400 - 60},${770 - 98}`} fill="none" stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" opacity={0.6 * fade(d)} strokeDasharray="60 30" strokeDashoffset={-t * 260} />
					{[0, 1, 2, 3, 4, 5].map((i) => {
						const q = i * 1.05 + (d > 0 ? d * 2.6 : 0);
						return <ellipse key={i} cx={400 + Math.cos(q) * 170} cy={770 + Math.sin(q) * 160} rx={30} ry={18} fill={i % 2 ? '#3FA36B' : '#F0314A'} stroke={INK} strokeWidth={6} transform={`rotate(${i * 50} ${400 + Math.cos(q) * 170} ${770 + Math.sin(q) * 160})`} />;
					})}
					{d > 0 ? (
						<g opacity={fade(d)}>
							<path d={`M ${sx},${sy} L ${sx + 190},${sy - 300}`} stroke={INK} strokeWidth={44} strokeLinecap="round" />
							<path d={`M ${sx},${sy} L ${sx + 190},${sy - 300}`} stroke="#D5DEE8" strokeWidth={25} strokeLinecap="round" />
							<ellipse cx={sx} cy={sy} rx={62} ry={46} fill="#D5DEE8" stroke={INK} strokeWidth={9} transform={`rotate(-58 ${sx} ${sy})`} />
						</g>
					) : null}
					{c > 0 ? (
						<g transform={`translate(860,900) scale(${pop(c)})`}>
							<Clock x={0} y={0} r={140} k={c * 0.6} />
						</g>
					) : null}
					<Tick x={860} y={540} s={1.7} e={e('deu')} />
				</g>
			);
		}
		case 'mo-cua': {
			const o = e('mo');
			const n = e('ngat');
			const k = easeOut(clamp01(o / 0.3));
			return (
				<g>
					<Kitchen uid={uid} shelf={false} />
					<Oven x={560} y={1124} s={1.05} t={t} on={o < 0} open={k} clock={o < 0 ? '0:42' : 'TẮT'}>
						<Bowl x={0} y={0} s={1.15} t={t} hot={1} spin={o < 0 ? t * 2 : 0} />
					</Oven>
					{o < 0.12 ? <Waves x={660} y={800} e={tau + 2} t={t} r0={40} r1={430} n={4} a0={140} a1={220} color="#FFB800" w={16} /> : null}
					<Pill x={560} y={510} text="VI SÓNG: TẮT" fs={56} family={family} e={n} bg="#F0314A" fg="#FFFFFF" />
					<Tick x={455} y={760} s={1.6} e={e('khong')} />
				</g>
			);
		}
		default: {
			return (
				<g>
					<Kitchen uid={uid} cy={1070} shelf={false} />
					<Oven x={540} y={1074} s={1.1} t={t} on>
						<Glass x={-100} y={0} s={1.25} t={t} hot={1} />
						<Ice x={104} y={-76} w={140} cool />
						<path d={`M 40,${2} q 60,14 130,0`} stroke="#5BB9EE" strokeWidth={8} strokeLinecap="round" fill="none" />
					</Oven>
					<Quest x={540} y={420} s={0.8} e={e('do')} t={t} family={family} />
				</g>
			);
		}
	}
};
