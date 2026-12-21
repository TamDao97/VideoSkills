// Tập "Máy bay bị sét đánh thì sao?"
import React from 'react';
import {clamp01, easeInOut, easeOut, lerp, rnd} from '../cartoon/draw';
import type {ArtProps} from './ChimDien';
import {Boom, cyc, DarkCloud, El, fade, Full, Noodle, Pill, Plane, pop, Quest, Storm, Tick, Txt} from './Kit';
import {Bolt, Flow, G, INK, Person, type Pt} from './World';

const PX = 510;
const PY = 830;
const PS = 1.85;
const at = (x: number, y: number): Pt => [PX + x * PS, PY + y * PS];
// đường dòng điện chạy theo vỏ trên và vỏ dưới, từ mũi ra đuôi
const TOP: Pt[] = [at(222, 0), at(190, -32), at(130, -46), at(0, -46), at(-125, -46), at(-178, -92), at(-206, -104)];
const BOT: Pt[] = [at(222, 0), at(195, 26), at(130, 37), at(0, 37), at(-110, 37), at(-175, 20), at(-206, -14)];

const CX = 540;
const CY = 860;
const R = 400;
const RING: Pt[] = Array.from({length: 49}, (_, i) => {
	const a = -Math.PI / 2 + (i / 48) * Math.PI * 2;
	return [CX + Math.cos(a) * (R + 4), CY + Math.sin(a) * (R + 4)] as Pt;
});

/** Cắt ngang thân máy bay: vỏ tròn, ghế, khoang hành lý */
const Cabin: React.FC<{t: number; uid: string; glow: number; eat?: boolean}> = ({t, uid, glow, eat}) => (
	<g>
		<defs>
			<clipPath id={`${uid}cab`}>
				<circle cx={CX} cy={CY} r={R - 22} />
			</clipPath>
		</defs>
		<circle cx={CX} cy={CY} r={R + 26} fill="#C9D4DF" stroke={INK} strokeWidth={14} />
		{glow > 0 ? <circle cx={CX} cy={CY} r={R + 4} fill="none" stroke="#FFD93B" strokeWidth={40} opacity={glow * (0.75 + 0.2 * Math.sin(t * 12))} /> : null}
		<circle cx={CX} cy={CY} r={R - 20} fill="#FBF3E3" stroke={INK} strokeWidth={12} />
		<g clipPath={`url(#${uid}cab)`}>
			<path d={`M ${CX - 400},${CY - 190} Q ${CX},${CY - 300} ${CX + 400},${CY - 190} L ${CX + 400},${CY - 420} L ${CX - 400},${CY - 420} Z`} fill="#E3D8C2" stroke={INK} strokeWidth={8} />
			{[-1, 1].map((d) => (
				<g key={d}>
					<rect x={CX + d * 350 - 34} y={CY - 130} width={68} height={120} rx={30} fill="#5F7398" stroke={INK} strokeWidth={9} />
				</g>
			))}
			{[-170, 170].map((x, i) => (
				<g key={x}>
					<rect x={CX + x - 92} y={CY - 150} width={184} height={300} rx={40} fill="#2F7FD1" stroke={INK} strokeWidth={10} />
					<rect x={CX + x - 62} y={CY - 180} width={124} height={80} rx={26} fill="#4FA0E8" stroke={INK} strokeWidth={9} />
					<Person x={CX + x} y={CY + 190} s={0.96} t={t} bare={i === 1} mood="happy" shirt={i ? '#57B368' : '#FF8A3D'} ears={i === 0} handL={eat && i === 0 ? [-26, -158] : [-58, -112]} handR={eat && i === 0 ? [34, -168] : [58, -112]} />
					{eat && i === 0 ? <Noodle x={CX + x + 4} y={CY + 26} s={0.8} t={t} /> : null}
					<rect x={CX + x - 104} y={CY + 96} width={208} height={70} rx={24} fill="#2468AE" stroke={INK} strokeWidth={10} />
				</g>
			))}
			<rect x={CX - 420} y={CY + 160} width={840} height={30} fill="#8996A6" stroke={INK} strokeWidth={9} />
			<rect x={CX - 420} y={CY + 190} width={840} height={260} fill="#39485E" />
			{[[-210, '#E94F64', 120], [-70, '#FFD23F', 110], [66, '#5CCB7F', 130], [210, '#FF9F1C', 96]].map(([x, c, w]) => (
				<g key={String(x)}>
					<rect x={CX + Number(x) - Number(w) / 2} y={CY + 234} width={Number(w)} height={92} rx={14} fill={String(c)} stroke={INK} strokeWidth={8} />
					<path d={`M ${CX + Number(x) - 22},${CY + 234} l 0,-20 l 44,0 l 0,20`} fill="none" stroke={INK} strokeWidth={8} />
				</g>
			))}
		</g>
	</g>
);

/** Lát vỏ phóng to: các lớp xếp chồng. mesh 0..1 = lớp lưới dẫn điện trượt vào */
const Skin: React.FC<{mesh: number; uid: string}> = ({mesh, uid}) => {
	const y = 800;
	const up = 78 * clamp01(mesh * 2);
	return (
		<g>
			<defs>
				<pattern id={`${uid}wv`} width={56} height={56} patternUnits="userSpaceOnUse">
					<rect width={56} height={56} fill="#4B5568" />
					<path d="M 0,14 L 28,14 M 28,42 L 56,42" stroke="#6B7890" strokeWidth={20} />
					<path d="M 14,28 L 14,56 M 42,0 L 42,28" stroke="#39424F" strokeWidth={20} />
				</pattern>
				<pattern id={`${uid}ms`} width={48} height={48} patternUnits="userSpaceOnUse">
					<rect width={48} height={48} fill="#7A4A12" />
					<path d="M 0,0 L 48,48 M 48,0 L 0,48" stroke="#FFB347" strokeWidth={9} />
				</pattern>
			</defs>
			{mesh > 0 ? <rect x={lerp(1500, -600, easeInOut(clamp01((mesh - 0.15) / 0.85)))} y={y - 66} width={2300} height={64} fill={`url(#${uid}ms)`} stroke={INK} strokeWidth={11} /> : null}
			<rect x={-600} y={y - 64 - up} width={2300} height={56} fill="#E8EEF4" stroke={INK} strokeWidth={11} />
			<rect x={-600} y={y} width={2300} height={130} fill={`url(#${uid}wv)`} stroke={INK} strokeWidth={12} />
			<rect x={-600} y={y + 130} width={2300} height={130} fill={`url(#${uid}wv)`} stroke={INK} strokeWidth={12} />
			<rect x={-600} y={y + 260} width={2300} height={50} fill="#FBF3E3" stroke={INK} strokeWidth={11} />
		</g>
	);
};

export const MayBayArt: React.FC<ArtProps> = ({shot, tau, t, b, family, uid}) => {
	const e = (n: string) => tau - b(n);
	const bob = 10 * Math.sin(t * 2.2);
	const flashOf = (z: number) => (z > 0 ? Math.max(0, 1 - z / 0.35) : 0);
	switch (shot) {
		case 'mo-dau': {
			const z = e('set');
			const nose = at(216, -6);
			return (
				<g>
					<Storm uid={uid} t={t} bottom={4000} speed={260} flash={flashOf(z)} />
					<DarkCloud x={780} y={300} s={1.4} c="#39435C" d="#2C354B" />
					<Plane x={PX} y={PY + bob * (z > 0 ? 0 : 1)} s={PS} rot={-4 + (z > 0 && z < 0.8 ? 4 * Math.sin(z * 50) * (1 - z) : 0)} glow={z > 0 && z < 1.4 ? 0.9 : 0} />
					{z > 0 && z < 1.5 ? (
						<g>
							<Bolt pts={[[760, 330], [860, 460], [800, 600], [nose[0], nose[1] - 30]]} t={t} w={16} amp={34} />
							<Bolt pts={[[860, 460], [990, 520]]} t={t} w={7} amp={24} seed={2} />
							<circle cx={nose[0]} cy={nose[1] - 26} r={90 + 20 * Math.sin(t * 40)} fill="#FFF6C2" opacity={0.75} />
						</g>
					) : null}
				</g>
			);
		}
		case 'doan': {
			const k = e('roi');
			return (
				<g>
					<Storm uid={uid} t={t} rain={0} />
					<Person x={330} y={G - 4} s={1.35} t={t} mood="scared" look={[0.5, -0.9]} handL={[-62, -230]} handR={[62, -230]} />
					<circle cx={430} cy={850} r={22} fill="#FFF" stroke={INK} strokeWidth={9} />
					<circle cx={490} cy={790} r={34} fill="#FFF" stroke={INK} strokeWidth={10} />
					<g transform={`translate(620,560) scale(${pop(tau, 0.35)})`}>
						<path d="M -330,90 C -440,70 -430,-90 -320,-100 C -300,-230 -110,-260 -40,-180 C 40,-270 250,-240 270,-120 C 400,-110 410,80 290,100 C 260,200 60,220 10,160 C -60,220 -280,210 -330,90 Z" fill="#FFFFFF" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
						<Plane x={-20 + (k > 0 ? 40 * clamp01(k / 0.5) : 0)} y={-30 + (k > 0 ? 70 * clamp01(k / 0.6) : 0)} s={1.05} rot={lerp(0, 24, clamp01(k / 0.4))} burn />
						{Array.from({length: 7}, (_, i) => {
							const p = cyc(t * 0.8 + i / 7);
							return <circle key={i} cx={-60 - p * 120 + i * 12} cy={-70 - p * 70} r={16 + p * 30} fill={i % 2 ? '#6A6F78' : '#FF7A2F'} opacity={0.8 * (1 - p)} />;
						})}
					</g>
					<Quest x={880} y={960} s={0.8} e={tau - 0.4} t={t} family={family} n={2} />
				</g>
			);
		}
		case 'khong-sao': {
			const z = e('chop');
			const n = e('no');
			const wow = (z > 0 && z < 1.1) || (n > 0 && n < 0.7);
			return (
				<g>
					<Full uid={uid} a="#F3EBDD" b="#D9CBB2" y0={200} y1={1500} />
					{[-190, 300, 790].map((x, i) => (
						<g key={x}>
							<rect x={x - 28} y={352} width={366} height={486} rx={150} fill="#FFFFFF" stroke={INK} strokeWidth={12} />
							<clipPath id={`${uid}w${i}`}>
								<rect x={x} y={380} width={310} height={430} rx={130} />
							</clipPath>
							<g clipPath={`url(#${uid}w${i})`}>
								<rect x={x} y={380} width={310} height={430} fill="#3D4A68" />
								<DarkCloud x={x + 310 - cyc(t * 0.35 + i * 0.4) * 700 + 200} y={560} s={0.8} />
								{Array.from({length: 8}, (_, j) => {
									const p = cyc(t * 1.8 + rnd(j + i * 9));
									return <path key={j} d={`M ${x + 360 - p * 420},${400 + rnd(j * 3) * 380} l -46,14`} stroke="#CFE3F7" strokeWidth={5} opacity={0.6} strokeLinecap="round" />;
								})}
								{z > 0 && z < 0.6 ? (
									<g>
										<rect x={x} y={380} width={310} height={430} fill="#FFFFFF" opacity={Math.max(0, 0.95 - z * 1.4)} />
										<Bolt pts={[[x + 210, 370], [x + 130, 560], [x + 190, 820]]} t={t} w={10} amp={26} seed={i} />
									</g>
								) : null}
							</g>
							<rect x={x} y={380} width={310} height={430} rx={130} fill="none" stroke={INK} strokeWidth={10} />
						</g>
					))}
					<rect x={-2000} y={880} width={5200} height={20} fill="#C4B393" />
					<rect x={290} y={760} width={420} height={900} rx={90} fill="#2F7FD1" stroke={INK} strokeWidth={14} />
					<rect x={350} y={690} width={300} height={170} rx={60} fill="#4FA0E8" stroke={INK} strokeWidth={13} />
					<Person x={500} y={1500} s={2.2} t={t} bare ears mood={wow ? 'wow' : 'happy'} spike={wow ? 0.35 : 0} look={[wow ? 0.7 : 0, 0]} handL={[-34, -150]} handR={[44, -164]} />
					<Noodle x={510} y={1172 - (wow ? 18 : 0)} s={1.7} t={t} />
					<Boom x={770} y={700} text="ĐOÀNG!" fs={92} family={family} e={n > 1.3 ? 0 : n} rot={7} />
				</g>
			);
		}
		case 'moi-nam': {
			const my = e('my');
			const a = e('hon');
			const k = clamp01((tau - 0.3) / Math.max(1, b('hon') - 0.3)) * 12;
			const cell = (i: number): Pt => [250 + (i % 4) * 194, 640 + Math.floor(i / 4) * 206];
			const hits = [4, 9];
			return (
				<g>
					<Full uid={uid} a="#9AD3F5" b="#DDF1FB" y0={0} y1={1500} />
					<g transform={`translate(0,${lerp(60, 0, easeOut(tau / 0.4))})`}>
						<rect x={112} y={350} width={856} height={910} rx={40} fill="#FFFFFF" stroke={INK} strokeWidth={13} />
						<path d="M 112,500 L 112,390 Q 112,350 152,350 L 928,350 Q 968,350 968,390 L 968,500 Z" fill="#E0243E" stroke={INK} strokeWidth={13} />
						{[260, 420, 660, 820].map((x) => (
							<rect key={x} x={x - 12} y={316} width={24} height={72} rx={12} fill="#8996A6" stroke={INK} strokeWidth={8} />
						))}
						<Txt x={540} y={440} fs={72} family={family}>
							MỘT NĂM
						</Txt>
						{Array.from({length: 12}, (_, i) => {
							const [x, y] = cell(i);
							const on = k > i;
							return (
								<g key={i}>
									<rect x={x - 84} y={y - 88} width={168} height={176} rx={22} fill={on ? '#E6F4FE' : '#F4F6F8'} stroke={INK} strokeOpacity={on ? 0.9 : 0.35} strokeWidth={7} />
									<text x={x} y={y - 44} textAnchor="middle" dominantBaseline="central" fontFamily={family} fontWeight={800} fontSize={36} fill={INK} opacity={on ? 1 : 0.5}>
										{`T${i + 1}`}
									</text>
								</g>
							);
						})}
						{k < 12 ? <Plane x={cell(Math.min(11, Math.floor(k)))[0]} y={cell(Math.min(11, Math.floor(k)))[1] + 22} s={0.32} /> : null}
						{hits.map((m, i) => {
							const z = a - i * 0.45;
							const [x, y] = cell(m);
							return z > 0 ? (
								<g key={m} transform={`translate(${x},${y + 18}) rotate(${-8 + i * 14}) scale(${lerp(2.2, 1, easeOut(z / 0.2))})`}>
									<circle r={64} fill="#FFD23F" stroke={INK} strokeWidth={9} />
									<path d="M 12,-46 L -26,10 L -2,10 L -14,46 L 28,-8 L 4,-8 Z" fill="#E0243E" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
								</g>
							) : null;
						})}
					</g>
					<Pill x={540} y={1262} text="ƯỚC TÍNH Ở MỸ" fs={40} family={family} e={my} bg="#FFD23F" />
				</g>
			);
		}
		case 'cham-ngoi': {
			const z = e('moi');
			const come = easeOut(clamp01((tau + 0.15) / Math.max(0.8, b('moi'))));
			const x = lerp(-420, PX, come);
			const spark = z > 0 && (z < 0.9 || Math.sin(z * 9) > -0.2);
			const nose: Pt = [x + 222 * PS, PY];
			const tail: Pt = [x - 206 * PS, PY - 96 * PS];
			return (
				<g>
					<Storm uid={uid} t={t} bottom={4000} rain={0.4} speed={180} clouds={false} flash={flashOf(z)} />
					{[[180, 480, 1.5], [620, 420, 1.8], [1000, 520, 1.5], [240, 1180, 1.6], [760, 1220, 1.8]].map(([cx, cy, s], i) => (
						<DarkCloud key={i} x={cx + 14 * Math.sin(t + i)} y={cy} s={s} c={i % 2 ? '#4B5873' : '#56637F'} />
					))}
					{Array.from({length: 18}, (_, i) => {
						const up = i < 10;
						return <El key={i} x={70 + ((i * 211) % 960)} y={(up ? 400 : 1120) + rnd(i) * 150 + 12 * Math.sin(t * 3 + i)} r={26} t={t} seed={i} mood={z > 0 ? 'hoang' : 'vui'} />;
					})}
					<Plane x={x} y={PY} s={PS} glow={z > 0 ? 0.85 : 0} rot={-2} />
					{spark ? (
						<g>
							<Bolt pts={[nose, [nose[0] + 40, nose[1] - 130], [nose[0] - 30, nose[1] - 260], [nose[0] + 10, nose[1] - 400]]} t={t} w={14} amp={34} />
							<Bolt pts={[[nose[0] + 40, nose[1] - 130], [nose[0] + 130, nose[1] - 210]]} t={t} w={7} amp={22} seed={7} />
							<Bolt pts={[tail, [tail[0] - 30, tail[1] + 190], [tail[0] + 40, tail[1] + 330], [tail[0] + 10, tail[1] + 520]]} t={t} w={13} amp={34} seed={4} />
							<circle cx={nose[0]} cy={nose[1]} r={74 + 14 * Math.sin(t * 40)} fill="#FFF6C2" opacity={0.75} />
							<circle cx={tail[0]} cy={tail[1]} r={60 + 14 * Math.sin(t * 37)} fill="#FFF6C2" opacity={0.75} />
						</g>
					) : null}
				</g>
			);
		}
		case 'bi-mat': {
			const k = e('vo');
			return (
				<g>
					<Storm uid={uid} t={t} bottom={4000} speed={160} rain={0.6} />
					<Plane x={PX} y={PY} s={PS} rot={0} glow={k > 0 ? 0.5 + 0.5 * Math.sin(k * 9) : 0} />
					<g transform={`translate(640,${PY})`}>
						<ellipse rx={30} ry={112} fill="none" stroke="#FF4D5E" strokeWidth={11} strokeDasharray="26 18" strokeDashoffset={-t * 60} opacity={fade(k + 0.4)} />
					</g>
					<Quest x={540} y={520} s={0.9} e={k > 0 ? 0 : tau - 0.2} t={t} family={family} />
				</g>
			);
		}
		case 'vo-nhom':
		case 'ben-trong': {
			const inn = shot === 'ben-trong';
			const g = inn ? 1 : fade(e('dan'), 0.3);
			return (
				<g>
					<Storm uid={uid} t={t} bottom={4000} speed={160} rain={0.5} />
					<Cabin t={t} uid={uid} glow={g} eat={inn} />
					{g > 0 ? (
						<g>
							<Flow pts={RING.slice(0, 25)} t={t} speed={420} gap={84} r={14} o={g} />
							<Flow pts={[...RING].reverse().slice(0, 25)} t={t} speed={420} gap={84} r={14} o={g} />
						</g>
					) : null}
					{!inn ? (
						<g>
							<path d="M 250,560 L 210,470" stroke={INK} strokeWidth={10} strokeLinecap="round" opacity={fade(e('nhom'))} />
							<Pill x={230} y={420} text="VỎ NHÔM" fs={50} family={family} e={e('nhom')} bg="#FFD23F" />
						</g>
					) : (
						<g>
							<Bolt pts={[[640, 330], [600, 400], [560, 440]]} t={t} w={11} amp={24} />
							<Tick x={760} y={560} s={1.2} e={e('trong')} />
						</g>
					)}
				</g>
			);
		}
		case 'duong-di': {
			const a = e('danh');
			const c = e('chay');
			const o = e('thoat');
			const nose = at(222, 0);
			const tail = at(-206, -104);
			return (
				<g>
					<Storm uid={uid} t={t} bottom={4000} speed={120} rain={0.5} flash={flashOf(a) * 0.7} />
					<Plane x={PX} y={PY} s={PS} glow={c > 0 ? 0.35 : 0} />
					{a > 0 ? (
						<g>
							<Bolt pts={[[1010, 330], [930, 500], [1040, 640], nose]} t={t} w={13} amp={30} />
							<circle cx={nose[0]} cy={nose[1]} r={60 + 12 * Math.sin(t * 40)} fill="#FFF6C2" opacity={0.8} />
						</g>
					) : null}
					{c > 0 ? (
						<g>
							<Flow pts={TOP} t={t} speed={560} gap={72} r={15} open={clamp01(c / 0.9)} />
							<Flow pts={BOT} t={t} speed={560} gap={72} r={15} open={clamp01(c / 0.9)} />
						</g>
					) : null}
					{o > 0 ? (
						<g>
							<Bolt pts={[tail, [70, 760], [150, 960], [60, 1160]]} t={t} w={13} amp={30} seed={4} />
							<circle cx={tail[0]} cy={tail[1]} r={56 + 12 * Math.sin(t * 37)} fill="#FFF6C2" opacity={0.8} />
						</g>
					) : null}
					<Pill x={880} y={1000} text="VÀO" fs={54} family={family} e={a} bg="#F0314A" fg="#FFFFFF" />
					<Pill x={300} y={1040} text="RA" fs={54} family={family} e={o} bg="#2FCB70" fg="#FFFFFF" />
				</g>
			);
		}
		case 'vo-moi':
		case 'lop-luoi': {
			const m = shot === 'lop-luoi' ? Math.max(0, e('luoi') + 0.35) / 0.7 : 0;
			const go = e('duong');
			const bad = e('kem');
			const ySit = 700;
			return (
				<g>
					<Storm uid={uid} t={t} bottom={4000} speed={120} rain={0.4} />
					<rect x={-2000} y={1100} width={5200} height={3000} fill="#EADFC9" />
					<Skin mesh={Math.min(1, m)} uid={uid} />
					{shot === 'vo-moi' ? (
						<g>
							{Array.from({length: 9}, (_, i) => {
								const tx = 540 + (i - 4) * 78 - (i % 2) * 10;
								const p = easeInOut(clamp01((tau - 0.2 - i * 0.1) / 0.6));
								return <El key={i} x={lerp(560, tx, p) + (bad > 0 ? 4 * Math.sin(t * 22 + i) : 0)} y={lerp(380, ySit - 4 - (i % 2) * 46, p)} r={34} t={t} seed={i} mood={bad > 0 ? 'kho' : 'vui'} />;
							})}
							<Pill x={540} y={1010} text="VẬT LIỆU TỔNG HỢP" fs={46} family={family} e={e('tong')} bg="#FFFFFF" />
							<Quest x={850} y={500} s={0.85} e={e('sao')} t={t} family={family} n={2} />
						</g>
					) : (
						<g>
							{go < 0
								? Array.from({length: 9}, (_, i) => <El key={i} x={540 + (i - 4) * 78 - (i % 2) * 10} y={ySit - 4 - (i % 2) * 46 - 78 * clamp01(m * 2)} r={34} t={t} seed={i} mood={m > 0.5 ? 'vui' : 'kho'} />)
								: Array.from({length: 13}, (_, i) => {
										const start = 540 + (i - 4) * 78;
										const x = i < 9 ? start + Math.max(0, go - 0.25) * 620 : -120 - (i - 9) * 90 + go * 620;
										const y = i < 9 ? lerp(ySit - 82 - (i % 2) * 46, 766, easeInOut(clamp01(go / 0.25))) : 766;
										return <El key={i} x={cyc((x + 200) / 1500) * 1500 - 200} y={y} r={32} t={t} seed={i} />;
									})}
							<Pill x={540} y={1010} text="LƯỚI DẪN ĐIỆN" fs={50} family={family} e={e('luoi')} bg="#FFB347" />
							<Tick x={860} y={480} s={1.3} e={go} />
						</g>
					)}
				</g>
			);
		}
		case 'kiem-tra': {
			const ok = e('moi');
			const s = 1.5;
			const gx = lerp(560, 600, 0.5 + 0.5 * Math.sin(t * 2));
			const off = ok > 0 ? easeInOut(clamp01((ok - 0.15) / 1.2)) : 0;
			return (
				<g>
					<rect x={-2000} y={G - 8} width={5200} height={74} fill="#5B6675" stroke={INK} strokeWidth={8} />
					{Array.from({length: 20}, (_, i) => (
						<rect key={i} x={-900 + i * 170} y={G + 24} width={90} height={12} fill="#FFFFFF" />
					))}
					<Plane x={390 + off * 60} y={G - 8 - 84 * s} s={s} wheels />
					<g transform={`translate(${390 + off * 60 + 196 * s},${G - 8 - 84 * s - 6})`} opacity={1 - fade(ok)}>
						<path d="M -26,-18 l 16,8 l 4,-18 l 12,16 l 18,-6 l -8,18 l 12,14 l -20,0 l -8,16 l -10,-16 l -20,4 l 10,-16 Z" fill="#3A3A40" opacity={0.85} />
					</g>
					<Person x={860} y={G - 4} s={1.2} t={t} flip helmet shirt="#FF8A3D" mood={ok > 0 ? 'happy' : 'think'} look={[0.5, 0.3]} handR={ok > 0 ? [84, -232] : [70, -200]} handL={[-72, -116]} />
					{ok < 0 ? (
						<g transform={`translate(${gx + 120},${G - 4 - 200 * 1.2 + 70 + 6 * Math.sin(t * 3)})`}>
							<path d="M 22,-42 L 40,-72" stroke={INK} strokeWidth={26} strokeLinecap="round" />
							<circle r={56} fill="#DDF3FF" fillOpacity={0.45} stroke={INK} strokeWidth={13} />
							<path d="M -30,-18 Q -20,-36 0,-38" stroke="#FFF" strokeWidth={9} fill="none" strokeLinecap="round" />
						</g>
					) : (
						<Tick x={860} y={720} s={1.5} e={ok} />
					)}
				</g>
			);
		}
		default: {
			const q = e('do');
			return (
				<g>
					<Storm uid={uid} t={t} speed={30} flash={Math.sin(t * 1.9) > 0.985 ? 0.8 : 0} />
					<Bolt pts={[[900, 470], [860, 620], [930, 760], [890, 900]]} t={t} w={9} amp={26} o={Math.sin(t * 2.3) > 0.2 ? 1 : 0} />
					<rect x={-2000} y={G - 8} width={5200} height={60} fill="#4A5464" stroke={INK} strokeWidth={8} />
					<g transform={`translate(500,${G - 60 + 2 * Math.sin(t * 20)})`} strokeLinejoin="round">
						<path d="M -210,-150 L -140,-300 Q -130,-316 -104,-316 L 90,-316 Q 118,-316 134,-296 L 226,-150 Z" fill="#CFEAFB" stroke={INK} strokeWidth={13} />
						<clipPath id={`${uid}car`}>
							<path d="M -210,-150 L -140,-300 Q -130,-316 -104,-316 L 90,-316 Q 118,-316 134,-296 L 226,-150 Z" />
						</clipPath>
						<g clipPath={`url(#${uid}car)`}>
							<Person x={40} y={94} s={1.12} t={t} mood="think" look={[0.6, -0.5]} handL={[-60, -120]} handR={[60, -130]} />
						</g>
						<path d="M -10,-316 L -10,-150" stroke={INK} strokeWidth={13} />
						<path d="M -340,0 L -340,-96 Q -336,-146 -280,-150 L 250,-152 Q 350,-146 366,-80 L 372,0 Q 372,20 350,20 L -320,20 Q -340,20 -340,0 Z" fill="#F0314A" stroke={INK} strokeWidth={14} />
						<path d="M -10,-150 L -10,16 M 40,-110 l 46,0" stroke={INK} strokeWidth={9} strokeLinecap="round" />
						<rect x={326} y={-96} width={40} height={42} rx={14} fill="#FFE9A8" stroke={INK} strokeWidth={9} />
						{[-200, 220].map((x) => (
							<g key={x}>
								<circle cx={x} cy={16} r={66} fill="#2B3340" stroke={INK} strokeWidth={10} />
								<circle cx={x} cy={16} r={28} fill="#C9D2DC" stroke={INK} strokeWidth={8} />
							</g>
						))}
					</g>
					<Quest x={500} y={640} s={1} e={q} t={t} family={family} />
				</g>
			);
		}
	}
};
