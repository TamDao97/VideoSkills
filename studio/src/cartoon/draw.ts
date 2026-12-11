// Tiện ích vẽ hoạt hình: màu, số ngẫu nhiên cố định theo seed, easing.

/** Trộn màu hex với trắng (amt > 0) hoặc đen (amt < 0). */
export const shade = (hex: string, amt: number): string => {
	const n = parseInt(hex.replace('#', ''), 16);
	const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) =>
		Math.round(amt >= 0 ? c + (255 - c) * amt : c * (1 + amt)),
	);
	return `#${ch.map((c) => Math.max(0, Math.min(255, c)).toString(16).padStart(2, '0')).join('')}`;
};

/** Số giả ngẫu nhiên 0..1 cố định theo seed (để mỗi khung hình vẽ giống nhau). */
export const rnd = (seed: number): number => {
	const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};

export const hash = (s: string): number => {
	let h = 7;
	for (let i = 0; i < s.length; i++) {
		h = (h * 31 + s.charCodeAt(i)) % 100003;
	}
	return h;
};

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const easeInOut = (v: number) => {
	const x = clamp01(v);
	return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
};
export const easeOut = (v: number) => 1 - Math.pow(1 - clamp01(v), 3);
/** Nảy nhẹ khi kết thúc (dùng cho bật ra / rơi xuống). */
export const easeOutBack = (v: number) => {
	const x = clamp01(v);
	const c1 = 1.9;
	const c3 = c1 + 1;
	return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
export const lerp = (a: number, b: number, v: number) => a + (b - a) * v;

export const INK = '#2A1A14';
export const EMOJI_FONT = '"Noto Color Emoji", "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
