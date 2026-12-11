import {interpolate} from 'remotion';
import type {Chunk, Word} from './types';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Màu chữ đọc được trên nền màu c (đen hoặc trắng). */
export const onColor = (hex: string): string => {
	const n = parseInt(hex.replace('#', ''), 16);
	const r = (n >> 16) & 255;
	const g = (n >> 8) & 255;
	const b = n & 255;
	return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? '#111111' : '#FFFFFF';
};

export const withAlpha = (hex: string, a: number): string => {
	const n = parseInt(hex.replace('#', ''), 16);
	return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

/** Cụm phụ đề đang hiển thị tại thời điểm t (giây). */
export const activeChunk = (chunks: Chunk[], t: number, hold = 0.3): Chunk | null => {
	for (let i = 0; i < chunks.length; i++) {
		const c = chunks[i];
		const until = i + 1 < chunks.length ? chunks[i + 1].start : c.end + hold;
		if (t >= c.start && t < until) {
			return c;
		}
	}
	return null;
};

export const isActive = (w: Word, t: number) => t >= w.start && t < w.end;

/** Viền chữ đậm, đặt dưới nét chữ (không ăn vào chữ). */
export const stroke = (px: number, color = '#000') => ({
	WebkitTextStroke: `${px}px ${color}`,
	paintOrder: 'stroke fill' as const,
});

/** 0 → 1 trong `frames` khung đầu cảnh. */
export const enterProgress = (frame: number, frames = 7) => interpolate(frame, [0, frames], [0, 1], clamp);

/** Cỡ chữ theo độ dài: chữ càng dài càng nhỏ. */
export const fitSize = (text: string, steps: [number, number][], min: number) => {
	const len = text.length;
	for (const [maxLen, size] of steps) {
		if (len <= maxLen) {
			return size;
		}
	}
	return min;
};
