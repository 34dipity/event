# Fold texts for the search

A visitor types a word in the form that a keyboard gives, and a page prints a name in the form that a designer chose.
The function `foldedText` maps both forms to one text, so the typed word finds the printed name.
The server and the browser run the same function, and the site never shows its result.
Each page that this document cites had the stated content on January 2, 2027.

## Letters

The fold applies the compatibility decomposition of Unicode and the lower case.
`ＳＴＡＲ` and `Star` give `star`, and `㍿` gives `株式会社`.
The [stability policy of Unicode](https://www.unicode.org/policies/stability_policy.html) keeps the decomposition of an assigned character forever.
Two engines decompose a name alike for that reason, unless one of them doesn't know a character of the name yet.

The accents from U+0300 to U+036F disappear, so `Café` gives `cafe`.
The voiced marks of the kana stay, because `か` and `が` are different letters.
The final sigma of Greek becomes the plain one, because the lower case of a capital sigma depends on the letter behind it.

Some European letters have no decomposition, and a Japanese keyboard has no key for them.
They get the spelling of the [transform from Latin to ASCII](https://github.com/unicode-org/cldr/blob/main/common/transforms/Latin-ASCII.xml) of the Unicode project, such as `ss` for `ß` and `o` for `ø`.
The letters from U+02B9 to U+02EE stand for an apostrophe, a tone, or a length, so they disappear like an apostrophe.

Katakana become hiragana, and each small kana becomes its large form.
Some companies print a large `ヤ` where a visitor types a small `ャ`, so `ホシヤノン` and `ホシャノン` give one text.
The old kana `ゐ`, `ゑ`, and `を` become `い`, `え`, and `お`, because titles use the old forms for decoration.

An iteration mark writes the kana before it once more, so `みすゞ` gives `みすず`, and `こゝろ` gives `こころ`.
The marks are `ゝ`, `ゞ`, `ヽ`, and `ヾ`, and each mark of a run repeats the same kana.
The [Unicode Standard](https://www.unicode.org/versions/Unicode17.0.0/core-spec/chapter-18/) uses `ゝ` for a syllable with an unvoiced consonant and `ゞ` for one with a voiced consonant.
For that reason `づゝ` gives `づつ`, and `ばゞ` gives `ばば`.
Every letter of the script Hiragana counts as a kana here, as it does before a dash, so an archaic kana and a hentaigana repeat too.

An iteration mark without a kana directly before it disappears like a sign.
A typed part of a name can start with one, such as `ゞの市` from `みすゞの市`, and that part holds no kana to repeat.

## Signs

White space, controls, punctuation, symbols, enclosing marks, and invisible characters disappear.
`ゆるほし` finds `ゆるほし△`, and `冬のマチめぐり` finds `冬のマチ★めぐり`.
The combining marks behind a dropped sign disappear with it, because they would join the letter before the sign.
A trade mark sign disappears before the decomposition, which would turn `™` into the letters `tm`.
A code point that the engine doesn't know disappears too.

The signs `+` and `#` stay directly behind a Latin letter, because `C++` and `C#` are names.
Elsewhere they disappear, so `#ほしの市` finds `ほしの市`.

## Dashes

The long vowel mark, the hyphens, the dashes, and the minus sign count as one sign, and a run of them counts once.
That sign stays directly behind a kana, where it prolongs the vowel, so `スタ-の市` finds `スターの市`.
It also stays between two digits, so `12` doesn't find the block number `1-2`.
Everywhere else a dash is decoration, so `popup` finds `POP-UP`.
The wave dashes, the tilde, and the double hyphen `゠` always disappear, because titles use them as frames and separators.

## Kanji forms

A kanji can have more than one form, and each form has its own code, such as `髙` and `高`.
The file `kanji-forms.ts` maps each variant to one representative, and no representative is a variant itself.
The representative serves the comparison alone, so the choice says nothing about the right form of a name.
The decomposition already joins the compatibility characters, such as U+FA19 with `神`, so the table leaves them out.
Outside `JUDGED`, the pairs are facts from official documents, and [Article 13 of the Copyright Act](https://laws.e-gov.go.jp/law/345AC0000000048) leaves the notices of public bodies free of copyright.

The pairs of `COMMON_USE` come from the [table of kanji for common use](https://www.bunka.go.jp/kokugo_nihongo/sisaku/joho/joho/kijun/naikaku/pdf/joyokanjihyo_20101130.pdf), a notice of the Cabinet of November 30, 2010.
It prints a traditional form behind the standard form, such as `國` behind `国`.

The pairs of `GIVEN_NAMES` come from the [enforcement rules of the Family Register Act](https://laws.e-gov.go.jp/law/322M40000010094), which list the kanji for given names in their third appendix.
An amendment in force since December 25, 2026 moved that list out of the second appendix.
It prints two forms of one kanji together, such as `凜` and `凛`, `嶋` and `島`, or `冨` and `富`.

The pairs of `PRINT_FORMS` come from the [table of print forms outside common use](https://www.bunka.go.jp/kokugo_nihongo/sisaku/joho/joho/kakuki/22/pdf/jitaihyo.pdf), a report of the Japanese Language Council of December 8, 2000.
It prints a simplified form beside a print form, such as `鴎` beside `鷗`, and a second form among its remarks.

The pairs of `FAMILY_NAMES` come from a notice of the Ministry of Justice of October 20, 1990, which lists the forms of names in family registers.
The [criteria for joining characters](https://www.soumu.go.jp/main_content/000164373.pdf) of the Ministry of Internal Affairs of March 2012 reproduce it on the pages 63 to 66 of the file.
It joins `髙`, `﨑`, `濵`, `邉`, and `舘` with their common forms.
The pair of `𠮷` and `吉` and the pair of `攢` and `攅` come from a notice of November 16, 1994, which the same file reproduces from page 78 on.

## Judged pairs

The four preceding tables don't join the pairs of `JUDGED`, so each pair has its own reason.

`嶌` is a third form of `島` beside `嶋`, and all three write the same surname.
The file of the Ministry of Internal Affairs also reproduces a notice of November 30, 2010, which prints `嶌` behind `島` and `嶋` on page 116.
`斎` and `斉` are two kanji, but one surname mixes them and their old forms `齋` and `齊`.
A visitor can't know which of the four forms a person uses, so each of them becomes `斉`.
`穐` is an old form of `秋`, and theaters print `千穐楽` for `千秋楽`.
The notice of 1990 joins `龝` with `穐`, so `龝` becomes `秋` too.
`楳` is an old form of `梅`, and it stands in the name of an artist with an [exhibition in Osaka in 2022](https://www.museum.or.jp/event/107785).

The other pairs come from the revisions of the Japanese character set, which left one kanji with two codes, so a name can hold either form.
The decomposition and the four tables join most of the pairs that the following pages name.
`JUDGED` adds the others except the pair of `濤` and U+6D9B, and the section "Limits" gives the reason.

The revision of 1983 [exchanged the codes of 22 pairs](https://www.asahi-net.or.jp/~ax2s-kmtn/ref/jis78-83.html), so an older text shows the other form of each pair.
It also gave the older forms of four other kanji their own codes.
`JUDGED` adds `壷` with `壺`, `蕊` with `蘂`, `砿` with `礦`, and `瑶` with `瑤`.
Both `砿` and `礦` become `鉱`, because the [archive of the University of Tokyo](https://da.dl.itc.u-tokyo.ac.jp/portal/en/assets/f44e17aa-2f29-4019-ad06-78bf67645587) files one company under `常磐炭礦` and `常磐炭鉱`.

The revision of 1990 [added the code of `熙`](https://www.asahi-net.or.jp/~ax2s-kmtn/ref/jis83-90.html), and that page names no counterpart.
The set already held `煕` and `熈`.
The Japanese Wiktionary [lists `熈` and `熙` as variants of `煕`](https://ja.wiktionary.org/wiki/%E7%85%95).
The [Unihan database](https://www.unicode.org/cgi-bin/GetUnihanData.pl?codepoint=7199) relates `熙` with `熈` alone, so `JUDGED` joins the three forms.

The set of 2000 [added the older forms of 29 kanji](https://www.asahi-net.or.jp/~ax2s-kmtn/ref/jisrev.html) whose form the revision of 1983 had changed.
A [list of the restored forms](https://www.asahi-net.or.jp/~ax2s-kmtn/ref/jis_restore.html) names both forms of each kanji, and `JUDGED` adds `屡` with `屢` and `涜` with `瀆`.
The list is also the reason for the pair of `攢` and `攅` in `FAMILY_NAMES`.
The same set [gave a separate code to 104 older forms](https://www.asahi-net.or.jp/~ax2s-kmtn/ref/jis_unification.html) that had shared a code with the common form.
The decomposition joins 67 of them, and the four tables join the other 37.

The revision of 2004 [added ten print forms](https://www.asahi-net.or.jp/~ax2s-kmtn/ref/jis2000-2004.html), and that page names the older code of each.
`JUDGED` adds `倶` with `俱`, `嘘` with `噓`, and `妍` with `姸`.

## Words and the match

The function `keywords` splits a query at white space, at brackets, and at quotation marks.
It folds each word, and it drops an empty word and a repeated one.
A page prints one fact in brackets behind another, such as `ほしみ館（星見県冬森町）`.
No text of an event holds both facts together, so each fact needs a word of its own.
Every character of the Unicode categories `Ps` and `Pe` counts as a bracket, and the quotation marks are `"`, `“`, `”`, and `＂`.
An apostrophe stands inside a word, so it ends none.
A name with brackets still finds its event, because each part of it stands in the name.

The function `searchText` folds each text of an event by itself, so no word matches across two texts.
The function `findsEvery` is true when every word occurs in one of the texts.
A query of signs alone, such as `★`, gives no word, so it holds for every event.

The name of an area counts from its start alone, so `東京` finds `東京都`, and `京都` doesn't.
The venue `東京都ほしみ館` holds the same trap, so a word that starts with `京都` doesn't match directly behind `東`.
The word still finds `京都ほしみ館` and `東京と京都の市`.

An address starts with the names of its area, and a district, a block, and a building follow.
The end of one name can be the name of another place, such as `松山市` in `東松山市`.
The function `addressTexts` cuts the names off for that reason, and a word finds the rest at any place.
Each name counts from its start, and the rest can follow it in the same word.
The words `冬森町`, `冬森町若月`, and `若月` find the address `星見県冬森町若月1-2`, but `森町` and `町若月` don't.
An address can leave out a name of its area, so `星見県冬森町若月` also finds `冬森町若月1-2`.

The cut compares folds, because a page and the table of areas can spell one name in two ways, such as `霧ヶ谷町` and `霧ケ谷町`.
A postal code and a county can stand in front of a name, and each of them counts from its own start.
A dash can stand between the three digits and the four digits of the code.
A county has one to four signs and the sign `郡`, and the table of areas holds no county.
Any other text can be the start of a longer name.
An address with such a text stays whole, so a word finds every part of it.

## Laws

Folding a text twice gives the same text as folding it once, and a fold never holds white space.
When a part of a Japanese or Latin text starts and ends at the edge of a grapheme, its fold occurs in the fold of the whole text.
That law lets a typed part of a name find the name.
A rule about a sign looks at the direct neighbors of its run alone for that reason, and never at the whole word.

The law about parts fails for two scripts, because two of their letters merge when the sign between them disappears.
The Hangul letters U+1100 and U+1161 with a star between them fold to the syllable U+AC00.
The vowels U+16D68 to U+16D6A of the script Kirat Rai arise in the same way.
The separate Hangul letters U+3131 and U+314F merge even without a sign, because the decomposition turns them into joining letters.

## Limits

The fold compares forms and not meanings, so an event needs an entry in its `aliases` for the following cases.
A Latin word and its spelling in kana stay different, so `ポップアップ` doesn't find `POP-UP`.
A visitor can type `x` for `×`, `and` for `&`, or `3` for `三`.
`ヴァ` and `バ`, `々` and the repeated kanji, and `ヶ` and the `が` of its reading stay different.
The vertical marks `〱`, `〲`, `〳`, `〴`, and `〵` repeat two or more characters, and the text doesn't say how many, so the fold keeps them.
A [draft of the Ministry of Education of 1946](https://ja.wikisource.org/wiki/%E3%81%8F%E3%82%8A%E3%81%8B%E3%81%B8%E3%81%97%E7%AC%A6%E5%8F%B7%E3%81%AE%E4%BD%BF%E3%81%B2%E6%96%B9) writes `ばゝ` for `ばば`, but the fold gives `ばは`, so `ばば` doesn't find `ばゝ`.
The numeral `〇` stays, and the circle `○` disappears.
The digit `①` becomes `1`, but `❶` has no decomposition, so it stays.
A long vowel that one side leaves out stays a difference, such as in `サーバー` and `サーバ`.
A name of signs alone, such as `！！！`, has an empty fold, so no word finds it.

Some rules part or join more than a reader expects.
A hyphen directly behind a kana counts as a long vowel, so `ソラホシ` doesn't find `ソラ-ホシ`.
A wave in place of a long vowel mark disappears, so `ソラー` doesn't find `ソラ〜`.
A number sign behind a Latin letter stays, so `STAR1` doesn't find `STAR#1`.
A space before either sign turns it into decoration, so `ソラ-ホシ` doesn't find `ソラ - ホシ`.
A dropped sign joins its neighbors, so `5〜7` and `57` give one text.
`京都` doesn't find `関東・京都` either, because the dropped sign leaves it directly behind `東`.
The query `関東（京都）` doesn't find its own name for the same reason, because its brackets make `京都` a word.
The rule about `京都` reads kanji alone, so `きょうと` finds `とうきょうと`, and `kyoto` finds `Tokyo Tower`.

A comma, a slash, a middle dot, and the signs `<` and `>` end no word.
Two facts with one of these signs between them find nothing, such as `ほしみ館、星見県`.

An address in `東伊豆町` doesn't answer `伊豆`, because the name of the town counts from its start alone.
The rest of an address counts at any place, so `長崎` finds an address in the district `南長崎`.
The other texts of an event do so too, and `松山市` finds the organizer `東松山市ほしの会`.
The cut knows the names of one area alone, the area of the event.
An event in the area `青葉市` keeps the ward of the address `青葉市若北区1-2` in the rest, so `北区` finds it.
An address counts in the notation of its page, so `1-9-1` doesn't find `1丁目9-1`.

The notice of 1994 joins many more rare forms, such as `夛` with `多`.
The table leaves them out, because the names of the 106 researched events need none of them.
The notice of 1990 joins `濤` with U+6D9B, and the language check of the commits refuses U+6D9B as simplified Chinese.
The table leaves that pair out for this reason, so a typed U+6D9B doesn't find `濤`.
