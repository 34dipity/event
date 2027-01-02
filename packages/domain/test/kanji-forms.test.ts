import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";

function joinsEachGroup(groups: string): void {
	for (const group of groups.trim().split(/\s+/)) {
		const [first = "", ...others] = Array.from(group);
		const fold = first.repeat(others.length + 1);
		strictEqual(domain.foldedText(group), fold);
	}
}

const COMMON_USE = `
	亜亞 悪惡 圧壓 囲圍 医醫 為爲 壱壹 隠隱 栄榮 営營 衛衞 駅驛 円圓 塩鹽 縁緣
	艶艷 応應 欧歐 殴毆 桜櫻 奥奧 横橫 温溫 穏穩 仮假 価價 画畫 会會 絵繪 壊壞
	懐懷 概槪 拡擴 殻殼 覚覺 学學 岳嶽 楽樂 渇渴 缶罐 巻卷 陥陷 勧勸 寛寬 関關
	歓歡 観觀 気氣 帰歸 亀龜 偽僞 戯戲 犠犧 旧舊 拠據 挙擧 虚虛 峡峽 挟挾 狭狹
	郷鄕 暁曉 区區 駆驅 勲勳 薫薰 径徑 茎莖 恵惠 掲揭 渓溪 経經 蛍螢 軽輕 継繼
	鶏鷄 芸藝 撃擊 欠缺 研硏 県縣 倹儉 剣劍 険險 圏圈 検檢 献獻 権權 顕顯 験驗
	厳嚴 広廣 効效 恒恆 黄黃 鉱鑛 号號 国國 黒黑 砕碎 済濟 剤劑 雑雜 参參
	桟棧 蚕蠶 惨慘 賛贊 残殘 糸絲 歯齒 児兒 辞辭 湿濕 実實 写寫 釈釋 寿壽 収收
	従從 渋澁 獣獸 縦縱 粛肅 処處 緒緖 叙敍 将將 称稱 渉涉 焼燒 証證 奨奬 条條
	状狀 乗乘 浄淨 剰剩 畳疊 縄繩 壌壤 嬢孃 譲讓 醸釀 触觸 嘱囑 真眞 寝寢 慎愼
	尽盡 図圖 粋粹 酔醉 穂穗 随隨 髄髓 枢樞 数數 瀬瀨 声聲 斉齊 静靜 窃竊 摂攝
	専專 浅淺 戦戰 践踐 銭錢 潜潛 繊纖 禅禪 双雙 壮壯 争爭 荘莊 捜搜 挿插 巣巢
	曽曾 痩瘦 装裝 総總 騒騷 増增 蔵藏 臓臟 即卽 属屬 続續 堕墮 対對 体體 帯帶
	滞滯 台臺 滝瀧 択擇 沢澤 担擔 単單 胆膽 団團 断斷 弾彈 遅遲 痴癡 虫蟲 昼晝
	鋳鑄 庁廳 徴徵 聴聽 勅敕 鎮鎭 逓遞 鉄鐵 点點 転轉 伝傳 灯燈 当當 党黨 盗盜
	稲稻 闘鬭 徳德 独獨 読讀 届屆 弐貳 悩惱 脳腦 覇霸 拝拜 廃廢 売賣 麦麥 発發
	髪髮 抜拔 晩晚 蛮蠻 秘祕 浜濱 瓶甁 払拂 仏佛 併倂 並竝 餅餠 辺邊 変變 弁辨瓣辯
	歩步 宝寶 豊豐 褒襃 翻飜 毎每 万萬 満滿 麺麵 黙默 弥彌 訳譯 薬藥 与與 予豫
	余餘 誉譽 揺搖 様樣 謡謠 来來 頼賴 乱亂 覧覽 竜龍 両兩 猟獵 緑綠 涙淚 塁壘
	礼禮 励勵 戻戾 霊靈 齢齡 暦曆 歴歷 恋戀 錬鍊 炉爐 労勞 郎郞 楼樓 録錄 湾灣
`;

test("foldedText joins the forms in each row of the table for common use", () => {
	ok("foldedText" in domain);
	joinsEachGroup(COMMON_USE);
});

const GIVEN_NAMES = `
	亘亙 凜凛 尭堯 巌巖 晃晄 桧檜 槙槇 祢禰 祷禱 禄祿 穣穰 萌萠 遥遙
	園薗 駆駈 杯盃 島嶋 野埜 富冨 涼凉 峰峯
`;

test("foldedText joins the forms in each row of the table for given names", () => {
	ok("foldedText" in domain);
	joinsEachGroup(GIVEN_NAMES);
});

const PRINT_FORMS = `
	唖啞 頴穎 鴎鷗 撹攪 麹麴 鹸鹼 噛嚙 繍繡 蒋蔣 醤醬 掻搔 屏屛 并幷 桝枡 沪濾
	芦蘆 蝋蠟 弯彎 荆荊 叱𠮟 靭靱 呑吞
`;

test("foldedText joins the forms in each row of the table of print forms", () => {
	ok("foldedText" in domain);
	joinsEachGroup(PRINT_FORMS);
});

const FAMILY_NAMES = `
	鈎鉤 館舘 橋槗 桑桒 高髙 崎嵜﨑 昇曻 船舩 兎兔 淵渕 柳栁 宝寳 浜濵 辺邉
	鯵鰺 鬱欝 厩廏 焔焰 鴬鶯 蛎蠣 竃竈 潅灌 諌諫 侠俠 躯軀 繋繫 頚頸 讃讚
	蝉蟬 賎賤 騨驒 箪簞 掴摑 填塡 顛顚 砺礪 梼檮 迩邇 嚢囊 蝿蠅 剥剝 溌潑 醗醱
	頬頰 侭儘 薮藪 莱萊 篭籠 吉𠮷 攅攢
`;

test("foldedText joins the forms of names that family registers keep", () => {
	ok("foldedText" in domain);
	joinsEachGroup(FAMILY_NAMES);
});

const JUDGED = `
	島嶋嶌 斉齊斎齋 秋穐龝 梅楳 壺壷 蘂蕊 鉱鑛砿礦 瑶瑤 熙煕熈 倶俱 嘘噓 妍姸
	屡屢 涜瀆
`;

test("foldedText joins each group of forms that no official table joins", () => {
	ok("foldedText" in domain);
	joinsEachGroup(JUDGED);
});

const TWO_CODES_SINCE_1983 = `
	鯵鰺 鴬鶯 蛎蠣 撹攪 竃竈 潅灌 諌諫 頚頸 砿礦 蕊蘂 靭靱 賎賤 壷壺 砺礪 梼檮
	迩邇 蝿蠅 桧檜 侭儘 薮藪 篭籠 尭堯 槙槇 遥遙 瑶瑤
`;
const TWO_CODES_SINCE_1990 = "凛凜 煕熙";
const TWO_CODES_SINCE_2000 = `
	唖啞 焔焰 鴎鷗 噛嚙 侠俠 躯軀 鹸鹼 麹麴 屡屢 繍繡 蒋蔣 醤醬 蝉蟬 掻搔 騨驒
	箪簞 掴摑 填塡 顛顚 祷禱 涜瀆 嚢囊 溌潑 醗醱 頬頰 麺麵 莱萊 蝋蠟 攅攢
`;
const ONE_CODE_UNTIL_2000 = `
	併倂 即卽 増增 寛寬 巣巢 徴徵 徳德 戻戾 掲揭 撃擊 晩晚 暦曆 概槪 横橫 歩步
	歴歷 毎每 渉涉 涙淚 渇渴 温溫 瀬瀨 状狀 瓶甁 研硏 緑綠 緒緖 縁緣 薫薰 虚虛
	頼賴 郎郞 郷鄕 録錄 錬鍊 黄黃 黒黑
`;
const TWO_CODES_SINCE_2004 = `
	倶俱 剥剝 叱𠮟 呑吞 嘘噓 妍姸 屏屛 并幷 痩瘦 繋繫
`;

test("foldedText joins both codes that a revision of the character set gave a kanji", () => {
	ok("foldedText" in domain);
	const revisions = [
		TWO_CODES_SINCE_1983,
		TWO_CODES_SINCE_1990,
		TWO_CODES_SINCE_2000,
		ONE_CODE_UNTIL_2000,
		TWO_CODES_SINCE_2004,
	];
	const apart = revisions
		.join(" ")
		.trim()
		.split(/\s+/)
		.filter((pair) => {
			const [one = "", other = ""] = pair;
			return domain.foldedText(one) !== domain.foldedText(other);
		});
	deepStrictEqual(apart, []);
});

test("foldedText keeps a kanji that no table joins with another one", () => {
	ok("foldedText" in domain);
	for (const text of ["土士", "未末", "己已巳", "濤"]) {
		strictEqual(domain.foldedText(text), text);
	}
});

test("foldedText changes no kanji of Unicode beyond the forms in these rows", () => {
	ok("foldedText" in domain);
	const rows = `${COMMON_USE}${GIVEN_NAMES}${PRINT_FORMS}${FAMILY_NAMES}${JUDGED}`;
	const groups = rows.trim().split(/\s+/);
	const forms = groups.flatMap((group) => Array.from(group).slice(1));
	const kanji = Array.from({ length: 0x11_0000 }, (_, point) =>
		String.fromCodePoint(point),
	).filter((sign) => /^\p{Unified_Ideograph}$/u.test(sign));
	ok(kanji.length > 90_000);
	const changed = kanji.filter((sign) => domain.foldedText(sign) !== sign);
	deepStrictEqual(new Set(changed), new Set(forms));
});
