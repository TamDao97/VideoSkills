// Cảnh hoạt hình: phông nền + nhân vật diễn theo kịch bản (đi, nhảy, lăn, biểu cảm, nhép miệng theo lời thoại)
// + đồ vật + hiệu ứng + máy quay + bong bóng thoại. Mọi chuyển động tính theo thời gian nên khung nào cũng vẽ lại được.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {useEmojiFont, useFont} from '../fonts';
import type {Action, CastItem, CharDef, FxItem, Mood, Scene, Theme, ThingItem, Word} from '../types';
import {activeChunk, isActive} from '../util';
import {charHeight, charWidth, CharView, type Pose} from './Characters';
import {EMOJI_FONT, INK, clamp01, easeInOut, easeOut, easeOutBack, hash, lerp, rnd} from './draw';
import {Effect, Emote} from './Fx';
import {GROUND, SetBack, SetFront, TINT} from './Sets';

const W = 1080;
const H = 1920;
const px = (pct: number) => (pct / 100) * W;
const py = (pct: number) => (pct / 100) * H;

type Seg = {t0: number; t1: number; x0: number; x1: number};

type Actor = {
	key: string;
	who: string;
	def: CharDef;
	defKey: string;
	X: number;
	GY: number;
	lift: number;
	rot: number;
	sx: number;
	sy: number;
	scale: number;
	flip: boolean;
	pose: Pose;
	emote: {name: string; e: number} | null;
	bubble: {text: string; e: number} | null;
	tag: {text: string; e: number} | null;
	morphE: number | null;
	headY: number;
	front: boolean;
	speaking: boolean;
	pivot: number | null; // điểm xoay riêng (px theo tỉ lệ 1), null = mặc định
};

const moveDur = (a: number, b: number) => 0.35 + (Math.abs(b - a) / 100) * 1.5;

const UNKNOWN: CharDef = {kind: 'emoji', emoji: '❓'};

const computeActor = (item: CastItem, i: number, scene: Scene, chars: Record<string, CharDef>, tau: number, t: number, words: Word[]): Actor | null => {
	const dur = scene.end - scene.start;
	const seed = hash(item.who) % 97;
	const at = item.at ?? 0;
	const cont = Boolean(item.continues);
	if (!cont && tau < at) {
		return null;
	}
	const enter = cont ? 'none' : item.enter ?? 'pop';
	const beats = [...(item.then ?? [])].sort((a, b) => a.at - b.at);
	let mood: Mood = item.mood ?? 'neutral';
	let action: Action = item.action ?? 'idle';
	let actionSince = cont ? -5 : at;
	let face = item.face;
	let emote = item.emote ?? '';
	let emoteSince = at;
	let hold = item.hold;
	let bubble = item.bubble ?? '';
	let bubbleSince = at;
	for (const b of beats) {
		if (b.at > tau) {
			break;
		}
		if (b.mood) {
			mood = b.mood;
		}
		if (b.action) {
			action = b.action;
			actionSince = b.at;
		}
		if (b.face) {
			face = b.face;
		}
		if (b.emote !== undefined) {
			emote = b.emote;
			emoteSince = b.at;
		}
		if (b.hold !== undefined) {
			hold = b.hold;
		}
		if (b.bubble !== undefined) {
			bubble = b.bubble;
			bubbleSince = b.at;
		}
	}
	// các đoạn di chuyển
	const segs: Seg[] = [];
	if (cont && item.from_x != null && Math.abs(item.from_x - item.x) > 0.5) {
		segs.push({t0: 0, t1: moveDur(item.from_x, item.x), x0: px(item.from_x), x1: px(item.x)});
	}
	if (enter === 'left' || enter === 'right') {
		const from = enter === 'left' ? -25 : 125;
		segs.push({t0: at, t1: at + moveDur(from, item.x), x0: px(from), x1: px(item.x)});
	}
	let curX = item.x;
	for (const b of beats) {
		if (b.x != null && b.x !== curX) {
			segs.push({t0: b.at, t1: b.at + moveDur(curX, b.x), x0: px(curX), x1: px(b.x)});
			curX = b.x;
		}
	}
	const exitAt = item.exit_at ?? Math.max(0, dur - 0.9);
	if (item.exit === 'left' || item.exit === 'right') {
		const to = item.exit === 'left' ? -30 : 130;
		segs.push({t0: exitAt, t1: exitAt + moveDur(curX, to) * 0.6, x0: px(curX), x1: px(to)});
	}
	segs.sort((a, b) => a.t0 - b.t0);
	let X = segs.length && segs[0].t0 <= at + 0.001 ? segs[0].x0 : px(item.x);
	let moving = false;
	let moveDir = 0;
	let moveK = 0;
	let moveSeg: Seg | null = null;
	for (const s of segs) {
		if (tau >= s.t1) {
			X = s.x1;
		} else if (tau >= s.t0) {
			moveK = (tau - s.t0) / (s.t1 - s.t0);
			X = lerp(s.x0, s.x1, easeInOut(moveK));
			moving = true;
			moveDir = Math.sign(s.x1 - s.x0);
			moveSeg = s;
			break;
		} else {
			break;
		}
	}
	if ((item.exit === 'left' || item.exit === 'right') && tau > exitAt && !moving && (X < -200 || X > W + 200)) {
		return null;
	}
	const morphed = item.morph && tau >= item.morph.at;
	const defKey = morphed ? item.morph!.to : item.who;
	const def = chars[defKey] ?? UNKNOWN;
	const baseScale = (def.scale ?? 1) * (item.scale ?? 1);

	// hướng mặt
	let look = 0;
	let flip = false;
	const faceDir = moving ? (moveDir < 0 ? 'left' : 'right') : face ?? (Math.abs(item.x - 50) < 8 ? null : item.x < 50 ? 'right' : 'left');
	if (faceDir) {
		look = 1;
		flip = faceDir === 'left';
	}
	if (def.kind === 'emoji' && def.faces) {
		// emoji vốn quay sẵn một hướng → lật khi cần quay hướng kia
		flip = faceDir ? faceDir !== def.faces : false;
	}

	let lift = 0;
	let rot = 0;
	let pivot: number | null = null;
	let sx = 1;
	let sy = 1 + 0.018 * Math.sin(t * 2.6 + seed);
	let enterScale = 1;
	// vào cảnh
	const e = tau - at;
	if (enter === 'pop') {
		enterScale = e < 0.4 ? Math.max(0.001, easeOutBack(e / 0.4)) : 1;
	} else if (enter === 'drop') {
		const p = e / 0.55;
		if (p < 1) {
			lift = 1500 * (1 - p) * (1 - p);
		} else if (p < 1.45) {
			const q = (p - 1) / 0.45;
			sy *= 1 - 0.22 * Math.sin(Math.PI * q);
			sx *= 1 + 0.14 * Math.sin(Math.PI * q);
		}
	} else if (enter === 'rise') {
		lift = -500 * (1 - easeOut(e / 0.6));
	}
	if (item.exit === 'pop' && tau > exitAt) {
		enterScale *= Math.max(0, 1 - (tau - exitAt) / 0.25);
		if (enterScale <= 0) {
			return null;
		}
	}

	const pose: Pose = {mood, talk: 0, blink: 1, look, armL: 12, armR: 12, legL: 0, legR: 0, head: 0, hold, wing: 0};
	// tay theo cảm xúc
	const armByMood: Partial<Record<Mood, number>> = {happy: 30, love: 38, surprised: 138, angry: 58, smug: 26, worried: 34, cry: 6, sad: 6};
	pose.armL = pose.armR = armByMood[mood] ?? 12;
	if (mood === 'surprised') {
		pose.armL = pose.armR = 140 + 8 * Math.sin(t * 12);
	}
	const ae = tau - actionSince;
	if (moving) {
		const w = 12;
		if (def.kind === 'coconut') {
			const dist = Math.abs((moveSeg?.x1 ?? 0) - (moveSeg?.x0 ?? 0));
			const turns = Math.max(1, Math.round(dist / (2 * Math.PI * 170)));
			rot = moveDir * 360 * turns * easeInOut(moveK);
			lift += Math.abs(Math.sin(t * 14)) * 10;
		} else if (def.kind === 'emoji') {
			lift += Math.abs(Math.sin(t * 11)) * 50;
		} else {
			pose.legL = 24 * Math.sin(t * w);
			pose.legR = -pose.legL;
			pose.armL = 16 + 18 * Math.sin(t * w);
			pose.armR = 16 - 18 * Math.sin(t * w);
			lift += Math.abs(Math.sin(t * w)) * 16;
		}
	} else {
		switch (action) {
			case 'walk':
			case 'run': {
				const w = action === 'run' ? 16 : 11;
				pose.legL = 22 * Math.sin(t * w);
				pose.legR = -pose.legL;
				lift += Math.abs(Math.sin(t * w)) * 12;
				break;
			}
			case 'hop':
			case 'bounce': {
				const P = action === 'hop' ? 0.72 : 0.42;
				const hgt = action === 'hop' ? 130 : 46;
				const ph = (((ae + seed * 0.01) / P) % 1 + 1) % 1;
				if (ph < 0.62) {
					const air = Math.sin((Math.PI * ph) / 0.62);
					lift += hgt * air;
					sy *= 1 + 0.07 * air;
					sx *= 1 - 0.04 * air;
					pose.armL = pose.armR = 40 + 60 * air;
				} else {
					const q = (ph - 0.62) / 0.38;
					sy *= 1 - 0.16 * Math.sin(Math.PI * q);
					sx *= 1 + 0.1 * Math.sin(Math.PI * q);
				}
				break;
			}
			case 'shake':
				X += Math.sin(t * 48) * 11;
				pose.armL = pose.armR = 122 + 14 * Math.sin(t * 22);
				break;
			case 'tremble':
				X += Math.sin(t * 70) * 5;
				break;
			case 'wave':
				pose.armR = 128 + 18 * Math.sin(t * 9);
				break;
			case 'roll':
				rot += 16 * Math.sin(t * 4.5);
				break;
			case 'spin':
				sx *= Math.cos(ae * 9);
				break;
			case 'dance':
				rot += 7 * Math.sin(t * 6);
				lift += Math.abs(Math.sin(t * 6)) * 30;
				pose.armL = 118 + 22 * Math.sin(t * 6);
				pose.armR = 118 - 22 * Math.sin(t * 6);
				break;
			case 'cheer':
				pose.armL = pose.armR = 132 + 8 * Math.sin(t * 10);
				lift += Math.abs(Math.sin(t * 7)) * 40;
				break;
			case 'nod':
				pose.head = 7 * Math.sin(t * 9);
				break;
			case 'float':
				lift += 40 + 26 * Math.sin(t * 1.8);
				rot += 6 * Math.sin(t * 1.3);
				break;
			case 'faint': {
				// ngã ngửa nằm ngay tại chỗ, đầu quay vào giữa khung (không văng ra ngoài)
				const p = easeOutBack(clamp01(ae / 0.45));
				const hh = charHeight(def);
				rot = (X < W / 2 ? 1 : -1) * 90 * p;
				if (def.kind === 'chibi' || def.kind === 'food') {
					pivot = hh * 0.5;
					lift -= (hh * 0.5 - 130) * baseScale * clamp01(ae / 0.45);
				}
				pose.armL = pose.armR = 150;
				pose.mood = 'sleepy';
				break;
			}
			case 'fall': {
				const p = ae / 1.1;
				if (p >= 1) {
					return null;
				}
				const dir = flip ? -1 : 1;
				X += dir * -420 * p;
				lift += 460 * Math.sin(Math.PI * Math.min(1, p * 1.3)) - 760 * p * p;
				rot = dir * -380 * p;
				pose.armL = pose.armR = 135;
				break;
			}
			default:
				break;
		}
	}
	if (hold && def.kind === 'chibi' && action !== 'cheer' && action !== 'dance' && action !== 'wave') {
		pose.armR = moving ? 60 : 70;
	}
	// chớp mắt
	const period = 3.1 + (seed % 10) / 10;
	const bl = (t + seed * 0.37) % period;
	pose.blink = bl < 0.12 ? 0.08 : 1;
	// nhép miệng theo từng tiếng khi nhân vật này đang thoại
	const speaking = scene.speaker === item.who;
	if (speaking) {
		const w = words.find((x) => t >= x.start && t < x.end);
		if (w) {
			const k = (t - w.start) / Math.max(0.06, w.end - w.start);
			pose.talk = Math.pow(Math.sin(Math.PI * clamp01(k * 1.15)), 0.7) * (0.75 + 0.25 * rnd(Math.floor(w.start * 100)));
			if (def.kind === 'chibi') {
				pose.head += 2.5 * Math.sin(t * 7);
			} else {
				sy *= 1 + 0.03 * pose.talk;
			}
		}
	}
	pose.wing = moving || action === 'hop' || action === 'dance' ? Math.sin(t * 14) : 0;

	const scale = baseScale * enterScale;
	const h = charHeight(def) * scale * sy;
	const GY = item.y != null ? py(item.y) : GROUND;
	return {
		key: `${item.who}-${i}`,
		who: item.who,
		def,
		defKey,
		X,
		GY,
		lift,
		rot,
		sx,
		sy,
		scale,
		flip,
		pose,
		emote: emote ? {name: emote, e: tau - emoteSince} : null,
		bubble: bubble ? {text: bubble, e: tau - bubbleSince} : null,
		tag: item.tag && !speaking ? {text: item.tag, e: tau - at} : null,
		morphE: item.morph ? tau - item.morph.at : null,
		headY: GY - lift - h,
		front: Boolean(item.front),
		speaking,
		pivot,
	};
};

const ActorView: React.FC<{a: Actor}> = ({a}) => {
	const {def, pose} = a;
	const pivot = a.pivot ?? (def.kind === 'coconut' ? 178 : def.kind === 'emoji' ? (def.size ?? 230) / 2 : def.kind === 'food' ? charHeight(def) / 2 : 0);
	const shadowW = charWidth(def) * 0.42 * a.scale;
	const shadowK = a.lift >= 0 ? Math.max(0.35, 1 - a.lift / 700) : 0;
	return (
		<g>
			{shadowK > 0 && a.scale > 0.05 ? <ellipse cx={a.X} cy={a.GY} rx={shadowW * shadowK} ry={16 * shadowK} fill="#000000" opacity={0.18} /> : null}
			<g transform={`translate(${a.X},${a.GY - a.lift - pivot * a.scale}) rotate(${a.rot}) translate(0,${pivot * a.scale}) scale(${a.scale * a.sx * (a.flip ? -1 : 1)},${a.scale * a.sy})`}>
				<CharView d={def} p={pose} id={a.key} />
			</g>
		</g>
	);
};

// ─────────── Đồ vật ───────────
type Cam = {fx: number; fy: number; s: number; tx: number; ty: number};
const SAFE = {left: 24, right: W - 24, top: 130, bottom: 1720}; // vùng bảng chữ luôn nằm trọn dù máy quay phóng to

const ThingView: React.FC<{th: ThingItem; idx: number; tau: number; t: number; font: string; cam: Cam}> = ({th, idx, tau, t, font, cam}) => {
	const n = Math.max(1, th.count ?? 1);
	const out: React.ReactNode[] = [];
	for (let k = 0; k < n; k++) {
		const at = (th.at ?? 0) + k * 0.12;
		const e = tau - at;
		if (e < 0) {
			continue;
		}
		const off = n > 1 ? (k - (n - 1) / 2) * (th.spread ?? 10) : 0;
		let x = px(th.x + off) + (n > 1 ? (rnd(idx * 10 + k) - 0.5) * 20 : 0);
		let y = py(th.y) + (n > 1 ? (rnd(idx * 10 + k + 5) - 0.5) * 30 : 0);
		const size = th.size ?? 120;
		let s = 1;
		let r = 0;
		if (th.until != null && tau > th.until) {
			s = Math.max(0, 1 - (tau - th.until) / 0.2);
			if (s <= 0) {
				continue;
			}
		}
		const enter = th.enter ?? 'pop';
		if (enter === 'pop') {
			s *= e < 0.35 ? Math.max(0.001, easeOutBack(e / 0.35)) : 1;
		} else if (enter === 'drop') {
			const p = e / 0.5;
			if (p < 1) {
				y -= 1400 * (1 - p) * (1 - p);
			}
		}
		const m = th.motion ?? 'bob';
		const ph = idx * 1.3 + k;
		if (th.to_x != null || th.to_y != null) {
			const d = th.dur ?? 3;
			const p = easeInOut(e / d);
			x = lerp(x, px((th.to_x ?? th.x) + off), p);
			y = lerp(y, py(th.to_y ?? th.y), p);
		}
		switch (m) {
			case 'bob':
				y += 10 * Math.sin(t * 2.4 + ph);
				break;
			case 'spin':
				r = t * 120;
				break;
			case 'bounce':
				y -= Math.abs(Math.sin(t * 6 + ph)) * 40;
				break;
			case 'wiggle':
				r = 10 * Math.sin(t * 8 + ph);
				break;
			case 'sail':
				y += 8 * Math.sin(t * 1.8 + ph);
				r = 3 * Math.sin(t * 1.5 + ph);
				break;
			case 'swim':
			case 'fly':
				y += 26 * Math.sin(t * 3 + ph);
				break;
			case 'pulse':
				s *= 1 + 0.08 * Math.sin(t * 7 + ph);
				break;
			default:
				break;
		}
		const flip = th.flip ? -1 : 1;
		if (th.text) {
			const lines = th.text.split('\n');
			const fs = size * 0.42;
			const w = Math.max(...lines.map((l) => l.length)) * fs * 0.62 + 70;
			const hh = lines.length * fs * 1.2 + 44;
			// bảng đứng yên: máy quay phóng to đẩy bảng ra ngoài mép → thu nhỏ bớt + kéo vào vùng an toàn
			let fit = 1;
			if (th.to_x == null && th.to_y == null) {
				fit = Math.min(1, 1.2 / cam.s, (SAFE.right - SAFE.left) / (w * cam.s));
				const hw = (w * cam.s * fit) / 2;
				const hv = (hh * cam.s * fit) / 2;
				const cx = cam.fx + (px(th.x + off) - cam.fx) * cam.s + cam.tx;
				const cy = cam.fy + (py(th.y) - cam.fy) * cam.s + cam.ty;
				x += (Math.max(SAFE.left + hw, Math.min(SAFE.right - hw, cx)) - cx) / cam.s;
				y += (Math.max(SAFE.top + hv, Math.min(SAFE.bottom - hv, cy)) - cy) / cam.s;
			}
			out.push(
				<g key={`${idx}-${k}`} transform={`translate(${x},${y}) scale(${s * fit}) rotate(${r})`}>
					<rect x={-w / 2} y={-hh / 2} width={w} height={hh} rx={18} fill="#F6C445" stroke="#B3201B" strokeWidth={10} />
					<rect x={-w / 2 + 14} y={-hh / 2 + 14} width={w - 28} height={hh - 28} rx={10} fill="none" stroke="#B3201B" strokeWidth={4} />
					{lines.map((l, li) => (
						<text key={li} x={0} y={-hh / 2 + 22 + fs * 1.2 * (li + 0.5)} fontSize={fs} fontFamily={font} fontWeight={900} fill="#8E1B14" textAnchor="middle" dominantBaseline="central">
							{l}
						</text>
					))}
				</g>,
			);
		} else {
			out.push(
				<g key={`${idx}-${k}`} transform={`translate(${x},${y}) rotate(${r}) scale(${s * flip},${s})`}>
					<text x={0} y={0} fontSize={size} textAnchor="middle" dominantBaseline="central" style={{fontFamily: EMOJI_FONT}}>
						{th.emoji}
					</text>
				</g>,
			);
		}
	}
	return <g>{out}</g>;
};

// khung (toạ độ màn hình) của bảng chữ đứng yên đang hiện — để bong bóng thoại né, không che chữ trên bảng
type Rect = {l: number; t: number; r: number; b: number};
const signRect = (th: ThingItem, tau: number, cam: Cam): Rect | null => {
	if (!th.text || th.to_x != null || th.to_y != null || (th.count ?? 1) > 1) {
		return null;
	}
	if (tau < (th.at ?? 0) || (th.until != null && tau > th.until)) {
		return null;
	}
	const lines = th.text.split('\n');
	const fs = (th.size ?? 120) * 0.42;
	const w = Math.max(...lines.map((l) => l.length)) * fs * 0.62 + 70;
	const hh = lines.length * fs * 1.2 + 44;
	const fit = Math.min(1, 1.2 / cam.s, (SAFE.right - SAFE.left) / (w * cam.s));
	const hw = (w * cam.s * fit) / 2;
	const hv = (hh * cam.s * fit) / 2;
	const cx = Math.max(SAFE.left + hw, Math.min(SAFE.right - hw, cam.fx + (px(th.x) - cam.fx) * cam.s + cam.tx));
	const cy = Math.max(SAFE.top + hv, Math.min(SAFE.bottom - hv, cam.fy + (py(th.y) - cam.fy) * cam.s + cam.ty));
	return {l: cx - hw, t: cy - hv - 12, r: cx + hw, b: cy + hv + 12};
};

// ─────────── Bong bóng thoại ───────────
const Bubble: React.FC<{
	words: {text: string; on: boolean}[];
	name?: string;
	ax: number;
	ay: number;
	pop: number;
	theme: Theme;
	family: string;
	weight: number;
	avoid?: {x: number; y: number}[];
	minTop?: number;
	signs?: Rect[];
}> = ({words, name, ax, ay, pop, theme, family, weight, avoid = [], minTop = 0, signs = []}) => {
	const text = words.map((w) => w.text).join(' ');
	const fs = text.length > 26 ? 50 : 56;
	const est = text.length * fs * 0.52 + 76;
	const width = Math.max(name ? 300 : 220, Math.min(820, est));
	const lines = Math.ceil(est / 820);
	const height = lines * fs * 1.2 + 48;
	const left = Math.max(28, Math.min(W - 28 - width, ax - width / 2));
	// không đè lên đầu nhân vật khác nằm dưới bong bóng
	let bottom = ay - 56;
	for (const o of avoid) {
		if (o.x > left - 110 && o.x < left + width + 110) {
			bottom = Math.min(bottom, o.y - 40);
		}
	}
	let top = Math.max(name ? 210 : 170, minTop, bottom - height); // minTop: chừa chỗ cho chữ hook ở đầu video
	// bong bóng đè lên bảng chữ → hạ xuống ngay dưới bảng (được lấn tối đa ~40px xuống tóc người nói, không che mặt)
	const nameH = name ? 44 : 0;
	const hits = signs.filter((r) => left < r.r && left + width > r.l && top - nameH < r.b && top + height > r.t);
	if (hits.length) {
		const below = Math.max(...hits.map((r) => r.b)) + nameH + 8;
		if (below > top && below + height <= ay + 40) {
			top = below;
		}
	}
	const tail = Math.max(48, Math.min(width - 48, ax - left));
	const tailH = Math.max(52, Math.min(420, ay - 18 - (top + height)));
	return (
		<div
			style={{
				position: 'absolute',
				left,
				top,
				width,
				transform: `scale(${0.85 + 0.15 * pop})`,
				transformOrigin: `${tail}px ${height + 40}px`,
				opacity: Math.min(1, pop * 2),
			}}
		>
			<div
				style={{
					position: 'relative',
					background: '#FFFFFF',
					border: `7px solid ${INK}`,
					borderRadius: 46,
					padding: '16px 30px',
					fontFamily: family,
					fontWeight: weight,
					fontSize: fs,
					lineHeight: 1.18,
					color: '#1B1B1B',
					textAlign: 'center',
					textWrap: 'balance',
					boxShadow: '0 12px 0 rgba(0,0,0,0.22)',
				}}
			>
				{name ? (
					<div
						style={{
							position: 'absolute',
							top: -40,
							left: 26,
							background: theme.primary,
							border: `6px solid ${INK}`,
							borderRadius: 18,
							padding: '0 18px',
							fontSize: 36,
							lineHeight: 1.45,
							color: INK,
							whiteSpace: 'nowrap',
						}}
					>
						{name}
					</div>
				) : null}
				{words.map((w, i) => (
					<span key={i} style={{display: 'inline-block', margin: '0 0.12em', color: w.on ? theme.secondary : '#1B1B1B'}}>
						{w.text}
					</span>
				))}
				<svg width={70} height={tailH} style={{position: 'absolute', left: tail - 35, bottom: -tailH + 2}} viewBox={`0 0 70 ${tailH}`}>
					<path d={`M 10,0 L ${tailH > 80 ? 33 : 40},${tailH - 4} L 58,0`} fill="#FFFFFF" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
					<rect x={4} y={-8} width={62} height={11} fill="#FFFFFF" />
				</svg>
			</div>
		</div>
	);
};

const Tag: React.FC<{text: string; x: number; y: number; e: number; family: string; weight: number; theme: Theme}> = ({text, x, y, e, family, weight, theme}) => {
	if (e < 0.2 || e > 2.6) {
		return null;
	}
	const s = easeOutBack(clamp01((e - 0.2) / 0.3));
	const o = clamp01((2.6 - e) / 0.3);
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y - 30,
				transform: `translate(-50%,-100%) scale(${s})`,
				opacity: o,
				background: theme.primary,
				border: `6px solid ${INK}`,
				borderRadius: 22,
				padding: '4px 24px',
				fontFamily: family,
				fontWeight: weight,
				fontSize: 44,
				color: INK,
				whiteSpace: 'nowrap',
				boxShadow: '0 8px 0 rgba(0,0,0,0.22)',
			}}
		>
			{text}
		</div>
	);
};

export const CartoonScene: React.FC<{scene: Scene; theme: Theme; characters: Record<string, CharDef>; atFrame?: number; hookEnd?: number}> = ({
	scene,
	theme,
	characters,
	atFrame,
	hookEnd = 0,
}) => {
	// atFrame: vẽ đúng khung này (ảnh bìa là Still nên useCurrentFrame luôn = 0)
	const current = useCurrentFrame();
	const frame = atFrame ?? current;
	const {fps} = useVideoConfig();
	const font = useFont(theme.font);
	useEmojiFont();
	const tau = frame / fps;
	const t = scene.start + tau;
	const dur = scene.end - scene.start;
	const time = scene.time ?? 'day';
	const setName = scene.set ?? 'lang-que';
	const uid = `s${scene.index}`;
	const words = scene.chunks.flatMap((c) => c.words);

	const actors = (scene.cast ?? [])
		.map((c, i) => computeActor(c, i, scene, characters, tau, t, words))
		.filter((a): a is Actor => a !== null);
	const ordered = [...actors.filter((a) => !a.front), ...actors.filter((a) => a.front)];
	const speaker = actors.find((a) => a.speaking) ?? null;

	// máy quay
	const focusX = speaker ? speaker.X : actors.length ? actors.reduce((s, a) => s + a.X, 0) / actors.length : W / 2;
	const fx = Math.max(300, Math.min(780, focusX));
	const fy = 1000;
	let s = 1;
	let tx = 0;
	let ty = 0;
	let rot = 0;
	const k = clamp01(tau / Math.max(0.5, dur));
	switch (scene.camera) {
		case 'zoom-in':
			s = 1 + 0.16 * easeInOut(k);
			break;
		case 'close': // cận cảnh người đang nói (nhân vật to, dễ thấy biểu cảm trên điện thoại)
			s = 1.3 + 0.05 * easeInOut(k);
			break;
		case 'zoom-out':
			s = 1.16 - 0.16 * easeInOut(k);
			break;
		case 'punch':
			s = 1 + 0.2 * easeOutBack(clamp01(tau / 0.35));
			break;
		case 'pan-left':
			s = 1.1;
			tx = 70 - 140 * easeInOut(k);
			break;
		case 'pan-right':
			s = 1.1;
			tx = -70 + 140 * easeInOut(k);
			break;
		case 'shake': {
			const a = Math.max(0, 1 - tau / 0.7);
			s = 1.05;
			tx = Math.sin(t * 90) * 22 * a;
			ty = Math.cos(t * 77) * 16 * a;
			break;
		}
		default:
			break;
	}
	if (setName === 'thuyen') {
		rot = 2.2 * Math.sin(t * 1.4);
		s = Math.max(s, 1.07);
	}
	const things = (scene.things ?? []).filter((th) => atFrame === undefined || !th.text); // ảnh bìa đã có chữ riêng → bỏ bảng chữ của cảnh
	const onTop = (th: ThingItem) => Boolean(th.text && TINT[time]); // cảnh đêm/chiều: bảng chữ vẽ trên lớp phủ tối cho dễ đọc
	const toScreen = (x: number, y: number) => ({x: fx + (x - fx) * s + tx, y: fy + (y - fy) * s + ty});

	// mở / đóng hình tròn khi đổi phông
	let iris: number | null = null;
	if (scene.iris_in && tau < 0.3) {
		iris = 1400 * easeOut(tau / 0.3);
	}
	if (scene.iris_out && tau > dur - 0.24) {
		iris = 1400 * (1 - easeInOut((tau - (dur - 0.24)) / 0.24));
	}
	const clip = iris !== null ? `circle(${Math.max(0, iris)}px at 540px 980px)` : undefined;

	// bong bóng lời thoại (lời nói của nhân vật thay cho phụ đề)
	let bubbleNode: React.ReactNode = null;
	if (speaker && scene.captions !== false) {
		const c = activeChunk(scene.chunks, t, 0.25);
		if (c) {
			const pop = clamp01((t - c.start) / 0.12);
			const p = toScreen(speaker.X, speaker.headY);
			bubbleNode = (
				<Bubble
					words={c.words.map((w) => ({text: w.text, on: isActive(w, t)}))}
					name={speaker.def.name ?? characters[speaker.who]?.name}
					ax={p.x}
					ay={p.y}
					avoid={actors.filter((o) => o !== speaker).map((o) => toScreen(o.X, o.headY))}
					minTop={t < hookEnd + 0.3 ? 470 : 0}
					signs={things.map((th) => signRect(th, tau, {fx, fy, s, tx, ty})).filter((r): r is Rect => r !== null)}
					pop={pop}
					theme={theme}
					family={font.family}
					weight={font.heavy}
				/>
			);
		}
	}

	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<AbsoluteFill style={{clipPath: clip, overflow: 'hidden'}}>
				<AbsoluteFill style={{transformOrigin: `${fx}px ${fy}px`, transform: `translate(${tx}px,${ty}px) rotate(${rot}deg) scale(${s})`}}>
					<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
						<SetBack name={setName} t={t} time={time} uid={uid} />
						{things.map((th, i) => (th.front || onTop(th) ? null : <ThingView key={`t${i}`} th={th} idx={i} tau={tau} t={t} font={font.family} cam={{fx, fy, s, tx, ty}} />))}
						{ordered.map((a) => (
							<ActorView key={a.key} a={a} />
						))}
						{things.map((th, i) => (th.front && !onTop(th) ? <ThingView key={`f${i}`} th={th} idx={i} tau={tau} t={t} font={font.family} cam={{fx, fy, s, tx, ty}} /> : null))}
						<SetFront name={setName} t={t} time={time} uid={uid} />
						{ordered.map((a) =>
							a.morphE !== null && a.morphE > -0.15 && a.morphE < 0.7 ? (
								<Effect key={`m${a.key}`} name="poof" e={a.morphE + 0.15} x={a.X} y={a.GY - charHeight(a.def) * a.scale * 0.5} dur={1} />
							) : null,
						)}
						{(scene.fx ?? []).map((f: FxItem, i) => (
							<Effect key={`x${i}`} name={f.name} e={tau - (f.at ?? 0)} x={px(f.x ?? 50)} y={py(f.y ?? 50)} dur={f.dur ?? dur - (f.at ?? 0)} />
						))}
						{ordered.map((a) => (a.emote ? <Emote key={`e${a.key}`} name={a.emote.name} e={a.emote.e} x={a.X} y={a.headY} /> : null))}
						{TINT[time] ? <rect x={-60} y={-60} width={1200} height={2040} fill={TINT[time]!} /> : null}
						{things.map((th, i) => (onTop(th) ? <ThingView key={`o${i}`} th={th} idx={i} tau={tau} t={t} font={font.family} cam={{fx, fy, s, tx, ty}} /> : null))}
					</svg>
				</AbsoluteFill>
				<AbsoluteFill>
					{actors.map((a) => {
						if (!a.tag) {
							return null;
						}
						const p = toScreen(a.X, a.headY);
						return <Tag key={`tag${a.key}`} text={a.tag.text} x={p.x} y={p.y} e={a.tag.e} family={font.family} weight={font.heavy} theme={theme} />;
					})}
					{actors.map((a) => {
						if (!a.bubble || a.speaking || a.bubble.e < 0 || a.bubble.e > 2.8) {
							return null;
						}
						const p = toScreen(a.X, a.headY);
						return (
							<Bubble
								key={`b${a.key}`}
								words={a.bubble.text.split(/\s+/).map((w) => ({text: w, on: false}))}
								ax={p.x}
								ay={p.y}
								avoid={actors.filter((o) => o !== a).map((o) => toScreen(o.X, o.headY))}
								pop={clamp01(a.bubble.e / 0.15)}
								theme={theme}
								family={font.family}
								weight={font.heavy}
							/>
						);
					})}
					{bubbleNode}
				</AbsoluteFill>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
