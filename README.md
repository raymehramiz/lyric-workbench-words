# Lyric Workbench word list

The pronunciation dictionary behind [Lyric Workbench](https://claude.ai/artifact/TxRdCNXWxjp28RFeEjEVTx): syllable counts, rhyme suggestions, and the Slang / Curse words toggles.

## How it fits together

```
lists/*.tsv, lists/*.txt ──► npm run build ──► dist/dict.txt ──► published next to the Lyric Workbench page
                                                                  (the page loads it fresh every time it opens)
```

The page runs in a sandbox that can't fetch from GitHub directly, so this repo is the source of truth and every update also republishes `dist/dict.txt` to the page. A scheduled Claude task does both on the 1st and 15th of each month (see `UPDATING.md`).

## Files

| File | What it holds |
| --- | --- |
| `lists/slang.tsv` | Slang missing from the base dictionary: word, ARPAbet pronunciation, date added |
| `lists/curse.tsv` | Curse words missing from the base dictionary, same format |
| `lists/tag-slang.txt` | Words already in the dictionary that should count as slang |
| `lists/tag-curse.txt` | Words already in the dictionary that should count as curse words (plus a pattern in `scripts/build.mjs`) |
| `lists/overrides.tsv` | Pronunciation fixes for existing words |
| `lists/requests.txt` | **Your inbox.** Add any word here, one per line; the next update adds it |
| `lists/blocklist.txt` | Slurs, removed from the dictionary entirely |
| `dist/dict.txt` | Built output. Don't edit by hand |
| `CHANGELOG.md` | What each update added |

## Pronunciations

ARPAbet as in the CMU Pronouncing Dictionary: consonants `B CH D DH F G HH JH K L M N NG P R S SH T TH V W Y Z ZH`; vowels `AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW` with a stress digit (`1` primary, `2` secondary, `0` unstressed). Example: `finna	F IH1 N AH0`.

## Build

```
npm install
npm run build
```

Sources: [CMU Pronouncing Dictionary](https://github.com/cmusphinx/cmudict) (BSD), [SCOWL](http://wordlist.aspell.net/) word lists via `wordlist-english` for commonness ranking.
