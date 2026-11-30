# Install guide

## Get it

Play it in your browser right now: **https://code-sketches-cyan.vercel.app/knack/play/**

Or run your own copy. You need `git` and Python 3 (already on every Mac):

```sh
git clone https://github.com/ellemakesthings/knack.git
cd knack/browser
python3 -m http.server 8000
```

Then open **http://localhost:8000**. (Knack also works if you just double-click `browser/index.html`.)

There's nothing to install. Knack is a folder of web files (`browser/`) that runs in any modern browser on a phone, tablet or computer. It doesn't need an internet connection.

## On your computer

Double-click `browser/index.html`. It opens in your browser and everything works.

Your progress is saved in that browser. Opening the file in a different browser starts a fresh dictionary.

**Controls:** click the dice or press **Space** to roll. Click the word to replay it. Type on the line to write a sentence, and press **Enter** to check it.

## On your phone (as an app)

A phone can't open a file from your Mac directly, so Knack needs a web address. You have two options:

### Option A: host it (recommended, takes about 2 minutes)

Upload the `browser` folder to any static host. All of these are free:

- **Netlify Drop:** go to `app.netlify.com/drop` and drag the `browser` folder onto the page. You get a link right away.
- **Vercel:** `cd browser && vercel` (add `--prod` for a permanent link).
- **GitHub Pages:** push the folder's contents to a repo and turn on Pages.

Then open the link on your phone and add it to the home screen:

- **iPhone (Safari):** tap Share ▸ **Add to Home Screen** ▸ Add.
- **Android (Chrome):** tap ⋮ ▸ **Add to Home screen** (or **Install app**).

It opens full screen with the Knack icon. After the first visit it works offline.

### Option B: from your Mac on the same Wi-Fi (for a quick try)

```sh
cd knack/browser
python3 -m http.server 8000
```

Find your Mac's address in **System Settings ▸ Wi-Fi ▸ Details** (something like `192.168.1.20`). On your phone, open `http://192.168.1.20:8000`. Leave Terminal running while you play, and press Ctrl+C to stop.

Offline mode and home-screen install need a real `https://` address (Option A). On plain Wi-Fi it works as a page.

## Updating it

If you change anything in `browser/`, re-upload the folder. The offline cache sees the change and phones pick up the new version on their next visit (sometimes it takes a second launch).

`browser/` is plain HTML, CSS and JavaScript with no build step, so edit the files directly. When you change something, also change the `CACHE` name at the top of `browser/sw.js` so installed copies pick up the update.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| No sound | Tap or click once first. Browsers block sound until you interact. On iPhone, also check the silent switch. |
| Old version still showing on the phone | Close the app fully and open it again (the update loads in the background on the first launch). |
| "Add to Home Screen" is missing | On iPhone it only appears in Safari, not in Chrome or in-app browsers. |
| Lost my dictionary | Progress lives in the browser it was made in. Clearing site data, or switching browsers or addresses, starts fresh. |
