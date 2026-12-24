# Last Saved 02:14

A found-desktop mystery that runs entirely in your browser.

It is Christmas Eve, 23:12. Journalist Mara Venn has been missing for six days. Her laptop was under a sofa cushion, still plugged in, and somebody was inside it after she left. You have her desktop, her messages and about 10–15 minutes.

You need to work out:

1. Who set the Pier 9 fire
2. Who paid for it
3. Who sold Mara out
4. Where she is now

## Features

- A retro, early-2000s desktop: logon screen, boot sequence, Start menu, taskbar, balloon notifications and a rolling-hills wallpaper
- Draggable, resizable windows with minimise, maximise and focus layering
- File explorer with a Recycle Bin (restorable files) and password-protected folders
- Messenger, Sticky Notes, picture viewer with file metadata, Event Viewer and Command Prompt
- A Case Board for pinning clues and filing your conclusion, with three endings
- Tiered hints if you get stuck
- Behaves like an operating system: right-click menus and Properties, movable desktop icons, windows that snap and resize from any edge, Show Desktop, Run, Task Manager and Display Properties (five wallpapers, two screensavers)
- Extras to play with: an offline web browser, Paint, Calculator and a media player with three synthesised tunes
- Sounds synthesised with the Web Audio API, with a mute button
- A living desktop (drifting clouds, a balloon, birds, a sailing boat, chimney smoke), a harbour logon screen with a sweeping lighthouse, and a starfield screensaver after two idle minutes
- An old-monitor effect (scanlines and curved-glass shading) you can switch off from the taskbar; movement calms down if your system asks for reduced motion
- Progress saved in `localStorage`, with **Reset Case** to start over
- Works on desktop and phone screens

## Play

Open `index.html` in a browser, or serve the folder locally:

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

### Publish with GitHub Pages

In the repository, go to **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save. There is no build step.

## How to play

- Single-click a desktop icon to open it.
- Read `read_me_first.txt`, then look around.
- Use the **pin** buttons to collect evidence on the Case Board.
- Stuck? Open **Case Board → Open threads**, or **Start → Help me (hints)**.

## Project layout

```
index.html
css/        base, desktop (logon, taskbar, menus, dialogs), windows, apps, fx (depth and animation), os (extras)
js/core/    DOM helpers, icons, saved state, audio, window manager, shell, desktop behaviour, effects
js/data/    story content and generated SVG artwork
js/apps/    one file per program
js/story/   objectives, hints and endings
assets/     wallpaper, moving sprites, textures, pointers and favicon
```

Plain HTML, CSS and JavaScript: no frameworks, no dependencies, no external requests. All artwork, icons and documents are drawn as SVG for this project. Vesper XP is a made-up operating system, and every person and company in the story is fictional.

## Walkthrough (spoilers)

<details>
<summary>Show the full solution</summary>

1. **Sources folder.** A sticky note says the password is the bird plus the minute the harbour went dark. Theo's code name in Messenger is GANNET, and the clock in his gatehouse photo reads 23:47. Password: `gannet2347`
2. **The fire.** Pier9_Sources (inside My Documents) holds a fuel receipt and a gate log. Restore the Meridian invoice from the Recycle Bin to link the card and the car to Victor Hale, and the payment to Adrian Cole.
3. **Second folder.** The password is the secret place plus the year of the photo. Restore `skerry_summer.jpg` and press **Info**. Password: `skerry2019`
4. **The sealed message.** The Event Viewer shows device LNT-07 connected on the night she left. It is Daniel's loaner. In Command Prompt: `decrypt final_message.enc okafor`
5. **File your findings** on the Case Board:

| Question | Answer | Evidence that works |
| --- | --- | --- |
| Who set the fire? | Victor Hale | receipt, gate log or invoice |
| Who paid? | Adrian Cole | invoice |
| Who sold Mara out? | Daniel Okafor | the "Gannet" slip, the remote session or the loaner |
| Where is she? | The boathouse at Skerry | the photo or the sealed message |

</details>
