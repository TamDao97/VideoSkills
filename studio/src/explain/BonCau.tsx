// Tập "Vì sao ống bồn cầu phải uốn cong?" — đoạn nước đọng chặn mùi cống, si-phông khi xả
import React from 'react';
import {clamp01, easeInOut, easeOut, lerp, rnd} from '../cartoon/draw';
import type {ArtProps} from './ChimDien';
import {Arrow, Boom, Cross, cyc, fade, Full, Pill, pop, Quest, Tick, Txt} from './Kit';
import {along} from './Nha';
import {INK, Person, type Pt} from './World';

const FL = 1236; // sàn
const REST = 850; // mực nước bình thường (bằng mép dưới đỉnh ống cong)

const BOWL = 'M 215,640 C 225,800 320,900 372,945 L 372,1000 Q 392,1040 450,1036 L 510,1014 C 560,900 606,800 610,640 Z';
const TRAP = 'M 440,985 C 540,1010 590,960 630,880 C 660,820 710,800 755,820 C 805,842 820,900 820,980 L 820,2700';
const TRAP_PTS: Pt[] = [[400, 700], [410, 900], [440, 985], [520, 990], [580, 950], [630, 880], [680, 822], [740, 814], [795, 850], [818, 920], [820, 1100], [820, 1560]];
const STRAIGHT = 'M 430,985 L 430,2700';

/** Tường phòng tắm + sàn cắt ngang */
const Bath: React.FC<{uid: string}> = ({uid}) => (
	<g>
		<Full uid={uid} a="#D8F0EE" b="#A9DDD8" y0={200} y1={1240} />
		{Array.from({length: 10}, (_, i) => (
			<path key={i} d={`M -600,${i * 130 + 60} L 1700,${i * 130 + 60} M ${i * 200 - 500},-200 L ${i * 200 - 500},${FL}`} stroke="#FFFFFF" strokeWidth={6} opacity={0.6} />
		))}
		<rect x={-600} y={FL} width={2400} height={1400} fill="#6B4430" />
		<rect x={-600} y={FL} width={2400} height={64} fill="#B9C5D0" stroke={INK} strokeWidth={8} />
	</g>
);

type TP = {
	uid: string;
	t: number;
	level?: number; // mực nước trong lòng bồn (y)
	full?: number; // 0..1: ống cong ngập nước hoàn toàn
	tank?: number; // 0..1 nước trong két
	pour?: number; // 0..1 dòng nước từ két
	straight?: boolean;
	hl?: number; // 0..1 vẽ sáng đường ống
	plug?: number; // 0..1 vùng nước đọng nhấp nháy
	opaque?: boolean; // nhìn bên ngoài, chưa cắt
	children?: React.ReactNode; // vẽ trong lòng ống (sau nước)
};

/** Bồn cầu cắt ngang (x 180–990, y 400–1236), ống thoát chạy xuống dưới sàn */
const Toilet: React.FC<TP> = ({uid, t, level = REST, full = 0, tank = 1, pour = 0, straight, hl = 0, plug = 0, opaque, children}) => {
	const pipe = straight ? STRAIGHT : TRAP;
	const wave = (y: number) => `M 100,2000 L 100,${y} ${Array.from({length: 24}, (_, i) => `L ${100 + i * 32},${(y + (3 + 7 * pour) * Math.sin(i * 0.9 + t * 5)).toFixed(1)}`).join(' ')} L 836,2000 Z`;
	return (
		<g>
			<path d={straight ? 'M 430,1200 L 430,2700' : 'M 820,1200 L 820,2700'} stroke={INK} strokeWidth={136} />
			<path d={straight ? 'M 430,1200 L 430,2700' : 'M 820,1200 L 820,2700'} stroke="#8E9AA6" strokeWidth={116} />
			<path d="M 240,1236 L 270,1090 C 250,1000 172,880 168,640 L 168,606 L 700,606 L 700,700 L 900,700 Q 916,860 912,1236 Z" fill="#FFFFFF" stroke={INK} strokeWidth={13} strokeLinejoin="round" />
			<path d="M 256,1220 L 286,1090 C 270,1000 210,900 196,760" fill="none" stroke="#C9DCE6" strokeWidth={16} strokeLinecap="round" />
			<rect x={690} y={420} width={290} height={286} rx={22} fill="#FFFFFF" stroke={INK} strokeWidth={13} />
			<rect x={668} y={396} width={334} height={46} rx={18} fill="#E9F1F7" stroke={INK} strokeWidth={11} />
			<rect x={800} y={370} width={70} height={30} rx={12} fill="#B9C5D0" stroke={INK} strokeWidth={8} />
			{opaque ? (
				<g fill="none" strokeLinecap="round" strokeLinejoin="round">
					<path d="M 440,985 C 540,1010 590,960 630,880 C 660,820 710,800 755,820 C 805,842 820,900 820,980 L 820,1226" stroke="#C9DCE6" strokeWidth={112} />
					<path d="M 440,985 C 540,1010 590,960 630,880 C 660,820 710,800 755,820 C 805,842 820,900 820,980 L 820,1226" stroke="#F4F8FB" strokeWidth={92} />
				</g>
			) : (
				<g>
					<rect x={712} y={462} width={246} height={224} rx={12} fill="#DCE8F0" stroke={INK} strokeWidth={7} />
					{tank > 0.02 ? <path d={`M 716,682 L 716,${lerp(682, 492, tank)} ${Array.from({length: 8}, (_, i) => `L ${716 + i * 34},${(lerp(682, 492, tank) + 5 * Math.sin(i + t * 5)).toFixed(1)}`).join(' ')} L 954,682 Z`} fill="#5BB9EE" /> : null}
					<defs>
						<mask id={`${uid}tm`} maskUnits="userSpaceOnUse" x={0} y={300} width={1200} height={2500}>
							<path d={BOWL} fill="#FFFFFF" />
							<path d={pipe} fill="none" stroke="#FFFFFF" strokeWidth={92} />
						</mask>
						<clipPath id={`${uid}up`}>
							<rect x={0} y={0} width={736} height={2000} />
						</clipPath>
					</defs>
					<path d={BOWL} fill="#DCE8F0" stroke={INK} strokeWidth={14} strokeLinejoin="round" />
					<path d={pipe} fill="none" stroke={INK} strokeWidth={108} />
					<g mask={`url(#${uid}tm)`}>
						<rect x={0} y={300} width={1200} height={2500} fill="#DCE8F0" />
						<rect x={straight ? 300 : 740} y={1180} width={260} height={1600} fill="#5A6675" />
						{!straight ? (
							<g>
								<path d={wave(level)} fill="#4FB3E8" clipPath={`url(#${uid}up)`} />
								<path d={`M 100,${level + 7} L 736,${level + 7}`} stroke="#FFFFFF" strokeWidth={8} opacity={0.7} />
								{full > 0 ? (
									<path d={TRAP} fill="none" stroke="#4FB3E8" strokeWidth={96} pathLength={1} strokeDasharray={`${full} 2`} />
								) : null}
								{full > 0.3
									? Array.from({length: 16}, (_, i) => {
											const [x, y] = along(TRAP_PTS.slice(2), cyc(t * 0.9 + i / 16) * full);
											return <ellipse key={i} cx={x + (rnd(i) - 0.5) * 50} cy={y + (rnd(i + 4) - 0.5) * 40} rx={11} ry={11} fill="#FFFFFF" opacity={0.65} />;
										})
									: null}
							</g>
						) : null}
						{plug > 0 ? <rect x={100} y={level} width={600} height={300} fill="#FFFFFF" opacity={plug * (0.3 + 0.22 * Math.sin(t * 7))} /> : null}
						{children}
					</g>
					<path d="M 616,640 L 702,640 L 702,610 L 616,610" fill="#FFFFFF" />
					{pour > 0 ? (
						<g opacity={pour}>
							<path d={`M 720,664 L 600,664 Q 540,668 ${520},${level + 10}`} fill="none" stroke="#4FB3E8" strokeWidth={48} strokeLinecap="round" />
							<path d={`M 720,658 L 600,658 Q 548,666 ${524},${level}`} fill="none" stroke="#FFFFFF" strokeWidth={9} strokeDasharray="34 26" strokeDashoffset={-t * 500} opacity={0.8} />
						</g>
					) : null}
				</g>
			)}
			{hl > 0 ? <path d="M 440,985 C 540,1010 590,960 630,880 C 660,820 710,800 755,820 C 805,842 820,900 820,980 L 820,1226" fill="none" stroke="#FFB800" strokeWidth={30} strokeLinecap="round" pathLength={1} strokeDasharray={`${hl} 2`} opacity={0.75 + 0.25 * Math.sin(t * 8)} /> : null}
			<rect x={140} y={584} width={500} height={34} rx={16} fill="#F0A35E" stroke={INK} strokeWidth={10} />
		</g>
	);
};

/** Một cuộn khí hôi */
const Puff: React.FC<{x: number; y: number; r: number; o?: number; face?: boolean}> = ({x, y, r, o = 1, face}) => (
	<g transform={`translate(${x},${y}) scale(${r / 40})`} opacity={o}>
		<path d="M -44,20 C -70,16 -66,-20 -40,-20 C -38,-52 6,-56 14,-30 C 44,-44 66,-6 42,14 C 40,38 6,40 -4,28 C -16,40 -40,36 -44,20 Z" fill="#9BCB3C" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		{face ? (
			<g>
				<path d="M -20,-12 l 12,6 M 22,-12 l -12,6" stroke={INK} strokeWidth={5} strokeLinecap="round" />
				<circle cx={-12} cy={2} r={4} fill={INK} />
				<circle cx={14} cy={2} r={4} fill={INK} />
				<path d="M -8,16 Q 2,10 12,16" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />
			</g>
		) : null}
	</g>
);

/** Khí hôi bò theo đường ống; back = tới cuối thì quay lại */
const Gas: React.FC<{pts: Pt[]; t: number; n: number; r?: number; back?: boolean; o?: number}> = ({pts, t, n, r = 40, back, o = 1}) => (
	<g>
		{Array.from({length: n}, (_, i) => {
			const c = cyc(t * 0.32 + i / n);
			const k = back ? (c < 0.6 ? c / 0.6 : 1 - (c - 0.6) / 0.4) : c;
			const [x, y] = along(pts, k);
			return <Puff key={i} x={x + 10 * Math.sin(t * 3 + i * 2)} y={y} r={r * (0.8 + 0.3 * rnd(i))} o={o * Math.min(1, c * 8, (1 - c) * 8)} face={i % 2 === 0} />;
		})}
	</g>
);

const Duck: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} stroke={INK} strokeWidth={6} strokeLinejoin="round">
		<path d="M -40,0 Q -52,-24 -44,-34 Q -24,-20 0,-22 Q 40,-20 38,8 Q 30,30 -8,28 Q -34,26 -40,0 Z" fill="#FFD23F" />
		<circle cx={22} cy={-34} r={22} fill="#FFD23F" />
		<path d="M 40,-38 L 60,-32 L 40,-24 Z" fill="#FF7B39" />
		<circle cx={26} cy={-40} r={3.5} fill={INK} stroke="none" />
	</g>
);

const Paper: React.FC<{x: number; y: number; rot: number}> = ({x, y, rot}) => <path transform={`translate(${x},${y}) rotate(${rot})`} d="M -26,-18 Q 0,-28 26,-16 L 22,18 Q 0,8 -24,20 Z" fill="#FFFFFF" stroke={INK} strokeWidth={5} strokeLinejoin="round" />;

/** Nút chai (hình ảnh hoá "nút nước") */
const Cork: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 0}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
		<path d="M -46,-60 L 46,-60 L 34,60 L -34,60 Z" fill="#E7B77A" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
		<ellipse cx={0} cy={-60} rx={46} ry={14} fill="#F4D3A2" stroke={INK} strokeWidth={9} />
		{[[-14, -20], [12, 4], [-6, 32], [20, -30]].map(([a, c]) => (
			<circle key={a} cx={a} cy={c} r={5} fill="#A66B40" />
		))}
	</g>
);

const small = (c: React.ReactNode) => <g transform="translate(330,346) scale(0.72)">{c}</g>;

export const BonCauArt: React.FC<ArtProps> = ({shot, tau, t, b, family, uid}) => {
	const e = (n: string) => tau - b(n);
	switch (shot) {
		case 'mo-dau':
			return (
				<g>
					<Bath uid={uid} />
					<Toilet uid={uid} t={t} opaque hl={easeInOut(clamp01(e('cong') / 1.1))} />
					<Quest x={400} y={480} s={0.75} n={3} e={e('lam')} t={t} family={family} />
				</g>
			);
		case 'doan': {
			const f = cyc(tau * 0.55);
			return (
				<g>
					<Bath uid={uid} />
					<Toilet uid={uid} t={t} straight>
						<Duck x={430} y={lerp(680, 1500, f * f)} rot={f * 300} s={0.85} />
						<Paper x={400} y={lerp(700, 1500, cyc(tau * 0.55 + 0.5) ** 2)} rot={f * 200} />
					</Toilet>
					<Arrow x={560} y={860} len={230} rot={90} w={54} e={e('thang')} />
					<Pill x={690} y={800} text="ỐNG THẲNG" fs={46} family={family} e={e('thang')} />
					<Quest x={390} y={450} s={0.7} e={e('nhanh')} t={t} family={family} />
				</g>
			);
		}
		case 'ong-thang': {
			const g = e('mui');
			return (
				<g>
					<Bath uid={uid} />
					{small(
						<>
							<Toilet uid={uid} t={t} straight />
							{g > 0 ? <Gas pts={[[430, 1500], [430, 900], [400, 620], [330, 420], [120, 320]]} t={tau} n={7} r={52} o={fade(g)} /> : null}
						</>,
					)}
					{e('nha') > 0 ? <Gas pts={[[560, 640], [420, 520], [220, 440], [40, 560]]} t={tau + 0.4} n={4} r={56} o={fade(e('nha'))} /> : null}
					<Person x={210} y={FL - 2} s={1.25} t={t} bare mood={g > 0.3 ? 'scared' : 'ok'} look={[0.8, 0]} handL={g > 0.3 ? [-14, -226] : [-78, -120]} handR={g > 0.3 ? [16, -224] : [78, -120]} />
					<Cross x={880} y={480} s={1.5} e={e('nha')} />
				</g>
			);
		}
		case 'nut-nuoc': {
			const n = e('nut');
			return (
				<g>
					<Bath uid={uid} />
					<Toilet uid={uid} t={t} plug={fade(e('giu'))} />
					{n > 0 ? (
						<g opacity={fade(n)}>
							<Cork x={545} y={1000} s={0.8 * pop(n)} rot={64} />
						</g>
					) : null}
					<Pill x={400} y={760} text="NÚT NƯỚC" fs={42} family={family} e={n} bg="#FFD23F" />
				</g>
			);
		}
		case 'chan-mui': {
			return (
				<g>
					<Bath uid={uid} />
					{small(
						<>
							<Toilet uid={uid} t={t} plug={e('chan') > 0 ? 0.7 : 0} />
							<Gas pts={[[820, 1500], [820, 960], [790, 860], [735, 820], [690, 838]]} t={tau} n={6} r={36} back />
						</>,
					)}
					<Person x={210} y={FL - 2} s={1.25} t={t} bare mood={e('thom') > 0 ? 'happy' : 'ok'} look={[0.5, -0.2]} handL={e('thom') > 0 ? [-96, -210] : [-78, -120]} handR={e('thom') > 0 ? [96, -210] : [78, -120]} />
					<Tick x={210} y={660} s={1.5} e={e('thom')} />
				</g>
			);
		}
		case 'xa-nuoc': {
			const p = e('ket');
			const d = e('day');
			const tank = 1 - easeInOut(clamp01(p / 2.4));
			return (
				<g>
					<Bath uid={uid} />
					<Toilet uid={uid} t={t} tank={tank} pour={clamp01(p / 0.2) * (tank > 0.03 ? 1 : 0.4)} level={lerp(REST, 730, easeInOut(clamp01((p - 0.3) / 1.2)))} full={easeInOut(clamp01(d / 0.9))}>
						<Duck x={360 + 14 * Math.sin(t * 6)} y={lerp(REST, 730, easeInOut(clamp01((p - 0.3) / 1.2))) - 8} s={0.8} rot={8 * Math.sin(t * 5)} />
					</Toilet>
					<Arrow x={640} y={520} len={150} rot={180} w={40} e={p} fill="#7FC4EE" />
				</g>
			);
		}
		case 'si-phong': {
			const k = e('keo');
			const s = e('ten');
			const f = clamp01(k / 1.5);
			const [dx, dy] = along(TRAP_PTS, f);
			const [px, py] = along(TRAP_PTS, clamp01((k - 0.35) / 1.5));
			return (
				<g>
					<Bath uid={uid} />
					<Toilet uid={uid} t={t} tank={0} level={lerp(730, 965, easeInOut(clamp01(k / 2)))} full={1} pour={0}>
						<Duck x={k > 0 ? dx : 360} y={k > 0 ? dy : 722} s={0.8} rot={k > 0 ? k * 260 : 8 * Math.sin(t * 5)} />
						<Paper x={k > 0.35 ? px : 470} y={k > 0.35 ? py : 726} rot={t * 90} />
					</Toilet>
					<path d={TRAP} fill="none" stroke="#FFD23F" strokeWidth={16} strokeDasharray="50 40" strokeDashoffset={-t * 460} strokeLinecap="round" opacity={0.9 * fade(e('hut'))} />
					<Pill x={420} y={470} text="LỰC HÚT" fs={54} family={family} e={e('hut')} bg="#FFD23F" />
					<Pill x={400} y={1175} text="SI-PHÔNG" fs={56} family={family} e={s} bg="#FFFFFF" />
				</g>
			);
		}
		case 'uc-uc': {
			const g = e('khi');
			const stop = e('dung');
			return (
				<g>
					<Bath uid={uid} />
					<Toilet uid={uid} t={t} tank={0} level={965} full={stop > 0 ? 0 : 1 - 0.55 * clamp01(g / 1.4)}>
						{g > 0
							? Array.from({length: 9}, (_, i) => {
									const c = cyc(g * 0.9 + i / 9);
									const [x, y] = along(TRAP_PTS.slice(2, 9), c);
									return <circle key={i} cx={x + 14 * Math.sin(i * 3)} cy={y} r={14 + rnd(i) * 16} fill="#FFFFFF" stroke="#2F7FD1" strokeWidth={5} opacity={0.95} />;
								})
							: null}
					</Toilet>
					{g > 0 ? <Arrow x={330} y={700} len={190} rot={70} w={42} fill="#FFFFFF" e={g} /> : null}
					<Pill x={330} y={500} text="KHÔNG KHÍ" fs={46} family={family} e={g} />
					<Boom x={490} y={1120} text="ỤC! ỤC!" fs={78} family={family} e={e('uc')} />
				</g>
			);
		}
		case 'nuoc-moi': {
			const n = e('chay');
			const k = easeInOut(clamp01(n / 1.6));
			return (
				<g>
					<Bath uid={uid} />
					<Toilet uid={uid} t={t} tank={0.15 + 0.7 * k} pour={n > 0 && k < 1 ? 0.6 : 0} level={lerp(965, REST, k)} plug={e('nut') > 0 ? 1 : 0} />
					<Cork x={545} y={1000} s={0.8 * pop(e('nut'))} rot={64} />
					<Tick x={330} y={480} s={1.6} e={e('san')} />
				</g>
			);
		}
		case 'nam-1775': {
			const n = e('nam');
			const k = easeInOut(clamp01((tau - 0.3) / 1.8));
			return (
				<g>
					<Full uid={uid} a="#A66B40" b="#7A4A2E" y0={200} y1={1300} />
					<g transform="translate(540,790) rotate(-2)">
						<path d="M -400,-450 L 390,-460 L 402,430 L 330,442 L 250,428 L -392,446 Z" fill="#F3E2C2" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
						<path d="M -370,-420 L 360,-430 M -370,-420 L -366,410" stroke="#C9A56B" strokeWidth={5} />
						<g fill="none" stroke="#5E3D2A" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" pathLength={1}>
							<path pathLength={1} strokeDasharray={`${k} 2`} d="M -260,-260 L 40,-260 C 30,-120 -20,-60 -60,-20 L -150,-20 C -200,-70 -250,-130 -260,-260 Z" />
							<path pathLength={1} strokeDasharray={`${clamp01(k * 1.4 - 0.4)} 2`} d="M -150,-20 L -150,70 C -150,190 20,190 30,80 C 36,-10 170,-10 176,90 L 176,270 M -60,-20 L -60,60 C -60,96 -40,96 -34,60 C -20,-110 260,-110 262,80 L 262,270" />
						</g>
						<path d="M -138,64 L -72,64 C -62,112 -24,100 -20,50 L 22,60 C 10,170 -136,170 -138,64 Z" fill="#4FB3E8" opacity={0.75 * fade(k - 0.9, 0.1)} />
						<path d="M -340,320 l 180,0 M -340,350 l 130,0 M -340,-380 l 220,0" stroke="#C9A56B" strokeWidth={8} strokeLinecap="round" />
					</g>
					<g transform={`translate(790,1080) rotate(-6) scale(${pop(n)})`}>
						<rect x={-190} y={-100} width={380} height={200} rx={26} fill="#F0314A" stroke={INK} strokeWidth={12} />
						<Txt x={0} y={4} fs={140} family={family}>
							1775
						</Txt>
					</g>
				</g>
			);
		}
		case 'chau-rua': {
			const o = easeInOut(clamp01(e('mo') / 0.5));
			const c = e('cong');
			const p = 'M 470,640 L 470,860 C 470,1010 670,1010 670,860 C 670,810 700,800 740,800 L 900,800';
			return (
				<g>
					<Bath uid={uid} />
					<rect x={130} y={560} width={820} height={676} fill="#C98B5B" stroke={INK} strokeWidth={12} />
					<rect x={166} y={620} width={748} height={590} fill="#5E3D2A" stroke={INK} strokeWidth={8} />
					<path d={p} fill="none" stroke={INK} strokeWidth={92} />
					<path d={p} fill="none" stroke="#D5DEE8" strokeWidth={70} />
					<path d="M 470,874 C 476,1008 664,1008 670,874" fill="none" stroke="#4FB3E8" strokeWidth={54} />
					{c > 0 ? <path d="M 470,874 C 476,1008 664,1008 670,874" fill="none" stroke="#FFFFFF" strokeWidth={54} opacity={0.3 + 0.25 * Math.sin(t * 7)} /> : null}
					<path d="M 450,700 L 450,850" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={0.8} />
					{[0, 1].map((i) => {
						const w = 374 * (1 - 0.86 * o);
						return (
							<g key={i}>
								<rect x={i ? 914 - w : 166} y={620} width={w} height={590} fill="#E0A872" stroke={INK} strokeWidth={9} />
								<circle cx={i ? 914 - w + 30 : 166 + w - 30} cy={900} r={14} fill="#FFD23F" stroke={INK} strokeWidth={6} />
							</g>
						);
					})}
					<path d="M 250,540 Q 270,590 470,600 Q 670,590 690,540 Z" fill="#DCE8F0" stroke={INK} strokeWidth={10} />
					<rect x={90} y={530} width={900} height={46} rx={12} fill="#FFFFFF" stroke={INK} strokeWidth={11} />
					<path d="M 760,530 L 760,420 Q 760,360 690,360 L 560,360 L 560,410" fill="none" stroke={INK} strokeWidth={52} strokeLinejoin="round" />
					<path d="M 760,530 L 760,420 Q 760,360 690,360 L 560,360 L 560,410" fill="none" stroke="#B9C5D0" strokeWidth={32} strokeLinejoin="round" />
					<Pill x={570} y={1110} text="CŨNG CÓ NÚT NƯỚC" fs={50} family={family} e={c} bg="#FFD23F" />
				</g>
			);
		}
		default: {
			const g = e('mui');
			return (
				<g>
					<Bath uid={uid} />
					<path d="M -40,240 L 260,240 M -40,240 L -40,560 M -40,240 L 190,470 M 120,240 Q 110,350 -40,360 M 210,240 Q 200,440 -40,450" stroke="#FFFFFF" strokeWidth={7} fill="none" />
					<circle cx={190} cy={500 + 20 * Math.sin(t * 2)} r={18} fill={INK} />
					<path d={`M 190,240 L 190,${490 + 20 * Math.sin(t * 2)}`} stroke={INK} strokeWidth={4} />
					<rect x={660} y={FL - 100} width={260} height={400} fill="#5A6675" stroke={INK} strokeWidth={11} />
					<rect x={-600} y={FL - 110} width={2400} height={36} fill="#D5E4EA" stroke={INK} strokeWidth={8} />
					<rect x={650} y={FL - 118} width={280} height={46} rx={10} fill="#8E9AA6" stroke={INK} strokeWidth={9} />
					{[0, 1, 2, 3, 4].map((i) => (
						<rect key={i} x={680 + i * 46} y={FL - 106} width={26} height={22} rx={6} fill={INK} />
					))}
					{g > 0 ? <Gas pts={[[790, 1110], [780, 900], [720, 700], [820, 480]]} t={tau} n={6} r={56} o={fade(g)} /> : null}
					<Person x={270} y={FL - 114} s={1.4} t={t} mood={g > 0 ? 'scared' : 'happy'} look={[0.8, 0]} handL={[-92, -110]} handR={g > 0 ? [18, -224] : [78, -120]} />
					<g transform="translate(110,1120)">
						<path d="M -20,-150 L -20,-230 L 30,-230 L 30,-150" fill="none" stroke={INK} strokeWidth={12} />
						<rect x={-70} y={-150} width={150} height={150} rx={18} fill="#2F7FD1" stroke={INK} strokeWidth={10} />
						<path d="M -30,-150 L -30,0 M 40,-150 L 40,0" stroke={INK} strokeWidth={6} opacity={0.4} />
					</g>
					<Quest x={600} y={450} s={0.75} e={e('do')} t={t} family={family} />
				</g>
			);
		}
	}
};
