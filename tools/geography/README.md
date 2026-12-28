# Geography files

Saved 28 December 2026 from SocialPulse.com. Place IDs are permanent; never invent one. For live lookups use the central registry (https://socialpulse.com/api/public/v1/location) rather than these copies.

| File | Contents | Source |
|---|---|---|
| `worldpulse-places.json` | WorldPulse.pro directory entries: name, kind, slug and the exact WorldPulse.pro address. | Owner's WorldPulse sheet, as checked in to SocialPulse.com |
| `registry-places-outside-us.csv` | Central registry records outside the United States: 250 countries and the states and territories of Australia, Canada, Germany, India and Japan, with permanent place IDs. | SocialPulse.com place registry (loaded from WorldPulse.pro) |
| `socialpulse-places.csv` | 4,986 places with coordinates: United States counties and states, and India, Nepal, Bangladesh, Sri Lanka and Bhutan districts, cities and states (India: 1,057; Kerala included). | SocialPulse.com saved public place list |
| `usapulse-locality-manifest.json` | Details of the USAPulse.net locality list (53,764 records, counts by type). The list itself is too large for this repository: https://usapulse.net/socialpulse/locality-portals.csv | USAPulse.net |

Also public on SocialPulse.com, not copied here because their original source is not recorded:

- Countries with states: https://socialpulse.com/geo/places.json
- Cities by state for one country: https://socialpulse.com/geo/cities/<two-letter country code>.json (for example `IN.json`)

Not here yet: place files kept only inside the Indias.com and Kerala.com projects. Each of those sites adds its own by pull request.
