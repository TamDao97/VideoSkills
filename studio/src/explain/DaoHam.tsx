// Tập "Đào hầm tàu điện dưới thành phố mà nhà không sập?" — robot đào hầm (TBM), ép giữ mặt đào, lắp vỏ, bơm vữa
// Máy quay mặc định ở (540, 1300): mặt phố y = G (1240), hầm ở y ≈ 1520.
import React from 'react';
import {clamp01, easeInOut, easeOut, lerp, rnd} from '../cartoon/draw';
import type {ArtProps} from './ChimDien';
import {Card, Watch} from './ChopSam';
import {Arrow, Boom, Cross, cyc, fade, Full, Pill, pop, Quest, Tick, Txt} from './Kit';
import {G, INK, Person} from './World';

const TY = 1520;
const TR = 150;
const RW = 64; // bề rộng một vòng vỏ hầm
const SOIL = '#7A5236';

const Street: React.FC<{t: number; tilt?: number; cars?: boolean}> = ({t, tilt = 0, cars = true}) => (
	<g>
		<rect x={-1000} y={G - 8} width={3200} height={40} fill="#4A4F57" stroke={INK} strokeWidth={6} />
		<path d={`M -1000,${G + 12} L 2200,${G + 12}`} stroke="#FFFFFF" strokeWidth={5} strokeDasharray="40 30" />
		{[
			[40, 150, 330, '#F6D9C4', '#C9614A'],
			[200, 130, 420, '#CFE3EE', '#5B7C99'],
			[340, 160, 300, '#F3E3C8', '#B9523E'],
			[640, 150, 380, '#DCE8D2', '#7B9A6B'],
			[800, 140, 460, '#F6D9C4', '#C9614A'],
			[950, 150, 340, '#CFE3EE', '#5B7C99'],
		].map(([x, w, h, c, r], i) => {
			const tl = i === 3 ? tilt : 0;
			return (
				<g key={i} transform={`rotate(${tl * 8} ${(x as number) + (w as number) / 2} ${G - 8})`}>
					<rect x={x as number} y={G - 8 - (h as number)} width={w as number} height={h as number} fill={c as string} stroke={INK} strokeWidth={6} />
					<path d={`M ${(x as number) - 10},${G - 8 - (h as number)} L ${(x as number) + (w as number) / 2},${G - 8 - (h as number) - 44} L ${(x as number) + (w as number) + 10},${G - 8 - (h as number)} Z`} fill={r as string} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
					{Array.from({length: Math.floor((h as number) / 90)}, (_, j) =>
						[0.15, 0.55].map((k) => <rect key={`${j}${k}`} x={(x as number) + (w as number) * k} y={G - 8 - (h as number) + 26 + j * 86} width={(w as number) * 0.3} height={44} rx={5} fill={rnd(i * 9 + j) > 0.6 ? '#FFE9A8' : '#7FA6C9'} stroke={INK} strokeWidth={3} />),
					)}
				</g>
			);
		})}
		{cars
			? [0, 1, 2].map((i) => {
					const x = cyc(t * 0.07 + i / 3) * 1600 - 300;
					return (
						<g key={i} transform={`translate(${x},${G - 10})`}>
							<rect x={-60} y={-46} width={120} height={36} rx={14} fill={['#F0314A', '#2F7FD1', '#FFD23F'][i]} stroke={INK} strokeWidth={5} />
							<rect x={-34} y={-70} width={68} height={28} rx={10} fill="#BFE4F8" stroke={INK} strokeWidth={5} />
							{[-34, 34].map((wx) => (
								<circle key={wx} cx={wx} cy={-8} r={13} fill="#39424E" stroke={INK} strokeWidth={4} />
							))}
						</g>
					);
				})
			: null}
	</g>
);

/** Đường hầm đã đào (từ x0 tới x1) + vỏ hầm (vòng) tới xr */
const Tunnel: React.FC<{x0?: number; x1: number; xr: number; hi?: number}> = ({x0 = -800, x1, xr, hi = -1}) => (
	<g>
		<rect x={x0} y={TY - TR} width={x1 - x0} height={TR * 2} fill="#2C3442" />
		{Array.from({length: Math.max(0, Math.floor((xr - x0) / RW))}, (_, i) => {
			const x = x0 + i * RW;
			const h = i === Math.floor((xr - x0) / RW) - 1 && hi >= 0;
			return (
				<g key={i}>
					<rect x={x} y={TY - TR} width={RW - 4} height={34} fill={h ? '#FFD23F' : i % 2 ? '#B9C1C9' : '#C9CFD6'} stroke={INK} strokeWidth={4} opacity={h ? 0.4 + 0.6 * hi : 1} />
					<rect x={x} y={TY + TR - 34} width={RW - 4} height={34} fill={h ? '#FFD23F' : i % 2 ? '#B9C1C9' : '#C9CFD6'} stroke={INK} strokeWidth={4} opacity={h ? 0.4 + 0.6 * hi : 1} />
				</g>
			);
		})}
		{Array.from({length: 8}, (_, i) => (
			<circle key={i} cx={x0 + 80 + i * 220} cy={TY - TR + 52} r={9} fill="#FFE9A8" opacity={x0 + 80 + i * 220 < xr ? 0.9 : 0} />
		))}
	</g>
);

/** Robot đào hầm nhìn ngang: x = mũi (bánh cắt), dài L */
const TBM: React.FC<{x: number; t: number; L?: number; spin?: number; cut?: number; belt?: number; jacks?: number}> = ({x, t, L = 760, spin = 1, cut = 0, belt = 0, jacks = 0}) => {
	const x0 = x - L;
	const off = (t * 140 * spin) % 60;
	return (
		<g>
			{jacks > 0
				? [-80, 0, 80].map((dy) => (
						<g key={dy}>
							<rect x={x0 - 30 - 50 * jacks} y={TY + dy - 12} width={40 + 50 * jacks} height={24} fill="#D5DEE8" stroke={INK} strokeWidth={5} />
							<rect x={x0 - 10} y={TY + dy - 20} width={30} height={40} fill="#F2B705" stroke={INK} strokeWidth={5} />
						</g>
					))
				: null}
			<rect x={x0} y={TY - TR + 8} width={L - 50} height={TR * 2 - 16} rx={18} fill="#F2B705" stroke={INK} strokeWidth={9} />
			<rect x={x0} y={TY - TR + 8} width={L - 50} height={40} rx={14} fill="#FFD95A" />
			{cut > 0 ? (
				<g opacity={cut}>
					<rect x={x0 + 20} y={TY - TR + 50} width={L - 100} height={TR * 2 - 100} rx={12} fill="#FFF4DA" stroke={INK} strokeWidth={6} />
					<rect x={x0 + 20} y={TY + 40} width={L - 100} height={22} fill="#39424E" />
					{Array.from({length: 10}, (_, i) => {
						const p = cyc(t * 0.5 * belt + i / 10);
						return <ellipse key={i} cx={lerp(x - 70, x0 + 30, p)} cy={TY + 32} rx={22} ry={13} fill={SOIL} stroke={INK} strokeWidth={4} />;
					})}
				</g>
			) : (
				[0.2, 0.45, 0.7].map((k) => <rect key={k} x={x0 + (L - 50) * k} y={TY - 40} width={70} height={80} rx={10} fill="#E0A33A" stroke={INK} strokeWidth={5} />)
			)}
			<rect x={x - 54} y={TY - TR - 4} width={40} height={TR * 2 + 8} rx={8} fill="#8C9AA8" stroke={INK} strokeWidth={8} />
			<g>
				<rect x={x - 20} y={TY - TR - 2} width={26} height={TR * 2 + 4} fill="#6C7B8A" stroke={INK} strokeWidth={6} />
				{Array.from({length: 7}, (_, i) => {
					const y = TY - TR + ((i * 60 + off) % (TR * 2 + 20)) - 10;
					return y > TY - TR - 4 && y < TY + TR ? <path key={i} d={`M ${x + 6},${y} l 26,10 l -26,10 Z`} fill="#D5DEE8" stroke={INK} strokeWidth={4} strokeLinejoin="round" /> : null;
				})}
			</g>
		</g>
	);
};

const Bus: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<rect x={-100} y={-80} width={200} height={70} rx={14} fill="#2FCB70" stroke={INK} strokeWidth={6} />
		{[-70, -30, 10, 50].map((wx) => (
			<rect key={wx} x={wx} y={-70} width={30} height={26} rx={4} fill="#BFE4F8" stroke={INK} strokeWidth={4} />
		))}
		{[-60, 60].map((wx) => (
			<circle key={wx} cx={wx} cy={-8} r={14} fill="#39424E" stroke={INK} strokeWidth={4} />
		))}
	</g>
);

export const DaoHamArt: React.FC<ArtProps> = ({shot, tau, t, b, family, uid}) => {
	const e = (n: string) => tau - b(n);
	const NX = 840; // mũi máy mặc định
	switch (shot) {
		case 'mo-dau': {
			return (
				<g>
					<Street t={t} />
					<Tunnel x1={NX} xr={NX - 760} />
					<TBM x={NX} t={t} />
					<Quest x={720} y={720} s={0.6} e={e('sap')} t={t} family={family} />
				</g>
			);
		}
		case 'doan': {
			const s = e('sut');
			const tilt = s > 0 ? easeOut(clamp01(s / 0.8)) * (1 + 0.1 * Math.sin(t * 20) * Math.max(0, 1 - s)) : 0;
			return (
				<g>
					<Street t={t} tilt={tilt} cars={false} />
					<rect x={-800} y={TY - TR} width={1500} height={TR * 2} fill="#2C3442" />
					<Person x={560} y={TY + TR - 6} t={t} s={0.85} helmet mood={s > 0 ? 'scared' : 'ok'} look={[0.8, -0.4]} handR={[90, -140]} handL={[40, -160]} />
					<path d={`M ${560 + 0.85 * 30},${TY + TR - 6 - 0.85 * 150} L ${560 + 0.85 * 170},${TY + TR - 6 - 0.85 * 40}`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
					<path d={`M ${560 + 0.85 * 170},${TY + TR - 6 - 0.85 * 60} l 30,-20 l 20,40 l -30,20 Z`} fill="#AEB6BF" stroke={INK} strokeWidth={5} />
					{s > 0
						? Array.from({length: 9}, (_, i) => {
								const p = clamp01(s * 1.4 - rnd(i) * 0.4);
								return <ellipse key={i} cx={420 + rnd(i + 3) * 260} cy={lerp(TY - TR, TY + TR - 20, easeOut(p))} rx={20 + rnd(i) * 14} ry={14} fill={SOIL} stroke={INK} strokeWidth={4} />;
							})
						: null}
					<Cross x={300} y={760} s={1.3} e={s - 0.3} />
				</g>
			);
		}
		case 'robot': {
			const k = e('robot');
			const m = e('bay');
			return (
				<g>
					<Street t={t} />
					<Tunnel x1={NX + 40} xr={-200} />
					<g opacity={fade(k + 0.6)}>
						<TBM x={NX + 40} t={t} L={1180} />
					</g>
					<path d={`M -330,${TY + TR + 50} L ${NX + 40},${TY + TR + 50}`} stroke="#FFFFFF" strokeWidth={10} opacity={fade(m)} />
					<Pill x={360} y={TY + TR + 50} text="~70 M" fs={54} family={family} e={m} bg="#FFD23F" />
					<Bus x={560} y={G - 8} s={0.9} />
					<Pill x={560} y={G - 170} text="XE BUÝT ~12 M" fs={34} family={family} e={m + 0.3} bg="#FFFFFF" />
				</g>
			);
		}
		case 'banh-cat': {
			const g = e('gam');
			return (
				<g>
					<Street t={t} cars={false} />
					<Tunnel x1={NX} xr={NX - 760} />
					<TBM x={NX} t={t} spin={0.6} />
					{g > 0
						? Array.from({length: 12}, (_, i) => {
								const p = cyc(t * 0.8 + i / 12);
								return <ellipse key={i} cx={NX + 22 + rnd(i) * 20} cy={TY - TR + rnd(i + 4) * TR * 2 * 0.6 + p * 150} rx={9 + rnd(i) * 7} ry={6 + rnd(i) * 4} fill={SOIL} stroke={INK} strokeWidth={3} opacity={1 - p} />;
							})
						: null}
					<Pill x={NX - 40} y={TY - TR - 60} text="BÁNH CẮT" fs={34} family={family} e={tau - 0.3} bg="#FFD23F" />
				</g>
			);
		}
		case 'giu-dat': {
			const k = e('ep');
			return (
				<g>
					<Street t={t} />
					<Tunnel x1={NX} xr={NX - 760} />
					<TBM x={NX} t={t} />
					{[-90, 0, 90].map((dy) => (
						<Arrow key={dy} x={NX + 30} y={TY + dy} len={130} w={40} e={k - Math.abs(dy) / 400} />
					))}
					<Pill x={NX - 300} y={TY - TR - 60} text="ÉP GIỮ MẶT ĐẤT" fs={40} family={family} e={k} bg="#FFFFFF" />
					<Tick x={720} y={760} s={1.2} e={e('sup')} />
				</g>
			);
		}
		case 'bang-tai': {
			const k = e('chuyen');
			return (
				<g>
					<Street t={t} cars={false} />
					<Tunnel x1={NX} xr={NX - 760} />
					<TBM x={NX} t={t} cut={1} belt={k > 0 ? 1 : 0.2} />
					{k > 0
						? Array.from({length: 6}, (_, i) => {
								const p = cyc(t * 0.3 + i / 6);
								return <ellipse key={i} cx={lerp(NX - 760, -200, p)} cy={TY + TR - 50} rx={26} ry={15} fill={SOIL} stroke={INK} strokeWidth={4} />;
							})
						: null}
					<Pill x={420} y={TY - TR - 60} text="BĂNG CHUYỀN" fs={40} family={family} e={k} bg="#FFD23F" />
					<Arrow x={300} y={TY + TR + 70} len={200} rot={180} w={40} fill="#FFFFFF" e={k} />
				</g>
			);
		}
		case 'lap-vo': {
			const kh = e('khoan');
			const adv = RW * 2 * easeInOut(clamp01(kh / 0.9));
			const lp = e('lap');
			const x = NX - RW * 2 + adv;
			const ringEnd = NX - 760 - RW * 2 + (lp > 0 ? RW * 2 : 0);
			return (
				<g>
					<Street t={t} cars={false} />
					<Tunnel x1={x} xr={ringEnd} hi={lp > 0 ? clamp01(lp / 0.4) : -1} />
					<TBM x={x} t={t} spin={kh > 0 && kh < 1 ? 1 : 0.2} />
					{kh > 0 ? (
						<g opacity={fade(kh)}>
							<path d={`M ${NX - RW * 2},${TY - TR - 40} L ${NX},${TY - TR - 40}`} stroke="#FFFFFF" strokeWidth={8} />
							<Pill x={NX - RW} y={TY - TR - 90} text="~1,2 M" fs={40} family={family} e={kh} bg="#FFD23F" />
						</g>
					) : null}
					{lp > 0 ? (
						<g>
							<path d={`M ${x - 760 + 60},${TY} Q ${ringEnd - 60},${TY - 40} ${ringEnd - RW / 2},${TY - TR + 40}`} stroke={INK} strokeWidth={18} fill="none" strokeLinecap="round" />
							<path d={`M ${x - 760 + 60},${TY} Q ${ringEnd - 60},${TY - 40} ${ringEnd - RW / 2},${TY - TR + 40}`} stroke="#F2B705" strokeWidth={8} fill="none" strokeLinecap="round" />
						</g>
					) : null}
					<Pill x={300} y={TY + TR + 70} text="VÒNG BÊ TÔNG MỚI" fs={40} family={family} e={lp} bg="#FFFFFF" />
				</g>
			);
		}
		case 'sau-tam': {
			const s = e('sau');
			const CX = 540;
			const CY = 1430;
			const R0 = 220;
			const R1 = 290;
			const seg = (i: number) => {
				const a0 = (-90 + i * 60 + 1.5) * (Math.PI / 180);
				const a1 = (-90 + (i + 1) * 60 - 1.5) * (Math.PI / 180);
				const P = (a: number, r: number) => `${CX + Math.cos(a) * r},${CY + Math.sin(a) * r}`;
				return `M ${P(a0, R1)} A ${R1},${R1} 0 0 1 ${P(a1, R1)} L ${P(a1, R0)} A ${R0},${R0} 0 0 0 ${P(a0, R0)} Z`;
			};
			return (
				<g>
					<Full uid={uid} a="#8A5A3C" b="#5A3A2E" y0={1000} y1={1900} />
					<circle cx={CX} cy={CY} r={R1 + 12} fill="#3B2A2B" />
					<circle cx={CX} cy={CY} r={R0} fill="#2C3442" />
					{Array.from({length: 6}, (_, i) => {
						const k = s - i * 0.32;
						if (k <= 0) {
							return null;
						}
						const am = ((-60 + i * 60) * Math.PI) / 180;
						const dd = (1 - easeOut(clamp01(k / 0.3))) * 160;
						return (
							<g key={i} transform={`translate(${-Math.cos(am) * dd},${-Math.sin(am) * dd})`}>
								<path d={seg(i)} fill={i % 2 ? '#C9CFD6' : '#B9C1C9'} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
								<Txt x={CX + Math.cos(am) * (R0 + R1) / 2} y={CY + Math.sin(am) * (R0 + R1) / 2} fs={44} family={family} fill="#16243A" stroke="#FFFFFF" sw={0.12}>
									{i + 1}
								</Txt>
							</g>
						);
					})}
					<Pill x={CX} y={CY} text="6 TẤM = 1 VÒNG" fs={40} family={family} e={e('nhan')} bg="#FFD23F" />
				</g>
			);
		}
		case 'bom-vua': {
			const p = e('bom');
			const k = easeInOut(clamp01(p / 1.6));
			const GY = 1430;
			return (
				<g>
					<Street t={t} cars={false} />
					<rect x={-800} y={GY} width={2600} height={46} fill="#1C1A1E" />
					<rect x={-800} y={GY} width={lerp(800, 2600, k)} height={46} fill="#8E969F" />
					{p > 0 && k < 1 ? <ellipse cx={lerp(0, 1800, k) - 800 + 800} cy={GY + 23} rx={30} ry={18} fill="#AEB6BF" /> : null}
					<rect x={-800} y={GY + 46} width={2600} height={100} fill="#C9CFD6" stroke={INK} strokeWidth={6} />
					{Array.from({length: 30}, (_, i) => (
						<path key={i} d={`M ${-800 + i * RW},${GY + 46} l 0,100`} stroke={INK} strokeWidth={4} />
					))}
					<rect x={-800} y={GY + 146} width={2600} height={300} fill="#2C3442" />
					<Pill x={200} y={GY - 60} text="KHE HỞ" fs={38} family={family} e={tau - 0.2} bg="#FFFFFF" />
					<Pill x={780} y={GY + 100} text="VỎ HẦM" fs={38} family={family} e={tau - 0.4} bg="#FFFFFF" />
					<Pill x={540} y={GY + 250} text="BƠM VỮA LẤP KÍN" fs={44} family={family} e={p} bg="#FFD23F" />
					<Tick x={720} y={760} s={1.2} e={e('lun')} />
				</g>
			);
		}
		case 'day-tien': {
			const k = e('ti');
			const go = easeInOut(clamp01(k / 1.0));
			const x = NX - RW + RW * go;
			return (
				<g>
					<Street t={t} cars={false} />
					<Tunnel x1={x} xr={NX - 760 - RW + (e('lai') > 0 ? RW : 0)} hi={e('lai') > 0 ? 1 : -1} />
					<TBM x={x} t={t} jacks={k > 0 ? go : 0.05} />
					<Pill x={Math.max(190, NX - 820)} y={TY - TR - 60} text="PÍT-TÔNG ĐẨY" fs={38} family={family} e={k} bg="#FFD23F" />
					{k > 0 ? <Arrow x={NX + 60} y={TY - TR - 60} len={150} w={44} e={k} /> : null}
					{e('lai') > 0 ? (
						<g transform={`translate(860,760) rotate(${t * 120})`}>
							<path d="M 0,-60 A 60,60 0 1 1 -60,0" stroke={INK} strokeWidth={22} fill="none" />
							<path d="M 0,-60 A 60,60 0 1 1 -60,0" stroke="#2FCB70" strokeWidth={12} fill="none" />
							<path d="M -86,-10 L -60,24 L -34,-10 Z" fill="#2FCB70" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
						</g>
					) : null}
				</g>
			);
		}
		case 'theo-doi': {
			const d = e('do');
			const c = e('chinh');
			return (
				<g>
					<Street t={t} cars={false} />
					<Tunnel x1={NX} xr={NX - 760} />
					<TBM x={NX} t={t} />
					<g transform={`translate(560,${G - 8})`}>
						<path d="M 0,-150 L -50,0 M 0,-150 L 50,0 M 0,-150 L 0,0" stroke={INK} strokeWidth={8} />
						<rect x={-34} y={-196} width={68} height={50} rx={8} fill="#F2B705" stroke={INK} strokeWidth={6} />
						<circle cx={34} cy={-172} r={12} fill="#7FC4EE" stroke={INK} strokeWidth={4} />
					</g>
					<Person x={440} y={G - 8} t={t} s={0.85} helmet shirt="#FF8A3D" mood={c > 0 ? 'happy' : 'think'} look={[0.8, -0.2]} handR={[90, -200]} />
					{d > 0 ? <path d={`M 610,${G - 180} L 700,${G - 200}`} stroke="#F0314A" strokeWidth={6} strokeDasharray="12 8" /> : null}
					<g transform={`translate(715,${G - 200}) scale(${pop(d)})`}>
						<circle r={22} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
						<circle r={9} fill="#F0314A" />
					</g>
					<Pill x={880} y={700} text="ĐO ĐỘ LÚN" fs={40} family={family} e={d} bg="#FFFFFF" />
					<Tick x={880} y={840} s={1} e={c} />
				</g>
			);
		}
		default: {
			const q = e('do');
			return (
				<g>
					<Street t={t} />
					<Tunnel x1={NX} xr={NX - 760} />
					<TBM x={NX} t={t} />
					<Watch x={250} y={800} r={110} k={cyc(t * 0.25)} label="24h" family={family} />
					<Card x={760} y={800} w={440} h={170} s={pop(q)} text="? MÉT" fs={96} family={family} />
					<Quest x={540} y={640} s={0.5} e={q - 0.2} t={t} family={family} />
					{q > 0 ? null : <Boom x={760} y={800} text="?" fs={10} family={family} e={0} />}
				</g>
			);
		}
	}
};
