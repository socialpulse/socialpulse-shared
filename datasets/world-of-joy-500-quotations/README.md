# World of Joy: 500 daily quotations

The collection WorldofJoy.com shows as its daily Words of Joy. `records.csv` is identical to https://worldofjoy.com/quotes/world-of-joy-500-quotations.csv as of 2026-12-31.

## Fields

| Field | Meaning |
| --- | --- |
| `id` | Stable row ID, `WOJ-001` to `WOJ-500` |
| `quotation` | The quotation, exactly as supplied |
| `author` | Author named by the anthology |
| `source` | Anthology the quotation was taken from |
| `source_url` | Public link to that anthology |
| `theme` | Theme label |
| `rotation_day` | Day in the original two-a-day rotation |
| `slot` | Position within that day |
| `attribution_note` | How far the attribution was checked |

## Intended sites

WorldofJoy.com and the My Social Pulse app, which show one quotation a day in row order.

## Known limits

Attributions come from historical anthologies and were not checked against the original works. Keep `attribution_note` with each quotation, and do not alter the wording.
