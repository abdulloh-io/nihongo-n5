# Third-party notices

## Textbook cover thumbnails
The route picker shows small cover images solely to identify the referenced books. The books and covers remain the property of their publishers; the course is independent and is not endorsed by them.

- Genki I, Third Edition cover: The Japan Times Publishing product page, https://store.jtpublishing.co.jp/en/products/1730
- Minna no Nihongo Shokyu I, Second Edition cover: JP Books product page, https://shop.jpbooks.co.uk/minna-no-nihongo-shokyu-2nd-ed-vol-1-textbook-w-cd.html
- TRY! JLPT N5, Revised Edition cover: Kinokuniya listing, https://australia.kinokuniya.com/bw/9784866397320

## Slow Japanese Café YouTube videos and thumbnails
The listening page embeds the channel selected by the user: https://www.youtube.com/@SlowJapaneseCaf%C3%A9-v6e. Video titles and playback remain subject to the channel's and YouTube's terms, region restrictions, and embed settings. Thumbnails are locally cached for display; videos play from YouTube.

## Anime YouTube previews and thumbnail images (legacy attribution)
The anime discovery catalogue contains 50 YouTube-hosted trailers, PVs, opening previews, or short promotional clips. They are embedded from YouTube in an in-app player; this project does not download or host video files. The local card images are thumbnail images served for those YouTube videos. Each catalogue record (title, video ID, title/thumbnail metadata) is listed in `content/anime-data.js`; see the corresponding video on YouTube for the current uploader and rights information. Playback, embedding permission, and regional availability are controlled by YouTube and the relevant rightsholders and can change. No full-episode links are intentionally included.

The program code is MIT (`LICENSE`), the learning content is CC BY 4.0 (`CONTENT-LICENSE`). The parts below belong to others and keep their own terms.

## KANJIDIC2: kanji readings and stroke counts

- Fields: `on`, `kun`, `allOn`, `allKun`, `strokes` in `content/kanji.js`, and the romaji made from them.
- © James William Breen and the Electronic Dictionary Research and Development Group (EDRDG).
- Licence: Creative Commons Attribution-ShareAlike 4.0 (`licenses/CC-BY-SA-4.0.txt`, `licenses/EDRDG-LICENSE.txt`).
- File retrieved on 2026-12-22.
- Changes: the fields were selected for 300 kanji and cleared of duplicates. For each kanji one reading of each kind is shown first. The changed fields keep the CC BY-SA 4.0 licence.
- Updates: the fields are taken from the current KANJIDIC2 file again when a new version of the program is made.
- Sources: <https://www.edrdg.org/pub/Nihongo/KANJIDIC/>, <https://www.edrdg.org/kanjidic/kanjidic2.xml.gz>
- Licence pages: <https://www.edrdg.org/edrdg/licence.html>, <https://creativecommons.org/licenses/by-sa/4.0/>

The meanings of the kanji and the example words are not from this file.

## Irasutoya: pictures of the boy

- Files: `assets/art/boy-*.webp` (ten pictures, resized and converted to WebP).
- © Takashi Mifune (みふねたかし), いらすとや, <https://www.irasutoya.com/>
- Terms of use: <https://www.irasutoya.com/p/terms.html>
- The pictures may be used free of charge, also in applications. The copyright stays with the artist. They may not be sold or passed on as picture material, and nobody may claim rights of their own to them. A commercial product may use up to 20 of them without payment; this program uses ten.
- They are not covered by the MIT licence or by CC BY 4.0.

## Fonts

All three are under the SIL Open Font License 1.1 (`licenses/OFL.txt`). The files were cut down to the characters used in the program and converted to WOFF2.

| File in `assets/fonts` | Font | Copyright |
| --- | --- | --- |
| `nihongo-n5-jp.woff2` | Noto Sans JP | © 2014-2021 Adobe, with Reserved Font Name 'Source' |
| `nihongo-n5-hand.woff2` | Klee One SemiBold | © 2020 The Klee Project Authors |
| `onest.woff2` | Onest | © 2021 The Onest Project Authors |

The character in `assets/icon.png` is drawn with Klee One.

## Recordings

The 275 MP3 files in `assets/audio` are synthetic speech made with the Microsoft Edge online voices `ja-JP-NanamiNeural` and `ja-JP-KeitaNeural`. They are not recordings of people. Microsoft's terms apply to the service; the files are not covered by CC BY 4.0.

Single words are read by the Japanese voice of the operating system, if there is one. Nothing is sent to the internet.
