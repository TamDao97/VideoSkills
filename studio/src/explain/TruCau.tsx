// Tập "Người ta xây trụ cầu giữa sông sâu kiểu gì?" — vòng vây cọc ván thép, bịt đáy, hút nước, xây trên khô
import React from 'react';
import {clamp01, easeInOut, easeOut, lerp, rnd} from '../cartoon/draw';
import type {ArtProps} from './ChimDien';
import {Watch} from './ChopSam';
import {Arrow, Boom, Cross, cyc, fade, Full, Pill, pop, Quest, Tick, Txt, Water, Zoom} from './Kit';
import {Flow, INK, Person} from './World';

const WL = 640; // mặt nước
const BED = 1160; // đáy sông
const XL = 330;
const XR = 750;
const PT = 560; // đỉnh cọc
const PB = BED + 170; // chân cọc
const SEAL = 70;
const STEEL = '#5C6B7A';

const River: React.FC<{uid: string; t: number; flow?: number; wl?: number; bed?: number; x0?: number; x1?: number}> = ({uid, t, flow = 60, wl = WL, bed = BED, x0 = -600, x1 = 1700}) => (
	<g>
		<Water uid={uid} x0={x0} x1={x1} y0={wl} y1={bed + 20} t={t} flow={flow} />
		<rect x={x0} y={bed} width={x1 - x0} height={2400} fill="#8A6A4A" />
		<path d={`M ${x0},${bed} ${Array.from({length: 40}, (_, i) => `L ${x0 + i * ((x1 - x0) / 39)},${bed + 10 * Math.sin(i * 1.7)}`).join(' ')} L ${x1},${bed + 60} L ${x0},${bed + 60} Z`} fill="#6E5238" />
		<line x1={x0} x2={x1} y1={bed} y2={bed} stroke={INK} strokeWidth={6} />
		{Array.from({length: 30}, (_, i) => (
			<ellipse key={i} cx={x0 + rnd(i * 5) * (x1 - x0)} cy={bed + 90 + rnd(i * 5 + 1) * 500} rx={10 + rnd(i) * 16} ry={7 + rnd(i + 2) * 9} fill="#B39C82" stroke={INK} strokeOpacity={0.3} strokeWidth={3} />
		))}
	</g>
);

const Sky: React.FC<{uid: string}> = ({uid}) => <Full uid={uid} a="#7FC8F2" b="#E3F5FC" y0={-100} y1={WL} />;

/** Một cọc ván thép nhìn cắt ngang. dy = lệch dọc (đang đóng), bow = cong vào trong */
const Sheet: React.FC<{x: number; dy?: number; bow?: number; dir: 1 | -1; pb?: number}> = ({x, dy = 0, bow = 0, dir, pb = PB}) => {
	const m = (PT + pb) / 2 + dy;
	const bx = x + dir * 44 * bow;
	return (
		<g transform={`translate(0,${dy})`}>
			<path d={`M ${x - 13},${PT} L ${x + 13},${PT} Q ${bx + 13},${m - dy} ${x + 13},${pb} L ${x - 13},${pb} Q ${bx - 13},${m - dy} ${x - 13},${PT} Z`} fill={STEEL} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
			<path d={`M ${x - 4},${PT + 10} Q ${bx - 4},${m - dy} ${x - 4},${pb - 10}`} stroke="#9AA9B8" strokeWidth={5} fill="none" />
		</g>
	);
};

/** Vòng vây nhìn cắt ngang */
const Box: React.FC<{
	uid: string;
	t: number;
	inWL?: number; // mực nước trong vòng vây
	seal?: number;
	brace?: number;
	bow?: number;
	dl?: number;
	dr?: number;
	pb?: number;
	back?: number; // vách sau hiện ra (0..1)
	children?: React.ReactNode;
}> = ({uid, t, inWL = WL, seal = 0, brace = 1, bow = 0, dl = 0, dr = 0, pb = PB, back = 1, children}) => {
	const sealTop = BED - SEAL * seal;
	return (
		<g>
			<g opacity={back}>
				<rect x={XL} y={PT} width={XR - XL} height={BED - PT} fill="#7D8C9B" />
				{Array.from({length: 9}, (_, i) => (
					<rect key={i} x={XL + 8 + i * 46} y={PT} width={22} height={BED - PT} fill="#6C7B8A" />
				))}
				<rect x={XL} y={PT} width={XR - XL} height={BED - PT} fill="#000" opacity={0.08} />
			</g>
			{children}
			{inWL < BED ? <Water uid={`${uid}in`} x0={XL} x1={XR} y0={inWL} y1={sealTop + 2} t={t} amp={inWL > WL - 5 ? 8 : 4} o={0.9} /> : null}
			{seal > 0 ? (
				<g>
					<rect x={XL} y={sealTop} width={XR - XL} height={BED - sealTop + 30} fill="#AEB6BF" stroke={INK} strokeWidth={6} />
					{Array.from({length: 10}, (_, i) => (
						<circle key={i} cx={XL + 30 + rnd(i) * (XR - XL - 60)} cy={sealTop + 14 + rnd(i + 4) * Math.max(4, BED - sealTop - 20)} r={5} fill="#8E969F" />
					))}
				</g>
			) : null}
			{brace > 0
				? [730, 920].map((y, i) => {
						const w = (XR - XL) * easeOut(clamp01((brace - i * 0.2) / 0.8));
						return w > 2 ? <rect key={y} x={540 - w / 2} y={y - 16} width={w} height={32} rx={6} fill="#E0A33A" stroke={INK} strokeWidth={7} /> : null;
					})
				: null}
			<Sheet x={XL} dy={dl} bow={bow} dir={1} pb={pb} />
			<Sheet x={XR} dy={dr} bow={bow} dir={-1} pb={pb} />
		</g>
	);
};

const Pier: React.FC<{k: number; cage?: number; x?: number; w?: number; base?: number; top?: number}> = ({k, cage = 0, x = 540, w = 210, base = BED - SEAL, top = 470}) => {
	const y = lerp(base, top, k);
	return (
		<g>
			{cage > 0
				? [-80, -40, 0, 40, 80].map((dx, i) => (
						<path key={dx} d={`M ${x + dx},${base} L ${x + dx},${lerp(base, top - 20, easeOut(clamp01(cage * 1.4 - i * 0.08)))}`} stroke="#C8572C" strokeWidth={8} strokeLinecap="round" />
					))
				: null}
			{cage > 0 ? [0.2, 0.45, 0.7, 0.95].map((q) => (lerp(base, top - 20, easeOut(cage)) <= lerp(base, top, q) ? <path key={q} d={`M ${x - 90},${lerp(base, top, q)} L ${x + 90},${lerp(base, top, q)}`} stroke="#C8572C" strokeWidth={6} /> : null)) : null}
			{k > 0 ? (
				<g>
					<rect x={x - w / 2} y={y} width={w} height={base - y + 4} fill="#C9CFD6" stroke={INK} strokeWidth={8} />
					<rect x={x + w / 2 - 40} y={y + 4} width={34} height={base - y - 4} fill="#AEB6BF" />
					{k >= 1 ? <rect x={x - w / 2 - 30} y={top - 40} width={w + 60} height={48} rx={6} fill="#B9C1C9" stroke={INK} strokeWidth={8} /> : null}
				</g>
			) : null}
		</g>
	);
};

const Pump: React.FC<{t: number; on: number; spray?: number}> = ({t, on, spray = 1}) => {
	const j = on > 0 ? 3 * Math.sin(t * 50) : 0;
	return (
		<g>
			<path d={`M 620,${BED - SEAL - 10} L 620,520 Q 620,470 680,470 L 840,470 Q 900,470 900,540`} fill="none" stroke={INK} strokeWidth={30} strokeLinejoin="round" />
			<path d={`M 620,${BED - SEAL - 10} L 620,520 Q 620,470 680,470 L 840,470 Q 900,470 900,540`} fill="none" stroke="#3E8E5A" strokeWidth={18} strokeLinejoin="round" />
			<g transform={`translate(${780 + j},${430})`}>
				<rect x={-70} y={-60} width={140} height={90} rx={16} fill="#F2B705" stroke={INK} strokeWidth={8} />
				<circle cx={-30} cy={-15} r={22} fill="#FFF" stroke={INK} strokeWidth={6} />
				<path d={`M -30,-15 L ${-30 + 16 * Math.cos(t * 12 * (on > 0 ? 1 : 0))},${-15 + 16 * Math.sin(t * 12 * (on > 0 ? 1 : 0))}`} stroke={INK} strokeWidth={5} />
				<rect x={10} y={-40} width={44} height={12} rx={4} fill={on > 0 ? '#2FCB70' : '#8E969F'} stroke={INK} strokeWidth={4} />
			</g>
			{on > 0 && spray > 0 ? <Flow pts={[[900, 545], [930, 600], [950, WL]]} t={t} speed={420} gap={30} r={11} color="#7CC8F5" o={spray} /> : null}
		</g>
	);
};

const Fish: React.FC<{x: number; y: number; s: number; rot?: number; t: number}> = ({x, y, s, rot = 0, t}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
		<path d={`M 40,0 L 74,${-24 + 6 * Math.sin(t * 14)} L 74,${24 + 6 * Math.sin(t * 14)} Z`} fill="#FF9F43" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<ellipse rx={52} ry={30} fill="#FFB65C" stroke={INK} strokeWidth={6} />
		<circle cx={-24} cy={-6} r={8} fill="#FFF" stroke={INK} strokeWidth={3} />
		<circle cx={-26} cy={-6} r={4} fill={INK} />
	</g>
);

const Bridge: React.FC<{t: number}> = ({t}) => (
	<g transform="translate(0,110)">
		{[200, 860].map((x) => (
			<g key={x}>
				<rect x={x - 62} y={420} width={124} height={BED - 530} fill="#C9CFD6" stroke={INK} strokeWidth={8} />
				<rect x={x + 26} y={426} width={30} height={BED - 542} fill="#AEB6BF" />
				<rect x={x - 90} y={400} width={180} height={44} rx={6} fill="#B9C1C9" stroke={INK} strokeWidth={8} />
			</g>
		))}
		<rect x={-400} y={330} width={1900} height={72} fill="#E7EBEF" stroke={INK} strokeWidth={8} />
		<rect x={-400} y={384} width={1900} height={16} fill="#B9C1C9" />
		{Array.from({length: 30}, (_, i) => (
			<path key={i} d={`M ${-380 + i * 64},330 L ${-380 + i * 64},286`} stroke={INK} strokeWidth={7} />
		))}
		<path d="M -400,286 L 1500,286" stroke={INK} strokeWidth={9} />
		{[0, 1].map((i) => {
			const x = cyc(t * 0.08 + i * 0.5) * 1800 - 400;
			return (
				<g key={i} transform={`translate(${x},288)`}>
					<rect x={-70} y={-60} width={140} height={52} rx={18} fill={i ? '#F0314A' : '#2F7FD1'} stroke={INK} strokeWidth={6} />
					<rect x={-40} y={-90} width={80} height={36} rx={12} fill="#BFE4F8" stroke={INK} strokeWidth={6} />
					{[-40, 40].map((wx) => (
						<circle key={wx} cx={wx} cy={-6} r={16} fill="#39424E" stroke={INK} strokeWidth={5} />
					))}
				</g>
			);
		})}
	</g>
);

export const TruCauArt: React.FC<ArtProps> = ({shot, tau, t, b, family, uid}) => {
	const e = (n: string) => tau - b(n);
	const ramp = (n: string, d: number) => easeInOut(clamp01(e(n) / d));
	switch (shot) {
		case 'mo-dau': {
			return (
				<g>
					<Sky uid={uid} />
					<River uid={uid} t={t} flow={220} />
					<Bridge t={t} />
					{Array.from({length: 6}, (_, i) => (
						<path key={i} d={`M ${cyc(t * 0.35 + i / 6) * 1400 - 300},${760 + (i % 3) * 120} l 120,0 l -24,-18 m 24,18 l -24,18`} stroke="#FFFFFF" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.75} />
					))}
					<Boom x={540} y={560} text="KHỔNG LỒ!" fs={70} family={family} e={e('khong-lo')} />
				</g>
			);
		}
		case 'doan': {
			const z = e('troi');
			const hx = 400 + 80 * 1.1;
			const hy = BED - 4 - 130 * 1.1;
			return (
				<g>
					<Sky uid={uid} />
					<River uid={uid} t={t} flow={240} />
					<Person x={400} y={BED - 4} t={t} s={1.1} mood={z > 0 ? 'scared' : 'wow'} look={[0.7, 0]} handR={[80, -130]} />
					<rect x={400 - 64} y={BED - 4 - 270 * 1.1} width={128} height={50} rx={22} fill="#9FD8F5" fillOpacity={0.55} stroke={INK} strokeWidth={7} />
					<path d={`M 470,${BED - 300} L 470,${BED - 420} Q 470,${BED - 440} 452,${BED - 440}`} stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
					{Array.from({length: 5}, (_, i) => (
						<circle key={i} cx={470 + 10 * Math.sin(t * 5 + i)} cy={BED - 450 - cyc(t * 0.6 + i / 5) * (BED - 450 - WL)} r={9 + i} fill="none" stroke="#FFF" strokeWidth={4} opacity={0.8} />
					))}
					<path d={`M ${hx - 6},${hy} l 70,-26 l -12,56 Z`} fill="#AEB6BF" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
					{Array.from({length: 7}, (_, i) => {
						const p = cyc(t * 0.5 + i / 7);
						return <ellipse key={i} cx={hx + 60 + p * 700} cy={hy - 10 + 50 * Math.sin(p * 5 + i) - p * 80} rx={26 - p * 10} ry={18 - p * 6} fill="#9AA2AB" stroke={INK} strokeWidth={4} opacity={1 - p} />;
					})}
					<Fish x={820} y={880} s={0.9} rot={-8} t={t} />
					<Quest x={540} y={430} s={0.8} e={tau - 0.2} t={t} family={family} />
					<Cross x={830} y={760} s={1.4} e={z} />
				</g>
			);
		}
		case 'bi-quyet': {
			const k = e('kho');
			const top = 420;
			const bot = 1180;
			return (
				<g>
					<Full uid={uid} a="#7CC97F" b="#5DB06A" y0={0} y1={1500} />
					{Array.from({length: 10}, (_, i) => (
						<circle key={i} cx={-60 + i * 140} cy={i % 2 ? 330 : 1270} r={44} fill="#3FA36B" stroke={INK} strokeWidth={5} />
					))}
					<Water uid={uid} x0={-600} x1={1700} y0={top} y1={bot} t={t} amp={0} flow={200} a="#5CB8EA" b="#3E95D1" />
					<line x1={-600} x2={1700} y1={bot} y2={bot} stroke={INK} strokeWidth={8} />
					<line x1={-600} x2={1700} y1={top} y2={top} stroke={INK} strokeWidth={8} />
					{k > 0 ? <circle cx={540} cy={800} r={210 * pop(k)} fill="#C9A77A" opacity={fade(k - 0.3, 0.6)} /> : null}
					<circle cx={540} cy={800} r={210} fill="none" stroke="#FFFFFF" strokeWidth={14} strokeDasharray="40 26" strokeDashoffset={-t * 60} opacity={fade(tau - 0.15)} />
					<Pill x={540} y={800} text="CHỖ XÂY TRỤ" fs={50} family={family} e={e('cho')} bg="#FFD23F" />
				</g>
			);
		}
		case 'dong-coc': {
			const kl = e('trai');
			const kr = e('phai');
			const dl = kl < -0.5 ? -2000 : lerp(-360, 0, easeOut(clamp01(kl / 0.9)));
			const dr = kr < -0.5 ? -2000 : lerp(-360, 0, easeOut(clamp01(kr / 0.9)));
			const hx = kr > -0.5 ? XR : XL;
			const hk = kr > -0.5 ? kr : kl;
			const hy = PT - 60 + (hk > -0.5 ? (hk > -0.5 && hk < 0 ? -360 : lerp(-360, 0, easeOut(clamp01(hk / 0.9)))) : -360) - 10 * Math.abs(Math.sin(t * 22));
			const ring = clamp01((tau - b('vong')) / 1.6);
			return (
				<g>
					<Sky uid={uid} />
					<River uid={uid} t={t} flow={50} />
					<Box uid={uid} t={t} brace={0} dl={dl} dr={dr} back={0} />
					<path d={`M ${hx},${hy - 40} L ${hx},-200`} stroke={INK} strokeWidth={8} />
					<g transform={`translate(${hx},${hy})`}>
						<rect x={-48} y={-50} width={96} height={70} rx={10} fill="#F2B705" stroke={INK} strokeWidth={8} />
						<rect x={-30} y={20} width={60} height={30} fill="#39424E" stroke={INK} strokeWidth={6} />
					</g>
					{hk > 0 && hk < 1 ? <Boom x={hx + (hx === XL ? -150 : 150)} y={PT - 120} text="CÙNG!" fs={56} family={family} e={hk} /> : null}
					<Zoom uid={uid} x={880} y={1010} r={150} e={e('vong')} bg="#5CB8EA">
						{Array.from({length: 18}, (_, i) => {
							const a = (i / 18) * Math.PI * 2;
							return i / 18 < ring ? <rect key={i} x={-9} y={-28} width={18} height={56} rx={4} fill={STEEL} stroke={INK} strokeWidth={4} transform={`translate(${Math.cos(a) * 92},${Math.sin(a) * 92}) rotate(${(a * 180) / Math.PI})`} /> : null;
						})}
					</Zoom>
				</g>
			);
		}
		case 'giang-chong': {
			const c = e('chong');
			const bow = c > 0 ? 1 - easeInOut(clamp01(c / 0.6)) : easeInOut(clamp01(tau / 1.2)) * (1 + 0.05 * Math.sin(t * 20));
			return (
				<g>
					<Sky uid={uid} />
					<River uid={uid} t={t} flow={50} />
					<Box uid={uid} t={t} brace={c > 0 ? clamp01(c / 0.6) : 0} bow={bow} inWL={WL} />
					{[780, 960].map((y) => (
						<g key={y}>
							<Arrow x={XL - 260 - 10 * Math.sin(t * 6)} y={y} len={220} fill="#7CC8F5" e={tau - 0.1} />
							<Arrow x={XR + 260 + 10 * Math.sin(t * 6)} y={y} len={220} rot={180} fill="#7CC8F5" e={tau - 0.1} />
						</g>
					))}
					<Pill x={540} y={480} text="KHUNG CHỐNG" fs={46} family={family} e={c} bg="#E0A33A" />
					<Tick x={540} y={820} s={1.2} e={e('bep') + 0.3} />
				</g>
			);
		}
		case 'bit-day': {
			const r = e('ri');
			const d = e('do');
			const seal = d > 0 ? easeOut(clamp01(d / 0.9)) : 0;
			return (
				<g>
					<Sky uid={uid} />
					<River uid={uid} t={t} flow={50} />
					<Box uid={uid} t={t} seal={seal} inWL={WL}>
						{null}
					</Box>
					{r > 0
						? Array.from({length: 9}, (_, i) => {
								const p = cyc(t * 0.7 + i / 9);
								const blocked = seal > 0.5;
								const y = BED - (blocked ? SEAL : 0) - (blocked ? 0 : p * 300);
								return blocked ? null : <circle key={i} cx={XL + 50 + (i * 41) % (XR - XL - 100)} cy={y} r={11} fill="#BFE4F8" stroke={INK} strokeWidth={4} opacity={1 - p} />;
							})
						: null}
					{r > 0 && seal < 0.5 ? [420, 540, 660].map((x) => <Arrow key={x} x={x} y={BED + 120} len={110} rot={-90} w={30} fill="#7CC8F5" e={r} />) : null}
					<Pill x={540} y={BED - 150} text="BÊ TÔNG BỊT ĐÁY" fs={42} family={family} e={d - 0.6} bg="#FFFFFF" />
				</g>
			);
		}
		case 'hut-nuoc': {
			const h = e('hut');
			const k = e('kho');
			const span = Math.max(1, b('kho') - b('hut'));
			const lvl = lerp(WL, BED - SEAL, easeInOut(clamp01(h / span)));
			const f = clamp01((h - 0.4) / 0.9);
			return (
				<g>
					<Sky uid={uid} />
					<River uid={uid} t={t} flow={50} />
					<Box uid={uid} t={t} seal={1} inWL={lvl} />
					<Pump t={t} on={h} />
					{f > 0 && f < 1 ? <Fish x={lerp(520, 1000, f)} y={lerp(860, 760, f) - 380 * Math.sin(Math.PI * f)} s={0.7} rot={lerp(-40, 60, f)} t={t} /> : f <= 0 ? <Fish x={520} y={Math.max(lvl + 60, 860)} s={0.7} t={t} /> : null}
					<Boom x={540} y={1000} text="HỐ KHÔ!" fs={74} family={family} e={k} />
				</g>
			);
		}
		case 'bom-mai': {
			const l = e('lien');
			return (
				<g>
					<Sky uid={uid} />
					<River uid={uid} t={t} flow={50} />
					<Box uid={uid} t={t} seal={1} inWL={BED - SEAL - 22 - 6 * Math.sin(t * 2)} />
					{Array.from({length: 6}, (_, i) => {
						const p = cyc(t * 0.6 + i / 6);
						const x = i % 2 ? XL + 22 : XR - 22;
						const y0 = 700 + (i % 3) * 110;
						return <path key={i} d={`M ${x},${y0 + p * (BED - SEAL - y0 - 30)} q -8,16 0,24 q 8,-8 0,-24 Z`} fill="#7CC8F5" stroke={INK} strokeWidth={4} opacity={1 - p * 0.6} />;
					})}
					<Pump t={t} on={1} />
					{l > 0 ? <Watch x={540} y={850} r={110} k={cyc(t * 0.5)} label="24h" family={family} /> : null}
					<Pill x={540} y={1035} text="BƠM LIÊN TỤC" fs={42} family={family} e={l} bg="#FFD23F" />
				</g>
			);
		}
		case 'xay': {
			const th = e('thep');
			const bt = e('be-tong');
			return (
				<g>
					<Sky uid={uid} />
					<River uid={uid} t={t} flow={50} />
					<Box uid={uid} t={t} seal={1} inWL={BED}>
						<Pier k={bt > 0 ? easeInOut(clamp01(bt / 1.6)) : 0} cage={th > 0 ? clamp01(th / 0.9) : 0} />
					</Box>
					<Person x={400} y={BED - SEAL - 2} t={t} s={0.62} helmet mood="happy" look={[0.6, -0.4]} handR={[70, -230]} />
					<Person x={688} y={BED - SEAL - 2} t={t} s={0.62} helmet flip shirt="#2FA05A" mood="ok" look={[0.6, -0.4]} handR={[80, -180]} />
					<Tick x={540} y={400} s={1.1} e={e('can')} />
				</g>
			);
		}
		case 'thao': {
			const n = e('nuoc');
			const o = e('nho');
			const lvl = lerp(BED - SEAL, WL, easeInOut(clamp01(n / 1.0)));
			const up = (d: number) => (o > d ? -easeInOut(clamp01((o - d) / 0.9)) * 1100 : 0);
			const gone = o > 1.3;
			return (
				<g>
					<Sky uid={uid} />
					<River uid={uid} t={t} flow={gone ? 140 : 50} />
					{gone ? null : <Box uid={uid} t={t} seal={1} inWL={lvl} dl={up(0)} dr={up(0.25)} back={1 - clamp01(o / 0.6)} />}
					<Pier k={1} base={BED} />
					<Tick x={790} y={400} s={1.3} e={e('dung')} />
				</g>
			);
		}
		case 'sau-hon': {
			const m = e('muoi');
			const s = e('sau');
			const side = (x0: number, x1: number, bed: number, ok: boolean, on: number) => {
				const xl = x0 + 80;
				const xr = x1 - 80;
				return (
					<g>
						<Water uid={`${uid}${x0}`} x0={x0} x1={x1} y0={WL} y1={bed + 10} t={t} flow={40} />
						<rect x={x0} y={bed} width={x1 - x0} height={1400} fill="#8A6A4A" />
						<line x1={x0} x2={x1} y1={bed} y2={bed} stroke={INK} strokeWidth={6} />
						{[xl, xr].map((x) => (
							<rect key={x} x={x - 12} y={PT} width={24} height={1100 - PT} fill={STEEL} stroke={INK} strokeWidth={6} />
						))}
						<path d={`M ${x1 - 26},${WL} L ${x1 - 26},${bed}`} stroke="#FFFFFF" strokeWidth={8} strokeDasharray="20 14" />
						{ok ? <Tick x={(x0 + x1) / 2} y={850} s={1.1} e={on} /> : <Quest x={(x0 + x1) / 2} y={1140} s={0.6} e={on} t={t} family={family} />}
					</g>
				);
			};
			return (
				<g>
					<Sky uid={uid} />
					{side(30, 520, 1000, true, m)}
					{side(560, 1050, 1330, false, s)}
					<rect x={520} y={WL - 40} width={40} height={1500} fill="#8A6A4A" stroke={INK} strokeWidth={6} />
					<Pill x={275} y={470} text="~10 M" fs={50} family={family} e={m} bg="#2FCB70" />
					<Pill x={805} y={470} text="SÂU HƠN" fs={50} family={family} e={s} bg="#F0314A" fg="#FFFFFF" />
				</g>
			);
		}
		default: {
			const q = e('do');
			return (
				<g>
					<Sky uid={uid} />
					<River uid={uid} t={t} flow={80} />
					<Box uid={uid} t={t} seal={0} inWL={BED - 120 + 20 * Math.sin(t * 2)} pb={BED + 6} />
					<Flow pts={[[60, BED - 26], [XL - 40, BED - 26], [XL - 30, BED + 26], [XL + 40, BED + 26], [XL + 70, BED - 50]]} t={t} speed={220} gap={44} r={12} color="#BFE4F8" />
					<Flow pts={[[1020, BED - 26], [XR + 40, BED - 26], [XR + 30, BED + 26], [XR - 40, BED + 26], [XR - 70, BED - 50]]} t={t} speed={220} gap={44} r={12} color="#BFE4F8" />
					<Quest x={540} y={430} s={0.85} e={q} t={t} family={family} />
					<Txt x={540} y={BED - 300} fs={90} family={family} fill="#FFD23F" s={pop(q - 0.3) * (1 + 0.05 * Math.sin(t * 5))}>
						?
					</Txt>
				</g>
			);
		}
	}
};
