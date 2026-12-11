// Nhân vật hoạt hình vẽ bằng SVG. Gốc toạ độ (0,0) = điểm giữa hai bàn chân, trục y hướng xuống (âm = lên trên).
import React from 'react';
import type {CharDef, Mood} from '../types';
import {EMOJI_FONT, INK, shade} from './draw';

export type Pose = {
	mood: Mood;
	talk: number; // 0..1 độ mở miệng khi nói
	blink: number; // 1 = mở mắt, 0 = nhắm
	look: number; // -1..1 con ngươi liếc sang (theo hướng mặt)
	armL: number; // độ giơ tay (0 = buông, 90 = ngang, 170 = giơ cao)
	armR: number;
	legL: number; // độ vung chân
	legR: number;
	head: number; // nghiêng đầu (độ)
	hold?: string; // emoji cầm ở tay phải
	wing: number; // độ vẫy cánh mũ cánh chuồn
};

/** Chiều cao (px, scale 1) để đặt bong bóng thoại / nhãn tên trên đầu. */
export const charHeight = (d: CharDef): number => {
	if (d.kind === 'coconut') {
		return 380;
	}
	if (d.kind === 'emoji') {
		return d.size ?? 230;
	}
	const hat = d.hat && d.hat !== 'none' ? (d.hat === 'non-la' ? 110 : d.hat === 'mu-canh-chuon' ? 60 : 35) : 0;
	return 615 + hat + (d.hair_style === 'bun' && !d.hat ? 60 : 0);
};

export const charWidth = (d: CharDef): number => {
	if (d.kind === 'coconut') {
		return 340;
	}
	if (d.kind === 'emoji') {
		return (d.size ?? 230) * 0.9;
	}
	return d.build === 'fat' ? 330 : 280;
};

// ───────────────────────────── KHUÔN MẶT ─────────────────────────────
type FaceGeom = {
	eyeY: number;
	eyeDX: number;
	browY: number;
	mouthY: number;
	cheekY: number;
	cheekDX: number;
	k: number; // tỉ lệ
	googly: boolean; // mắt tròn có lòng trắng (Sọ Dừa)
	skin: string;
	brow: string;
	old?: boolean;
};

const Eye: React.FC<{x: number; g: FaceGeom; p: Pose; side: -1 | 1}> = ({x, g, p, side}) => {
	const {eyeY: y, k} = g;
	const lookX = p.look * 7 * k;
	const mood = p.mood;
	const closedArc = (up: boolean) => (
		<path
			d={`M ${x - 20 * k},${y + (up ? 6 : -4) * k} Q ${x},${y + (up ? -22 : 16) * k} ${x + 20 * k},${y + (up ? 6 : -4) * k}`}
			stroke={INK}
			strokeWidth={8 * k}
			fill="none"
			strokeLinecap="round"
		/>
	);
	if (mood === 'happy') {
		return closedArc(true);
	}
	if (mood === 'cry') {
		return (
			<g>
				{closedArc(false)}
				<path d={`M ${x - 9 * k},${y + 8 * k} L ${x - 13 * k},${y + 120 * k} L ${x + 13 * k},${y + 120 * k} L ${x + 9 * k},${y + 8 * k} Z`} fill="#7CC8FF" opacity={0.85} />
			</g>
		);
	}
	if (mood === 'sleepy') {
		return <path d={`M ${x - 18 * k},${y} L ${x + 18 * k},${y}`} stroke={INK} strokeWidth={8 * k} strokeLinecap="round" />;
	}
	if (mood === 'love') {
		const s = 1.25 * k;
		return (
			<path
				transform={`translate(${x},${y}) scale(${s})`}
				d="M 0,14 C -26,-4 -22,-26 -9,-26 C -3,-26 0,-21 0,-17 C 0,-21 3,-26 9,-26 C 22,-26 26,-4 0,14 Z"
				fill="#F2385A"
				stroke={INK}
				strokeWidth={4}
			/>
		);
	}
	const blink = Math.max(0.08, p.blink);
	if (g.googly || mood === 'surprised') {
		const r = (g.googly ? 33 : 27) * k * (mood === 'surprised' ? 1.12 : 1);
		const pr = (mood === 'surprised' ? 9 : g.googly ? 15 : 12) * k;
		return (
			<g transform={`translate(${x},${y}) scale(1,${blink}) translate(${-x},${-y})`}>
				<ellipse cx={x} cy={y} rx={r} ry={r * 1.08} fill="#FFFFFF" stroke={INK} strokeWidth={6 * k} />
				<circle cx={x + lookX * 1.4} cy={y + 3 * k} r={pr} fill={INK} />
				<circle cx={x + lookX * 1.4 + pr * 0.35} cy={y - pr * 0.3} r={pr * 0.35} fill="#FFFFFF" />
				{mood === 'angry' || mood === 'smug' ? (
					<path
						d={
							mood === 'angry'
								? `M ${x - r - 4},${y - r * (side === -1 ? 0.9 : 0.1)} L ${x + r + 4},${y - r * (side === -1 ? 0.1 : 0.9)} L ${x + r + 4},${y - r - 6} L ${x - r - 4},${y - r - 6} Z`
								: `M ${x - r - 4},${y - 2} L ${x + r + 4},${y - 2} L ${x + r + 4},${y - r - 8} L ${x - r - 4},${y - r - 8} Z`
						}
						fill={g.skin}
						stroke={INK}
						strokeWidth={5 * k}
					/>
				) : null}
			</g>
		);
	}
	const rx = 17 * k;
	const ry = 24 * k;
	return (
		<g transform={`translate(${x},${y}) scale(1,${blink}) translate(${-x},${-y})`}>
			<ellipse cx={x + lookX} cy={y} rx={rx} ry={ry} fill={INK} />
			<circle cx={x + lookX + 6 * k} cy={y - 9 * k} r={6.5 * k} fill="#FFFFFF" />
			<circle cx={x + lookX - 5 * k} cy={y + 9 * k} r={3 * k} fill="#FFFFFF" opacity={0.8} />
			{mood === 'smug' ? (
				<path d={`M ${x - rx - 6},${y - 2} L ${x + rx + 6},${y - 2} L ${x + rx + 6},${y - ry - 8} L ${x - rx - 6},${y - ry - 8} Z`} fill={g.skin} />
			) : null}
			{mood === 'smug' ? <path d={`M ${x - rx - 4},${y - 2} L ${x + rx + 4},${y - 2}`} stroke={INK} strokeWidth={6 * k} strokeLinecap="round" /> : null}
			{mood === 'angry' ? (
				<path
					d={`M ${x - rx - 6},${y - ry * (side === -1 ? 1 : 0.15)} L ${x + rx + 6},${y - ry * (side === -1 ? 0.15 : 1)} L ${x + rx + 6},${y - ry - 10} L ${x - rx - 6},${y - ry - 10} Z`}
					fill={g.skin}
				/>
			) : null}
		</g>
	);
};

const Brow: React.FC<{x: number; side: -1 | 1; g: FaceGeom; mood: Mood}> = ({x, side, g, mood}) => {
	const {browY: y, k} = g;
	// điểm ngoài (o) và điểm trong (i), tính cho bên trái rồi lật
	let oy = 0;
	let iy = 0;
	let lift = 0;
	switch (mood) {
		case 'surprised':
			lift = -26;
			oy = 4;
			iy = 0;
			break;
		case 'happy':
		case 'love':
			lift = -10;
			oy = 6;
			iy = 2;
			break;
		case 'sad':
		case 'cry':
		case 'worried':
			oy = 8;
			iy = -14;
			break;
		case 'angry':
			oy = -14;
			iy = 12;
			break;
		case 'smug':
			if (side === 1) {
				lift = -18;
				oy = 4;
				iy = -4;
			}
			break;
		default:
			oy = 2;
			iy = 0;
	}
	const ox = x + side * 24 * k;
	const ix = x - side * 22 * k;
	const yy = y + lift * k;
	return (
		<path
			d={`M ${ox},${yy + oy * k} Q ${x},${yy - 10 * k + (oy + iy) * 0.3 * k} ${ix},${yy + iy * k}`}
			stroke={g.brow}
			strokeWidth={(mood === 'angry' ? 11 : 8) * k}
			fill="none"
			strokeLinecap="round"
		/>
	);
};

const Mouth: React.FC<{g: FaceGeom; p: Pose}> = ({g, p}) => {
	const {mouthY: y, k} = g;
	const t = p.talk;
	const red = '#8E2430';
	const tongue = '#F27B8C';
	const mood = p.mood;
	if ((mood === 'happy' || mood === 'love') && t < 0.05) {
		return (
			<g>
				<path d={`M ${-38 * k},${y - 8 * k} Q 0,${y + 52 * k} ${38 * k},${y - 8 * k} Z`} fill={red} stroke={INK} strokeWidth={6 * k} strokeLinejoin="round" />
				<path d={`M ${-17 * k},${y + 21 * k} Q 0,${y + 8 * k} ${17 * k},${y + 21 * k} Q 0,${y + 33 * k} ${-17 * k},${y + 21 * k} Z`} fill={tongue} />
			</g>
		);
	}
	if (t > 0.04 || mood === 'cry' || mood === 'surprised') {
		const open = mood === 'cry' ? 0.8 + 0.2 * t : mood === 'surprised' && t < 0.05 ? 0.75 : t;
		const w = (mood === 'surprised' && t < 0.05 ? 15 : mood === 'happy' || mood === 'love' ? 30 : 23) * k;
		const h = (5 + 24 * open) * k;
		return (
			<g>
				<ellipse cx={0} cy={y + h * 0.4} rx={w} ry={h} fill={red} stroke={INK} strokeWidth={6 * k} />
				{h > 14 * k ? <ellipse cx={0} cy={y + h * 0.4 + h * 0.5} rx={w * 0.55} ry={h * 0.35} fill={tongue} /> : null}
			</g>
		);
	}
	const common = {stroke: INK, strokeWidth: 7 * k, fill: 'none', strokeLinecap: 'round' as const};
	switch (mood) {
		case 'sad':
			return <path d={`M ${-24 * k},${y + 12 * k} Q 0,${y - 10 * k} ${24 * k},${y + 12 * k}`} {...common} />;
		case 'angry':
			return (
				<g>
					<rect x={-32 * k} y={y - 8 * k} width={64 * k} height={24 * k} rx={9 * k} fill="#FFFFFF" stroke={INK} strokeWidth={6 * k} />
					<path d={`M ${-30 * k},${y + 4 * k} L ${30 * k},${y + 4 * k} M ${-10 * k},${y - 7 * k} L ${-10 * k},${y + 15 * k} M ${10 * k},${y - 7 * k} L ${10 * k},${y + 15 * k}`} stroke={INK} strokeWidth={3.5 * k} />
				</g>
			);
		case 'smug':
			return <path d={`M ${-24 * k},${y + 4 * k} Q ${6 * k},${y + 14 * k} ${32 * k},${y - 12 * k}`} {...common} />;
		case 'worried':
			return <path d={`M ${-26 * k},${y + 4 * k} Q ${-13 * k},${y - 8 * k} 0,${y + 4 * k} Q ${13 * k},${y + 16 * k} ${26 * k},${y + 4 * k}`} {...common} />;
		case 'sleepy':
			return <ellipse cx={0} cy={y + 4 * k} rx={9 * k} ry={7 * k} fill={red} stroke={INK} strokeWidth={5 * k} />;
		default:
			return <path d={`M ${-24 * k},${y} Q 0,${y + 18 * k} ${24 * k},${y}`} {...common} />;
	}
};

const Face: React.FC<{g: FaceGeom; p: Pose}> = ({g, p}) => {
	const {eyeDX, eyeY, k} = g;
	return (
		<g>
			{p.mood === 'angry' ? <ellipse cx={0} cy={eyeY - 40 * k} rx={120 * k} ry={70 * k} fill="#FF3B30" opacity={0.18} /> : null}
			<ellipse cx={-g.cheekDX} cy={g.cheekY} rx={24 * k} ry={14 * k} fill="#FF6F7D" opacity={p.mood === 'love' || p.mood === 'happy' ? 0.6 : 0.38} />
			<ellipse cx={g.cheekDX} cy={g.cheekY} rx={24 * k} ry={14 * k} fill="#FF6F7D" opacity={p.mood === 'love' || p.mood === 'happy' ? 0.6 : 0.38} />
			{g.old ? (
				<g stroke={shade(g.skin, -0.35)} strokeWidth={4 * k} fill="none" strokeLinecap="round">
					<path d={`M ${-eyeDX - 32 * k},${eyeY - 6 * k} l ${-14 * k},${-6 * k} M ${-eyeDX - 32 * k},${eyeY + 4 * k} l ${-15 * k},${4 * k}`} />
					<path d={`M ${eyeDX + 32 * k},${eyeY - 6 * k} l ${14 * k},${-6 * k} M ${eyeDX + 32 * k},${eyeY + 4 * k} l ${15 * k},${4 * k}`} />
				</g>
			) : null}
			<Eye x={-eyeDX} g={g} p={p} side={-1} />
			<Eye x={eyeDX} g={g} p={p} side={1} />
			<Brow x={-eyeDX} side={-1} g={g} mood={p.mood} />
			<Brow x={eyeDX} side={1} g={g} mood={p.mood} />
			<Mouth g={g} p={p} />
		</g>
	);
};

// ───────────────────────────── MŨ / KHĂN ─────────────────────────────
const Hat: React.FC<{d: CharDef; p: Pose}> = ({d, p}) => {
	const hc = d.hat_color ?? '#26222E';
	const light = shade(hc, 0.35);
	switch (d.hat) {
		case 'khan-xep':
			return (
				<g>
					<path d="M -158,-470 C -172,-565 -100,-628 0,-630 C 100,-628 172,-565 158,-470 C 100,-494 -100,-494 -158,-470 Z" fill={hc} stroke={INK} strokeWidth={6} />
					<g stroke={light} strokeWidth={6} fill="none" strokeLinecap="round">
						<path d="M -150,-505 Q 0,-538 150,-505" />
						<path d="M -140,-545 Q 0,-578 140,-545" />
						<path d="M -110,-585 Q 0,-610 110,-585" />
						<path d="M -34,-486 L 26,-612 M 34,-486 L -26,-612" strokeWidth={8} />
					</g>
				</g>
			);
		case 'khan-mo-qua':
			return (
				<g>
					<path d="M -38,-598 L 0,-686 L 38,-598 Z" fill={hc} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
					<path
						d="M -168,-380 C -186,-560 -100,-632 0,-634 C 100,-632 186,-560 168,-380 C 160,-450 140,-500 100,-512 C 60,-524 -60,-524 -100,-512 C -140,-500 -160,-450 -168,-380 Z"
						fill={hc}
						stroke={INK}
						strokeWidth={6}
					/>
					<path d="M -120,-560 Q 0,-600 120,-560" stroke={light} strokeWidth={5} fill="none" />
				</g>
			);
		case 'non-la':
			return (
				<g>
					<path d="M -120,-478 Q -60,-330 0,-322 Q 60,-330 120,-478" stroke="#B3412E" strokeWidth={5} fill="none" />
					<path d="M -240,-508 L 0,-712 L 240,-508 Q 0,-468 -240,-508 Z" fill="#EBCB7A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
					<g stroke="#C9A24F" strokeWidth={4}>
						<path d="M 0,-712 L -150,-492 M 0,-712 L -60,-482 M 0,-712 L 60,-482 M 0,-712 L 150,-492" />
						<path d="M -160,-575 Q 0,-552 160,-575 M -80,-643 Q 0,-630 80,-643" fill="none" />
					</g>
				</g>
			);
		case 'mu-canh-chuon': {
			const w = 8 + p.wing * 14;
			return (
				<g>
					<ellipse cx={-200} cy={-590} rx={84} ry={24} transform={`rotate(${w} -130 -590)`} fill={hc} stroke="#E2B33C" strokeWidth={6} />
					<ellipse cx={200} cy={-590} rx={84} ry={24} transform={`rotate(${-w} 130 -590)`} fill={hc} stroke="#E2B33C" strokeWidth={6} />
					<circle cx={0} cy={-628} r={58} fill={hc} stroke={INK} strokeWidth={6} />
					<path d="M -140,-492 C -146,-590 -80,-630 0,-630 C 80,-630 146,-590 140,-492 Z" fill={hc} stroke={INK} strokeWidth={6} />
					<rect x={-146} y={-520} width={292} height={34} rx={12} fill="#E2B33C" stroke={INK} strokeWidth={5} />
					<circle cx={0} cy={-503} r={11} fill="#D63B2F" />
				</g>
			);
		}
		case 'vo-dua':
			return (
				<g>
					<path d="M -162,-462 C -170,-596 -95,-636 0,-638 C 95,-636 170,-596 162,-462 C 100,-488 -100,-488 -162,-462 Z" fill="#8A5A33" stroke={INK} strokeWidth={6} />
					<g stroke="#5C3A1E" strokeWidth={4} opacity={0.5} fill="none">
						<path d="M -120,-500 Q -60,-600 10,-620 M -40,-486 Q 20,-590 90,-600 M 60,-484 Q 110,-540 140,-560" />
					</g>
					<path d="M -6,-636 C -20,-680 -50,-690 -68,-676 M 2,-636 C 8,-690 34,-704 58,-694" stroke="#6B4226" strokeWidth={9} fill="none" strokeLinecap="round" />
				</g>
			);
		case 'khan-vanh':
			return (
				<g>
					<path d="M -160,-470 C -160,-590 160,-590 160,-470 C 120,-528 -120,-528 -160,-470 Z" fill={hc} stroke={INK} strokeWidth={6} />
					<path d="M -140,-500 Q 0,-560 140,-500" stroke={light} strokeWidth={6} fill="none" />
				</g>
			);
		default:
			return null;
	}
};

// ───────────────────────────── TÓC ─────────────────────────────
const HairBack: React.FC<{d: CharDef; hair: string}> = ({d, hair}) => {
	if (d.hair_style === 'long') {
		return <path d="M -162,-470 C -182,-320 -172,-210 -138,-150 Q 0,-128 138,-150 C 172,-210 182,-320 162,-470 Z" fill={hair} stroke={INK} strokeWidth={6} />;
	}
	if (d.hair_style === 'bun' && !(d.hat && d.hat !== 'none' && d.hat !== 'khan-vanh')) {
		return (
			<g>
				<circle cx={0} cy={-628} r={62} fill={hair} stroke={INK} strokeWidth={6} />
				<path d="M -95,-655 L 95,-610" stroke="#E2B33C" strokeWidth={9} strokeLinecap="round" />
				<circle cx={98} cy={-609} r={12} fill="#E2B33C" stroke={INK} strokeWidth={4} />
			</g>
		);
	}
	if (d.hair_style === 'topknot' && !(d.hat && d.hat !== 'none')) {
		return <circle cx={0} cy={-612} r={36} fill={hair} stroke={INK} strokeWidth={6} />;
	}
	return null;
};

const HairFront: React.FC<{d: CharDef; hair: string}> = ({d, hair}) => {
	const hidden = d.hat === 'khan-xep' || d.hat === 'khan-mo-qua' || d.hat === 'mu-canh-chuon' || d.hat === 'vo-dua';
	if (d.hair_style === 'bald') {
		return <path d="M -150,-420 Q -160,-480 -128,-505 M 150,-420 Q 160,-480 128,-505" stroke={hair} strokeWidth={16} fill="none" strokeLinecap="round" />;
	}
	if (hidden) {
		// tóc mai lộ ra dưới khăn
		return d.gender === 'f' ? null : <path d="M -150,-440 L -146,-395 M 150,-440 L 146,-395" stroke={hair} strokeWidth={14} strokeLinecap="round" />;
	}
	if (d.hair_style === 'long' || d.hair_style === 'bun') {
		return (
			<g>
				<path
					d="M -158,-420 C -170,-560 -92,-622 0,-622 C 92,-622 170,-560 158,-420 C 146,-492 96,-540 10,-548 L 0,-522 L -10,-548 C -96,-540 -146,-492 -158,-420 Z"
					fill={hair}
					stroke={INK}
					strokeWidth={6}
					strokeLinejoin="round"
				/>
				{d.hair_style === 'long' ? (
					<g fill={hair} stroke={INK} strokeWidth={5}>
						<path d="M -160,-450 C -170,-380 -165,-330 -150,-300 L -124,-312 C -134,-350 -136,-400 -130,-450 Z" />
						<path d="M 160,-450 C 170,-380 165,-330 150,-300 L 124,-312 C 134,-350 136,-400 130,-450 Z" />
					</g>
				) : null}
			</g>
		);
	}
	// short / topknot: tóc ngắn có mái lởm chởm
	return (
		<path
			d="M -156,-430 C -168,-560 -92,-620 0,-620 C 92,-620 168,-560 156,-430 C 144,-482 120,-505 84,-520 C 70,-494 40,-488 20,-512 C 0,-490 -36,-488 -52,-516 C -90,-506 -130,-486 -156,-430 Z"
			fill={hair}
			stroke={INK}
			strokeWidth={6}
			strokeLinejoin="round"
		/>
	);
};

const Flower: React.FC<{color: string; x: number; y: number}> = ({color, x, y}) => (
	<g transform={`translate(${x},${y})`}>
		{[0, 72, 144, 216, 288].map((a) => (
			<ellipse key={a} cx={0} cy={-20} rx={14} ry={20} fill={color} stroke={INK} strokeWidth={4} transform={`rotate(${a})`} />
		))}
		<circle r={11} fill="#FFD93B" stroke={INK} strokeWidth={4} />
	</g>
);

// ───────────────────────────── NGƯỜI (CHIBI) ─────────────────────────────
const armPath = (sx: number, sy: number, sleeve: string, skin: string, raise: number, side: -1 | 1) => {
	const ang = side === -1 ? raise : -raise;
	return (
		<g transform={`rotate(${ang} ${sx} ${sy})`}>
			<rect x={sx - 19} y={sy - 12} width={38} height={132} rx={19} fill={sleeve} stroke={INK} strokeWidth={6} />
			<circle cx={sx} cy={sy + 132} r={22} fill={skin} stroke={INK} strokeWidth={6} />
		</g>
	);
};

export const Chibi: React.FC<{d: CharDef; p: Pose}> = ({d, p}) => {
	const W = d.build === 'fat' ? 1.42 : d.build === 'thin' ? 0.88 : 1;
	const female = d.gender === 'f';
	const old = d.age === 'old';
	const skin = d.skin ?? (old ? '#F1C9A5' : '#FFDDC1');
	const hair = d.hair ?? (old ? '#D8D4D0' : '#2B1D16');
	const outfit = d.outfit ?? (female ? '#E86A92' : '#3F6FBF');
	const outfit2 = d.outfit2 ?? (female ? '#F9D976' : '#F4EFE4');
	const trim = d.trim ?? '#F2C14E';
	const skirt = shade(outfit, -0.45);
	const sx = 64 * W;
	const sy = -284;
	// vị trí bàn tay phải (để cầm đồ vật)
	const angR = (-p.armR * Math.PI) / 180;
	const handR = {x: sx - Math.sin(angR) * 132, y: sy + Math.cos(angR) * 132};
	const face: FaceGeom = {
		eyeY: -440,
		eyeDX: 56,
		browY: -490,
		mouthY: d.beard === 'mustache' || d.beard === 'full' ? -366 : -372,
		cheekY: -398,
		cheekDX: 94,
		k: 1,
		googly: false,
		skin,
		brow: d.hair_style === 'bald' || old ? shade(hair, -0.35) : hair,
		old,
	};
	return (
		<g>
			<HairBack d={d} hair={hair} />
			{/* chân */}
			{female ? (
				<g fill={INK}>
					<ellipse cx={-42 + p.legL * 0.8} cy={-26} rx={30} ry={15} />
					<ellipse cx={42 + p.legR * 0.8} cy={-26} rx={30} ry={15} />
				</g>
			) : (
				<g>
					<g transform={`rotate(${p.legL} -31 -100)`}>
						<rect x={-50} y={-104} width={38} height={92} rx={16} fill={outfit2} stroke={INK} strokeWidth={6} />
						<ellipse cx={-34} cy={-12} rx={31} ry={14} fill={INK} />
					</g>
					<g transform={`rotate(${p.legR} 31 -100)`}>
						<rect x={12} y={-104} width={38} height={92} rx={16} fill={outfit2} stroke={INK} strokeWidth={6} />
						<ellipse cx={34} cy={-12} rx={31} ry={14} fill={INK} />
					</g>
				</g>
			)}
			{armPath(-sx, sy, outfit, skin, p.armL, -1)}
			{/* thân */}
			{female ? (
				<g>
					<path
						d={`M ${-58 * W},-302 C ${-94 * W},-262 ${-104 * W},-160 ${-128 * W},-36 Q 0,-20 ${128 * W},-36 C ${104 * W},-160 ${94 * W},-262 ${58 * W},-302 Z`}
						fill={outfit}
						stroke={INK}
						strokeWidth={6}
						strokeLinejoin="round"
					/>
					<path d={`M -14,-206 L ${-58 * W},-34 Q 0,-26 ${58 * W},-34 L 14,-206 Z`} fill={skirt} />
					<path d="M -36,-300 L 0,-236 L 36,-300 Z" fill={outfit2} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
					<rect x={-88 * W} y={-222} width={176 * W} height={24} rx={10} fill={trim} stroke={INK} strokeWidth={5} />
					<path d="M -8,-200 Q -24,-150 -14,-112 M 8,-200 Q 26,-150 18,-116" stroke={trim} strokeWidth={14} fill="none" strokeLinecap="round" />
				</g>
			) : (
				<g>
					<path
						d={`M ${-64 * W},-304 C ${-104 * W},-282 ${-116 * W},-180 ${-98 * W},-72 Q 0,-60 ${98 * W},-72 C ${116 * W},-180 ${104 * W},-282 ${64 * W},-304 Z`}
						fill={outfit}
						stroke={INK}
						strokeWidth={6}
						strokeLinejoin="round"
					/>
					<path d={`M 0,-292 Q 34,-286 ${62 * W},-246`} stroke={INK} strokeWidth={5} fill="none" />
					{[0, 1, 2].map((i) => (
						<circle key={i} cx={(18 + i * 14) * W} cy={-284 + i * 14} r={6} fill={trim} stroke={INK} strokeWidth={3} />
					))}
					<path d="M -38,-302 Q 0,-284 38,-302" stroke={trim} strokeWidth={12} fill="none" strokeLinecap="round" />
					{d.build === 'fat' ? <path d={`M ${-60 * W},-140 Q 0,-110 ${60 * W},-140`} stroke={shade(outfit, -0.3)} strokeWidth={6} fill="none" /> : null}
				</g>
			)}
			{armPath(sx, sy, outfit, skin, p.armR, 1)}
			{p.hold ? (
				<text x={handR.x} y={handR.y} fontSize={96} textAnchor="middle" dominantBaseline="central" style={{fontFamily: EMOJI_FONT}}>
					{p.hold}
				</text>
			) : null}
			{d.cane && p.armL < 60 ? (
				<g transform={`rotate(${p.armL} ${-sx} ${sy})`}>
					<path d={`M ${-sx - 4},${sy + 110} L ${-sx - 10},${sy + 290}`} stroke="#7B4B24" strokeWidth={14} strokeLinecap="round" />
				</g>
			) : null}
			{/* đầu */}
			<g transform={`rotate(${p.head} 0 -300)`}>
				<circle cx={-148} cy={-440} r={27} fill={skin} stroke={INK} strokeWidth={6} />
				<circle cx={148} cy={-440} r={27} fill={skin} stroke={INK} strokeWidth={6} />
				<circle cx={0} cy={-446} r={152} fill={skin} stroke={INK} strokeWidth={6} />
				<HairFront d={d} hair={hair} />
				<Face g={face} p={p} />
				<path d="M -7,-410 Q 0,-402 7,-410" stroke={shade(skin, -0.3)} strokeWidth={5} fill="none" strokeLinecap="round" />
				{d.beard === 'mustache' || d.beard === 'full' ? (
					<g fill={hair} stroke={INK} strokeWidth={4} strokeLinejoin="round">
						<path d="M 0,-398 C -18,-412 -56,-414 -74,-384 C -50,-396 -26,-388 0,-388 Z" />
						<path d="M 0,-398 C 18,-412 56,-414 74,-384 C 50,-396 26,-388 0,-388 Z" />
					</g>
				) : null}
				{d.beard === 'goatee' || d.beard === 'full' ? <path d="M -20,-318 L 0,-256 L 20,-318 Z" fill={hair} stroke={INK} strokeWidth={4} strokeLinejoin="round" /> : null}
				<Hat d={d} p={p} />
				{d.flower ? <Flower color={d.flower} x={118} y={-556} /> : null}
			</g>
		</g>
	);
};

// ───────────────────────────── SỌ DỪA ─────────────────────────────
export const Coconut: React.FC<{d: CharDef; p: Pose; id: string}> = ({d, p, id}) => {
	const base = d.skin ?? '#8A5A33';
	const face: FaceGeom = {
		eyeY: -220,
		eyeDX: 60,
		browY: -275,
		mouthY: -140,
		cheekY: -168,
		cheekDX: 108,
		k: 1,
		googly: true,
		skin: base,
		brow: '#3B2412',
	};
	const gid = `coco-${id}`;
	return (
		<g>
			<defs>
				<radialGradient id={gid} cx="38%" cy="30%" r="75%">
					<stop offset="0%" stopColor={shade(base, 0.28)} />
					<stop offset="65%" stopColor={base} />
					<stop offset="100%" stopColor={shade(base, -0.3)} />
				</radialGradient>
			</defs>
			<path d="M -6,-352 C -26,-410 -64,-420 -86,-398 M 2,-354 C 6,-420 36,-440 64,-426 M 10,-350 C 44,-384 80,-382 98,-360" stroke="#6B4226" strokeWidth={11} fill="none" strokeLinecap="round" />
			<ellipse cx={0} cy={-180} rx={170} ry={176} fill={`url(#${gid})`} stroke={INK} strokeWidth={7} />
			<g stroke="#4E3019" strokeWidth={5} opacity={0.32} fill="none" strokeLinecap="round">
				<path d="M -150,-110 Q -80,-30 20,-16" />
				<path d="M -160,-200 Q -150,-300 -70,-336" />
				<path d="M 150,-120 Q 120,-50 60,-22" />
				<path d="M 120,-300 Q 160,-250 164,-190" />
			</g>
			<g fill="#3B2412" opacity={0.55}>
				<circle cx={-26} cy={-318} r={8} />
				<circle cx={0} cy={-330} r={8} />
				<circle cx={26} cy={-318} r={8} />
			</g>
			<Face g={face} p={p} />
			{p.hold ? (
				<text x={150} y={-90} fontSize={96} textAnchor="middle" dominantBaseline="central" style={{fontFamily: EMOJI_FONT}}>
					{p.hold}
				</text>
			) : null}
		</g>
	);
};

export const EmojiChar: React.FC<{d: CharDef; p: Pose}> = ({d, p}) => {
	const size = d.size ?? 230;
	return (
		<g transform={`translate(0,${-size * 0.5}) scale(1,${1 + p.talk * 0.06})`}>
			<text x={0} y={0} fontSize={size} textAnchor="middle" dominantBaseline="central" style={{fontFamily: EMOJI_FONT}}>
				{d.emoji ?? '🐓'}
			</text>
		</g>
	);
};
