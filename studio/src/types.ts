export type Word = {text: string; start: number; end: number};
export type Chunk = {start: number; end: number; words: Word[]};
export type Media = {type: 'image' | 'video'; src: string; duration?: number};
export type Layout = 'image' | 'video' | 'text' | 'title' | 'list' | 'stat' | 'quote' | 'points' | 'cartoon' | 'explain' | 'reup';

export type Scene = {
	index: number;
	layout: Layout;
	start: number; // giây, tuyệt đối
	end: number;
	voice?: [number, number];
	captions: boolean;
	chunks: Chunk[];
	media?: Media;
	heading?: string;
	subheading?: string;
	number?: number | string;
	value?: number | string;
	unit?: string;
	label?: string;
	quote?: string;
	author?: string;
	points?: string[];
	highlight?: string; // giao diện paper: cụm từ được tô bút dạ khi đọc tới
	point_times?: number[];
	// hoạt hình (layout cartoon)
	set?: string;
	time?: 'day' | 'sunset' | 'night';
	cast?: CastItem[];
	things?: ThingItem[];
	fx?: FxItem[];
	camera?: string;
	speaker?: string | null;
	iris_in?: boolean;
	iris_out?: boolean;
	// khoa học (layout explain): hình minh họa riêng của tập + máy quay liền mạch
	art?: string;
	shot?: string;
	beats?: Record<string, number>;
	cam?: [number, number, number]; // x, y (toạ độ thế giới ở tâm khung), zoom
	cam_to?: [number, number, number];
	cam_from?: [number, number, number];
	cam_dur?: number;
	tone?: string; // màu nhãn: info | bad | good | ask
	board?: string; // bảng chữ dưới (kêu gọi bình luận)
};

export type Mood = 'neutral' | 'happy' | 'sad' | 'cry' | 'angry' | 'surprised' | 'smug' | 'love' | 'worried' | 'sleepy';
export type Action =
	| 'idle' | 'walk' | 'hop' | 'bounce' | 'shake' | 'tremble' | 'wave' | 'roll' | 'spin' | 'dance' | 'nod' | 'float' | 'faint' | 'fall' | 'run' | 'cheer';

export type CharDef = {
	kind: 'chibi' | 'coconut' | 'emoji' | 'food';
	food?: 'pho' | 'bun-bo' | 'banh-mi' | 'tra-sua' | 'ca-phe'; // kind food: món ăn biết nói
	glasses?: string | boolean; // chibi: kính cận (màu gọng)
	tie?: string; // chibi nam: cà vạt (màu)
	style?: 'traditional' | 'modern'; // chibi: quần áo xưa (mặc định) hay hiện đại (sơ mi có cổ, áo + váy/quần)
	bottom?: 'skirt' | 'pants'; // chibi nữ hiện đại: váy hay quần
	pattern?: 'dots'; // họa tiết chấm bi (đồ bộ)
	scarf?: string; // khăn quàng (màu), vd. khăn quàng đỏ học sinh
	name?: string;
	emoji?: string;
	faces?: 'left' | 'right'; // hướng tự nhiên của emoji
	size?: number;
	gender?: 'm' | 'f';
	age?: 'kid' | 'young' | 'old';
	build?: 'thin' | 'normal' | 'fat';
	skin?: string;
	hair?: string;
	hair_style?: 'short' | 'long' | 'bun' | 'bald' | 'topknot';
	outfit?: string;
	outfit2?: string;
	trim?: string;
	hat?: string;
	hat_color?: string;
	beard?: 'none' | 'mustache' | 'goatee' | 'full';
	lips?: string;
	flower?: string;
	cane?: boolean;
	scale?: number;
};

export type Beat = {at: number; mood?: Mood; action?: Action; x?: number; face?: 'left' | 'right'; emote?: string; hold?: string; bubble?: string};

export type CastItem = {
	who: string;
	x: number;
	y?: number;
	scale?: number;
	face?: 'left' | 'right';
	mood?: Mood;
	action?: Action;
	enter?: 'left' | 'right' | 'pop' | 'drop' | 'rise' | 'none';
	at?: number;
	from_x?: number | null;
	continues?: boolean;
	exit?: 'left' | 'right' | 'pop' | null;
	exit_at?: number;
	morph?: {to: string; at: number} | null;
	emote?: string;
	hold?: string;
	bubble?: string;
	tag?: string;
	then?: Beat[];
	front?: boolean;
};

export type ThingItem = {
	emoji?: string;
	text?: string;
	x: number;
	y: number;
	size?: number;
	motion?: string;
	at?: number;
	until?: number;
	flip?: boolean;
	front?: boolean;
	to_x?: number;
	to_y?: number;
	dur?: number;
	enter?: 'pop' | 'drop' | 'none';
	count?: number;
	spread?: number;
};

export type FxItem = {name: string; at?: number; x?: number; y?: number; dur?: number};

export type Theme = {
	font: string;
	primary: string;
	secondary: string;
	background: string;
	text: string;
	captions: 'karaoke' | 'pop' | 'box' | 'plain' | 'off'; // plain = phụ đề thường, không tô từng từ (vietsub)
	caption_y: number;
	progress_bar: boolean;
	look?: Look;
};

/** Giao diện tổng thể: default | cinema (phim, chữ thanh lịch) | paper (trang sách + tô bút dạ) | lofi (tranh vẽ pastel, bụi sáng). */
export type Look = 'default' | 'cinema' | 'paper' | 'lofi';

export type ShortProps = {
	fps: number;
	width: number;
	height: number;
	durationInFrames: number;
	format: string;
	theme: Theme;
	hook: {text: string; end: number} | null;
	voice: string;
	music: {src: string; volume: number} | null;
	handle: string;
	book?: string; // tên sách (giao diện paper: dòng đầu trang)
	logo: string | null;
	scenes: Scene[];
	cover: {title: string; image: string | null; scene?: number | null; at?: number};
	characters?: Record<string, CharDef>;
	base?: string; // reup: video nền 1080x1920 đã dựng sẵn (không tiếng)
	endcard?: {text: string; start: number} | null; // vd. "Xem tiếp Phần 2 ▶" ở cuối video
	transparent?: boolean; // chỉ vẽ lớp chữ trên nền trong suốt (reup: ghép với video nền bằng FFmpeg)
};
