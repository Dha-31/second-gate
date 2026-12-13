# SECOND GATE

A power wheelchair traveller with a confirmed itinerary can receive a new aircraft assignment. Which connection needs a call, and what changed?

## Try it

Open **index.html** in a modern browser with JavaScript enabled. Keep gate.css, airports.js, route.js, limits.js and trip.js alongside it. No installation, network, credentials or server are required for the comparison. External references require internet access.

1. The page starts empty. Choose **Try an example** for a simulated Melbourne–Sydney–Canberra itinerary with a 70 × 100 × 110 cm chair in transport position. The first leg stays on an A330.
2. On the second leg the Dash 8 limits are 85 × 130 × 115 cm. The B737 limits are 100 × 84 × 125 cm. Subtract width, height and length respectively. Margins change from +15, +30, +5 to +30, −16, +15 cm. Reconfirm the second leg.
3. The result appears automatically. **Optional · Draft a question for the airline** opens a draft for review. Copying never sends it. If the browser blocks clipboard access, use the system Copy command on the selected text.
4. Choose **Back to my trip** to restore your own entries. Enter the three measurements and choose **Add flight**. Select departure and arrival countries and cities separately. Choose the airport matching your ticket if there are several. One listed airport is selected automatically. Only two Australian endpoints enable a domestic comparison. Confirm the applicable rules with the actual operator. Each new leg starts at the last arrival, which you can change. Use **Use the same aircraft** for an unchanged flight. Reloading clears entries. Avoid entering booking references or personal information.

   Where the built-in table does not apply, enter maximum transport dimensions supplied by the airline. This checks only the current flight. Editing the flight clears these limits. They are excluded from trip files and message drafts. Size alone cannot confirm carriage or boarding assistance.
5. Choose **New aircraft notice** to compare the next replacement against the most recent aircraft. Review the operator again. Saving replaces the previous comparison. Copy any draft you want to keep first.
6. Use **Save or open a trip** to keep the route, aircraft, operator and chair measurements for a later notice. Files are unencrypted and stay wherever you save them. Use a private device. **Open saved trip** restores your data without any rule confirmations. Choose Edit to recheck each leg. Older files with free-text routes may require you to choose the cities again. Files are optional and never uploaded by the site.

The offline directory uses [OurAirports](https://ourairports.com/data/) public-domain airport data retrieved on 13 December 2026. It includes 4,008 small, medium and large airports with scheduled service and three-letter IATA codes across 233 countries and territories. Cities use simplified municipality names and some metro groupings. Neither coverage nor route availability is guaranteed. An international selection does not add airline policy coverage.

## Limits and evidence

[Qantas §7.7, Table 1](https://www.qantas.com/adobe/assets/urn%3Aaaid%3Aaem%3A2ea300c7-e414-4208-b7ee-f7dfb4aa29a8/original/as/qantas-disability-access-facilitation-plan.pdf#page=43) and [mobility guidance](https://www.qantas.com/en-au/travel-information/specific-needs-assistance/mobility) were checked on 13 December 2026. Static factual values only. E190 is excluded because the two sources differ. Only use this comparison when the Qantas Australian domestic table applies. Check QantasLink arrangements directly. Both aircraft use that one table.

No live notices, door geometry, weight or battery checks. No prediction of loading or airline approval. A known excess is reported even with another missing measurement. Zero margin means equality. Ask the [operator](https://www.qantas.com/en-au/travel-information/specific-needs-assistance/contact-us) about changes or uncertainties.

[Evidence, alternatives and two-minute demonstration script](story.md)

## Verification

Run `node --test limits.test.cjs boundaries.test.cjs` using Node 24. On 13 December 2026 all 13 tests passed. The boundary test independently checks each axis and the candidate aircraft against direct inequalities for 57,024 synthetic comparisons. Each axis uses distinct values at and one centimetre either side of the six aircraft limits. In 360 cases a new excess coincided with a resolved one. No passenger frequency is implied.

Try a width of 90 cm with height 100 cm and length 110 cm. Width changes from −5 to +10 cm while height changes from +30 to −16 cm. The draft separates the two changes.

[Proposed user evaluation and blank records](evaluation.md) · [Project description](brief.md)

Headless Edge with Playwright on Windows passed the following checks from the local file.

- Change height to 84, clear it, then restore 100. Expect equality, confirmation needed and 16 cm over.
- Use Enter to switch flights and open Edit, then Escape to dismiss.
- At 360 px start a trip, compare Dash 8 to B737 with applicable rules confirmed, add another operator, check the draft and delete the added flight. Expect a new conflict, then unknown limits for the other operator and separate draft details.
- No horizontal page overflow at 320, 360, 390, 768, 920, 921 and 1280 CSS pixels.
- Cancel starting a new trip and verify the selected flight remains. Change a domestic flight to international and verify that the draft cites no table limits. Apply a further notice and check the previous aircraft becomes the new baseline. Check the browser accessibility tree for both aircraft names.
- A simulated clipboard captured the exact draft. Simulated denial triggered manual selection.

For optional end-to-end checks, run `node browser-check.cjs` with Microsoft Edge installed and playwright-core available to Node. This exercises both fictional three-leg tasks from the evaluation protocol with emulated touch, including file round trips and invalid input. The browser uses a simulated clipboard.

Three independent AI walkthroughs used the site with emulated touch, keyboard navigation and a helper scenario. The walkthroughs led to separate prompts for missing data and saved rules, a keyboard shortcut to add another flight from the results, and an option to draft a message on behalf of a traveller. These were software checks. No physical mobile device, screen reader or traveller usability study was involved. Actual clipboard permissions vary by browser.

## AI use

The original project concept, problem selection, core functionality, and overall product design were developed by me. OpenAI Codex and its parallel agents assisted with parts of the technical development, research, source verification, interface implementation, SVG drawing, logic implementation, automated testing, documentation, and demo scripting. OpenAI Image Generation provided a visual concept reference. The displayed figures are rendered from calculated values. The project uses newly written code and no bundled third-party libraries.

Codex also assisted in producing the demonstration video from real browser captures using Playwright and FFmpeg. Microsoft Zira provides synthetic English narration. The itinerary is fictional. No passenger interview, airline response, or sent message is depicted.
