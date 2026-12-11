// Font Google có bộ chữ tiếng Việt. Chỉ nạp font mà kênh đang dùng.
import * as Anton from '@remotion/google-fonts/Anton';
import * as Baloo2 from '@remotion/google-fonts/Baloo2';
import * as Bangers from '@remotion/google-fonts/Bangers';
import * as BeVietnamPro from '@remotion/google-fonts/BeVietnamPro';
import * as Inter from '@remotion/google-fonts/Inter';
import * as Lexend from '@remotion/google-fonts/Lexend';
import * as Lora from '@remotion/google-fonts/Lora';
import * as Merriweather from '@remotion/google-fonts/Merriweather';
import * as Montserrat from '@remotion/google-fonts/Montserrat';
import * as NotoColorEmoji from '@remotion/google-fonts/NotoColorEmoji';
import * as Nunito from '@remotion/google-fonts/Nunito';
import * as Oswald from '@remotion/google-fonts/Oswald';
import * as PlayfairDisplay from '@remotion/google-fonts/PlayfairDisplay';
import * as RobotoCondensed from '@remotion/google-fonts/RobotoCondensed';

type FontModule = {
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	loadFont: (style: any, opts: any) => {fontFamily: string};
	getInfo: () => {fonts: Record<string, Record<string, Record<string, string>>>; unicodeRanges: Record<string, string>};
};

const FONTS: Record<string, FontModule> = {
	anton: Anton,
	baloo2: Baloo2,
	bangers: Bangers,
	bevietnampro: BeVietnamPro,
	inter: Inter,
	lexend: Lexend,
	lora: Lora,
	merriweather: Merriweather,
	montserrat: Montserrat,
	nunito: Nunito,
	oswald: Oswald,
	playfairdisplay: PlayfairDisplay,
	robotocondensed: RobotoCondensed,
} as unknown as Record<string, FontModule>;

export type LoadedFont = {family: string; heavy: number; bold: number};
const cache = new Map<string, LoadedFont>();

export const useFont = (name: string): LoadedFont => {
	const key = (name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
	const hit = cache.get(key);
	if (hit) {
		return hit;
	}
	const mod = FONTS[key] ?? FONTS.bevietnampro;
	const info = mod.getInfo();
	const weights = Object.keys(info.fonts.normal ?? {});
	let use = ['600', '700', '800', '900'].filter((w) => weights.includes(w));
	if (use.length === 0) {
		use = weights.slice(-1);
	}
	const subsets = ['vietnamese', 'latin', 'latin-ext'].filter((s) => s in info.unicodeRanges);
	const {fontFamily} = mod.loadFont('normal', {weights: use, subsets});
	const nums = use.map(Number);
	const loaded = {family: fontFamily, heavy: Math.max(...nums), bold: nums.includes(700) ? 700 : Math.max(...nums)};
	cache.set(key, loaded);
	return loaded;
};

let emojiLoaded = false;
/** Font emoji màu (Noto) cho đồ vật / con vật / biểu cảm trong cảnh hoạt hình — chỉ nạp khi có cảnh hoạt hình. */
export const useEmojiFont = () => {
	if (!emojiLoaded) {
		(NotoColorEmoji as unknown as FontModule).loadFont('normal', {weights: ['400']});
		emojiLoaded = true;
	}
};
