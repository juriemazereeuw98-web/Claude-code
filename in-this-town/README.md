# In This Town: Grandma Gains

A 53-second vertical (1080×1920) video in the style of the November 2026 **"In This Town" / "huss huss huss"** trend. The voices are from ElevenLabs. The 3D Roblox-style visuals, sound effects and music are rendered and synthesized locally, so they cost no ElevenLabs credits.

**Final video:** [`in_this_town_grandma_gains.mp4`](in_this_town_grandma_gains.mp4)

---

## 1. Trend research

### Origin
- **Who and when:** TikToker **@larpniverse** posted a **Roblox animation** on **Nov 13, 2026**. Know Your Meme says it passed **36M views in six days**.
- **Format:** A blocky Roblox kid dribbles a basketball alone while a calm narrator says *"In this town, everybody goes out partying… except me."* The narration lists absurd parties (pool parties, pizza parties, "a birthday party for the mayor's goldfish"). Between lines the kid pants **"huss, huss, huss"** as he trains.
- **Payoff:** The kid who trained wins the big game, and the whole town ends up "hussing" (training).
- **"Huss" itself:** It's onomatopoeia for hard, controlled breathing. It was popularized in July 2026 ("Huss Valley") and builds on the older *"while they were out partying…"* grind meme.

### How it spread (mid-to-late Nov 2026)
- **Audio remixes:** @djfunkyehh posted a funk/Jersey remix on Nov 15 (3.6M+ views).
- **Lip-dubs:** @urbaewinnie (5.6M+) and @the_devonmaid (3.1M+) posted lip-dubs on Nov 16. Gym lip-syncs that curl a dumbbell on each "huss" are common.
- **Story remixes** keep the same skeleton with new subjects:
  - a kid practising 500 soccer kicks while everyone plays video games
  - a horse training while the other horses party
  - a kid training to wrap burgers for a job interview
  - sequels where *"everybody says huss"*
- **Hashtags:** `#inthistown` `#husshusshuss` `#huss`. Reported counts conflict between trackers, from about 72K to 108K videos tagged.
- **Instagram:** The audio has moved to Reels. Trackers list it in the Nov 23, 2026 weekly trending set.

### What makes it work (the template we followed)
| Beat | Original | Ours |
|---|---|---|
| **Hook** (0–3s) | "In this town, everybody ___ … except me." | "In this town, every grandma knits. Except me." while a grandma lifts a barbell among rocking-chair knitters |
| **Huss** | Panting while training | 3 barbell reps, each "huss" synced to a lift, a camera punch and a "HUSS" pop-up caption |
| **Absurd list** | "…birthday party for the mayor's goldfish" | "Scarves. Sweaters. Even a tiny hat for the mayor's cat." |
| **Grind montage** | Training alone | "Five A.M. Every single day." then DAY 1 / DAY 182 (snow) / DAY 365 (sunrise) |
| **Big event** | Town basketball game | The Annual **Pickle Jar Festival**: a jar "unopened since 1987" |
| **Payoff** | He wins, the town copies him | Mayor, firemen and Big Steve all fail, then Grandma opens it (POP!). Now every grandma lifts |
| **Twist ending** | — | "Except Big Steve. Big Steve knits now." / Steve: "I made the cat a hat." (callback to the cat) and a "PART 2?" teaser |

### Sources
- Know Your Meme: [Huss Huss Huss / In This Town Everybody Goes Out Partying Except Me](https://knowyourmeme.com/memes/huss-huss-huss-in-this-town-everybody-goes-out-partying-except-me)
- Know Your Meme explainer: [What does "huss" mean?](https://trending.knowyourmeme.com/editorials/guides/what-does-huss-mean-the-viral-slang-term-and-in-this-town-everybody-goes-out-partying-memes-explained)
- [GenZ Decoded: huss huss huss, meaning and origin](https://genzdecoded.com/blog/huss-huss-huss/)
- [MakeViral: Huss Huss Huss AI trend template](https://www.makeviral.ai/templates/huss-huss-huss-ai-trend) (a sales page; its view counts are unverified)
- [Postdom: TikTok trends, 23–29 Nov 2026](https://postdom.com/blog/tiktok-trends)
- [Virlo: Instagram trends this week](https://virlo.ai/instagram-trends)
- [TikTok discover: #inthistown](https://www.tiktok.com/discover/in-this-town)

---

## 2. Script

> **GRANDMA (narrator):** In this town, every grandma knits. Except me.
> *Huss… huss… HUSS.*
> Scarves. Sweaters. Even a tiny hat for the mayor's cat.
> Nobody here lifts anything heavier than a teacup.
> But me? Five A.M. Every single day.
> *Huss… huss… HUSS.*
> Because once a year, this town faces… the Pickle Jar.
> The mayor tried. The firemen tried. Even Big Steve tried.
> **BIG STEVE:** NNNGH! It's… STUCK!
> **GRANDMA:** Then… I stepped up. *(POP!)*
> Now in this town, every grandma lifts.
> *Huss… huss… HUSS.* (the whole town of grandmas)
> Except Big Steve. Big Steve knits now.
> **BIG STEVE:** I made the cat a hat.
> *PART 2? Big Steve's knitting era*

## 3. ElevenLabs credit usage: 288 credits total

| Voice | Model | Characters | Credits |
|---|---|---|---|
| Grandma Rachel (Old Lazy Storyteller), narrator | `eleven_flash_v2_5` | full narration | 261 |
| Harry (Fierce Warrior), pitched down for Big Steve | `eleven_flash_v2_5` | 2 lines | 27 |

How the credits were kept low:
- **Flash v2.5** costs half the per-character price of Multilingual/v3/v4.
- **1 take** per voice instead of the default 2.
- Each voice was **one request**: lines were split with `<break>` tags and silence detection, not one call per line.
- "Huss… huss… HUSS." was recorded **once** and reused three times. The grandma chorus is made from pitch-shifted copies of that one take.
- Every **sound effect and the music bed is synthesized** in `build_audio.py`, so ElevenLabs SFX/music credits weren't needed.
- Every visual is a **local 3D render** (three.js), so no AI-video credits were spent.

Both generations are on the ElevenLabs flow *"In This Town – Grandma Gains"* in the account's Flows.

---

## 4. How it's built / re-render

```
audio/narrator.mp3, audio/steve.mp3   ElevenLabs takes
build_audio.py      speeds up narration ×1.22, cuts lines, lays them on a timeline,
                    synthesizes SFX (clank, whoosh, alarm, DUN-DUN-DUN sting, POP, ding,
                    party horn) and a 92-BPM lo-fi bed, writes audio/mix.wav + timeline.json
scene.html          three.js scene: blocky town, characters, shots and TikTok-style captions,
                    all driven by timeline.json (deterministic renderFrame(t))
render.js           headless Chromium (Playwright) → frames → ffmpeg
```

```bash
npm install three@0.170.0
python3 build_audio.py
python3 -m http.server 8765 --bind 127.0.0.1 &
node render.js video 0 1590 video.mp4
ffmpeg -i video.mp4 -i audio/mix.wav -c:v copy -c:a aac -b:a 192k -shortest final.mp4
```

## 5. Posting tips
- **Caption idea:** `while they were knitting… 🧶💪 #inthistown #husshusshuss #huss #grandma #roblox`
- Post on TikTok and Reels. The trend audio is "In This Town", but this video uses its own voice track, so post it as an original sound. Don't layer the trend audio over the voices.
- The "PART 2?" end card is a built-in follow hook. Big Steve's knitting era is an easy sequel.
