# Atika Birthday Website

A romantic birthday surprise website for Atika, made by Jimmat with HTML, CSS and JavaScript.

## Project structure

```text
Birthday-surprise/
├── index.html
├── style.css
├── script.js
├── manifest.json
├── README.md
└── assets/
    ├── og-image.jpg           (picture shown in the WhatsApp link preview)
    ├── rapunzel-couple.webp
    ├── rapunzel-tiny.webp
    ├── voice-note.mp3         (OPTIONAL - add your own voice message, see below)
    ├── icons/                 (home-screen icons)
    ├── photos/
    ├── stickers/
    └── audio/
        └── song.mp3
```

## Run locally (Windows 10 + VS Code)

1. Extract this ZIP file.
2. Open the extracted `Birthday-surprise` folder in Visual Studio Code.
3. Install the **Live Server** extension if it is not already installed.
4. Right-click `index.html` and choose **Open with Live Server**.

## Upload to GitHub

1. Open your GitHub repository: `lifeline2ojimmat-hue/Birthday-surprise`.
2. Choose **Add file → Upload files**.
3. Open the extracted `Birthday-surprise` folder on your computer.
4. Select the contents inside that folder (`index.html`, `style.css`, `script.js`, `README.md`, and `assets`).
5. Drag them into the GitHub upload area. Make sure `index.html` is at the repository root, not inside an extra nested folder.
6. Enter a commit message such as `Add Atika birthday website assets`.
7. Click **Commit changes**.

## Deploy / update on Vercel

1. Sign in to Vercel and open the project connected to this GitHub repository.
2. In **Settings → General**, keep the Framework Preset as **Other**.
3. Set the Root Directory to `./` (the repository root).
4. Leave Build Command and Output Directory empty for this plain HTML/CSS/JS site.
5. Push/commit the updated files to the connected GitHub branch. Vercel should start a new deployment automatically.
6. Open the latest deployment and test the website.

## Important notes

- Keep filenames and folder names exactly as they are. Paths are case-sensitive on Vercel.
- This project uses `.webp` images. The HTML, CSS and JavaScript paths have been updated to match.
- The audio file must remain at `assets/audio/song.mp3`.
- The birthday countdown is currently set in the website code to 13 December 2026.
- The four-digit lock is a fun surprise gate, not strong security. The password-checking logic runs in the browser.
- Background music may require a user tap because browsers restrict autoplay.

## Requested gallery captions

- `Kisses for you 💋` changed to `Infinite 💋`.
- `Hold on tight 🙈` changed to `always loved 🙈`.

## Features added in this version

- Lock screen: typing sounds, wrong-code buzz, unlock chime, and a **hint button** after a wrong code.
- Letter opens like a **chat** (Jimmat is typing... messages appear one by one, with a skip button).
- Photo **slideshow** (auto-plays, swipe / arrows / dots, pause button).
- **Reasons** cards, a tiny **timeline**, a **scratch card**, and a **balloon pop** game.
- **Confetti**, a sparkle trail on the mouse/finger, and **night mode** (moon button, bottom-left).
- **Birthday-day pop-up** on 13 December 2026. To preview it any time, open the link with `?birthday=1` at the end.
- **Pink heart waveform** music player that moves with the song (song plays from 2:50 to the end).
- Add to Home Screen support (`manifest.json` + icons).

## Things you can edit (top of `script.js`)

- `HINT_TEXT` - the lock-screen hint.
- `SCRATCH_TEXT` - the message hidden under the scratch card.
- `REASONS` - the 10 reason cards.
- `WISHES` - the 7 balloon wishes.
- `SLIDES` - the slideshow pictures and captions (put new photos in `assets/photos/`).
- `LOOP_SONG` - set to `true` to repeat the song.
- The timeline text is in `index.html` (search for `class="timeline"`).

## Voice note (optional)

Record a short message, name it `voice-note.mp3`, and put it inside the `assets` folder
(`assets/voice-note.mp3`). The "Listen To Jimmat" section appears automatically.
If the file is not there, the section stays hidden. The song pauses while the voice note plays.

## Newest additions

- **Open when... letters** (4 envelopes), edit `OPEN_WHEN` in `script.js`.
- **Coupon book** (tap to redeem, stamps REDEEMED, remembers on her phone), edit `COUPONS`.
- **Reply to Jimmat** button, **Send a hug** button, **Fireworks** button.
- **Midnight fireworks**: if the page is open when the clock hits 13 December 00:00, fireworks and the birthday pop-up start by themselves.
- **Logo easter egg**: tap the "A LITTLE GIFT" logo 5 times. Edit `EASTER_EGG`.

### Set these two things (important)

1. **WhatsApp number** - in `script.js` set `WHATSAPP_NUMBER` to your number with country code, no `+` or spaces
   (for India: `"919876543210"`). If it stays `""`, WhatsApp opens and she picks the contact herself.
   Also edit `REPLY_TEXT` if you want a different message.
2. **Link preview** - in `index.html`, near the top, replace `YOUR-SITE.vercel.app` with your real Vercel address
   in the 3 lines that contain it (`og:image`, `og:url`, `twitter:image`). Until you do, WhatsApp shows a plain link.
   After changing it, WhatsApp may keep the old preview for a while. Add `?v=2` to the link to force a fresh one.
