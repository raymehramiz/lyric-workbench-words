# Update playbook (followed by the scheduled task)

Runs on the 1st and 15th of each month. If nothing qualifies, change nothing and stop.

## 1. Collect candidates
- Everything in `lists/requests.txt` (the owner's requests). These come first and are always handled.
- Slang that has become widely used since the last update. Look at the past few months of song lyrics, music journalism, and dictionary "new words" announcements (Merriam-Webster, Dictionary.com, Oxford). Use Urban Dictionary only to confirm meaning, never as the only source.
- Common inflections people type in lyrics for words already listed (`-in`, `-ed`, `-s` forms).

## 2. Qualify each candidate
Add a word only if all of these hold:
- It is used in at least two independent, reputable sources from the last 12 months, or it is in `requests.txt`.
- It is not already in `dist/dict.txt` with a correct pronunciation. (If it is there with a wrong one, add a line to `overrides.tsv` instead.)
- It is not a slur or a demeaning term for a group of people, and not a sexual-violence term. Requested words that fail this are skipped and noted in the changelog as "declined".
- At most about 30 new words per run, keeping the most widely used ones.

## 3. Write entries
- Slang goes in `lists/slang.tsv`, curse words in `lists/curse.tsv`: `word<TAB>ARPAbet<TAB>YYYY-MM-DD`.
- An existing word that should become toggleable goes in `tag-slang.txt` or `tag-curse.txt`.
- Pronunciations use CMU ARPAbet with stress digits. Compare with similar existing words in the CMU dictionary for consistency.
- Remove handled words from `requests.txt`.

## 4. Build and check
- `npm install && npm run build`. The build fails on an invalid phone; fix and rerun.
- Spot-check a few new words: `grep '^word ' dist/dict.txt`.

## 5. Ship
- Add a dated section to `CHANGELOG.md` listing words added, fixed, and declined.
- Commit (`words: update YYYY-MM-DD`) and push to `main`.
- Republish `dist/dict.txt` to the Lyric Workbench artifact (slug `da4ab008-a609-4e8a-82fa-83ee077acc13`) as the file `dict.txt`: call `list_files` on the artifact first, then `publish_files` with `mode: "patch"`, the `base_version` it returned, and only `dict.txt`. Never touch `index.html`.
