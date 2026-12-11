// Dữ liệu mẫu để xem thử trong Remotion Studio (npm run studio). Khi render thật, props.json thay thế toàn bộ.
import type {Chunk, Scene, ShortProps} from './types';

const chunks = (text: string, start: number, end: number, per = 4): Chunk[] => {
	const ws = text.split(/\s+/);
	const step = (end - start) / ws.length;
	const out: Chunk[] = [];
	for (let i = 0; i < ws.length; i += per) {
		const words = ws.slice(i, i + per).map((w, k) => ({text: w, start: start + (i + k) * step, end: start + (i + k + 1) * step}));
		out.push({start: words[0].start, end: words[words.length - 1].end, words});
	}
	return out;
};

const scene = (index: number, layout: Scene['layout'], start: number, end: number, say: string, extra: Partial<Scene> = {}): Scene => ({
	index,
	layout,
	start,
	end,
	voice: [start + 0.1, end - 0.3],
	captions: !['text', 'title', 'quote'].includes(layout),
	chunks: chunks(say, start + 0.1, end - 0.3),
	...extra,
});

export const sample: ShortProps = {
	fps: 30,
	width: 1080,
	height: 1920,
	durationInFrames: 30 * 22,
	format: 'motion',
	theme: {
		font: 'Be Vietnam Pro',
		primary: '#FFD400',
		secondary: '#7C3AED',
		background: '#0B0B14',
		text: '#FFFFFF',
		captions: 'karaoke',
		caption_y: 72,
		progress_bar: true,
	},
	hook: null,
	voice: '',
	music: null,
	handle: '@kenhmau',
	logo: null,
	scenes: [
		scene(0, 'title', 0, 3.5, '3 thói quen buổi sáng của người thành công', {heading: '3 thói quen buổi sáng', subheading: 'của người thành công'}),
		scene(1, 'text', 3.5, 7.5, 'Bạn có biết vì sao họ luôn tràn đầy năng lượng không?'),
		scene(2, 'list', 7.5, 11.5, 'Thứ nhất, họ dậy sớm hơn một tiếng.', {number: 1, heading: 'Dậy sớm hơn 1 tiếng', subheading: 'Có thời gian cho riêng mình'}),
		scene(3, 'stat', 11.5, 15.5, 'Tám mươi bảy phần trăm người thành công đọc sách mỗi ngày.', {value: '87', unit: '%', label: 'đọc sách mỗi ngày'}),
		scene(4, 'points', 15.5, 22, 'Hãy bắt đầu với: uống nước, vận động, lên kế hoạch.', {heading: 'Bắt đầu ngay', points: ['Uống một cốc nước', 'Vận động 10 phút', 'Lên kế hoạch trong ngày']}),
	],
	cover: {title: '3 thói quen buổi sáng của người thành công', image: null},
};
