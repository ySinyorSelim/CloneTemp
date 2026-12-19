# Daily posts

Posts for the Sinyor Selim channel are written here, rendered to PNG and scheduled through Buffer.

## Files

- `posts/<date>-<slug>.json` — one post: `template` (a template id from `src/components/social/templates`), `formats`, `caption.instagram`, `caption.x` and the template `data`.
- `brand.json` — branding merged into every rendered post (the game logo).
- `schedule.json` — what has been scheduled, at which slot, with the Buffer post ids. Also holds the slot rotation and the results of the time-of-day experiment.
- `out/` — rendered images (not committed). Produce them with `node scripts/render-posts.mjs [name filter]`.

## Content rules

- Evergreen and edition-neutral: no "FM27", no edition-specific features. Hashtags stay generic.
- Never invent in-game numbers (attributes, ratings, prices, league tables). Player, staff and save-based cards need data from the channel owner; without it, stick to tips, polls, themed XIs, lists and announcements.
- Real-world facts (nationality, club) must be ones that are certain. Rankings and difficulty ratings are opinion and should read as such.
- Never promise anything on the owner's behalf (videos, series, dates, "the winner gets played"). Polls and questions only ask for opinions; the owner answers comments personally.
- Turkish, informal "sen", one or two emoji, a question that invites comments. X caption under 280 characters.
- Weekly rhythm, varied so the same template never runs two days in a row: tip, poll, themed XI, list, tip, tactic or list, announcement or poll.
- Wednesday is player day. The owner sends FM profile screenshots for the week; each becomes a dated `player-review` (or `staff-recommendation`) post file for the next free Wednesday, with every number read from the screenshot and nothing added (leave rating and stars empty unless given). If no player post exists for a Wednesday, publish an ordinary post instead and do not invent one.
- Look at every rendered image before uploading: no clipped or overflowing text, flags and logo present.

## Scheduling

- Buffer organisation `6b238e987e5fb6538f203f2f`; Instagram channel `6b238f08b77058c040f6a54d` (portrait image, type `post`), X channel `6b238f42b77058c040f6a713` (landscape image).
- One post per day on both channels, `customScheduled`, Europe/Istanbul (+03:00).
- Keep today plus the next three days scheduled, never more: the free plan holds 10 scheduled posts.
- Upload images with `upload_asset` (file name + size), then `curl -X PUT --data-binary` to the returned URL.

## Finding the best time

Each day takes the next slot in the rotation in `schedule.json` (12:30, 17:00, 18:00, 20:00). The owner wants a one-week test: on the 2026-12-24 morning run, read the metrics of every post sent 17–23 December, record them per slot under `experiment.results`, pick the best slot (two if they are close), use it from then on, and tell the owner in a short Turkish message what was found. After that, keep a lighter monthly check.
