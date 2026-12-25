# Daily posts

Posts for the Sinyor Selim channel are written here, rendered to PNG and scheduled through Buffer.

## Files

- `posts/<date>-<slug>.json` — one post: `template` (a template id from `src/components/social/templates`), `formats`, `caption.instagram`, `caption.x` and the template `data`.
- `brand.json` — branding merged into every rendered post (the game logo).
- `schedule.json` — what has been scheduled, at which slot, with the Buffer post ids. Also holds the slot rotation and the results of the time-of-day experiment.
- `out/` — rendered images and videos (not committed). Images: `node scripts/render-posts.mjs [name filter]`. Vertical video: `node scripts/render-short.mjs [name filter]` (needs the post's `short` object).

## Content rules

- Evergreen and edition-neutral: no "FM27", no edition-specific features. Hashtags stay generic.
- Never invent in-game numbers (attributes, ratings, prices, league tables). Player, staff and save-based cards need data from the channel owner; without it, stick to tips, polls, themed XIs, lists and announcements.
- Real-world facts (nationality, club) must be ones that are certain. Rankings and difficulty ratings are opinion and should read as such.
- Never promise anything on the owner's behalf (videos, series, dates, "the winner gets played"). Polls and questions only ask for opinions; the owner answers comments personally.
- Turkish, informal "sen", one or two emoji, a question that invites comments. X caption under 280 characters.
- Weekly rhythm, varied so the same template never runs two days in a row: tip, poll, themed XI, list, tip, tactic or list, announcement or poll.
- Wednesday is player day. The owner sends FM profile screenshots for the week; each becomes a dated `player-review` (or `staff-recommendation`) post file for the next free Wednesday, with every number read from the screenshot and nothing added (leave rating and stars empty unless given). If no player post exists for a Wednesday, publish an ordinary post instead and do not invent one.
- Look at every rendered image before uploading: no clipped or overflowing text, flags and logo present.

## Video first (owner's decision, 25 December)

- **Instagram gets a Reel, not an image.** Every post needs a `short` object (`teaser`, `pickPrompt`, `outroTitle`, `outroLine`, `outroCta`; lists also `order`) so `render-short.mjs` can make the 1080×1920 video. Supported templates: `top-list` (ranking), `lineup` / `nations-lineup` (XI on the pitch), `tip` (steps), `poll` (options). Write posts in one of these.
- **X keeps the landscape image card** from `render-posts.mjs`. No video on X.
- **YouTube Shorts** (channel `6b2e0e4f01be4a856cee6126`, connected 25 December): the same video asset as the Reel. Title and text: see the format section above; `metadata.youtube`: `{type: "short", title, categoryId: "20"}` (Gaming). Record its id as `youtube` in schedule.json. The 27 and 28 December posts were scheduled before YouTube had room: add their Shorts on the runs where the limit allows.
- Music: licensed tracks in `content/music/` (listed in `library.json` with source and license) are used first, picked by mood (`drive` for lists and XIs, `lofi` for tips and polls) and by the post's day; `short.track` names one track, `short.music: "synth"` forces the synthesised track. With no fitting track, `scripts/short-music.py` synthesises one (owned by the channel). When the render prints `Açıklamaya ekle:`, put that credit line in the Instagram and YouTube text.
- Before uploading, look at four frames of the video (hook, first card, full list, question): no clipped text.
- Instagram reel: upload the MP4, `metadata.instagram = {type: "reel", shouldShareToFeed: true}`, video `thumbnailOffset` 1300 (the hook title).
- The free Buffer plan holds 10 scheduled posts. With two channels keep today + 3 days (8). Once YouTube is connected (three channels) keep today + 2 days (9).

## One format for every Reel and Short (owner's decision, 25 December)

The channel grows on consistency: a viewer should recognise the video in the feed before reading it. Every video follows the same pattern.

- **Series.** Each post belongs to one series, and its `tag` is the series name, always spelled the same: `FM İpucu` (tip), `Anket` (poll), `İlk 11` (lineups), `Wonderkid` (theFMU player lists), `Liste` (other rankings).
- **Cover.** The first frame is the cover: the hook title is on screen from frame 0, 2–5 words, in capitals (the template does this), with the series pill top right. Instagram's cover is set with `thumbnailOffset: 1300` (title plus teaser).
- **Instagram / YouTube description**, in this order:
  1. Hook: one line, a question or a sharp claim, one emoji.
  2. Value: one or two short sentences on what the video gives the viewer.
  3. Source line when the post uses data (`Veri: theFMU`) and a music credit if the track asks for one.
  4. Comment question ending with `Yorumlara yaz 👇`.
  5. Hashtags, a fixed set plus one topic tag:
     - Instagram: `#footballmanager #fm #fmtürkiye #sinyorselim` + one of `#fmipucu #fmanket #ilk11 #wonderkid #fmliste`.
     - YouTube: the same five, then `#shorts`.
- **YouTube title:** `<hook in 3–6 words> <one emoji> | <series>`, max 60 characters, e.g. `Kiralığı boşa harcama 🔁 | FM İpucu`. No hashtags in the title.
- **X:** unchanged, the image card with `#FM #FootballManager`.
- **Time:** every channel at the same slot (17:00 since the test).

## Scheduling

- Buffer organisation `6b238e987e5fb6538f203f2f`; Instagram channel `6b238f08b77058c040f6a54d` (portrait image, type `post`), X channel `6b238f42b77058c040f6a713` (landscape image).
- One post per day on both channels, `customScheduled`, Europe/Istanbul (+03:00).
- Keep today plus the next three days scheduled, never more: the free plan holds 10 scheduled posts.
- Upload images with `upload_asset` (file name + size), then `curl -X PUT --data-binary` to the returned URL.

## Finding the best time

Each day takes the next slot in the rotation in `schedule.json` (12:30, 17:00, 18:00, 20:00). The owner wants a one-week test: on the 2026-12-24 morning run, read the metrics of every post sent 17–23 December, record them per slot under `experiment.results`, pick the best slot (two if they are close), use it from then on, and tell the owner in a short Turkish message what was found. After that, keep a lighter monthly check.
