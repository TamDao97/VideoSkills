// Tập "Nồi cơm điện biết cơm chín bằng cách nào?" — nam châm mất lực hút khi quá nóng (nhiệt độ Curie), lò xo bật công tắc
import React from 'react';
import {clamp01, easeInOut, easeOut, lerp, rnd} from '../cartoon/draw';
import type {ArtProps} from './ChimDien';
import {Boom, Cross, cyc, fade, Full, Pill, pop, Quest, Thermo, Tick} from './Kit';
import {Clock, Coil, Counter, Kitchen, mix, Steam} from './Nha';
import {Flow, INK, Person} from './World';

/** Nồi cơm nhìn từ trước (gốc: giữa đáy, rộng ~620, cao ~470). lever 0 = trên (giữ ấm), 1 = gạt xuống (đang nấu) */
const Cooker: React.FC<{x: number; y: number; s?: number; lever: number; t: number; steam?: number}> = ({x, y, s = 1, lever, t, steam = 0}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<Steam x={0} y={-450} t={t} n={3} w={120} h={110} o={steam} />
		<ellipse cx={0} cy={4} rx={230} ry={16} fill="#000" opacity={0.18} />
		{[-150, 150].map((fx) => (
			<rect key={fx} x={fx - 30} y={-18} width={60} height={22} rx={8} fill="#39424E" stroke={INK} strokeWidth={6} />
		))}
		<path d="M -262,-262 l -34,0 q -14,0 -14,14 l 0,40 q 0,14 14,14 l 34,0 Z M 262,-262 l 34,0 q 14,0 14,14 l 0,40 q 0,14 -14,14 l -34,0 Z" fill="#39424E" stroke={INK} strokeWidth={8} />
		<path d="M -250,-320 L 250,-320 Q 262,-150 214,-34 Q 204,-14 180,-14 L -180,-14 Q -204,-14 -214,-34 Q -262,-150 -250,-320 Z" fill="#F0314A" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
		<path d="M 150,-314 L 244,-314 Q 256,-150 208,-36 Q 200,-20 180,-20 L 120,-20 Q 170,-150 150,-314 Z" fill="#000" opacity={0.12} />
		<path d="M -226,-290 Q -232,-180 -206,-100" stroke="#FFFFFF" strokeWidth={16} strokeLinecap="round" fill="none" opacity={0.5} />
		<path d="M -240,-338 Q -200,-430 0,-434 Q 200,-430 240,-338 Z" fill="#E9F1F7" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
		<rect x={-266} y={-346} width={532} height={34} rx={16} fill="#B9C5D0" stroke={INK} strokeWidth={9} />
		<rect x={-52} y={-470} width={104} height={44} rx={18} fill="#39424E" stroke={INK} strokeWidth={8} />
		<rect x={-100} y={-250} width={200} height={206} rx={22} fill="#FFF4DA" stroke={INK} strokeWidth={8} />
		{[
			{lx: -52, on: lever > 0.5, c: '#FF5A36'},
			{lx: 52, on: lever <= 0.5, c: '#FFD23F'},
		].map(({lx, on, c}) => (
			<g key={lx}>
				{on ? <circle cx={lx} cy={-210} r={28} fill={c} opacity={0.35} /> : null}
				<circle cx={lx} cy={-210} r={16} fill={on ? c : '#A9B4C0'} stroke={INK} strokeWidth={5} />
			</g>
		))}
		<rect x={-16} y={-172} width={32} height={108} rx={14} fill="#39424E" stroke={INK} strokeWidth={6} />
		<rect x={-40} y={lerp(-168, -104, lever)} width={80} height={36} rx={12} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
	</g>
);

const Grains: React.FC<{y1: number; rows: number; k: number}> = ({y1, rows, k}) => (
	<g>
		{Array.from({length: rows}, (_, r) =>
			Array.from({length: 15}, (_, c) => {
				const i = r * 15 + c;
				const x = 280 + ((c + 0.5 * (r % 2)) / 15) * 536 + rnd(i) * 10;
				const y = y1 - 14 - r * lerp(24, 34, k) - rnd(i + 7) * 6;
				return <ellipse key={i} cx={x} cy={y} rx={lerp(13, 20, k)} ry={lerp(7, 12, k)} fill={k > 0.5 ? '#FFFFFF' : '#FFF6DE'} stroke={INK} strokeWidth={3.5} transform={`rotate(${rnd(i + 3) * 70 - 35} ${x} ${y})`} />;
			}),
		)}
	</g>
);

/** Nồi cắt đôi (x 150–930, y 286–1170). water = mực nước, cook = gạo nở, heat = mâm nhiệt đỏ, mag = nam châm nóng, boil = sôi */
const Cut: React.FC<{uid: string; t: number; water?: number; cook?: number; heat?: number; mag?: number; boil?: number; rows?: number; glow?: number}> = ({uid, t, water = 1, cook = 0, heat = 0, mag = 0, boil = 0, rows = 4, glow = 0}) => {
	const wy = 914 - (rows * 34 + 150) * water;
	const hot = mix('#9AA7B4', '#FF4A2E', heat);
	return (
		<g>
			<path d="M 176,430 Q 220,330 540,326 Q 860,330 904,430 Z" fill="#E9F1F7" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
			<rect x={480} y={286} width={120} height={46} rx={18} fill="#39424E" stroke={INK} strokeWidth={8} />
			<path d="M 160,430 L 920,430 Q 934,820 880,1120 Q 872,1170 830,1170 L 250,1170 Q 208,1170 200,1120 Q 146,820 160,430 Z" fill="#F0314A" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
			<path d="M 196,430 L 884,430 Q 896,820 846,1106 Q 842,1136 812,1136 L 268,1136 Q 238,1136 234,1106 Q 184,820 196,430 Z" fill="#5A6675" stroke={INK} strokeWidth={7} />
			<path d="M 214,424 L 866,424 L 866,452 L 850,452 L 850,890 Q 850,962 780,962 L 300,962 Q 230,962 230,890 L 230,452 L 214,452 Z" fill="#C9D3DC" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
			<clipPath id={`${uid}pot`}>
				<path d="M 248,430 L 832,430 L 832,884 Q 832,944 776,944 L 304,944 Q 248,944 248,884 Z" />
			</clipPath>
			<g clipPath={`url(#${uid}pot)`}>
				<rect x={240} y={420} width={600} height={540} fill="#FFF4DA" />
				{water > 0.02 ? (
					<g>
						<path d={`M 240,960 L 240,${wy} ${Array.from({length: 21}, (_, i) => `L ${240 + i * 30},${(wy + (4 + 9 * boil) * Math.sin(i * 0.9 + t * (3 + 9 * boil))).toFixed(1)}`).join(' ')} L 840,960 Z`} fill="#5BB9EE" opacity={0.85} />
						{boil > 0
							? Array.from({length: 26}, (_, i) => {
									const p = cyc(t * (0.9 + rnd(i) * 0.7) + rnd(i + 5));
									return <circle key={i} cx={270 + rnd(i + 9) * 540} cy={lerp(940, wy + 8, p)} r={(5 + 13 * p) * boil} fill="#FFFFFF" opacity={0.75} stroke="#2F7FD1" strokeWidth={3} />;
								})
							: null}
					</g>
				) : null}
				<Grains y1={944} rows={rows} k={cook} />
			</g>
			{[280, 624].map((x) => (
				<g key={x}>
					{heat > 0 ? <rect x={x - 10} y={966} width={196} height={62} rx={16} fill="#FF7B39" opacity={0.35 * heat * (0.8 + 0.2 * Math.sin(t * 8))} /> : null}
					<rect x={x} y={972} width={176} height={46} rx={10} fill={hot} stroke={INK} strokeWidth={8} />
				</g>
			))}
			{glow > 0 ? <circle cx={540} cy={1010} r={96 + 10 * Math.sin(t * 6)} fill="#FFD23F" opacity={0.55 * clamp01(glow)} /> : null}
			<rect x={482} y={970} width={116} height={78} rx={12} fill={mix('#2F7FD1', '#FF4A2E', mag)} stroke={INK} strokeWidth={9} />
			<Coil x={540} y0={1050} y1={1126} w={22} n={6} />
		</g>
	);
};

/** Cơ cấu nam châm + lò xo + công tắc phóng to. g: 0 = dính, 1 = rời; hot 0..1; pull = lực hút; live = có điện */
const Mech: React.FC<{uid: string; t: number; g: number; hot: number; pull: number; live: boolean; heat: number}> = ({uid, t, g, hot, pull, live, heat}) => {
	const my = 612 + g * 130;
	const plate = mix('#9AA7B4', '#FF4A2E', heat);
	const wire = 'M 340,904 L 90,904 L 90,490 M 740,904 L 990,904 L 990,490';
	return (
		<g>
			<Full uid={uid} a="#5A6675" b="#3B4556" y0={200} y1={1300} />
			<rect x={-200} y={300} width={1480} height={96} fill="#C9D3DC" stroke={INK} strokeWidth={10} />
			<rect x={-200} y={314} width={1480} height={14} fill="#FFFFFF" opacity={0.5} />
			{[-100, 740].map((x) => (
				<g key={x}>
					{heat > 0 ? <rect x={x - 16} y={398} width={472} height={110} rx={20} fill="#FF7B39" opacity={0.4 * heat * (0.8 + 0.2 * Math.sin(t * 9))} /> : null}
					<rect x={x} y={404} width={440} height={84} rx={14} fill={plate} stroke={INK} strokeWidth={10} />
				</g>
			))}
			<path d={wire} fill="none" stroke={INK} strokeWidth={24} />
			<path d={wire} fill="none" stroke="#F2B705" strokeWidth={12} />
			<rect x={420} y={398} width={240} height={206} rx={16} fill={mix('#2F7FD1', '#FF4A2E', hot)} stroke={INK} strokeWidth={11} />
			<path d="M 446,424 L 446,560" stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" opacity={0.5} />
			{pull > 0
				? [0, 1].map((i) =>
						[-1, 1].map((d) => {
							const w = 34 + i * 34 + 6 * Math.sin(t * 5 + i);
							return <path key={`${i}${d}`} d={`M ${540 + d * 126},${560 - i * 30} C ${540 + d * (126 + w)},${560 - i * 30} ${540 + d * (126 + w)},${my + 40 + i * 30} ${540 + d * 126},${my + 40 + i * 30}`} fill="none" stroke="#7FE8FF" strokeWidth={11} strokeLinecap="round" strokeDasharray="22 16" strokeDashoffset={-t * 90} opacity={pull * (1 - i * 0.2)} />;
						}),
					)
				: null}
			<Coil x={320} y0={496} y1={my + 104} w={30} n={8} />
			<Coil x={760} y0={496} y1={my + 104} w={30} n={8} />
			<rect x={424} y={my} width={232} height={96} rx={14} fill="#E23B4E" />
			<rect x={540} y={my + 4} width={112} height={88} fill="#F4F6F8" />
			<rect x={424} y={my} width={232} height={96} rx={14} fill="none" stroke={INK} strokeWidth={11} />
			<rect x={272} y={my + 100} width={536} height={34} rx={10} fill="#8E9AA6" stroke={INK} strokeWidth={9} />
			<rect x={522} y={my + 134} width={36} height={174} fill="#8E9AA6" stroke={INK} strokeWidth={8} />
			<rect x={296} y={my + 304} width={488} height={38} rx={10} fill="#FFFFFF" stroke={INK} strokeWidth={9} />
			{[340, 740].map((x) => (
				<rect key={x} x={x - 40} y={880} width={80} height={34} rx={8} fill="#FFD23F" stroke={INK} strokeWidth={8} />
			))}
			{live ? (
				<Flow
					pts={[
						[990, 500],
						[990, 904],
						[760, 904],
						[760, 936],
						[320, 936],
						[320, 904],
						[90, 904],
						[90, 500],
					]}
					t={t}
					speed={520}
					gap={90}
					r={14}
				/>
			) : null}
		</g>
	);
};

const Lamp: React.FC<{x: number; y: number; on: boolean; c: string; text: string; family: string; t: number}> = ({x, y, on, c, text, family, t}) => (
	<g transform={`translate(${x},${y})`}>
		<rect x={-190} y={-52} width={380} height={104} rx={30} fill="#FFF4DA" stroke={INK} strokeWidth={9} />
		{on ? <circle cx={-136} cy={0} r={44 + 3 * Math.sin(t * 6)} fill={c} opacity={0.4} /> : null}
		<circle cx={-136} cy={0} r={26} fill={on ? c : '#A9B4C0'} stroke={INK} strokeWidth={7} />
		<text x={46} y={4} textAnchor="middle" dominantBaseline="central" fontFamily={family} fontWeight={900} fontSize={50} fill={on ? INK : '#A9B4C0'}>
			{text}
		</text>
	</g>
);

const Nail: React.FC<{x: number; y: number; rot: number}> = ({x, y, rot}) => (
	<g transform={`translate(${x},${y}) rotate(${rot})`}>
		<path d="M -11,10 L 11,10 L 11,170 L 0,200 L -11,170 Z" fill="#B8C0C8" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
		<rect x={-34} y={-6} width={68} height={22} rx={8} fill="#D5DEE8" stroke={INK} strokeWidth={7} />
	</g>
);

export const NoiComArt: React.FC<ArtProps> = ({shot, tau, t, b, family, uid}) => {
	const e = (n: string) => tau - b(n);
	switch (shot) {
		case 'mo-dau': {
			const g = e('gat');
			const k = e('tach');
			const lever = clamp01(g / 0.18) * (1 - clamp01(k / 0.08));
			const away = easeInOut(clamp01(e('di') / 0.7)) * (1 - easeOut(clamp01((k - 0.15) / 0.5)));
			return (
				<g>
					<Kitchen uid={uid} />
					<Person x={170 - 460 * away} y={1390} s={1.7} t={t} mood={k > 0 ? 'happy' : 'ok'} look={[0.7, 0.2]} handR={g > -0.35 && away < 0.05 && k < 0 ? [170, -200] : [80, -190]} />
					<Counter cy={1120} />
					<Cooker x={640} y={1124} s={1.1} lever={lever} t={t} steam={g > 0.5 ? 1 : 0} />
					<Boom x={800} y={530} text="TÁCH!" fs={92} family={family} e={k} />
				</g>
			);
		}
		case 'doan': {
			const no = e('khong');
			const two = e('it');
			const sw = easeInOut(clamp01(two / 0.35));
			const done = e('dung');
			return (
				<g>
					<Kitchen uid={uid} shelf={false} />
					{sw < 1 ? (
						<g opacity={1 - sw}>
							<Cooker x={540} y={1124} s={0.95} lever={1} t={t} />
							<Clock x={540} y={480} r={135} k={t * 0.5} />
							<Cross x={540} y={480} s={2} e={no} />
						</g>
					) : null}
					{two > 0
						? [0, 1].map((i) => (
								<g key={i} transform={`translate(${i ? 805 : 275},1124) scale(${pop(two - i * 0.18)})`}>
									<Cooker x={0} y={0} s={i ? 0.8 : 0.58} lever={done > 0 ? 0 : 1} t={t} steam={1} />
									<Pill x={0} y={-560} text={i ? 'NẤU NHIỀU' : 'NẤU ÍT'} fs={48} family={family} e={1} bg="#FFD23F" />
									<Tick x={0} y={-690} s={1.1} e={done - i * 0.15} />
								</g>
							))
						: null}
				</g>
			);
		}
		case 'cat-ngang': {
			const n = e('nam');
			return (
				<g>
					<Kitchen uid={uid} cy={1176} shelf={false} />
					<Cut uid={uid} t={t} glow={fade(n)} />
					<Pill x={540} y={1240} text="NAM CHÂM ĐẶC BIỆT" fs={52} family={family} e={n} bg="#FFD23F" />
				</g>
			);
		}
		case 'gat-nut': {
			const g = 1 - easeOut(clamp01(e('hut') / 0.16));
			const live = e('dien') > 0;
			return (
				<g>
					<Mech uid={uid} t={t} g={g} hot={0} pull={fade(e('hut') - 0.12)} live={live} heat={clamp01(e('dien') / 1.6)} />
					<Pill x={540} y={346} text="ĐÁY NỒI" fs={40} family={family} e={tau - 0.2} />
					<Pill x={902} y={690} text="NAM CHÂM" fs={40} family={family} e={tau - 0.35} bg="#FFD23F" />
					<Pill x={150} y={446} text="MÂM NHIỆT" fs={34} family={family} e={e('dien')} />
					<Pill x={540} y={1040} text="CÔNG TẮC" fs={46} family={family} e={tau - 0.5} bg="#FFD23F" />
				</g>
			);
		}
		case 'nuoc-soi': {
			const k = clamp01(tau / Math.max(0.6, b('do'))) * 0.6;
			return (
				<g>
					<Kitchen uid={uid} cy={1090} shelf={false} />
					<g transform="translate(-85,100) scale(0.85)">
						<Cut uid={uid} t={t} heat={1} boil={clamp01(tau / 0.8)} cook={0.1} />
					</g>
					<Thermo x={890} y={1000} h={560} k={k} />
					<path d="M 800,684 L 980,684" stroke="#F0314A" strokeWidth={10} strokeDasharray="22 14" />
					<Pill x={890} y={350} text="100°C" fs={56} family={family} e={e('do')} bg="#FFD23F" />
				</g>
			);
		}
		case 'can-nuoc': {
			const w = 1 - easeInOut(clamp01(e('hut') / 2.6));
			const v = e('vot');
			return (
				<g>
					<Kitchen uid={uid} cy={1090} shelf={false} />
					<g transform="translate(-85,100) scale(0.85)">
						<Cut uid={uid} t={t} water={w} cook={1 - w} heat={1} boil={w > 0.05 ? 1 : 0} mag={clamp01(v / 0.8)} glow={fade(v)} />
					</g>
					<Steam x={374} y={360} t={t} n={4} w={360} h={110} o={w > 0.1 ? 1 : 0.3} />
					<Thermo x={890 + (v > 0 && v < 0.8 ? 5 * Math.sin(t * 60) : 0)} y={1000} h={560} k={0.6 + 0.4 * easeOut(clamp01(v / 0.7))} />
					<path d="M 800,684 L 980,684" stroke="#F0314A" strokeWidth={10} strokeDasharray="22 14" />
					<Pill x={880} y={350} text={v > 0 ? 'HƠN 100°C' : '100°C'} fs={v > 0 ? 48 : 56} family={family} e={1} bg={v > 0 ? '#F0314A' : '#FFD23F'} fg={v > 0 ? '#FFFFFF' : INK} />
				</g>
			);
		}
		case 'mat-luc': {
			const m = e('mat');
			return (
				<g>
					<Mech uid={uid} t={t} g={0} hot={clamp01(e('nong') / 0.9)} pull={1 - clamp01(m / 0.5)} live heat={1} />
					<Pill x={540} y={346} text="ĐÁY NỒI NÓNG" fs={40} family={family} e={1} bg="#F0314A" fg="#FFFFFF" />
					<Pill x={540} y={1150} text="MẤT LỰC HÚT!" fs={58} family={family} e={m} bg="#F0314A" fg="#FFFFFF" />
				</g>
			);
		}
		case 'tach': {
			const d = e('day');
			const g = d <= 0 ? 0 : easeOut(clamp01(d / 0.12)) * (1 + 0.12 * Math.sin(Math.min(d, 0.6) * 26) * Math.exp(-d * 7));
			return (
				<g>
					<Mech uid={uid} t={t} g={g} hot={1} pull={0} live={d <= 0} heat={1 - clamp01(d / 2)} />
					<Boom x={810} y={680} text="TÁCH!" fs={92} family={family} e={e('tach')} />
					<g transform={`translate(0,1205) scale(1,${pop(tau - 0.1)})`}>
						<Lamp x={320} y={0} on={!(e('thoi') > 0)} c="#FF5A36" text="NẤU" family={family} t={t} />
						<Lamp x={760} y={0} on={e('am') > 0} c="#FFD23F" text="GIỮ ẤM" family={family} t={t} />
					</g>
				</g>
			);
		}
		case 'curie': {
			const cool = e('nguoi');
			const back = e('hut');
			const fall = clamp01((tau - 0.9) / 0.35);
			const hot = cool > 0 ? 1 - clamp01(cool / 0.8) : clamp01(tau / 0.8);
			const up = back > 0 ? easeOut(clamp01(back / 0.18)) : 0;
			const y = lerp(lerp(736, 1050, fall * fall), 736, up);
			const rot = lerp(lerp(0, 90, fall), 0, up);
			return (
				<g>
					<Full uid={uid} a={mix('#DFF1FB', '#FFE3CF', hot)} b={mix('#A9DDF8', '#FFB98F', hot)} y0={200} y1={1300} />
					<rect x={-300} y={1080} width={1700} height={900} fill="#C98B5B" stroke={INK} strokeWidth={9} />
					<path d="M 340,720 L 340,560 A 200,200 0 0 1 740,560 L 740,720 L 630,720 L 630,560 A 90,90 0 0 0 450,560 L 450,720 Z" fill={mix('#2F7FD1', '#FF4A2E', hot)} stroke={INK} strokeWidth={13} strokeLinejoin="round" />
					<path d="M 340,650 L 450,650 L 450,720 L 340,720 Z M 630,650 L 740,650 L 740,720 L 630,720 Z" fill="#F4F6F8" stroke={INK} strokeWidth={11} />
					<Nail x={395 + 40 * fall * (1 - up)} y={y} rot={-rot} />
					<Nail x={685 - 40 * fall * (1 - up)} y={y} rot={rot} />
					<Pill x={540} y={620} text={hot > 0.5 ? 'NÓNG' : 'NGUỘI'} fs={38} family={family} e={1} bg={hot > 0.5 ? '#F0314A' : '#2FCB70'} fg="#FFFFFF" />
					{cool > 0 ? <Pill x={540} y={1190} text="HÚT LẠI NHƯ THƯỜNG" fs={54} family={family} e={back} bg="#2FCB70" fg="#FFFFFF" /> : <Pill x={540} y={1190} text="MẤT LỰC HÚT" fs={60} family={family} e={tau - 1.2} bg="#F0314A" fg="#FFFFFF" />}
				</g>
			);
		}
		case 'nut-som': {
			const l = e('lau');
			const cx = 540 + 190 * Math.sin(t * 5);
			const drop = clamp01((l - 0.3) / 0.6);
			const gx = 620 + 260 * drop;
			const gy = 666 + 440 * drop * drop;
			return (
				<g>
					<Kitchen uid={uid} shelf={false} />
					<path d="M 250,860 L 830,860 Q 836,1000 800,1090 Q 790,1118 760,1118 L 320,1118 Q 290,1118 280,1090 Q 244,1000 250,860 Z" fill="#F0314A" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
					<ellipse cx={540} cy={862} rx={292} ry={44} fill="#5A6675" stroke={INK} strokeWidth={10} />
					<ellipse cx={540} cy={866} rx={210} ry={28} fill="#9AA7B4" stroke={INK} strokeWidth={7} />
					<ellipse cx={540} cy={866} rx={52} ry={12} fill="#2F7FD1" stroke={INK} strokeWidth={6} />
					<g transform={`translate(0,${8 * Math.sin(t * 2)})`}>
						<path d="M 230,360 L 850,360 L 850,390 L 826,390 L 826,560 Q 826,650 750,650 L 330,650 Q 254,650 254,560 L 254,390 L 230,390 Z" fill="#C9D3DC" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
						<path d="M 288,410 L 288,560" stroke="#FFFFFF" strokeWidth={18} strokeLinecap="round" opacity={0.7} />
						{l < 0.4 ? [400, 540, 700].map((x) => <path key={x} d={`M ${x},660 q -14,24 0,32 q 14,-8 0,-32 Z`} fill="#5BB9EE" stroke={INK} strokeWidth={5} />) : null}
						{drop < 1 ? <ellipse cx={gx} cy={gy} rx={24} ry={13} fill="#FFFFFF" stroke={INK} strokeWidth={6} transform={`rotate(${drop * 300} ${gx} ${gy})`} /> : null}
						{l > 0 ? (
							<g transform={`translate(${cx},690) scale(${pop(l)})`}>
								<path d="M -110,-34 Q -60,-52 0,-36 Q 60,-52 112,-30 Q 124,14 96,44 Q 40,24 0,46 Q -60,24 -104,40 Q -128,0 -110,-34 Z" fill="#7FE0A0" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
								<path d="M -70,-14 Q 0,6 74,-12" stroke="#FFFFFF" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.7} />
							</g>
						) : null}
					</g>
					<Tick x={920} y={760} s={1.4} e={e('sach')} />
				</g>
			);
		}
		case 'dien-tu': {
			const s = e('cam');
			const c = e('chip');
			return (
				<g>
					<Full uid={uid} a="#2F4A73" b="#1B2C4A" y0={200} y1={1300} />
					<g transform="translate(330,1040)">
						<path d="M -220,-300 Q -220,-460 0,-460 Q 220,-460 220,-300 L 220,-60 Q 220,0 160,0 L -160,0 Q -220,0 -220,-60 Z" fill="#E9F1F7" stroke={INK} strokeWidth={11} />
						<path d="M -220,-290 L 220,-290" stroke={INK} strokeWidth={9} />
						<rect x={-120} y={-250} width={240} height={110} rx={16} fill="#12402A" stroke={INK} strokeWidth={8} />
						<text x={0} y={-194} textAnchor="middle" dominantBaseline="central" fontFamily="monospace" fontWeight={900} fontSize={76} fill="#7FE0A0">
							0:20
						</text>
						{[-100, -34, 34, 100].map((x) => (
							<circle key={x} cx={x} cy={-96} r={22} fill="#B9C5D0" stroke={INK} strokeWidth={6} />
						))}
					</g>
					{s > 0 ? (
						<g>
							<path d="M 370,1016 L 800,1016 L 800,880" fill="none" stroke="#7FE8FF" strokeWidth={12} strokeDasharray="28 18" strokeDashoffset={-t * 160} opacity={fade(c)} />
							<circle cx={330} cy={1016} r={36 + 4 * Math.sin(t * 6)} fill="#FF5A36" stroke="#FFFFFF" strokeWidth={8} />
						</g>
					) : null}
					<Pill x={330} y={1140} text="CẢM BIẾN NHIỆT" fs={44} family={family} e={s} bg="#FF5A36" fg="#FFFFFF" />
					{c > 0 ? (
						<g transform={`translate(800,690) scale(${pop(c)})`}>
							{[-90, -30, 30, 90].map((k) => (
								<path key={k} d={`M ${k},-190 L ${k},190 M -190,${k} L 190,${k}`} stroke="#FFD23F" strokeWidth={16} strokeLinecap="round" />
							))}
							<rect x={-150} y={-150} width={300} height={300} rx={24} fill="#22304A" stroke="#FFFFFF" strokeWidth={9} />
							{[-46, 46].map((x) => (
								<ellipse key={x} cx={x} cy={-20} rx={18} ry={t % 2.6 < 0.12 ? 3 : 24} fill="#7FE8FF" />
							))}
							<path d="M -40,46 Q 0,84 40,46" stroke="#7FE8FF" strokeWidth={13} fill="none" strokeLinecap="round" />
						</g>
					) : null}
					<Pill x={800} y={430} text="CON CHÍP" fs={48} family={family} e={c} bg="#FFD23F" />
				</g>
			);
		}
		default: {
			return (
				<g>
					<Kitchen uid={uid} cy={1018} shelf={false} />
					{[0, 1].map((i) => (
						<g key={i} transform={`translate(${i ? 545 : -5},434) scale(0.5)`}>
							<Cut uid={`${uid}${i}`} t={t} water={i ? 1.5 : 0.6} rows={3} heat={1} boil={1} />
						</g>
					))}
					<Pill x={265} y={1105} text="ÍT NƯỚC" fs={50} family={family} e={tau - 0.2} />
					<Pill x={815} y={1105} text="NHIỀU NƯỚC" fs={50} family={family} e={e('nhieu')} bg="#7FC4EE" />
					<Quest x={540} y={440} s={0.85} e={e('do')} t={t} family={family} />
				</g>
			);
		}
	}
};
