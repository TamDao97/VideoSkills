// Tập "Màu pháo hoa từ đâu ra?"
import React from 'react';
import {clamp01, easeInOut, easeOut, lerp, rnd, shade} from '../cartoon/draw';
import type {ArtProps} from './ChimDien';
import {Boom, Cross, cyc, El, fade, Full, Pill, pop, Quest, Thermo, Tick, Txt} from './Kit';
import {Bolt, G, INK, Person, type Pt} from './World';

const RED = '#FF4D5E';
const GREEN = '#4BE08A';
const YEL = '#FFD93B';
const BLUE = '#4D9BFF';

const heart = (u: number): Pt => {
	const a = u * Math.PI * 2;
	return [(16 * Math.sin(a) ** 3) / 16, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16];
};

/** Bông pháo hoa: e = số giây từ lúc nổ */
const Burst: React.FC<{x: number; y: number; r: number; e: number; c: string; c2?: string; life?: number; shape?: 'tron' | 'tim'; seed?: number; hold?: boolean}> = ({x, y, r, e, c, c2, life = 2.2, shape = 'tron', seed = 0, hold}) => {
	if (e <= 0 || (!hold && e > life)) {
		return null;
	}
	const p = easeOut(clamp01(e / 0.75));
	const o = hold ? 1 : clamp01((life - e) / (life * 0.45));
	const drop = hold ? 0 : 60 * Math.max(0, e - 0.5) ** 2;
	const dots: {x: number; y: number; c: string; s: number}[] = [];
	if (shape === 'tim') {
		for (let i = 0; i < 34; i++) {
			const h = heart(i / 34);
			dots.push({x: h[0], y: h[1], c, s: 1});
		}
	} else {
		[[1, 24, c], [0.68, 17, c2 ?? c], [0.36, 10, c]].forEach(([k, n, col], ring) => {
			for (let i = 0; i < Number(n); i++) {
				const a = (i / Number(n)) * Math.PI * 2 + ring * 0.3 + seed;
				dots.push({x: Math.cos(a) * Number(k), y: Math.sin(a) * Number(k), c: String(col), s: 1 - ring * 0.18});
			}
		});
	}
	return (
		<g opacity={o}>
			{e < 0.22 ? <circle cx={x} cy={y} r={r * 0.5 * (1 - e / 0.3)} fill="#FFFFFF" opacity={0.9} /> : null}
			<circle cx={x} cy={y} r={r * 1.1} fill={c} opacity={0.1} />
			{dots.map((d, i) => {
				const bx = x + d.x * r * p;
				const by = y + d.y * r * p + drop;
				const q = shape === 'tim' ? 0.86 : lerp(0.2, 0.7, clamp01(e / 1.2));
				const tw = 0.8 + 0.35 * Math.sin(e * 16 + i * 2.3);
				return (
					<g key={i}>
						<path d={`M ${x + d.x * r * p * q},${y + d.y * r * p * q + drop * 0.6} L ${bx},${by}`} stroke={d.c} strokeWidth={r * 0.022 * d.s} strokeLinecap="round" opacity={0.6} />
						<circle cx={bx} cy={by} r={r * 0.034 * d.s * tw} fill={shade(d.c, 0.45)} stroke={d.c} strokeWidth={r * 0.016} />
					</g>
				);
			})}
		</g>
	);
};

const Night: React.FC<{uid: string; t: number; ground?: boolean; city?: boolean}> = ({uid, t, ground = true, city = true}) => (
	<g>
		<Full uid={uid} a="#0D1233" b="#3A3270" y0={0} y1={1240} />
		{Array.from({length: 60}, (_, i) => (
			<circle key={i} cx={-500 + rnd(i * 3) * 2100} cy={-300 + rnd(i * 3 + 1) * 1350} r={2 + rnd(i) * 3.5} fill="#FFF" opacity={0.35 + 0.35 * Math.sin(t * 2 + i)} />
		))}
		{city
			? Array.from({length: 17}, (_, i) => {
					const w = 100 + rnd(i) * 50;
					const h = 130 + rnd(i + 7) * 240;
					const x = -560 + i * 130;
					return (
						<g key={i}>
							<rect x={x} y={G - h} width={w} height={h} fill={['#1A1F48', '#222859', '#151A3E'][i % 3]} />
							{Array.from({length: Math.floor(h / 52)}, (_, r) => [0.2, 0.58].map((k) => (rnd(i * 9 + r * 2 + k) > 0.45 ? <rect key={`${r}${k}`} x={x + w * k} y={G - h + 18 + r * 50} width={w * 0.2} height={22} fill="#FFD98A" opacity={0.85} /> : null)))}
						</g>
					);
				})
			: null}
		{ground ? (
			<g>
				<rect x={-2000} y={G - 4} width={5200} height={3000} fill="#2E2440" />
				<rect x={-2000} y={G - 4} width={5200} height={30} fill="#2F6B52" stroke={INK} strokeWidth={6} />
			</g>
		) : null}
	</g>
);

const Family: React.FC<{t: number; x: number; s: number}> = ({t, x, s}) => (
	<g>
		<Person x={x - 150 * s} t={t} s={s} mood="happy" look={[0.2, -1]} shirt="#2F7FD1" bare handL={[-70, -114]} handR={[60, -112]} />
		<Person x={x} t={t} s={s * 0.74} mood="wow" look={[0, -1]} handL={[-84, -232]} handR={[84, -232]} />
		<Person x={x + 150 * s} t={t} s={s * 0.95} mood="happy" look={[-0.2, -1]} shirt="#E94F64" cap="#FFD23F" handL={[-60, -112]} handR={[70, -114]} />
	</g>
);

/** Viên sao */
const Star: React.FC<{x: number; y: number; r: number; c: string}> = ({x, y, r, c}) => (
	<g>
		<circle cx={x} cy={y} r={r} fill={shade(c, -0.15)} stroke={INK} strokeWidth={r * 0.2} />
		<circle cx={x - r * 0.3} cy={y - r * 0.32} r={r * 0.26} fill="#FFF" opacity={0.6} />
	</g>
);

/** Mặt cắt quả pháo */
const Inside: React.FC<{x: number; y: number; r: number; arrange?: 'tron' | 'tim'}> = ({x, y, r, arrange = 'tron'}) => (
	<g>
		<circle cx={x} cy={y} r={r} fill="#B98550" stroke={INK} strokeWidth={r * 0.05} />
		<circle cx={x} cy={y} r={r * 0.88} fill="#F3DDB5" stroke={INK} strokeWidth={r * 0.03} />
		{arrange === 'tim' ? (
			<g>
				{Array.from({length: 30}, (_, i) => (
					<circle key={i} cx={x + (rnd(i) - 0.5) * r * 1.1} cy={y + (rnd(i + 40) - 0.5) * r * 1.1} r={r * 0.035} fill="#C9A56B" />
				))}
				{Array.from({length: 22}, (_, i) => {
					const h = heart(i / 22);
					return <Star key={i} x={x + h[0] * r * 0.62} y={y + h[1] * r * 0.62 - r * 0.03} r={r * 0.072} c={RED} />;
				})}
			</g>
		) : (
			<g>
				{[[0.73, 18], [0.48, 12]].map(([k, n], ring) =>
					Array.from({length: n}, (_, i) => {
						const a = (i / n) * Math.PI * 2 + ring * 0.25;
						return <Star key={`${ring}${i}`} x={x + Math.cos(a) * r * k} y={y + Math.sin(a) * r * k} r={r * 0.115} c={[RED, YEL, GREEN, BLUE][(i + ring) % 4]} />;
					}),
				)}
				<circle cx={x} cy={y} r={r * 0.31} fill="#2B2F3A" stroke={INK} strokeWidth={r * 0.03} />
				{Array.from({length: 26}, (_, i) => {
					const a = rnd(i) * Math.PI * 2;
					const q = Math.sqrt(rnd(i + 30)) * r * 0.26;
					return <circle key={i} cx={x + Math.cos(a) * q} cy={y + Math.sin(a) * q} r={r * 0.026} fill="#69718A" />;
				})}
			</g>
		)}
	</g>
);

const Shell: React.FC<{x: number; y: number; r: number; t: number; fuse?: boolean}> = ({x, y, r, t, fuse = true}) => (
	<g>
		{fuse ? (
			<g>
				<path d={`M ${x},${y + r * 0.95} q ${r * 0.1},${r * 0.3} ${-r * 0.12},${r * 0.6}`} fill="none" stroke={INK} strokeWidth={r * 0.1} strokeLinecap="round" />
				<path d={`M ${x},${y + r * 0.95} q ${r * 0.1},${r * 0.3} ${-r * 0.12},${r * 0.6}`} fill="none" stroke="#E8D9B8" strokeWidth={r * 0.045} strokeLinecap="round" />
				<circle cx={x - r * 0.12} cy={y + r * 1.55} r={r * 0.12 * (1 + 0.25 * Math.sin(t * 40))} fill="#FFD93B" />
			</g>
		) : null}
		<circle cx={x} cy={y} r={r} fill="#C8935A" stroke={INK} strokeWidth={r * 0.06} />
		<path d={`M ${x - r * 0.97},${y - r * 0.14} Q ${x},${y + r * 0.16} ${x + r * 0.97},${y - r * 0.14} L ${x + r * 0.96},${y + r * 0.2} Q ${x},${y + r * 0.5} ${x - r * 0.96},${y + r * 0.2} Z`} fill="#E0243E" stroke={INK} strokeWidth={r * 0.04} />
		<path d={`M ${x - r * 0.62},${y - r * 0.5} Q ${x - r * 0.4},${y - r * 0.76} ${x - r * 0.1},${y - r * 0.8}`} stroke="#FFF" strokeWidth={r * 0.08} strokeLinecap="round" fill="none" opacity={0.65} />
	</g>
);

const Flame: React.FC<{x: number; y: number; s: number; t: number; c: string; c2: string}> = ({x, y, s, t, c, c2}) => {
	const w = (k: number) => 10 * Math.sin(t * 9 + k);
	return (
		<g transform={`translate(${x},${y}) scale(${s})`} strokeLinejoin="round">
			<path d={`M -90,0 C -130,-70 ${-84 + w(0)},-130 ${-60 + w(1)},-190 C -40,-150 -30,-140 -20,-150 C -30,-210 ${10 + w(2)},-260 ${30 + w(3)},-300 C 40,-230 ${96 + w(4)},-200 ${88 + w(5)},-120 C 130,-70 110,0 60,14 Q 0,30 -90,0 Z`} fill={c} stroke={INK} strokeWidth={10} />
			<path d={`M -46,2 C -70,-50 ${-30 + w(2)},-84 ${-10 + w(1)},-130 C 10,-90 ${52 + w(5)},-70 46,-20 C 40,14 -20,24 -46,2 Z`} fill={c2} />
		</g>
	);
};

export const PhaoHoaArt: React.FC<ArtProps> = ({shot, tau, t, b, family, uid}) => {
	const e = (n: string) => tau - b(n);
	switch (shot) {
		case 'mo-dau':
			return (
				<g>
					<Night uid={uid} t={t} />
					<Burst x={330} y={560} r={250} e={e('do')} c={RED} c2="#FFB0B8" life={4} />
					<Burst x={770} y={500} r={240} e={e('xanh')} c={GREEN} c2={BLUE} life={4} seed={1} />
					<Burst x={540} y={790} r={225} e={e('vang')} c={YEL} c2="#FFFFFF" life={4} seed={2} />
					<Burst x={140} y={860} r={130} e={tau - 0.15} c="#C98BFF" life={1.8} />
					<Burst x={950} y={860} r={130} e={tau - 0.7} c="#FFB347" life={1.8} />
					<Family t={t} x={540} s={1.02} />
				</g>
			);
		case 'doan': {
			const k = e('nhuom');
			const paint = clamp01(k / 0.9);
			const sway = 40 * Math.sin(t * 5) * (k > 0 && k < 1.1 ? 1 : 0);
			const burn = k > 0.9;
			const tip: Pt = [640 + sway * 0.5, 700 + sway];
			return (
				<g>
					<Full uid={uid} a="#2A2556" b="#57407F" y0={100} y1={1240} />
					<rect x={-2000} y={G - 4} width={5200} height={3000} fill="#2E2440" stroke={INK} strokeWidth={8} />
					<rect x={560} y={G - 60} width={380} height={56} rx={20} fill="#7A5236" stroke={INK} strokeWidth={10} />
					<Flame x={750} y={G - 60} s={2} t={t} c="#FF7A2F" c2="#FFD93B" />
					<clipPath id={`${uid}p`}>
						<rect x={400} y={300} width={lerp(0, 300, paint)} height={1000} />
					</clipPath>
					<g clipPath={`url(#${uid}p)`}>
						<Flame x={750} y={G - 60} s={2} t={t} c="#4D9BFF" c2="#A6D0FF" />
					</g>
					<path d={`M 372,960 L ${tip[0] - 40},${tip[1] + 20}`} stroke={INK} strokeWidth={30} strokeLinecap="round" />
					<path d={`M 372,960 L ${tip[0] - 40},${tip[1] + 20}`} stroke="#E7B77A" strokeWidth={15} strokeLinecap="round" />
					<ellipse cx={tip[0] - 14} cy={tip[1] + 2} rx={46} ry={26} transform={`rotate(-38 ${tip[0] - 14} ${tip[1] + 2})`} fill={burn ? '#33333A' : '#4D9BFF'} stroke={INK} strokeWidth={9} />
					{burn ? <Flame x={tip[0] - 6} y={tip[1] + 6} s={0.42} t={t} c="#FF7A2F" c2="#FFD93B" /> : null}
					<Person x={270} y={G - 4} s={1.5} t={t} mood={burn ? 'wow' : 'happy'} look={[0.7, -0.5]} handR={[72, -188]} handL={[-74, -116]} />
					<g transform="translate(160,1130)">
						<path d="M -60,0 L 60,0 L 48,100 L -48,100 Z" fill="#8996A6" stroke={INK} strokeWidth={9} />
						<ellipse rx={60} ry={17} fill={BLUE} stroke={INK} strokeWidth={9} />
					</g>
					<Quest x={540} y={460} s={0.85} e={e('mau')} t={t} family={family} />
				</g>
			);
		}
		case 'bo-doi':
		case 'vien-sao': {
			const open = shot === 'vien-sao';
			const k = open ? 1 : easeInOut(clamp01(e('bo') / 0.5));
			const R = 300;
			const cx = 540;
			const cy = 830;
			const z = e('bo');
			return (
				<g>
					<Full uid={uid} a="#2A2556" b="#6A4B96" y0={200} y1={1500} />
					{open ? (
						<g>
							<Inside x={cx} y={cy} r={385} />
							<circle cx={cx + 281} cy={cy} r={70 + 5 * Math.sin(t * 8)} fill="none" stroke="#FFFFFF" strokeWidth={12} opacity={fade(e('vien'))} />
							<Pill x={770} y={455} text="VIÊN SAO" fs={52} family={family} e={e('vien')} bg="#FFD23F" />
							<path d={`M 800,505 L ${cx + 290},${cy - 74}`} stroke="#FFF" strokeWidth={10} strokeLinecap="round" opacity={fade(e('vien'))} />
							<circle cx={cx} cy={cy} r={136 + 5 * Math.sin(t * 8)} fill="none" stroke="#FF4D5E" strokeWidth={12} opacity={fade(e('thuoc'))} />
							<path d={`M 330,1225 L ${cx - 84},${cy + 108}`} stroke="#FF4D5E" strokeWidth={10} strokeLinecap="round" opacity={fade(e('thuoc'))} />
							<Pill x={320} y={1265} text="THUỐC NỔ" fs={52} family={family} e={e('thuoc')} bg="#F0314A" fg="#FFFFFF" />
						</g>
					) : (
						<g>
							{k > 0 ? <Inside x={cx} y={cy} r={R * 0.97} /> : null}
							{[-1, 1].map((d) => (
								<g key={d} transform={`translate(${d * 420 * k},${60 * k * k}) rotate(${d * 24 * k} ${cx} ${cy})`} opacity={1 - clamp01((k - 0.75) / 0.25)}>
									<clipPath id={`${uid}h${d}`}>
										<rect x={d < 0 ? -500 : cx} y={0} width={d < 0 ? cx + 500 : 1500} height={2200} />
									</clipPath>
									<g clipPath={`url(#${uid}h${d})`}>
										<Shell x={cx} y={cy} r={R} t={t} />
									</g>
								</g>
							))}
							{z > -0.12 && z < 0.2 ? <path d={`M ${cx},${cy - 480} L ${cx},${cy + 480}`} stroke="#FFFFFF" strokeWidth={26 * (1 - clamp01(z / 0.2))} strokeLinecap="round" /> : null}
							<Cross x={cx} y={cy} s={1.8} e={tau < b('bo') - 0.45 ? tau - 0.05 : -1} />
						</g>
					)}
				</g>
			);
		}
		case 'no-tung': {
			const z = e('no');
			const up = easeOut(clamp01((tau + 0.1) / Math.max(0.6, b('no'))));
			const y = lerp(1330, 760, up);
			const p = easeOut(clamp01(z / 0.8));
			return (
				<g>
					<Night uid={uid} t={t} />
					{z < 0 ? (
						<g>
							{Array.from({length: 12}, (_, i) => (
								<circle key={i} cx={540 + 12 * Math.sin(i * 2 + t * 20)} cy={y + 130 + i * 34} r={20 - i * 1.4} fill={i % 2 ? '#FFB347' : '#FFE9A8'} opacity={0.9 - i * 0.07} />
							))}
							<Shell x={540} y={y} r={92} t={t} fuse={false} />
						</g>
					) : (
						<g>
							{z < 0.25 ? <circle cx={540} cy={760} r={420 * (1 - z / 0.4)} fill="#FFFFFF" opacity={0.9} /> : null}
							{Array.from({length: 22}, (_, i) => {
								const a = (i / 22) * Math.PI * 2;
								const r = (i % 2 ? 400 : 260) * p;
								const c = [RED, YEL, GREEN, BLUE][i % 4];
								const x = 540 + Math.cos(a) * r;
								const yy = 760 + Math.sin(a) * r + 26 * z * z;
								return (
									<g key={i}>
										<path d={`M ${540 + Math.cos(a) * r * 0.35},${760 + Math.sin(a) * r * 0.35} L ${x},${yy}`} stroke={c} strokeWidth={15} strokeLinecap="round" opacity={0.55} />
										<circle cx={x} cy={yy} r={36 + 6 * Math.sin(t * 22 + i)} fill={c} opacity={0.4} />
										<Star x={x} y={yy} r={23} c={c} />
									</g>
								);
							})}
							<Boom x={540} y={760} text="BÙM!" fs={110} family={family} e={z > 0.9 ? 0 : z} />
						</g>
					)}
				</g>
			);
		}
		case 'kim-loai': {
			const list: [string, string, string, string, number, number][] = [
				['stronti', 'STRONTI', RED, '#FFC2C8', 300, 640],
				['bari', 'BARI', GREEN, '#CFFBE0', 780, 640],
				['natri', 'NATRI', YEL, '#FFF6C2', 300, 1110],
				['dong', 'ĐỒNG', BLUE, '#CBE2FF', 780, 1110],
			];
			return (
				<g>
					<Full uid={uid} a="#171A40" b="#3A3270" y0={200} y1={1400} />
					{list.map(([id, name, c, c2, x, y]) => {
						const z = e(id);
						const on = z > 0;
						return (
							<g key={id}>
								<rect x={x - 215} y={y - 275} width={430} height={430} rx={46} fill={on ? c : '#2A2D5E'} fillOpacity={on ? 0.22 : 1} stroke={on ? c : '#4A4E86'} strokeWidth={9} />
								{on ? (
									<g opacity={fade(z, 0.15)}>
										<circle cx={x} cy={y - 60} r={170 + 10 * Math.sin(t * 14)} fill={c} opacity={0.22} />
										<Flame x={x} y={y + 30} s={0.86 * pop(z, 0.35)} t={t + x} c={c} c2={c2} />
									</g>
								) : null}
								<Star x={x} y={y + 18} r={46} c={on ? c : '#8C90B8'} />
								{on ? <Pill x={x} y={y + 112} text={name} fs={50} family={family} e={z} bg={c} fg={INK} /> : <Txt x={x} y={y - 110} fs={110} family={family} fill="#6A6EA8">?</Txt>}
							</g>
						);
					})}
				</g>
			);
		}
		case 'nhay-bac':
		case 'nha-sang': {
			const fall = shot === 'nha-sang';
			const cols: [number, number, string][] = [[230, 270, RED], [540, 385, GREEN], [850, 500, BLUE]];
			const low = 1180;
			const z = fall ? e('roi') : e('nhay');
			return (
				<g>
					<Full uid={uid} a="#171A40" b={fall ? '#2D2860' : '#5A2F5E'} y0={200} y1={1400} />
					{!fall ? [120, 330, 540, 750, 960].map((x, i) => <Flame key={x} x={x} y={1305} s={0.4} t={t + i} c="#FF7A2F" c2="#FFD93B" />) : null}
					{cols.map(([x, h, c], i) => {
						const p = fall ? easeInOut(clamp01((z - i * 0.16) / 0.32)) : 0;
						const u = fall ? 1 - p * p : easeOut(clamp01((z - i * 0.12) / 0.4));
						const y = low - 46 - h * u - (fall ? 0 : 50 * Math.sin(Math.PI * clamp01((z - i * 0.12) / 0.55)));
						const w = fall ? e('roi') - i * 0.16 - 0.3 : 0;
						const g = e('nha') > -0.3 ? 1 : 0.9;
						return (
							<g key={x}>
								<rect x={x - 125} y={low - h - 2} width={250} height={26} rx={13} fill="#8E92C8" stroke={INK} strokeWidth={8} opacity={0.95} />
								<rect x={x - 125} y={low} width={250} height={34} rx={14} fill="#C9CCF0" stroke={INK} strokeWidth={9} />
								<path d={`M ${x - 96},${low - 14} L ${x - 96},${low - h + 34} m -15,18 l 15,-18 l 15,18`} fill="none" stroke="#8E92C8" strokeWidth={7} strokeDasharray={fall ? undefined : '14 12'} strokeLinecap="round" strokeLinejoin="round" />
								<El x={x} y={y} r={44} t={t} seed={i} mood={!fall && z < 0 ? 'kho' : fall && p > 0 && p < 1 ? 'hoang' : 'vui'} />
								{w > 0 ? (
									<g opacity={g}>
										<circle cx={x} cy={low - h * 0.45} r={110 * pop(w, 0.3)} fill={c} opacity={0.28} />
										{[0, 1, 2].map((j) => {
											const q = cyc(w * 0.8 + j / 3);
											const yy = low - 110 - q * (h - 40);
											return <path key={j} d={`M ${x - 62},${yy} q 16,-30 31,0 t 31,0 t 31,0 t 31,0`} fill="none" stroke={c} strokeWidth={17} strokeLinecap="round" opacity={Math.sin(Math.PI * q)} />;
										})}
										<circle cx={x} cy={low + 92} r={34 * pop(w, 0.3)} fill={c} stroke={INK} strokeWidth={8} />
									</g>
								) : null}
							</g>
						);
					})}
				</g>
			);
		}
		case 'xanh-duong': {
			const hot = clamp01((tau - b('nong') + 0.2) / 0.7);
			const bad = clamp01((tau - b('hong') + 0.1) / 0.7);
			const mix = (a: string, c: string, k: number) => {
				const n = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
				return `#${[0, 1, 2].map((i) => Math.round(lerp(n(a, i), n(c, i), k)).toString(16).padStart(2, '0')).join('')}`;
			};
			const c = mix(BLUE, '#C9CCD6', bad);
			return (
				<g>
					<Night uid={uid} t={t} />
					<Burst x={440} y={790} r={330} e={tau + 0.35} c={c} c2={mix('#A6D0FF', '#E4E5EA', bad)} hold />
					<Thermo x={920} y={1080} h={520} k={lerp(0.35, 0.96, hot) + (hot >= 1 ? 0.015 * Math.sin(t * 30) : 0)} s={1} />
					{hot > 0.8 ? [-1, 1].map((d) => <path key={d} d={`M ${920 + d * 62},${560} l ${d * 34},-20 M ${920 + d * 66},${620} l ${d * 40},0`} stroke="#FF4D5E" strokeWidth={12} strokeLinecap="round" />) : null}
					<Cross x={440} y={790} s={1.7} e={e('nhat')} />
				</g>
			);
		}
		case 'trai-tim': {
			const k = easeInOut(clamp01((tau - b('thanh') + 0.1) / 0.5));
			const z = e('thanh') - 0.75;
			const r = lerp(330, 170, k);
			const y = lerp(820, 1170, k);
			return (
				<g>
					<Night uid={uid} t={t} ground={false} city={false} />
					<Burst x={540} y={640} r={300} e={z} c={RED} shape="tim" hold />
					{k >= 1 && z < 0.1 ? <circle cx={540} cy={lerp(990, 640, clamp01((z + 0.65) / 0.65))} r={20} fill="#FFE9A8" stroke="#FFB347" strokeWidth={8} /> : null}
					{tau < b('xep') - 0.15 ? (
						<g>
							<Burst x={540} y={800} r={320} e={tau + 0.3} c={RED} shape="tim" hold />
							<Txt x={540} y={790} fs={200} family={family} fill="#FFD23F" s={pop(tau - 0.2)}>
								?
							</Txt>
						</g>
					) : (
						<g transform={`translate(540,${y}) scale(${pop(tau - b('xep') + 0.15, 0.3)}) translate(-540,${-y})`}>
							<Inside x={540} y={y} r={r} arrange="tim" />
						</g>
					)}
				</g>
			);
		}
		case 'an-toan': {
			const no = e('dung');
			return (
				<g>
					<Night uid={uid} t={t} />
					{no < 0 ? (
						<g>
							<Burst x={330} y={560} r={210} e={cyc(tau / 2.2) * 2.2} c={YEL} c2={RED} />
							<Burst x={760} y={500} r={190} e={cyc(tau / 2.2 + 0.5) * 2.2} c={GREEN} c2="#FFFFFF" seed={1} />
							{[560, 680, 800].map((x) => (
								<g key={x}>
									<rect x={x - 34} y={G - 170} width={68} height={168} rx={10} fill="#56637F" stroke={INK} strokeWidth={9} />
									<rect x={x - 42} y={G - 184} width={84} height={26} rx={9} fill="#8996A6" stroke={INK} strokeWidth={8} />
								</g>
							))}
							<rect x={510} y={G - 70} width={340} height={30} fill="#FFD23F" stroke={INK} strokeWidth={8} />
							<Person x={290} t={t} s={1.15} helmet shirt="#2F7FD1" mood="happy" look={[0.3, -0.8]} handR={[84, -226]} handL={[-74, -116]} />
							<Tick x={290} y={720} s={1.2} e={e('phep')} />
						</g>
					) : (
						<g>
							<rect x={620} y={G - 74} width={280} height={70} rx={10} fill="#8A5A3C" stroke={INK} strokeWidth={9} />
							<Shell x={760} y={G - 150} r={76} t={t} fuse={false} />
							<path d={`M 760,${G - 226} q 30,-40 4,-76`} fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" />
							{[0, 1, 2, 3].map((i) => {
								const p = cyc(t * 1.1 + i / 4);
								return <circle key={i} cx={764 + 20 * Math.sin(p * 6 + i)} cy={G - 310 - p * 130} r={14 + p * 26} fill="#8C90A8" opacity={0.6 * (1 - p)} />;
							})}
							<Person x={400} t={t} s={1.5} mood="scared" look={[0.7, -0.1]} handR={[84, -216]} handL={[-84, -216]} />
							<Cross x={760} y={G - 150} s={2.1} e={no - 0.15} />
							<Pill x={540} y={1290} text="NGUY HIỂM & BỊ PHẠT" fs={46} family={family} e={e('dot')} bg="#F0314A" fg="#FFFFFF" />
							{no < 0.5 ? <Bolt pts={[[760, G - 320], [800, G - 400]]} t={t} w={5} amp={14} /> : null}
						</g>
					)}
				</g>
			);
		}
		default: {
			const q = e('do');
			return (
				<g>
					<Night uid={uid} t={t} ground={false} city={false} />
					<Burst x={540} y={640} r={270} e={tau + 0.1} c="#B56BFF" c2="#E3C6FF" hold />
					<Quest x={540} y={640} s={1.0} e={q} t={t} family={family} />
					{[[RED, 'STRONTI'], [GREEN, 'BARI'], [YEL, 'NATRI'], [BLUE, 'ĐỒNG']].map(([c, n], i) => (
						<g key={n} transform={`translate(${174 + i * 244},990) scale(${pop(tau - 0.5 - i * 0.12)})`}>
							<Star x={0} y={0} r={54} c={c} />
							<Txt x={0} y={88} fs={38} family={family} fill={c}>
								{n}
							</Txt>
						</g>
					))}
				</g>
			);
		}
	}
};
