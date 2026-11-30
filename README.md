# 002 · Knack

*a knack for the ver**nac**ular*

Knack is a word toy made of cut paper. Roll two dice and a new vocabulary word tumbles onto the table, built from torn, taped and ransom-note letters, with its definition written in by hand underneath. Then you try using it in a sentence. Every word you meet goes into your own dictionary.

![Knack on a phone: home, a roll, the dictionary](screenshots/knack-phone.png)

**Watch the walkthrough:** [reels/Knack walkthrough.mp4](reels/Knack%20walkthrough.mp4) (vertical, with voiceover).

## What it does

- **Roll the dice.** Two real 3D paper dice (three.js) tumble and land, then the old word gets swept off and a new one drops in.
- **Every roll mixes five decks at random:** font (14 chunky faces), paper colorway (12), synth sound (25, made live with Web Audio), motion (25) and letter technique (10: snips, ransom, torn, taped, sticker, layered, strip, pastel, punched, crumpled). Nothing repeats too soon.
- **1,094 words**, each written with a definition and an example sentence. You see every word once before any repeats.
- **Use it in a sentence.** Write one on the line and press Enter. You get a rubber stamp if you used the word in any form ("forsook" counts for "forsake"), or a handwritten nudge if you didn't. "see an example" inks in a sample sentence.
- **The Knack Dictionary** is your progress: every word A to Z on a printed sheet. Words you've met are inked with your sentences and a USED stamp, and the rest are faint. It also has a torn-paper progress meter, filters, a cut-paper thumb index and stars.
- **Installs like an app.** Add it to your phone's home screen and it opens full screen with the Knack icon, and works offline.
- **Private.** Nothing goes to a server. Your words, sentences and stars stay in your browser.

## What's in here

| | |
| --- | --- |
| `browser/` | The complete app. Plain HTML/CSS/JS with no build step and no internet needed (fonts and three.js are bundled). |
| `screenshots/` | Phone and desktop shots. |
| `INSTALL.md` | How to open it, put it on your phone and host it. |

### Inside `browser/`

| File | What it is |
| --- | --- |
| `index.html` | The app: home, play and dictionary views, and the font, paper, motion and technique decks |
| `words.js` | The 1,094 words (`word\|part of speech\|definition`) |
| `examples.js` | An example sentence per word, and the "did you use the word?" check |
| `sound.js` | 25 synthesized sound themes (no audio files) |
| `dice.js` | The 3D paper dice |
| `three.min.js`, `fonts/`, `fonts.css` | Bundled three.js r128 and the Google Fonts (22 families), for offline use |
| `assets/` | Paper fiber and tape textures |
| `manifest.webmanifest`, `icons/`, `sw.js` | Home-screen install and offline caching |

## Look

The design comes from the Hand Cut / Paper / Playful micro brand kit: a kraft ground with real paper fiber, primaries cut from paper (tomato, sunshine, crayon blue, navy), Caprasimo as a Cooper Black stand-in, Caveat for the handwriting and Courier Prime for the stamp, all lit from the top left.

Built September to November 2026. It started as Type Toy, a kinetic-type experiment, and became Knack.
