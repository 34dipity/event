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

## Signs

White space, controls, punctuation, symbols, enclosing marks, and invisible characters disappear.
`ゆるほし` finds `ゆるほし△`, and `冬のマチめぐり` finds `冬のマチ★めぐり`.
The marks behind a dropped sign disappear with it, because they would join the letter before the sign.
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

## Words and the match

The function `keywords` splits a query at white space, folds each word, and drops an empty word and a repeated one.
The function `searchText` folds each text of an event by itself, so no word matches across two texts.
The function `findsEvery` is true when every word occurs in one of the texts.

The name of an area counts from its start alone, so `東京` finds `東京都`, and `京都` doesn't.
The venue `東京都ほしみ館` holds the same trap, so a word that starts with `京都` doesn't match directly behind `東`.
The word still finds `京都ほしみ館` and `東京と京都の市`.

## Laws

Folding a text twice gives the same text as folding it once, and a fold never holds white space.
When a part of a Japanese or Latin text starts and ends at the edge of a grapheme, its fold occurs in the fold of the whole text.
That law lets a typed part of a name find the name.
A rule about a sign looks at its direct neighbors alone for that reason, and never at the whole word.

The law about parts fails for two scripts, because two of their letters merge when the sign between them disappears.
The Hangul letters U+1100 and U+1161 with a star between them fold to the syllable U+AC00.
The vowels U+16D68 to U+16D6A of the script Kirat Rai arise in the same way.

## Limits

The fold compares forms and not meanings, so an event needs an entry in its `aliases` for the following cases.
A visitor can type `x` for `×`, `and` for `&`, or `3` for `三`.
`ヴァ` and `バ`, `々` and the repeated kanji, and `ヶ` and `が` stay different.
The numeral `〇` stays, and the circle `○` disappears.
A long vowel that one side leaves out stays a difference, such as in `サーバー` and `サーバ`.

Some rules part or join more than a reader expects.
A hyphen directly behind a kana counts as a long vowel, so `ソラホシ` doesn't find `ソラ-ホシ`.
A wave in place of a long vowel mark disappears, so `ソラー` doesn't find `ソラ〜`.
A number sign behind a Latin letter stays, so `STAR1` doesn't find `STAR#1`.
A dropped sign joins its neighbors, so `5〜7` and `57` give one text.
`京都` doesn't find `関東・京都` either, because the dropped sign leaves it directly behind `東`.
The rule about `京都` reads kanji alone, so `きょうと` finds `とうきょうと`, and `kyoto` finds `Tokyo Tower`.
