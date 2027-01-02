# Keep the official lists of areas and public holidays

An event record names a municipality by its code, so the check of the record needs the official codes.
A closure on Mondays moves when the Monday is a public holiday, so the check needs the official holidays too.
Both lists stand in `data/` as changed copies of official files, so the check needs no network and always gives the same answer.
Each page that this document cites had the stated content on January 2, 2027.

## Form of the files

Each line of `data/areas.csv` holds a code and a name, and each line of `data/public-holidays.csv` holds a day and a name.
The first line is a header, a comma separates the two fields, and a line feed ends every line.
The functions `readAreaTable` and `readPublicHolidays` in `packages/adapters` read these files.
Each function refuses a faulty file as a whole, and its problem names one line and the reason.

The file of holidays covers whole years, from the year of its first line to the year of its last line.
An absent holiday would read as an ordinary day, so the function refuses a year with fewer than ten holidays.
A missing day has no line, so the problem names the last line that isn't after that year.

## Areas

The source is the list `都道府県コード及び市区町村コード` of the Ministry of Internal Affairs and Communications.
The ministry offers it as [one workbook](https://www.soumu.go.jp/main_content/000925835.xlsx) on its [page about the codes](https://www.soumu.go.jp/denshijiti/code.html).
The workbook states the areas of January 1, 2024, and the copy comes from a download on January 2, 2027.
The SHA-256 of the workbook is `7d04c8a7f6a6e76a7823a0414a8422bf2b26bb6070766971df76eab58ea6ff78`.

The [terms of the ministry](https://www.soumu.go.jp/menu_kyotsuu/policy/tyosaku.html) apply the licence [`PDL1.0`](https://www.digital.go.jp/resources/open_data/public_data_license_v1.0).
The licence permits a changed copy and asks for two sentences.
The first one names the source, and the second one names the change and who made it.

```text
出典：「都道府県コード及び市区町村コード」（総務省）（https://www.soumu.go.jp/denshijiti/code.html）（2027年1月2日に利用）
「都道府県コード及び市区町村コード」（総務省）（https://www.soumu.go.jp/denshijiti/code.html）を加工して34dipity/event作成
```

The copy joins the two sheets of the workbook, and the 20 designated cities that both sheets hold stand in it once.
Its header is `code,name`.
It drops the sixth digit of each code, because that digit only checks the other five.
A prefecture keeps the first two digits alone, so `140007` became `14`.
Nine codes that the workbook stores as numbers became text.
A prefecture takes its name from the column `都道府県名（漢字）`, and every other area takes its name from the column `市区町村名（漢字）`.
The copy leaves out the readings in kana and the name of the prefecture beside each municipality.
Its lines follow the order of the codes, in UTF-8 and without a byte order mark.

Every name keeps the spelling of the ministry.
The code `39405` has the name `梼原町`, although the [statistics of areas](https://www.gsi.go.jp/KOKUJYOHO/MENCHO/backnumber/R8_10_mencho.csv) of the Geospatial Information Authority write `檮原町`.
The 189 villages include the six villages of the northern territories, from `01695` to `01700`.

The official pages confirm the list until January 2, 2027.
On that day, the ministry still offered the workbook of January 1, 2024, and it updates the list with each change.
The [official totals](https://www.e-stat.go.jp/municipalities/number-of-municipalities) of that day agree with the list in every prefecture.
Look for a new workbook when a municipality changes its name or its status, or when it merges with another one.

A code that leaves the list of the ministry stays in the table with its last name.
The record of an ended event keeps its code forever, and the site can't name a place whose code the table lacks.
The table holds no such code yet.

To build the list again, download the workbook and apply the changes of this section.
Section 11 of the [code specification](https://www.soumu.go.jp/main_content/000137948.pdf) defines the sixth digit, so check each code before you drop the digit.
Read each line that differs from the old list, and keep the line of each code that the workbook no longer holds.
Compare the counts with the official totals, and leave the kept lines out of the counts.
Then write the new totals and the new SHA-256 of the list into `packages/adapters/test/official-tables.test.ts`.

## Public holidays

The source is the page [`国民の祝日について`](https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html) of the Cabinet Office.
It offers the holidays from 1955 to 2027 as [one CSV file](https://www8.cao.go.jp/chosei/shukujitsu/syukujitsu.csv), and the copy comes from a download on January 2, 2027.
The SHA-256 of the file is `cec37a743c96995cdb9cb52b685c9003634682a9b0e1a640a6b9b96881fe964a`.
The [terms of the Cabinet Office](https://www.cao.go.jp/notice/rule.html) apply `PDL1.0` too.

```text
出典：「国民の祝日について」（内閣府）（https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html）、PDL1.0（https://www.digital.go.jp/resources/open_data/public_data_license_v1.0）（2027年1月2日に利用）
「国民の祝日について」（内閣府）（https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html）を加工して34dipity/event作成
```

The copy leaves out the years before 2026.
It changes the encoding from `Shift_JIS` to UTF-8 and each line end to a line feed.
Its header is `day,name`, and a day such as `2026/1/1` became `2026-01-01`.
Every name keeps the spelling of the Cabinet Office.
The name `休日` stands for a substitute holiday or for a day between two holidays, because the law gives neither of them a name.

The official file confirms the list until December 31, 2027, unless an amendment of the law moves a day.
The function `selectDays` refuses a rule about public holidays for a later period.
The Cabinet Office publishes the holidays of 2028 in February 2027, so look for a new file then.

To build the list again, download the file, keep the lines from 2026 on, and apply the changes of this section.
The test `packages/adapters/test/official-tables.test.ts` computes the holidays from the law `国民の祝日に関する法律`, and the page of the Cabinet Office holds its text.
The law leaves the two equinox days to astronomy, so add them and the new year to the test by hand.
The National Astronomical Observatory states them in its [calendar of 2027](https://eco.mtk.nao.ac.jp/koyomi/yoko/2027/rekiyou271.html), and it announces the days of the next year each February.
