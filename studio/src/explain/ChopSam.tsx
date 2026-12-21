// Tập "Vì sao thấy chớp trước, nghe sấm sau?"
import React from 'react';
import {clamp01, easeInOut, easeOut, lerp, rnd} from '../cartoon/draw';
import type {ArtProps} from './ChimDien';
import {Boom, Cross, cyc, DarkCloud, fade, Full, Pill, pop, Quest, Storm, Thermo, Tick, Txt, Waves} from './Kit';
import {Bolt, G, INK, Person} from './World';

const PUR = '#B79CFF';

/** Nhân vật Chớp (tia sét vàng có chân) */
const Chop: React.FC<{x: number; y: number; s: number; t: number; run?: number; lean?: number}> = ({x, y, s, t, run = 0, lean = 0}) => {
	const st = Math.sin(t * 30) * run;
	return (
		<g transform={`translate(${x},${y}) scale(${s}) rotate(${lean})`} strokeLinejoin="round" strokeLinecap="round">
			<path d={`M -14,-40 L ${-18 - 34 * st},-4 l 18,0 M 16,-40 L ${20 + 34 * st},-4 l 18,0`} stroke={INK} strokeWidth={13} fill="none" />
			<path d="M 34,-236 L -62,-120 L -14,-114 L -46,-30 L 66,-142 L 18,-150 L 78,-236 Z" fill="#FFD93B" stroke={INK} strokeWidth={10} />
			<path d="M 30,-222 L -34,-136" stroke="#FFF" strokeWidth={8} opacity={0.7} />
			{[4, 34].map((ex) => (
				<g key={ex}>
					<ellipse cx={ex} cy={-178} rx={11} ry={13} fill="#FFF" stroke={INK} strokeWidth={5} />
					<circle cx={ex + 4} cy={-177} r={5} fill={INK} />
				</g>
			))}
			<path d="M 2,-156 Q 18,-142 34,-158" stroke={INK} strokeWidth={6} fill="none" />
		</g>
	);
};

/** Nhân vật Sấm (đám mây tím ì ạch) */
const Sam: React.FC<{x: number; y: number; s: number; t: number; run?: number; tired?: boolean}> = ({x, y, s, t, run = 0, tired}) => {
	const st = Math.sin(t * 9) * run;
	const b = Math.abs(Math.sin(t * 9)) * 10 * run;
	return (
		<g transform={`translate(${x},${y}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
			<path d={`M -34,-50 L ${-38 - 26 * st},-4 l 20,0 M 34,-50 L ${38 + 26 * st},-4 l 20,0`} stroke={INK} strokeWidth={15} fill="none" />
			<g transform={`translate(0,${-b})`}>
				<path d="M -84,-44 C -130,-48 -128,-118 -82,-122 C -78,-180 -16,-200 10,-164 C 44,-196 104,-168 94,-118 C 134,-108 126,-46 84,-44 Z" fill={PUR} stroke={INK} strokeWidth={10} />
				<path d="M -84,-48 C -104,-50 -114,-66 -112,-82 C -80,-58 60,-56 112,-84 C 116,-62 104,-48 84,-48 Z" fill="#9478E0" />
				{[-6, 42].map((ex) => (
					<g key={ex}>
						<ellipse cx={ex} cy={-112} rx={14} ry={16} fill="#FFF" stroke={INK} strokeWidth={5} />
						<circle cx={ex + 5} cy={-110} r={6} fill={INK} />
					</g>
				))}
				{tired ? <ellipse cx={20} cy={-76} rx={15} ry={12} fill="#7C2A2A" stroke={INK} strokeWidth={6} /> : <path d="M 0,-82 Q 20,-64 42,-84" stroke={INK} strokeWidth={7} fill="none" />}
				{tired ? <path d={`M -100,${-160 + ((t * 40) % 40)} q -12,18 0,23 q 12,-5 0,-23 Z`} fill="#6CC6F5" stroke={INK} strokeWidth={5} /> : null}
			</g>
		</g>
	);
};

const House: React.FC<{x: number; s: number; door?: number}> = ({x, s, door = 0}) => (
	<g transform={`translate(${x},${G - 4}) scale(${s})`} strokeLinejoin="round">
		<rect x={-190} y={-280} width={380} height={280} fill="#FBE7C6" stroke={INK} strokeWidth={9} />
		<path d="M -230,-270 L 0,-430 L 230,-270 Z" fill="#C9614A" stroke={INK} strokeWidth={10} />
		<rect x={-150} y={-210} width={110} height={100} rx={8} fill="#FFE9A8" stroke={INK} strokeWidth={8} />
		<path d="M -95,-210 L -95,-110 M -150,-160 L -40,-160" stroke={INK} strokeWidth={7} />
		<rect x={30} y={-200} width={116} height={200} fill="#5A4034" stroke={INK} strokeWidth={8} />
		<rect x={30} y={-200} width={lerp(22, 116, door)} height={200} fill="#B9743F" stroke={INK} strokeWidth={8} />
		{door > 0.6 ? <circle cx={126} cy={-96} r={8} fill="#FFD23F" stroke={INK} strokeWidth={4} /> : null}
	</g>
);

export const Watch: React.FC<{x: number; y: number; r: number; k: number; label: string; family: string}> = ({x, y, r, k, label, family}) => {
	const a = -90 + 360 * Math.min(0.9999, k);
	const P = (d: number, q: number) => `${Math.cos((d * Math.PI) / 180) * q},${Math.sin((d * Math.PI) / 180) * q}`;
	return (
		<g transform={`translate(${x},${y})`}>
			<rect x={-r * 0.16} y={-r * 1.36} width={r * 0.32} height={r * 0.32} rx={r * 0.06} fill="#8996A6" stroke={INK} strokeWidth={r * 0.07} />
			<circle r={r} fill="#FFFFFF" stroke={INK} strokeWidth={r * 0.1} />
			{k > 0 ? <path d={`M 0,0 L ${P(-90, r * 0.86)} A ${r * 0.86},${r * 0.86} 0 ${k > 0.5 ? 1 : 0} 1 ${P(a, r * 0.86)} Z`} fill="#FFD23F" /> : null}
			{Array.from({length: 12}, (_, i) => (
				<path key={i} d={`M ${P(i * 30, r * 0.74)} L ${P(i * 30, r * 0.86)}`} stroke={INK} strokeWidth={r * 0.05} />
			))}
			<text textAnchor="middle" dominantBaseline="central" y={r * 0.05} fontFamily={family} fontWeight={900} fontSize={r * (label.length > 2 ? 0.6 : 0.95)} fill={INK}>
				{label}
			</text>
		</g>
	);
};

export const Card: React.FC<{x: number; y: number; w: number; h: number; s: number; text: string; fs: number; family: string}> = ({x, y, w, h, s, text, fs, family}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={52} fill="#FFFFFF" stroke={INK} strokeWidth={12} />
		<text y={6} textAnchor="middle" dominantBaseline="central" fontFamily={family} fontWeight={900} fontSize={fs} fill={INK}>
			{text}
		</text>
	</g>
);

export const ChopSamArt: React.FC<ArtProps> = ({shot, tau, t, b, family, uid}) => {
	const e = (n: string) => tau - b(n);
	const fl = (z: number, d = 0.4) => (z > 0 ? Math.max(0, 1 - z / d) : 0);
	switch (shot) {
		case 'mo-dau': {
			const z = e('loe');
			const s = e('sam');
			return (
				<g>
					<Storm uid={uid} t={t} flash={fl(z, 0.5)} rain={0.7} />
					{z > 0 && z < 0.7 ? (
						<g opacity={1 - clamp01((z - 0.4) / 0.3)}>
							<Bolt pts={[[800, 420], [740, 600], [860, 760], [790, 980], [820, G]]} t={t} w={15} amp={34} />
							<Bolt pts={[[860, 760], [980, 900]]} t={t} w={7} amp={22} seed={3} />
						</g>
					) : null}
					{(['mot', 'hai', 'ba'] as const).map((n, i) =>
						e(n) > 0 && s < 0 ? (
							<Txt key={n} x={300 + i * 240} y={600} fs={240} family={family} fill={['#FFFFFF', '#FFE08A', '#FFD23F'][i]} s={pop(e(n), 0.25)} rot={(i - 1) * 7}>
								{i + 1}
							</Txt>
						) : null,
					)}
					<Waves x={880} y={560} e={s} t={t} r0={80} r1={1000} n={5} a0={90} a1={270} color={PUR} w={22} />
					<Boom x={600} y={580} text="ẦM ẦM!" fs={112} family={family} e={s} />
					<Person x={300} t={t} s={1.5} mood={s > 0 ? 'scared' : z > 0 ? 'wow' : 'ok'} look={[0.8, -0.6]} handL={s > 0 ? [-64, -244] : [-72, -114]} handR={s > 0 ? [64, -244] : [72, -114]} />
				</g>
			);
		}
		case 'doan': {
			const k = e('sam');
			return (
				<g>
					<Storm uid={uid} t={t} rain={0.3} />
					<Person x={200} t={t} s={1.25} mood="think" look={[0.7, -0.2]} handR={[44, -206]} />
					<Chop x={560} y={G - 4} s={1.35} t={t} />
					<Sam x={860} y={G - 4 - (k > 0 ? 70 * Math.abs(Math.sin(k * 7)) * Math.max(0, 1 - k) : 0)} s={1.3} t={t} />
					<Pill x={575} y={830} text="1" fs={76} family={family} e={tau - 0.15} bg="#FFD23F" />
					<Pill x={870} y={900} text="2" fs={76} family={family} e={k} bg={PUR} />
					<Quest x={710} y={600} s={0.8} e={k - 0.2} t={t} family={family} />
				</g>
			);
		}
		case 'sai': {
			const z = e('cung');
			const m = easeOut(z / 0.4);
			return (
				<g>
					<Storm uid={uid} t={t} flash={fl(z, 0.45)} rain={0.4} />
					{z < 0 ? (
						<g>
							<Chop x={400} y={G - 4} s={1.35} t={t} />
							<Sam x={700} y={G - 4} s={1.3} t={t} />
							<Cross x={550} y={1000} s={2.1} e={tau - 0.05} />
						</g>
					) : (
						<g>
							<Bolt pts={[[560, 330], [490, 480], [590, 620], [540, 760]]} t={t} w={17} amp={36} />
							<Waves x={540} y={770} e={z} t={t} r0={60} r1={620} n={4} a0={-180} a1={181} color={PUR} w={20} />
							{Array.from({length: 14}, (_, i) => {
								const a = (i / 14) * Math.PI * 2 + 0.1;
								const r0 = 150 + 20 * Math.sin(t * 10);
								const r1 = r0 + 220 * pop(z, 0.3);
								return <line key={i} x1={540 + Math.cos(a) * r0} y1={770 + Math.sin(a) * r0} x2={540 + Math.cos(a) * r1} y2={770 + Math.sin(a) * r1} stroke="#FFE14D" strokeWidth={15} strokeLinecap="round" opacity={0.85} />;
							})}
							<circle cx={540} cy={770} r={110 + 10 * Math.sin(t * 30)} fill="#FFF6C2" opacity={0.85} />
							<Chop x={lerp(540, 270, m)} y={lerp(900, G - 4, m)} s={1.35 * pop(z, 0.35)} t={t} lean={-8} />
							<Sam x={lerp(540, 800, m)} y={lerp(900, G - 4, m)} s={1.3 * pop(z, 0.35)} t={t} />
						</g>
					)}
				</g>
			);
		}
		case 'nung-nong':
		case 'gian-no': {
			const ex = shot === 'gian-no';
			const n = e('nam');
			const z = ex ? e('phinh') : -1;
			const w = ex ? lerp(150, 330, pop(z, 0.22)) : 150 + 6 * Math.sin(t * 20);
			const sam = e('sam');
			const cx = ex ? 540 : 360;
			return (
				<g>
					<Full uid={uid} a="#1F2842" b="#3C4A6B" y0={200} y1={1500} />
					{[[w + 90, 0.18], [w + 40, 0.3], [w, 0.95]].map(([k, o], i) => (
						<rect key={i} x={cx - k} y={-1500} width={k * 2} height={5500} rx={40} fill={i === 2 ? '#FF7A2F' : '#FF4D2E'} opacity={o} />
					))}
					<rect x={cx - w * 0.62} y={-1500} width={w * 1.24} height={5500} fill="#FFB347" />
					{z < 0.6 ? <Bolt pts={[[cx + 20, 200], [cx - 40, 480], [cx + 46, 760], [cx - 30, 1040], [cx + 20, 1700]]} t={t} w={30} amp={40} /> : null}
					{Array.from({length: 26}, (_, i) => {
						const side = i % 2 ? 1 : -1;
						const y = 320 + ((i * 89) % 1120);
						const base = w + 60 + rnd(i) * 180;
						const jit = ex ? 8 : 14;
						return <circle key={i} cx={cx + side * (base + (z > 0 ? 60 * easeOut(z / 0.4) : 0)) + jit * Math.sin(t * 14 + i)} cy={y + jit * Math.cos(t * 13 + i * 2)} r={15} fill="#9AD3F5" stroke={INK} strokeWidth={5} />;
					})}
					{Array.from({length: 12}, (_, i) => (
						<circle key={i} cx={cx + (rnd(i) - 0.5) * w * 1.5 + 12 * Math.sin(t * 34 + i)} cy={330 + ((i * 131) % 1080) + 12 * Math.cos(t * 31 + i)} r={17} fill="#FF4D5E" stroke={INK} strokeWidth={5} />
					))}
					{ex ? (
						<g>
							<Waves x={540} y={800} e={z} t={t} r0={300} r1={900} n={4} a0={-60} a1={60} color="#FFFFFF" w={26} />
							<Waves x={540} y={800} e={z} t={t} r0={300} r1={900} n={4} a0={120} a1={240} color="#FFFFFF" w={26} />
							{z < 0
								? [-1, 1].map((d) => <path key={d} d={`M ${540 + d * 190},800 l ${d * 110},0 m ${-d * 36},-36 l ${d * 36},36 l ${-d * 36},36`} fill="none" stroke="#FFFFFF" strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" opacity={fade(tau - 0.3) * (0.6 + 0.4 * Math.sin(t * 10))} />)
								: null}
							<Boom x={540} y={640} text="ĐÙNG!" fs={128} family={family} e={z > 0.02 && sam < 0 ? z : 0} />
							{sam > 0 ? <Sam x={540} y={1010} s={2.5 * pop(sam, 0.35)} t={t} /> : null}
						</g>
					) : (
						<g>
							<g transform="translate(830,1010)">
								{Array.from({length: 12}, (_, i) => (
									<path key={i} d="M 0,-150 L 0,-186" transform={`rotate(${i * 30 + t * 12})`} stroke="#FFD23F" strokeWidth={17} strokeLinecap="round" />
								))}
								<circle r={126} fill="#FFD23F" stroke={INK} strokeWidth={11} />
								{[-38, 38].map((x) => (
									<ellipse key={x} cx={x} cy={-12} rx={15} ry={n > 0 ? 22 : 16} fill={n > 0 ? '#FFF' : INK} stroke={INK} strokeWidth={7} />
								))}
								{n > 0 ? [-38, 38].map((x) => <circle key={x} cx={x - 5} cy={-12} r={7} fill={INK} />) : null}
								{n > 0 ? <ellipse cx={0} cy={48} rx={17} ry={21} fill="#7C2A2A" stroke={INK} strokeWidth={7} /> : <path d="M -32,36 Q 0,66 32,36" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />}
								{n > 0 ? <path d={`M 96,${-100 + ((t * 60) % 50)} q -18,28 0,36 q 18,-8 0,-36 Z`} fill="#6CC6F5" stroke={INK} strokeWidth={6} /> : null}
							</g>
							<Thermo x={830} y={720} h={330} k={lerp(0.2, 0.97, easeInOut(clamp01((tau - b('nong') + 0.2) / 0.9)))} s={0.9} />
							<Boom x={800} y={1290} text="× 5" fs={96} family={family} e={n} rot={4} />
						</g>
					)}
				</g>
			);
		}
		case 'chay-dua':
		case 'thang': {
			const go = shot === 'thang';
			const X0 = 235;
			const X1 = 830;
			const a = go ? easeInOut(clamp01((e('toi') + 0.1) / 0.28)) : 0;
			const start = b('con');
			const end = b('mot') + 0.7;
			const k = go ? clamp01((tau - start) / Math.max(1, end - start)) : 0;
			const sec = go ? clamp01((tau - b('ba') + 0.1) / Math.max(0.6, end - b('ba'))) * 3 : 0;
			const lane1 = 830;
			const lane2 = 1150;
			return (
				<g>
					<Storm uid={uid} t={t} bottom={640} rain={0} />
					<rect x={-2000} y={580} width={5200} height={3600} fill="#57A06B" />
					<rect x={-2000} y={580} width={5200} height={24} fill="#6FC085" stroke={INK} strokeWidth={6} />
					{[lane1, lane2].map((y) => (
						<g key={y}>
							<rect x={-2000} y={y - 50} width={5200} height={110} fill="#C96A4A" stroke={INK} strokeWidth={8} />
							<path d={`M -900,${y + 5} L 2400,${y + 5}`} stroke="#FFF" strokeWidth={6} strokeDasharray="44 34" opacity={0.7} />
						</g>
					))}
					<rect x={112} y={600} width={22} height={660} fill="#FFF" stroke={INK} strokeWidth={6} />
					<Bolt pts={[[40, 330], [90, 440], [30, 540], [70, 600]]} t={t} w={9} amp={20} o={Math.sin(t * 5) > -0.3 ? 1 : 0} />
					{Array.from({length: 16}, (_, i) => [0, 1].map((c) => <rect key={`${i}${c}`} x={906 + c * 24} y={600 + i * 41} width={24} height={41} fill={(i + c) % 2 ? '#FFF' : '#22303F'} />))}
					<rect x={906} y={600} width={48} height={656} fill="none" stroke={INK} strokeWidth={7} />
					<Person x={1000} y={1010} t={t} s={0.78} mood={a >= 1 ? 'happy' : 'ok'} look={[-0.8, 0]} handL={[-72, -112]} handR={a >= 1 ? [70, -232] : [72, -112]} />
					{go && a > 0 && a < 1 ? Array.from({length: 5}, (_, i) => <path key={i} d={`M ${lerp(X0, X1, a) - 80},${lane1 - 190 + i * 40} l ${-260 * a},0`} stroke="#FFF6C2" strokeWidth={12} strokeLinecap="round" opacity={0.85} />) : null}
					<Chop x={lerp(X0, X1, a)} y={lane1} s={1.12} t={t} run={go && a < 1 && a > 0 ? 1 : 0} lean={a > 0 && a < 1 ? 16 : go ? 0 : 8} />
					<Sam x={lerp(X0, X1 - 60, k)} y={lane2} s={1.02} t={t} run={k > 0 && k < 1 ? 1 : 0} tired={go && k > 0.1} />
					{go ? (
						<g>
							{e('tuc') > 0 ? <Pill x={560} y={730} text="TỨC THÌ!" fs={56} family={family} e={e('tuc')} bg="#FFD23F" /> : null}
							{e('ba') > 0 ? <Watch x={540} y={475} r={104} k={sec / 3} label={String(Math.max(1, Math.ceil(sec)))} family={family} /> : null}
							<path d="M 135,1292 L 900,1292 M 135,1268 l 0,48 M 900,1268 l 0,48" stroke="#FFF" strokeWidth={10} strokeLinecap="round" opacity={fade(e('mot') + 0.35)} />
							<Pill x={518} y={1292} text="1 KM" fs={50} family={family} e={e('mot') + 0.35} bg="#FFFFFF" />
						</g>
					) : (
						<Boom x={540} y={470} text="SẴN SÀNG?" fs={78} family={family} e={e('dua')} />
					)}
				</g>
			);
		}
		case 'cach-do': {
			const A = e('thay');
			const B2 = e('nghe');
			const C = e('chia');
			const run = A > 0 ? (B2 > 0 ? b('nghe') - b('thay') : A) : 0;
			const row = (y: number, on: number, icon: React.ReactNode, txt: string, bg: string) => (
				<g transform={`translate(540,${y}) scale(${pop(on)})`}>
					<rect x={-440} y={-88} width={880} height={176} rx={44} fill="#FFFFFF" stroke={INK} strokeWidth={11} />
					<circle cx={-340} cy={0} r={66} fill={bg} stroke={INK} strokeWidth={9} />
					<g transform="translate(-340,0)">{icon}</g>
					<text x={-250} y={4} dominantBaseline="central" fontFamily={family} fontWeight={900} fontSize={66} fill={INK}>
						{txt}
					</text>
				</g>
			);
			return (
				<g>
					<Full uid={uid} a="#9AD3F5" b="#DDF1FB" y0={0} y1={1500} />
					{row(430, A, <path d="M 12,-48 L -28,10 L -2,10 L -14,48 L 30,-8 L 4,-8 Z" fill="#FFF" stroke={INK} strokeWidth={7} strokeLinejoin="round" />, 'THẤY CHỚP: ĐẾM', '#FFD23F')}
					{row(650, B2, <path d="M -34,-14 L -12,-14 L 12,-36 L 12,36 L -12,14 L -34,14 Z M 26,-18 Q 40,0 26,18" fill="#FFF" stroke={INK} strokeWidth={7} strokeLinejoin="round" />, 'NGHE SẤM: DỪNG', PUR)}
					{A > 0 && C < 0 ? <Watch x={330} y={1060} r={150} k={cyc(run / 3)} label={String(Math.max(1, Math.ceil(run)))} family={family} /> : null}
					{A < 0 ? <Quest x={540} y={620} s={1.1} e={tau - 0.1} t={t} family={family} /> : null}
					<Person x={C > 0 ? 870 : A > 0 ? 760 : 540} y={1330} t={t} s={C > 0 ? 1.05 : 1.4} mood={C > 0 ? 'happy' : 'think'} look={[-0.3, -0.6]} handR={[60, -236]} handL={C > 0 ? [-84, -220] : [-40, -206]} />
					{C > 0 ? (
						<g transform={`translate(400,1060) scale(${pop(C)})`}>
							<rect x={-320} y={-150} width={640} height={300} rx={50} fill="#FFD23F" stroke={INK} strokeWidth={13} />
							<text y={-56} textAnchor="middle" dominantBaseline="central" fontFamily={family} fontWeight={900} fontSize={84} fill={INK}>
								SỐ GIÂY ÷ 3
							</text>
							<text y={62} textAnchor="middle" dominantBaseline="central" fontFamily={family} fontWeight={900} fontSize={84} fill="#E0243E">
								= SỐ KM
							</text>
						</g>
					) : null}
				</g>
			);
		}
		case 'vi-du': {
			const k = e('hai');
			const c = e('cach');
			const z = cyc(t * 0.45);
			const X0 = 190;
			const X1 = 890;
			const w = (X1 - X0) * easeOut(clamp01(c / 0.5));
			return (
				<g>
					<Storm uid={uid} t={t} rain={0.3} />
					<DarkCloud x={880} y={760} s={0.95} c="#39435C" d="#2C354B" />
					{z < 0.5 ? <Bolt pts={[[900, 810], [860, 930], [930, 1060], [890, G]]} t={t} w={12} amp={24} /> : null}
					<Person x={X0} t={t} s={1.15} mood="happy" look={[0.8, -0.3]} handR={[84, -190]} />
					{c > 0 ? (
						<g>
							<rect x={X0} y={G + 48} width={w} height={54} rx={12} fill="#FFF6D6" stroke={INK} strokeWidth={9} />
							{[0, 1, 2].map((i) => {
								const x = X0 + ((X1 - X0) * i) / 2;
								return x <= X0 + w + 2 ? <path key={i} d={`M ${x},${G + 48} l 0,36`} stroke={INK} strokeWidth={9} /> : null;
							})}
							<Pill x={540} y={G - 52} text="1 KM" fs={46} family={family} e={k + 0.25} bg="#FFD23F" />
							<Pill x={830} y={G - 52} text="2 KM" fs={46} family={family} e={k} bg="#FFD23F" />
						</g>
					) : null}
					<Card x={540} y={520} w={620} h={210} s={pop(tau - 0.15)} text={k > 0 ? '6 ÷ 3 = 2' : c > 0 ? '6 ÷ 3 = …' : '6 GIÂY'} fs={108} family={family} />
				</g>
			);
		}
		case 'dung-yen-tam': {
			const n = e('nghe');
			const r = lerp(0, 900, easeOut(clamp01(n / 0.9)));
			const scared = n > 0.5;
			return (
				<g>
					<Storm uid={uid} t={t} rain={1} flash={Math.sin(t * 2.6) > 0.97 ? 0.7 : 0} />
					<circle cx={880} cy={760} r={r} fill="#F0314A" opacity={0.26} />
					<circle cx={880} cy={760} r={r} fill="none" stroke="#F0314A" strokeWidth={16} strokeDasharray="50 30" strokeDashoffset={-t * 60} opacity={n > 0 ? 1 : 0} />
					<DarkCloud x={880} y={560} s={1.1} c="#39435C" d="#2C354B" />
					<Bolt pts={[[900, 620], [850, 780], [930, 940], [890, G]]} t={t} w={12} amp={26} o={Math.sin(t * 6) > -0.2 ? 1 : 0.15} />
					<Waves x={880} y={720} e={n} t={t} r0={90} r1={760} n={4} a0={110} a1={250} color={PUR} w={20} />
					<Person x={300} t={t} s={1.5} mood={scared ? 'scared' : 'happy'} look={[0.8, -0.4]} handL={scared ? [-80, -216] : [-74, -116]} handR={scared ? [80, -216] : [74, -116]} />
					{e('tam') > 0 ? (
						<g transform={`translate(300,560) scale(${pop(e('tam')) * (1 + 0.05 * Math.sin(t * 10))})`}>
							<path d="M 0,-96 L 106,86 L -106,86 Z" fill="#FFD23F" stroke={INK} strokeWidth={15} strokeLinejoin="round" />
							<path d="M 0,-34 L 0,28" stroke={INK} strokeWidth={21} strokeLinecap="round" />
							<circle cy={60} r={12} fill={INK} />
						</g>
					) : null}
				</g>
			);
		}
		case 'vao-nha': {
			const w = e('doi');
			const k = clamp01((tau - 0.1) / 1.0);
			const x = lerp(120, 727, easeInOut(k));
			const calm = fade(e('roi'), 0.6);
			const m = clamp01(e('ba') / Math.max(0.8, b('roi') - b('ba')));
			return (
				<g>
					<g opacity={1 - calm}>
						<Storm uid={uid} t={t} rain={1} flash={k < 1 && Math.sin(t * 5) > 0.9 ? 0.6 : 0} />
					</g>
					<House x={600} s={1.45} door={easeInOut(clamp01((tau - 1.15) / 0.3)) * (1 - calm)} />
					{k < 1 ? <Person x={x} y={G - 4 - 22 * Math.abs(Math.sin(t * 12))} t={t} s={lerp(1.2, 0.72, clamp01((k - 0.6) / 0.4))} mood="scared" look={[0.8, 0]} handL={[-80, -150 + 30 * Math.sin(t * 14)]} handR={[80, -150 - 30 * Math.sin(t * 14)]} /> : null}
					{calm > 0 ? <Person x={728} t={t} s={0.78} mood="happy" handL={[-84, -226]} handR={[72, -112]} /> : null}
					{w > 0 ? (
						<g transform={`translate(250,560) scale(${pop(w)})`}>
							<Watch x={0} y={0} r={150} k={m} label={`${Math.round(m * 30)}’`} family={family} />
						</g>
					) : null}
					<Tick x={860} y={560} s={1.6} e={e('roi')} />
				</g>
			);
		}
		default: {
			const q = e('do');
			const z = cyc(t * 0.4);
			return (
				<g>
					<Storm uid={uid} t={t} rain={0.4} flash={z < 0.04 ? 0.6 : 0} />
					<DarkCloud x={900} y={760} s={0.85} c="#39435C" d="#2C354B" />
					{z < 0.5 ? <Bolt pts={[[920, 810], [880, 930], [940, 1060], [900, G]]} t={t} w={10} amp={22} /> : null}
					<Person x={190} t={t} s={1.15} mood="think" look={[0.8, -0.3]} handR={[46, -206]} />
					<Card x={540} y={520} w={620} h={220} s={pop(e('muoi'))} text="15 GIÂY" fs={124} family={family} />
					<path d="M 310,1160 L 830,1160 m -30,-30 l 30,30 l -30,30 M 340,1130 l -30,30 l 30,30" fill="none" stroke="#FFD23F" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" opacity={fade(q)} />
					<Txt x={570} y={1050} fs={120} family={family} fill="#FFD23F" s={pop(q) * (1 + 0.05 * Math.sin(t * 5))}>
						? KM
					</Txt>
				</g>
			);
		}
	}
};
