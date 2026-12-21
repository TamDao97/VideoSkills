// Ảnh nhận diện kênh sách (Trạm Đọc) — phong cách "Trang sách lúc khuya": tường tối ấm, cửa sổ đêm mưa,
// đèn bàn rọi xuống cuốn sách mở phát sáng, tách cà phê, chồng sách. Vẽ SVG, không dùng ảnh ngoài.
// Ảnh đại diện 1080x1080 · ảnh bìa Page Facebook 1640x624 · ảnh bìa YouTube 2560x1440 (vùng an toàn 1546x423 ở giữa).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useFont} from './fonts';

export type BookBrandProps = {name: string; tagline?: string; font?: string; bg: [string, string]; accent: string; text: string};
export const bookBrandSample: BookBrandProps = {name: 'Trạm Đọc', tagline: 'Mỗi ngày dừng chân với một trang sách', bg: ['#3A2716', '#120C07'], accent: '#D4A24C', text: '#F5EBDD'};

const INK = '#1A120B';
const PAGE = '#F5EBDD';

const rnd = (n: number) => {
	const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};

const Spark: React.FC<{x: number; y: number; r: number; c: string; o?: number}> = ({x, y, r, c, o = 1}) => (
	<path d={`M ${x},${y - r} Q ${x + r * 0.18},${y - r * 0.18} ${x + r},${y} Q ${x + r * 0.18},${y + r * 0.18} ${x},${y + r} Q ${x - r * 0.18},${y + r * 0.18} ${x - r},${y} Q ${x - r * 0.18},${y - r * 0.18} ${x},${y - r} Z`} fill={c} opacity={o} />
);

/** Cuốn sách mở — gốc toạ độ ở giữa gáy, mép dưới. Rộng ~540, cao ~180. */
const OpenBook: React.FC<{uid: string; accent: string; sparks?: number}> = ({uid, accent, sparks = 9}) => {
	const lines = (side: number) =>
		Array.from({length: 7}, (_, i) => {
			const y = -146 + i * 17;
			const len = 150 + rnd(i * 3 + side * 11) * 50;
			const x0 = side * 28;
			return <path key={`${side}${i}`} d={`M ${x0},${y + 4} L ${x0 + side * len},${y - 6}`} stroke="#B9A487" strokeWidth={5} strokeLinecap="round" />;
		});
	return (
		<g>
			<defs>
				<radialGradient id={`${uid}-glow`} cx="50%" cy="60%" r="50%">
					<stop offset="0%" stopColor="#FFE6A8" stopOpacity={0.75} />
					<stop offset="55%" stopColor="#FFD27A" stopOpacity={0.22} />
					<stop offset="100%" stopColor="#FFD27A" stopOpacity={0} />
				</radialGradient>
			</defs>
			<ellipse cx={0} cy={-120} rx={420} ry={260} fill={`url(#${uid}-glow)`} />
			<ellipse cx={0} cy={10} rx={300} ry={20} fill="#000000" opacity={0.35} />
			<path d="M -276,-2 C -186,-30 -84,-24 0,6 C 84,-24 186,-30 276,-2 L 276,14 C 186,-14 84,-8 0,22 C -84,-8 -186,-14 -276,14 Z" fill="#6B4A2B" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
			<path d="M 0,2 C -74,-24 -176,-30 -258,-6 L -258,-166 C -176,-194 -74,-188 0,-160 Z" fill="#E6D7BF" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
			<path d="M 0,2 C 74,-24 176,-30 258,-6 L 258,-166 C 176,-194 74,-188 0,-160 Z" fill="#E6D7BF" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
			<path d="M 0,-6 C -70,-34 -170,-40 -248,-14 L -248,-176 C -170,-204 -70,-196 0,-168 Z" fill={PAGE} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
			<path d="M 0,-6 C 70,-34 170,-40 248,-14 L 248,-176 C 170,-204 70,-196 0,-168 Z" fill={PAGE} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
			{lines(-1)}
			{lines(1)}
			<path d="M 0,-168 L 0,-6" stroke="#9C8566" strokeWidth={5} />
			<path d="M 120,-196 L 120,-120 L 136,-134 L 152,-120 L 152,-200" fill="#B23A2E" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
			{Array.from({length: sparks}, (_, i) => (
				<Spark key={i} x={-200 + rnd(i + 2) * 400} y={-230 - rnd(i + 9) * 170} r={7 + rnd(i + 5) * 12} c={i % 3 ? accent : '#FFF3CF'} o={0.55 + rnd(i) * 0.45} />
			))}
		</g>
	);
};

/** Tách cà phê bốc khói — gốc ở giữa đáy đĩa. */
const Cup: React.FC = () => (
	<g>
		<ellipse cx={0} cy={2} rx={92} ry={16} fill="#D9CBB3" stroke={INK} strokeWidth={6} />
		<path d="M 52,-88 C 104,-92 104,-30 48,-34" fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" />
		<path d="M 52,-88 C 104,-92 104,-30 48,-34" fill="none" stroke="#E9DCC6" strokeWidth={10} strokeLinecap="round" />
		<path d="M -58,-112 L 58,-112 L 48,-10 Q 46,0 34,0 L -34,0 Q -46,0 -48,-10 Z" fill="#E9DCC6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<path d="M -55,-80 L 55,-80" stroke="#B23A2E" strokeWidth={10} />
		<ellipse cx={0} cy={-112} rx={58} ry={12} fill="#5A3A22" stroke={INK} strokeWidth={6} />
		{[-26, 0, 26].map((x, i) => (
			<path key={x} d={`M ${x},-132 C ${x - 22},-160 ${x + 22},-182 ${x},-214 C ${x - 18},-236 ${x + 14},-252 ${x + 2},-270`} fill="none" stroke={PAGE} strokeWidth={8} strokeLinecap="round" opacity={0.35 + i * 0.1} />
		))}
	</g>
);

/** Đèn bàn kiểu cũ — gốc ở giữa chân đèn; chao đèn chĩa sang trái xuống cuốn sách. */
const Lamp: React.FC<{uid: string; accent: string}> = ({uid, accent}) => (
	<g>
		<defs>
			<linearGradient id={`${uid}-cone`} x1="0" y1="0" x2="0" y2="1">
				<stop offset="0%" stopColor="#FFE6A8" stopOpacity={0.55} />
				<stop offset="100%" stopColor="#FFE6A8" stopOpacity={0} />
			</linearGradient>
		</defs>
		<path d="M -236,-262 L -132,-282 L 40,-8 L -560,-8 Z" fill={`url(#${uid}-cone)`} />
		<ellipse cx={0} cy={-6} rx={74} ry={16} fill="#8C6A2E" stroke={INK} strokeWidth={6} />
		<path d="M 0,-16 L -34,-226 L -150,-300" fill="none" stroke={INK} strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />
		<path d="M 0,-16 L -34,-226 L -150,-300" fill="none" stroke="#A07C3A" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
		<circle cx={-34} cy={-226} r={14} fill={accent} stroke={INK} strokeWidth={5} />
		<g transform="translate(-172,-300) rotate(-28)">
			<path d="M -46,-44 L 46,-44 L 92,34 L -92,34 Z" fill={accent} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
			<path d="M -82,34 Q 0,52 82,34" fill="#FFF3CF" stroke={INK} strokeWidth={5} />
			<path d="M -30,-34 L -58,22" stroke="#FFF3CF" strokeWidth={8} strokeLinecap="round" opacity={0.6} />
		</g>
	</g>
);

/** Chồng sách nằm — gốc ở giữa đáy. Gáy trơn, không chữ. */
const Stack: React.FC = () => {
	const books: [number, number, number, string][] = [
		[0, 280, 50, '#7A2E25'],
		[10, 252, 42, '#2E5A4F'],
		[-8, 266, 46, '#C9A15A'],
		[6, 232, 40, '#3D4A6B'],
	];
	let y = 0;
	return (
		<g>
			{books.map(([dx, w, h, c], i) => {
				y -= h;
				return (
					<g key={i} transform={`translate(${dx},${y}) rotate(${i % 2 ? 1.5 : -1.2})`}>
						<rect x={-w / 2} y={0} width={w} height={h} rx={6} fill={c} stroke={INK} strokeWidth={6} />
						<rect x={-w / 2 + 6} y={6} width={16} height={h - 12} fill={PAGE} opacity={0.85} />
						<path d={`M ${w / 2 - 50},6 L ${w / 2 - 50},${h - 6} M ${w / 2 - 34},6 L ${w / 2 - 34},${h - 6}`} stroke="#E8C77A" strokeWidth={5} />
					</g>
				);
			})}
		</g>
	);
};

/** Cửa sổ đêm mưa có trăng khuyết. */
const Window: React.FC<{uid: string; x: number; y: number; w: number; h: number; accent: string}> = ({uid, x, y, w, h, accent}) => (
	<g>
		<defs>
			<linearGradient id={`${uid}-night`} x1="0" y1="0" x2="0" y2="1">
				<stop offset="0%" stopColor="#14213A" />
				<stop offset="100%" stopColor="#2E4366" />
			</linearGradient>
			<clipPath id={`${uid}-glass`}>
				<rect x={x + 18} y={y + 18} width={w - 36} height={h - 36} />
			</clipPath>
		</defs>
		<rect x={x} y={y} width={w} height={h} rx={10} fill="#3A2A1C" stroke={INK} strokeWidth={7} />
		<rect x={x + 18} y={y + 18} width={w - 36} height={h - 36} fill={`url(#${uid}-night)`} />
		<g clipPath={`url(#${uid}-glass)`}>
			<circle cx={x + w * 0.68} cy={y + h * 0.27} r={w * 0.13} fill={accent} />
			<circle cx={x + w * 0.73} cy={y + h * 0.24} r={w * 0.12} fill="#1A2A47" />
			{Array.from({length: 14}, (_, i) => (
				<circle key={i} cx={x + 30 + rnd(i + 40) * (w - 60)} cy={y + 30 + rnd(i + 70) * (h * 0.45)} r={2 + rnd(i) * 2.5} fill="#FFF3CF" opacity={0.7} />
			))}
			{Array.from({length: 26}, (_, i) => {
				const rx = x + rnd(i + 100) * (w + 80) - 40;
				const ry = y + rnd(i + 200) * h;
				return <path key={i} d={`M ${rx},${ry} l -10,34`} stroke="#9FC2E8" strokeWidth={3.5} strokeLinecap="round" opacity={0.4} />;
			})}
		</g>
		<path d={`M ${x + w / 2},${y + 18} L ${x + w / 2},${y + h - 18} M ${x + 18},${y + h / 2} L ${x + w - 18},${y + h / 2}`} stroke="#3A2A1C" strokeWidth={14} />
		<rect x={x - 18} y={y + h - 4} width={w + 36} height={22} rx={6} fill="#5A3B22" stroke={INK} strokeWidth={6} />
	</g>
);

/** Kệ sách treo tường — gốc ở mép trái mặt kệ. */
const Shelf: React.FC<{w: number}> = ({w}) => {
	const cols = ['#7A2E25', '#2E5A4F', '#C9A15A', '#3D4A6B', '#8C6A2E', '#5B3A5E', '#B9A487'];
	const items: React.ReactNode[] = [];
	let x = 20;
	let i = 0;
	while (x < w - 60) {
		const bw = 26 + rnd(i + 3) * 22;
		const bh = 110 + rnd(i + 8) * 60;
		const lean = i === 5 ? 12 : 0;
		items.push(
			<g key={i} transform={`translate(${x},0) rotate(${lean} ${bw} 0)`}>
				<rect x={0} y={-bh} width={bw} height={bh} rx={4} fill={cols[i % cols.length]} stroke={INK} strokeWidth={5} />
				<path d={`M 4,${-bh + 18} L ${bw - 4},${-bh + 18} M 4,-18 L ${bw - 4},-18`} stroke="#E8C77A" strokeWidth={4} opacity={0.8} />
			</g>,
		);
		x += bw + (i === 5 ? 18 : 2);
		i++;
	}
	return (
		<g>
			{items}
			<rect x={0} y={0} width={w} height={22} rx={5} fill="#5A3B22" stroke={INK} strokeWidth={6} />
			<path d={`M 30,22 L 30,56 L 70,22 M ${w - 30},22 L ${w - 30},56 L ${w - 70},22`} fill="none" stroke={INK} strokeWidth={7} />
		</g>
	);
};

/** Tường tối ấm + sọc giấy dán tường mờ */
const Wall: React.FC<{uid: string; W: number; H: number; bg: [string, string]; cx: number; cy: number}> = ({uid, W, H, bg, cx, cy}) => (
	<g>
		<defs>
			<radialGradient id={`${uid}-wall`} cx={cx / W} cy={cy / H} r="75%" gradientUnits="objectBoundingBox">
				<stop offset="0%" stopColor={bg[0]} />
				<stop offset="100%" stopColor={bg[1]} />
			</radialGradient>
		</defs>
		<rect width={W} height={H} fill={`url(#${uid}-wall)`} />
		{Array.from({length: Math.ceil(W / 60)}, (_, i) => (
			<rect key={i} x={i * 60} y={0} width={24} height={H} fill="#FFFFFF" opacity={0.018} />
		))}
	</g>
);

/** Mặt bàn gỗ: mép trên ở y */
const Desk: React.FC<{uid: string; W: number; H: number; y: number}> = ({uid, W, H, y}) => (
	<g>
		<defs>
			<linearGradient id={`${uid}-desk`} x1="0" y1="0" x2="0" y2="1">
				<stop offset="0%" stopColor="#6A4527" />
				<stop offset="100%" stopColor="#24170D" />
			</linearGradient>
		</defs>
		<rect x={0} y={y} width={W} height={H - y} fill={`url(#${uid}-desk)`} />
		<rect x={0} y={y} width={W} height={10} fill="#8A5E36" />
		<rect x={0} y={y + 10} width={W} height={4} fill={INK} opacity={0.5} />
		{Array.from({length: 7}, (_, i) => (
			<path key={i} d={`M ${rnd(i + 300) * W},${y + 40 + i * 26} q 120,-8 240,0`} stroke="#000000" strokeWidth={3} opacity={0.18} fill="none" />
		))}
	</g>
);

/** Cảnh trên bàn: sách ở (0,0), tách bên trái, đèn bên phải, chồng sách xa bên phải. */
const DeskSet: React.FC<{uid: string; accent: string; stack?: boolean; cup?: boolean}> = ({uid, accent, stack = true, cup = true}) => (
	<g>
		<g transform="translate(400,0)">
			<Lamp uid={uid} accent={accent} />
		</g>
		<OpenBook uid={uid} accent={accent} />
		{cup ? (
			<g transform="translate(-420,0)">
				<Cup />
			</g>
		) : null}
		{stack ? (
			<g transform="translate(640,0)">
				<Stack />
			</g>
		) : null}
	</g>
);

const Title: React.FC<{p: BookBrandProps; size: number; family: string; weight: number}> = ({p, size, family, weight}) => (
	<div style={{fontFamily: family, fontWeight: weight, fontSize: size, lineHeight: 1.05, color: p.accent, textShadow: `0 ${size * 0.05}px ${size * 0.2}px rgba(0,0,0,0.6)`, letterSpacing: size * 0.01}}>{p.name}</div>
);

const Tagline: React.FC<{p: BookBrandProps; size: number; family: string; line?: number}> = ({p, size, family, line = 2.2}) =>
	p.tagline ? (
		<div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: size * 0.6, marginTop: size * 0.45, fontFamily: family, fontWeight: 600, fontSize: size, color: p.text, fontStyle: 'italic'}}>
			<span style={{width: size * line, height: 3, background: p.accent, opacity: 0.8}} />
			<span style={{whiteSpace: 'nowrap'}}>{p.tagline}</span>
			<span style={{width: size * line, height: 3, background: p.accent, opacity: 0.8}} />
		</div>
	) : null;

export const BookAvatar: React.FC<BookBrandProps> = (p) => (
	<AbsoluteFill>
		<svg width={1080} height={1080}>
			<defs>
				<clipPath id="ba-c">
					<circle cx={540} cy={540} r={540} />
				</clipPath>
			</defs>
			<g clipPath="url(#ba-c)">
				<Wall uid="ba" W={1080} H={1080} bg={p.bg} cx={540} cy={560} />
				<g transform="translate(230,150) scale(0.62)">
					<Window uid="ba" x={0} y={0} w={330} h={300} accent={p.accent} />
				</g>
				<Desk uid="ba" W={1080} H={1080} y={800} />
				<g transform="translate(560,800) scale(1.45)">
					<OpenBook uid="ba" accent={p.accent} sparks={11} />
				</g>
			</g>
			<circle cx={540} cy={540} r={526} fill="none" stroke={p.accent} strokeWidth={28} />
		</svg>
	</AbsoluteFill>
);

export const BookBanner: React.FC<BookBrandProps> = (p) => {
	const font = useFont(p.font ?? 'Playfair Display');
	const W = 1640;
	const H = 624;
	const deskY = 548;
	return (
		<AbsoluteFill>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<Wall uid="bb" W={W} H={H} bg={p.bg} cx={820} cy={420} />
				<Window uid="bb" x={60} y={70} w={260} h={330} accent={p.accent} />
				<g transform="translate(1330,170)">
					<Shelf w={270} />
				</g>
				<Desk uid="bb" W={W} H={H} y={deskY} />
				<g transform={`translate(${W / 2},${deskY}) scale(0.8)`}>
					<DeskSet uid="bb" accent={p.accent} />
				</g>
			</svg>
			<div style={{position: 'absolute', top: 26, width: '100%', textAlign: 'center'}}>
				<Title p={p} size={112} family={font.family} weight={font.heavy} />
				<Tagline p={p} size={34} family={font.family} />
			</div>
		</AbsoluteFill>
	);
};

export const BookYTBanner: React.FC<BookBrandProps> = (p) => {
	const font = useFont(p.font ?? 'Playfair Display');
	const W = 2560;
	const H = 1440;
	const deskY = 905; // vùng an toàn: y 508–931, x 507–2053
	return (
		<AbsoluteFill>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<Wall uid="by" W={W} H={H} bg={p.bg} cx={1280} cy={760} />
				<Window uid="by" x={150} y={170} w={360} h={470} accent={p.accent} />
				<g transform="translate(2080,420)">
					<Shelf w={380} />
				</g>
				<Desk uid="by" W={W} H={H} y={deskY} />
				<g transform={`translate(1660,${deskY}) scale(0.82)`}>
					<DeskSet uid="by" accent={p.accent} />
				</g>
			</svg>
			<div style={{position: 'absolute', left: 540, width: 720, top: 572, textAlign: 'center'}}>
				<Title p={p} size={138} family={font.family} weight={font.heavy} />
				<Tagline p={p} size={36} family={font.family} line={0.9} />
			</div>
		</AbsoluteFill>
	);
};
