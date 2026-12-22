// Ảnh đại diện (1080x1080) + ảnh bìa Page Facebook (1640x624) cho kênh giải thích khoa học:
// vẽ bằng chính thế giới cắt ngang của kênh (trời – mặt đất – lòng đất).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useFont} from '../fonts';
import {Pole, Sparrow, Wires, wy} from './ChimDien';
import {Backdrop, Bolt, G, Ground, INK, Person} from './World';

export type ExplainBrandProps = {name: string; tagline?: string; font?: string; bg: [string, string]; accent: string};
export const explainBrandSample: ExplainBrandProps = {name: 'Kênh mẫu', bg: ['#6CC4F5', '#1D5FA8'], accent: '#FFD23F'};

/** Bóng đèn "À, hiểu rồi!" — gốc toạ độ ở đáy đui đèn. */
const Bulb: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 0}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
		{Array.from({length: 7}, (_, i) => {
			const a = ((-180 + i * 30) * Math.PI) / 180;
			return <line key={i} x1={Math.cos(a) * 84} y1={-92 + Math.sin(a) * 84} x2={Math.cos(a) * 112} y2={-92 + Math.sin(a) * 112} stroke="#FFD23F" strokeWidth={13} strokeLinecap="round" />;
		})}
		<path d="M -24,-34 C -26,-58 -56,-66 -56,-98 A 56,56 0 1 1 56,-98 C 56,-66 26,-58 24,-34 Z" fill="#FFD23F" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
		<path d="M -14,-38 L -20,-88 L -6,-74 L 6,-88 L 18,-74 L 14,-38" fill="none" stroke="#C77A00" strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
		<path d="M -34,-112 Q -30,-136 -8,-140" fill="none" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" />
		<path d="M -24,-34 L 24,-34 L 21,0 L -21,0 Z" fill="#B9C3CE" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
		<path d="M -23,-17 L 23,-17" stroke={INK} strokeWidth={6} />
	</g>
);

/** Quầng sáng của bóng đèn — vẽ sau lưng người */
const Glow: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<g>
		<circle cx={x} cy={y - 92 * s} r={126 * s} fill="#FFF3B0" opacity={0.35} />
		<circle cx={x} cy={y - 92 * s} r={90 * s} fill="#FFF3B0" opacity={0.6} />
	</g>
);

export const ExplainAvatar: React.FC<ExplainBrandProps> = (p) => (
	<AbsoluteFill>
		<svg width={1080} height={1080}>
			<defs>
				<radialGradient id="ea-bg" cx="50%" cy="42%" r="66%">
					<stop offset="0%" stopColor={p.bg[0]} />
					<stop offset="100%" stopColor={p.bg[1]} />
				</radialGradient>
			</defs>
			<rect width={1080} height={1080} fill="url(#ea-bg)" />
			{Array.from({length: 14}, (_, i) => {
				const a = (i / 14) * Math.PI * 2;
				const b = a + Math.PI / 14;
				return <path key={i} d={`M 540,480 L ${540 + Math.cos(a) * 900},${480 + Math.sin(a) * 900} L ${540 + Math.cos(b) * 900},${480 + Math.sin(b) * 900} Z`} fill="#FFFFFF" opacity={0.1} />;
			})}
			<g transform="translate(-25,100) scale(0.9)">
			<Glow x={806} y={548} s={1.95} />
			<Person x={462} y={1372} s={3.4} t={0.6} mood="happy" handL={[-70, -60]} handR={[98, -226]} look={[0.2, -0.2]} />
			<Bulb x={800} y={562} s={1.95} rot={9} />
			</g>
			<circle cx={540} cy={540} r={524} fill="none" stroke={p.accent} strokeWidth={32} />
		</svg>
	</AbsoluteFill>
);

/** Tàu điện ngầm trong đường hầm cắt ngang */
const Subway: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x},${y})`}>
		<rect x={-330} y={-84} width={660} height={168} rx={84} fill="#2B3648" stroke={INK} strokeWidth={10} />
		<rect x={-322} y={46} width={644} height={10} fill="#8996A6" />
		<rect x={-250} y={-52} width={490} height={98} rx={26} fill="#F4F6F8" stroke={INK} strokeWidth={7} />
		<rect x={-247} y={14} width={484} height={14} fill="#E0243E" />
		{[-222, -132, -42, 48, 138].map((wx) => (
			<rect key={wx} x={wx} y={-34} width={68} height={38} rx={8} fill="#FFE9A8" stroke={INK} strokeWidth={5} />
		))}
	</g>
);

const Plane: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<g transform={`translate(${x},${y}) scale(${s}) rotate(-5)`} stroke={INK} strokeWidth={8} strokeLinejoin="round">
		<path d="M -190,-18 L -232,-96 L -190,-96 L -128,-30 Z" fill="#2F7FD1" />
		<path d="M -205,-14 Q -190,-42 -130,-44 L 130,-44 Q 205,-40 222,0 Q 205,34 130,36 L -110,36 Q -180,30 -205,-14 Z" fill="#FFFFFF" />
		<path d="M 10,10 L -78,104 L -34,104 L 92,14 Z" fill="#BFD0DF" />
		<path d="M 168,-30 L 190,-30 Q 208,-20 212,-8 L 168,-8 Z" fill="#7FC4EE" strokeWidth={6} />
		{[-120, -80, -40, 0, 40, 80, 120].map((wx) => (
			<circle key={wx} cx={wx} cy={-14} r={9} fill="#7FC4EE" strokeWidth={5} />
		))}
	</g>
);

export const ExplainBanner: React.FC<ExplainBrandProps> = (p) => {
	const font = useFont(p.font ?? 'bevietnam');
	const W = 1640;
	const H = 624;
	const z = 0.6;
	const gy = 484; // mặt đất trên ảnh bìa
	// điện thoại cắt bớt hai bên, máy tính che góc dưới trái bằng ảnh đại diện → chữ + nhân vật nằm giữa
	const at = (sx: number) => 540 + (sx - W / 2) / z;
	return (
		<AbsoluteFill style={{fontFamily: font.family}}>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<g transform={`translate(${W / 2 - 540 * z},${gy - G * z}) scale(${z})`}>
					<Backdrop t={4} cam={{x: 540, y: 960, z: 1}} uid="bn" />
					<clipPath id="bn-w">
						<rect x={-2000} y={-500} width={at(820) + 2000} height={3000} />
					</clipPath>
					<g clipPath="url(#bn-w)"><g transform={`translate(${at(112) - 150},-40)`}>
						<Wires t={1} />
						<Pole x={150} />
					</g></g>
					{[at(222), at(346)].map((x, i) => (
						<Sparrow key={i} x={x} y={wy(1, x - at(112) + 150) - 47} t={1.2 + i * 0.4} seed={i + 1} s={1.2} flip={i === 1} mood={(['cool', 'wow'] as const)[i]} />
					))}
					<Plane x={at(1352)} y={690} s={0.95} />
					<Bolt pts={[[at(1440), 470], [at(1462), 560], [at(1474), 660]]} t={3} w={8} amp={14} />
					<Ground t={1} uid="bn" clear={{x: at(1010), y: G + 60, w: 700, h: 220}} />
					<Subway x={at(1180)} y={G + 136} />
					<Glow x={at(940) + 88} y={G - 4 - 270} s={0.62} />
					<Person x={at(690)} t={0.6} s={0.98} mood="think" handL={[-70, -118]} handR={[34, -214]} look={[0.6, -0.6]} />
					<Person x={at(940)} t={0.6} s={0.98} mood="happy" shirt="#2F7FD1" cap="#E0243E" handL={[-80, -118]} handR={[92, -262]} />
					<Bulb x={at(940) + 92} y={G - 4 - 274} s={0.62} rot={8} />
				</g>
			</svg>
			<div style={{position: 'absolute', top: 24, width: '100%', textAlign: 'center'}}>
				<div style={{display: 'inline-block', padding: '6px 44px 10px', borderRadius: 26, background: p.accent, border: `7px solid ${INK}`, boxShadow: `0 8px 0 ${INK}`, fontSize: p.name.length > 14 ? 68 : 80, fontWeight: font.heavy, color: INK, lineHeight: 1.15}}>{p.name}</div>
				{p.tagline ? (
					<div style={{marginTop: 18, fontSize: 31, fontWeight: font.bold}}>
						<span style={{background: INK, color: '#FFFFFF', padding: '5px 22px 7px', borderRadius: 14}}>{p.tagline}</span>
					</div>
				) : null}
			</div>
		</AbsoluteFill>
	);
};

/** Ảnh bìa kênh YouTube 2560x1440. Vùng an toàn (hiện trên mọi thiết bị) là 1546x423 ở giữa:
 *  tên kênh + khẩu hiệu bên trái, hai nhân vật + bóng đèn bên phải. Ngoài vùng đó (máy tính / TV mới thấy)
 *  là cột điện + chim sẻ, máy bay + sét, tàu điện ngầm dưới đất. */
export const ExplainYTBanner: React.FC<ExplainBrandProps> = (p) => {
	const font = useFont(p.font ?? 'bevietnam');
	const W = 2560;
	const H = 1440;
	const z = 0.85;
	const gy = 902; // mặt đất (vùng an toàn: y 508–931)
	const at = (sx: number) => 540 + (sx - W / 2) / z; // toạ độ ngang ảnh → toạ độ thế giới
	const aty = (sy: number) => G + (sy - gy) / z;
	const px = at(200);
	return (
		<AbsoluteFill style={{fontFamily: font.family}}>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<g transform={`translate(${W / 2 - 540 * z},${gy - G * z}) scale(${z})`}>
					<Backdrop t={4} cam={{x: 540, y: 960, z: 1}} uid="yt" />
					<clipPath id="yt-w">
						<rect x={-3000} y={-1500} width={at(560) + 3000} height={5000} />
					</clipPath>
					<g clipPath="url(#yt-w)"><g transform={`translate(${px - 150},340)`}>
						<Wires t={1} />
						<Pole x={150} />
					</g></g>
					{[at(300), at(420)].map((x, i) => (
						<Sparrow key={i} x={x} y={wy(1, x - px + 150) - 47 + 340} t={1.2 + i * 0.4} seed={i + 1} s={1.15} flip={i === 1} mood={(['cool', 'wow'] as const)[i]} />
					))}
					<Plane x={at(2300)} y={aty(330)} s={1.05} />
					<Bolt pts={[[at(2400), aty(170)], [at(2425), aty(250)], [at(2440), aty(320)]]} t={3} w={9} amp={16} />
					<Ground t={1} uid="yt" clear={{x: at(1280), y: G + 60, w: 760, h: 240}} />
					<Subway x={at(1280)} y={G + 170} />
					<Glow x={at(1900) + 88} y={G - 4 - 270} s={0.62} />
					<Person x={at(1650)} t={0.6} s={0.98} mood="think" handL={[-70, -118]} handR={[34, -214]} look={[0.6, -0.6]} />
					<Person x={at(1900)} t={0.6} s={0.98} mood="happy" shirt="#2F7FD1" cap="#E0243E" handL={[-80, -118]} handR={[92, -262]} />
					<Bulb x={at(1900) + 92} y={G - 4 - 274} s={0.62} rot={8} />
				</g>
			</svg>
			<div style={{position: 'absolute', left: 530, width: 960, top: 570, textAlign: 'center'}}>
				<div style={{display: 'inline-block', padding: '8px 48px 14px', borderRadius: 34, background: p.accent, border: `9px solid ${INK}`, boxShadow: `0 10px 0 ${INK}`, fontSize: p.name.length > 14 ? 88 : 112, fontWeight: font.heavy, color: INK, lineHeight: 1.15, whiteSpace: 'nowrap'}}>{p.name}</div>
				{p.tagline ? (
					<div style={{marginTop: 26, fontSize: 44, fontWeight: font.bold}}>
						<span style={{background: INK, color: '#FFFFFF', padding: '7px 30px 10px', borderRadius: 18, whiteSpace: 'nowrap'}}>{p.tagline}</span>
					</div>
				) : null}
			</div>
		</AbsoluteFill>
	);
};
