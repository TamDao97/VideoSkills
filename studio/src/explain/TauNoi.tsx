// Tập "Vì sao tàu thép nặng hàng nghìn tấn vẫn nổi?" — thân rỗng, chiếm chỗ nước, nguyên lý Ác-si-mét
import React from 'react';
import {clamp01, easeInOut, easeOut, lerp, rnd} from '../cartoon/draw';
import type {ArtProps} from './ChimDien';
import {Arrow, Boom, Cross, cyc, fade, Full, Pill, pop, Quest, Tick, Txt, Water} from './Kit';
import {INK} from './World';

const WL = 760;
const HULL = 'M -340,-60 L 300,-60 L 400,-90 L 340,60 Q 320,120 260,120 L -270,120 Q -320,120 -335,70 Z';
const HULL_BELOW = (d: number) => `M -340,${d} L 360,${d} L 340,60 Q 320,120 260,120 L -270,120 Q -320,120 -335,70 Z`;

const Sea: React.FC<{uid: string; t: number; wl?: number; a?: string; b?: string; x0?: number; x1?: number}> = ({uid, t, wl = WL, a, b, x0 = -600, x1 = 1700}) => (
	<g>
		<Full uid={`${uid}sky`} a="#7FC8F2" b="#E3F5FC" y0={-100} y1={wl} bottom={wl + 20} />
		<Water uid={uid} x0={x0} x1={x1} y0={wl} y1={2600} t={t} a={a} b={b} />
	</g>
);

/** Tàu nhìn ngang. y = mực nước trên thân tàu (toạ độ riêng của tàu: boong -60, đáy 120); draft 0..1 = chìm sâu */
const Ship: React.FC<{x: number; y: number; s: number; t: number; cargo?: number; mark?: boolean; rock?: number; cut?: number; flood?: number}> = ({x, y, s, t, cargo = 0, mark, rock = 1, cut = 0, flood = 0}) => (
	<g transform={`translate(${x},${y + 6 * Math.sin(t * 1.8) * rock}) rotate(${1.2 * Math.sin(t * 1.3) * rock}) scale(${s})`} strokeLinejoin="round">
		{cargo > 0
			? Array.from({length: 8}, (_, i) => {
					const k = clamp01(cargo * 8 - i);
					if (k <= 0) {
						return null;
					}
					const col = i % 4;
					const row = Math.floor(i / 4);
					const dy = (1 - easeOut(k)) * -500;
					return <rect key={i} x={-90 + col * 92} y={-60 - 64 * (row + 1) + dy} width={86} height={60} rx={6} fill={['#F0314A', '#2F7FD1', '#FFD23F', '#2FCB70'][(i + row) % 4]} stroke={INK} strokeWidth={6} />;
				})
			: null}
		<rect x={-300} y={-230} width={150} height={170} rx={10} fill="#FFFFFF" stroke={INK} strokeWidth={8} />
		{[0, 1].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={-282 + c * 44} y={-208 + r * 50} width={30} height={30} rx={5} fill="#7FC4EE" stroke={INK} strokeWidth={4} />))}
		<rect x={-250} y={-300} width={50} height={74} fill="#F0314A" stroke={INK} strokeWidth={7} />
		<path d={HULL} fill="#2F4A6B" stroke={INK} strokeWidth={9} />
		<path d={HULL_BELOW(30)} fill="#C8463E" />
		<path d={HULL} fill="none" stroke={INK} strokeWidth={9} />
		<path d="M -340,-60 L 300,-60 L 400,-90" fill="none" stroke="#FFFFFF" strokeWidth={8} />
		{cut > 0 ? (
			<g opacity={cut}>
				<path d="M -320,-40 L 320,-40 L 330,50 Q 315,100 260,100 L -260,100 Q -305,100 -318,60 Z" fill="#FFF8E8" stroke={INK} strokeWidth={6} />
				{[-200, -60, 80, 220].map((bx) => (
					<rect key={bx} x={bx - 7} y={-40} width={14} height={140} fill="#5C6B7A" stroke={INK} strokeWidth={4} />
				))}
				{flood > 0 ? <rect x={-53} y={lerp(100, -38, flood)} width={126} height={lerp(0, 138, flood)} fill="#3E95D1" opacity={0.9} /> : null}
			</g>
		) : null}
		{mark ? <path d="M -340,30 L 360,30" stroke="#FFFFFF" strokeWidth={6} strokeDasharray="20 12" /> : null}
	</g>
);

/** Cân đĩa: tilt -1..1 (dương = nghiêng sang phải) */
const Scale: React.FC<{x: number; y: number; tilt: number; L: React.ReactNode; R: React.ReactNode; s?: number}> = ({x, y, tilt, L, R, s = 1}) => {
	const a = 14 * tilt;
	const r = (a * Math.PI) / 180;
	const arm = 330;
	const lx = -arm * Math.cos(r);
	const ly = -arm * Math.sin(r);
	return (
		<g transform={`translate(${x},${y}) scale(${s})`}>
			<path d="M -150,520 L 150,520 L 40,460 L -40,460 Z" fill="#8E969F" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
			<rect x={-20} y={0} width={40} height={470} fill="#B9C1C9" stroke={INK} strokeWidth={8} />
			<g transform={`rotate(${a})`}>
				<rect x={-arm - 10} y={-14} width={arm * 2 + 20} height={28} rx={12} fill="#E0A33A" stroke={INK} strokeWidth={8} />
			</g>
			<circle r={28} fill="#F2B705" stroke={INK} strokeWidth={8} />
			{[
				[lx, ly, L],
				[-lx, -ly, R],
			].map(([px, py, c], i) => (
				<g key={i} transform={`translate(${px as number},${py as number})`}>
					<path d="M 0,0 L -120,220 M 0,0 L 120,220" stroke={INK} strokeWidth={6} />
					<path d="M -170,220 L 170,220 Q 150,262 0,262 Q -150,262 -170,220 Z" fill="#D5DEE8" stroke={INK} strokeWidth={8} />
					<g transform="translate(0,220)">{c as React.ReactNode}</g>
				</g>
			))}
		</g>
	);
};

const Cube: React.FC<{x: number; y: number; w: number; c: string; label?: string; family: string; fs?: number}> = ({x, y, w, c, label, family, fs = 40}) => (
	<g transform={`translate(${x},${y})`}>
		<rect x={-w / 2} y={-w} width={w} height={w} rx={8} fill={c} stroke={INK} strokeWidth={6} />
		<path d={`M ${-w / 2 + 8},${-w + 10} l ${w * 0.4},0`} stroke="#FFF" strokeWidth={6} opacity={0.6} strokeLinecap="round" />
		{label ? (
			<text y={-w / 2} textAnchor="middle" dominantBaseline="central" fontFamily={family} fontWeight={900} fontSize={fs} fill="#FFFFFF" stroke={INK} strokeWidth={fs * 0.14} paintOrder="stroke">
				{label}
			</text>
		) : null}
	</g>
);

export const TauNoiArt: React.FC<ArtProps> = ({shot, tau, t, b, family, uid}) => {
	const e = (n: string) => tau - b(n);
	switch (shot) {
		case 'mo-dau': {
			const d = e('bi');
			const y = d < 0 ? 330 : d < 0.4 ? lerp(330, WL, (d / 0.4) ** 2) : lerp(WL, 1090, easeOut(clamp01((d - 0.4) / 1.2)));
			const tk = e('tau');
			return (
				<g>
					<Sea uid={uid} t={t} />
					<g>
						<circle cx={250} cy={y} r={46} fill="#8E969F" stroke={INK} strokeWidth={8} />
						<circle cx={236} cy={y - 14} r={12} fill="#FFFFFF" opacity={0.7} />
						{d > 0.4 ? Array.from({length: 5}, (_, i) => <circle key={i} cx={250 + 20 * Math.sin(t * 6 + i)} cy={y - 70 - cyc(t * 1.2 + i / 5) * 200} r={8} fill="none" stroke="#FFF" strokeWidth={4} opacity={0.7} />) : null}
					</g>
					<Pill x={250} y={1200} text="CHÌM" fs={44} family={family} e={d - 1.2} bg="#F0314A" fg="#FFFFFF" />
					<g opacity={fade(tk + 0.4)}>
						<Ship x={790} y={WL - 30} s={0.62} t={t} />
					</g>
					<Pill x={790} y={1060} text="NỔI" fs={44} family={family} e={tk + 0.6} bg="#2FCB70" fg="#FFFFFF" />
				</g>
			);
		}
		case 'doan': {
			const k = e('tam');
			const bal = k > 0 ? 0 : 1;
			const n = k > 0 ? Math.min(8, Math.floor(k / 0.08) + 1) : 0;
			return (
				<g>
					<Full uid={uid} a="#E3F5FC" b="#BFE4F8" y0={0} y1={1500} />
					<Scale
						x={540}
						y={560}
						s={1.05}
						tilt={lerp(-1, 0, k > 0 ? easeInOut(clamp01((k - 0.5) / 0.6)) : 0) * (bal ? 1 : 1)}
						L={<Cube x={0} y={0} w={120} c="#6C7B8A" label="THÉP" family={family} fs={32} />}
						R={
							<g>
								{Array.from({length: n}, (_, i) => (
									<Cube key={i} x={-90 + (i % 4) * 60} y={-Math.floor(i / 4) * 60} w={58} c="#3E95D1" family={family} />
								))}
							</g>
						}
					/>
					<Txt x={880} y={380} fs={110} family={family} fill="#FFD23F" s={pop(k - 0.6)} rot={8}>
						×8
					</Txt>
					<Quest x={540} y={330} s={0.6} e={e('sao')} t={t} family={family} />
				</g>
			);
		}
		case 'bung-rong': {
			const k = e('rong');
			return (
				<g>
					<Sea uid={uid} t={t} wl={820} />
					<g transform={`translate(540,${820 + 6 * Math.sin(t * 1.8)})`}>
						<path d="M -330,-380 L 330,-380 L 330,60 Q 330,260 0,260 Q -330,260 -330,60 Z" fill="#2F4A6B" stroke={INK} strokeWidth={10} />
						<path d="M -300,-350 L 300,-350 L 300,60 Q 300,230 0,230 Q -300,230 -300,60 Z" fill="#E9F6FD" stroke={INK} strokeWidth={6} />
						{Array.from({length: 12}, (_, i) => (
							<circle key={i} cx={-220 + rnd(i) * 440 + 10 * Math.sin(t * 2 + i)} cy={-280 + rnd(i + 5) * 420 + 10 * Math.cos(t * 2 + i)} r={10 + rnd(i + 2) * 10} fill="#FFFFFF" stroke="#9CCBEA" strokeWidth={4} opacity={fade(k)} />
						))}
						<path d="M -330,-380 L 330,-380" stroke="#FFFFFF" strokeWidth={8} />
					</g>
					<Pill x={540} y={660} text="KHÔNG KHÍ" fs={56} family={family} e={k} bg="#FFFFFF" />
					<Pill x={280} y={380} text="VỎ THÉP MỎNG" fs={40} family={family} e={e('hinh')} bg="#FFD23F" />
					<path d="M 240,420 L 225,470" stroke={INK} strokeWidth={8} opacity={e('hinh') > 0 ? 1 : 0} />
				</g>
			);
		}
		case 'chiem-cho': {
			const h = e('ha');
			const k = easeInOut(clamp01(h / 1.2));
			const c = e('chiem');
			const rise = 30 * easeOut(clamp01(c / 0.8));
			const sy = lerp(420, WL - 30 - rise, k);
			return (
				<g>
					<Sea uid={uid} t={t} wl={WL - rise} />
					{c > 0 ? (
						<g transform={`translate(540,${WL - 30 - rise})`}>
							<path d={HULL_BELOW(30)} fill="#BFE4F8" opacity={0.7 * fade(c)} transform="translate(0,-6) scale(1.12)" />
						</g>
					) : null}
					<Ship x={540} y={sy} s={0.95} t={t} rock={k >= 1 ? 1 : 0} />
					{c > 0
						? [-1, 1].map((d) => <Arrow key={d} x={540 + d * 360} y={WL + 150} len={150} rot={d > 0 ? 0 : 180} w={44} fill="#6CC6F5" e={c} />)
						: null}
					<Pill x={540} y={1180} text="NƯỚC BỊ CHIẾM CHỖ" fs={44} family={family} e={c + 0.2} bg="#FFFFFF" />
				</g>
			);
		}
		case 'day-len': {
			const k = e('day');
			const m = e('manh');
			const sc = m > 0 ? 1 + 0.35 * easeOut(clamp01(m / 0.6)) : 1;
			return (
				<g>
					<Sea uid={uid} t={t} />
					<Ship x={540} y={WL - 30} s={0.95} t={t} />
					<g transform={`translate(540,${WL + 420}) scale(${sc})`}>
						<Arrow x={0} y={0} len={260} rot={-90} w={110} e={k} />
					</g>
					{[-280, -140, 140, 280].map((dx) => (
						<Arrow key={dx} x={540 + dx} y={WL + 230} len={90} rot={-90} w={34} e={k - 0.2} />
					))}
					<Pill x={850} y={1080} text="LỰC ĐẨY" fs={52} family={family} e={k} bg="#FFD23F" />
				</g>
			);
		}
		case 'can-bang': {
			const s = e('bang');
			const tilt = s > 0 ? lerp(-0.8, 0, easeInOut(clamp01(s / 0.8))) : lerp(-0.8, -0.8, 0) + 0.05 * Math.sin(t * 3);
			return (
				<g>
					<Full uid={uid} a="#E3F5FC" b="#BFE4F8" y0={0} y1={1500} />
					<Scale
						x={540}
						y={520}
						tilt={tilt}
						L={
							<g transform="translate(0,-60) scale(0.36)">
								<Ship x={0} y={0} s={1} t={t} rock={0} />
							</g>
						}
						R={
							<g transform="translate(0,-60) scale(0.36)">
								<path d={HULL} fill="#3E95D1" stroke={INK} strokeWidth={14} opacity={fade(e('nuoc') + 0.3)} />
							</g>
						}
					/>
					<Pill x={200} y={1130} text="CON TÀU" fs={42} family={family} e={tau - 0.2} bg="#FFFFFF" />
					<Pill x={880} y={1130} text="KHỐI NƯỚC" fs={42} family={family} e={e('nuoc')} bg="#6CC6F5" />
					<Tick x={540} y={300} s={1.3} e={e('noi')} />
				</g>
			);
		}
		case 'ac-si-met': {
			const k = e('tim');
			const yrs = e('nam');
			return (
				<g>
					<Full uid={uid} a="#F3E2C2" b="#E2C99C" y0={0} y1={1500} />
					<g transform={`translate(540,640) rotate(-3) scale(${pop(tau - 0.1)})`}>
						<rect x={-380} y={-260} width={760} height={480} fill="#FFF3D6" stroke={INK} strokeWidth={10} />
						<rect x={-420} y={-290} width={60} height={540} rx={30} fill="#D9B98A" stroke={INK} strokeWidth={9} />
						<rect x={360} y={-290} width={60} height={540} rx={30} fill="#D9B98A" stroke={INK} strokeWidth={9} />
						<path d="M -300,40 L 300,40" stroke="#7A4A2E" strokeWidth={7} strokeDasharray="22 12" />
						<g transform="translate(-60,60) scale(0.5)">
							<path d={HULL} fill="none" stroke="#7A4A2E" strokeWidth={12} />
						</g>
						<path d="M -60,100 L -60,200 M -90,170 L -60,200 L -30,170" stroke="#7A4A2E" strokeWidth={9} fill="none" strokeLinecap="round" />
						<path d="M 200,-30 L 200,-170 M 170,-140 L 200,-170 L 230,-140" stroke="#7A4A2E" strokeWidth={9} fill="none" strokeLinecap="round" opacity={fade(k)} />
						<text x={-300} y={-180} fontFamily="serif" fontStyle="italic" fontSize={56} fill="#7A4A2E" opacity={0.8}>
							Εὕρηκα!
						</text>
					</g>
					<Pill x={540} y={1150} text="HƠN 2000 NĂM TRƯỚC" fs={50} family={family} e={yrs} bg="#FFD23F" />
				</g>
			);
		}
		case 'giay-bac': {
			const v = e('vo');
			const c = e('chim');
			const g = e('gap');
			const n = e('noi');
			const TW = 660;
			const by = c < 0 ? 360 : lerp(360, 1220, easeOut(clamp01(c / 1.0)) ** 1.2);
			const fy = n < 0 ? 360 : lerp(360, TW - 16, easeOut(clamp01(n / 0.6)));
			return (
				<g>
					<Full uid={uid} a="#FFF4DA" b="#F1DFB4" y0={0} y1={1500} />
					<rect x={60} y={560} width={960} height={720} rx={30} fill="#DCEFFA" stroke={INK} strokeWidth={10} />
					<Water uid={uid} x0={70} x1={1010} y0={TW} y1={1270} t={t} amp={5} />
					<rect x={60} y={560} width={960} height={720} rx={30} fill="none" stroke={INK} strokeWidth={10} />
					{v > 0 ? (
						<g transform={`translate(300,${by}) rotate(${t * 40}) scale(${pop(v)})`}>
							<path d="M -40,-10 L -24,-38 L 6,-30 L 34,-36 L 44,-6 L 30,22 L 40,40 L 6,36 L -20,44 L -40,20 Z" fill="#C3CCD6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
							<path d="M -20,-10 L 6,4 L 22,-14 M -8,20 L 10,10" stroke="#8E969F" strokeWidth={4} />
						</g>
					) : null}
					<Pill x={300} y={460} text="VO CỤC: CHÌM" fs={40} family={family} e={c + 0.6} bg="#F0314A" fg="#FFFFFF" />
					{g > 0 ? (
						<g transform={`translate(780,${fy + (n > 0.6 ? 6 * Math.sin(t * 2.2) : 0)}) scale(${pop(g)})`}>
							<path d="M -120,-40 L 120,-40 L 80,20 L -80,20 Z" fill="#D5DEE8" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
							<path d="M -100,-34 L 100,-34" stroke="#FFFFFF" strokeWidth={5} />
						</g>
					) : null}
					<Pill x={780} y={460} text="GẤP THUYỀN: NỔI" fs={40} family={family} e={n} bg="#2FCB70" fg="#FFFFFF" />
				</g>
			);
		}
		case 'cho-hang': {
			const c = e('chat');
			const cargo = c > 0 ? clamp01(c / 1.6) : 0;
			const s = e('sau');
			const sink = 70 * easeInOut(clamp01(cargo));
			return (
				<g>
					<Sea uid={uid} t={t} />
					<Ship x={540} y={WL - 30 + sink} s={0.95} t={t} cargo={cargo} mark />
					<Pill x={170} y={WL + 120} text="MỚN NƯỚC" fs={36} family={family} e={tau - 0.2} bg="#FFFFFF" />
					{s > 0 ? <Arrow x={950} y={WL - 120} len={150} rot={90} w={46} fill="#F0314A" e={s} /> : null}
					<Pill x={540} y={1180} text="CHÌM SÂU HƠN" fs={46} family={family} e={s} bg="#FFD23F" />
				</g>
			);
		}
		case 'khoang-kin': {
			const f = e('tran');
			const k = e('khoang');
			const ok = e('con');
			const f2 = easeInOut(clamp01(e('thung') / 1.0));
			const fl = k < 0 ? easeInOut(clamp01(f / 1.2)) * (1 - fade(k + 0.5, 0.5)) + 0 : 0.5 * f2;
			return (
				<g>
					<Sea uid={uid} t={t} />
					<g transform={`translate(540,${WL - 30 + 26 * fl}) rotate(${2 * fl})`}>
						<Ship x={0} y={0} s={1.15} t={t} rock={0} cut={k > 0 ? fade(k) : 0} flood={k > 0 ? f2 : 0} />
					</g>
					{f > 0 && k < 0 ? <Cross x={540} y={WL + 40} s={1} e={f} /> : null}
					{k > 0 ? <Boom x={540} y={560} text="THỦNG!" fs={64} family={family} e={e('thung')} /> : null}
					<Pill x={540} y={1180} text="NHIỀU KHOANG KÍN" fs={46} family={family} e={k} bg="#FFFFFF" />
					<Tick x={900} y={480} s={1.2} e={ok} />
				</g>
			);
		}
		default: {
			const q = e('do');
			return (
				<g>
					<Full uid={`${uid}sky`} a="#7FC8F2" b="#E3F5FC" y0={-100} y1={WL} bottom={WL + 20} />
					<Water uid={`${uid}a`} x0={-600} x1={540} y0={WL} y1={2600} t={t} a="#8CC7A8" b="#3F7F68" />
					<Water uid={`${uid}b`} x0={540} x1={1700} y0={WL} y1={2600} t={t} />
					<Pill x={230} y={1150} text="SÔNG" fs={46} family={family} e={tau - 0.1} bg="#3F8F6A" fg="#FFFFFF" />
					<Pill x={850} y={1150} text="BIỂN" fs={46} family={family} e={tau - 0.2} bg="#2F7FD1" fg="#FFFFFF" />
					<Ship x={540} y={WL - 30} s={0.8} t={t} mark />
					<Arrow x={960} y={WL - 160} len={110} rot={-90} w={36} e={q} />
					<Arrow x={960} y={WL - 300} len={110} rot={90} w={36} fill="#F0314A" e={q - 0.15} />
					<Quest x={540} y={400} s={0.7} e={q} t={t} family={family} />
				</g>
			);
		}
	}
};
