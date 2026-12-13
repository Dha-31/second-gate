# SECOND GATE

A power wheelchair traveller with a confirmed itinerary can receive a new aircraft assignment. Which connection needs a call, and what changed?

## Try it

Open **index.html** in a modern browser with JavaScript enabled. Keep gate.css, limits.js and trip.js alongside it. No installation, network, credentials or server are required for the comparison. External references require internet access.

1. The simulated Melbourne–Sydney–Canberra itinerary uses a 70 × 100 × 110 cm chair in transport position. These flights and the notice are illustrative. The first leg stays on an A330.
2. On the second leg the Dash 8 limits are 85 × 130 × 115 cm. The B737 limits are 100 × 84 × 125 cm. Subtract width, height and length respectively. Margins change from +15, +30, +5 to +30, −16, +15 cm. Reconfirm the second leg.
3. Select **Prepare message** to review the operator question. Copying never sends it. If the browser blocks clipboard access, use the system Copy command on the selected text.
4. Choose **Start my trip**, enter the operating carrier and aircraft, then enter your chair dimensions. Add each connection separately. Use the same aircraft twice for unchanged flights. Reloading clears entries. Avoid entering booking references or personal information.

## Limits and evidence

[Qantas §7.7, Table 1](https://www.qantas.com/adobe/assets/urn%3Aaaid%3Aaem%3A2ea300c7-e414-4208-b7ee-f7dfb4aa29a8/original/as/qantas-disability-access-facilitation-plan.pdf#page=43) and [mobility guidance](https://www.qantas.com/en-au/travel-information/specific-needs-assistance/mobility) were checked on 13 December 2026. Static factual values only. E190 is excluded because the two sources differ. Only use this comparison when the Qantas Australian domestic table applies. Check QantasLink arrangements directly. Both aircraft use that one table.

No live notices, door geometry, weight or battery checks. No prediction of loading or airline approval. A known excess is reported even with another missing measurement. Zero margin means equality. Ask the [operator](https://www.qantas.com/en-au/travel-information/specific-needs-assistance/contact-us) about changes or uncertainties.

[Evidence, alternatives and two-minute demonstration script](story.md)

## Verification

Run `node --test limits.test.cjs` using Node 24. On 13 December 2026 all seven tests passed, covering the example, reverse change, equality, invalid inputs, partial conflicts, unsupported aircraft or carriers and unconfirmed applicability.

Headless Edge with Playwright on Windows passed the following checks from the local file.

- Change height to 84, clear it, then restore 100. Expect equality, confirmation needed and 16 cm over.
- Use Enter to switch flights and open Edit, then Escape to dismiss.
- At 360 px start a trip, compare B737 to Dash 8 with applicable rules confirmed, add another operator, check the draft and delete the added flight. Expect a cleared conflict, then unknown limits for the other operator and separate draft details.
- No horizontal page overflow at 320, 360, 768, 920, 921 and 1280 CSS pixels.
- A simulated clipboard captured the exact draft. Simulated denial triggered manual selection.

No physical mobile device, screen reader or traveller usability study was involved. Actual clipboard permissions vary by browser.

## AI use

OpenAI Codex and its parallel agents performed the main development, research, source checks, interface design, SVG drawing, logic, automated tests, documentation and demo scripting. OpenAI Image Generation supplied a concept reference. The displayed figures are rendered from calculated values. The project uses new code and no bundled third-party libraries.
