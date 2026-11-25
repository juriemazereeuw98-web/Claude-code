# What If…? — cartoon reel

A 47-second, 9:16 (1080×1920, 30 fps) cartoon reel starring **Pip**, a little sprout-topped character who imagines silly "what if" worlds.

| Time | Scene |
|------|-------|
| 0:00 | Title: **WHAT IF…?** |
| 0:04 | What if clouds were cotton candy? Pip jumps up and takes two bites |
| 0:12 | What if cats could fly? A winged cat does a loop and lands next to Pip |
| 0:20 | What if the moon was a cookie? Pip bites it and the crumbs turn into stars |
| 0:28 | What if fish swam in the sky? Pip floats among fish and bubbles |
| 0:35 | What if… you just tried? Pip floats away on balloons at sunrise |
| 0:42 | End card: "What's YOUR what if? Tell me in the comments!" |

`what-if-reel.mp4` is the finished video, with music and sound effects.

## How it's made

Everything is generated from code. There are no stock assets.

- `reel.html` draws every frame on a canvas. `render(t)` draws the frame at time `t`. Open it with `?play` to preview it live in a browser.
- `render.js` steps through the frames in headless Chromium (Playwright) and pipes them to ffmpeg.
- `soundtrack.py` synthesizes the marimba and ukulele music and the cartoon sound effects. It times them from the cue list exported by the page.

```bash
node render.js out/                                   # -> out/frames.mp4 + out/sfx.json
python3 soundtrack.py out/sfx.json out/audio.wav
ffmpeg -i out/frames.mp4 -i out/audio.wav -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart what-if-reel.mp4
```
