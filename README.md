# Spellwise

Spellwise is a mobile-friendly web app for practicing spelling and word meanings. It starts with the 105 entries from the supplied spelling sheets and stores word lists, quiz results, and progress in the current browser.

Spelling answers are worth 5 points. Each revealed letter reduces that answer's score by 2 points, with a minimum of 0. Choosing **Solve word** reveals the spelling and records the attempt without awarding points.

## Run locally

Serve this directory with a static web server:

```sh
python3 -m http.server 4173
```

Open `http://localhost:4173`. The app has no package dependencies or build step.

## Use on iPhone

Deploy this directory to an HTTPS static host such as GitHub Pages or Netlify, open the deployed URL in Safari, tap **Share**, then choose **Add to Home Screen**. The service worker enables offline use after the first successful visit.

## Add weekly words

In **Word list**, choose **Add words**, enter the week's list name, and paste CSV rows:

```csv
Word,Meaning
accomplish,To complete successfully
"curious, eager,Eager to know or learn"
```

Tab-separated text and CSV files are also accepted. Duplicate spellings are skipped without changing the existing word.

## Data and privacy

Word lists and progress remain in the device's browser storage. Export the library as CSV from **Word list** for a backup or to transfer it to another device. Speech playback uses the browser's installed speech synthesis voices.
