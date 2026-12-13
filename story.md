# SECOND GATE

## After the headlines

In 2019, ABC reported that a booking error left Monica McGhie in Canberra with a loan wheelchair she could not operate independently, and in 2026 Australian travel specialists described a chair height mismatch discovered after booking. SECOND GATE helps travellers recheck a booked connection when the aircraft changes and ask about another flight before leaving home.

## What the evidence supports

- [ABC News, 5 March 2019](https://www.abc.net.au/news/2019-03-05/qantas-made-this-disability-advocate-leave-her-wheelchair-behind/10867704) reported that McGhie’s chair could not pass through the Boeing 737 cargo door and followed on a Dash 8. Qantas said the chair dimensions had been entered incorrectly. The airline apologised and reimbursed her ticket.
- [Supported Travel Experiences and AccessibleOz, p. 12](https://www.infrastructure.gov.au/sites/default/files/documents/adscp-supported-travel-experiences-and-accessibleoz.pdf#page=12) described a September 2026 enquiry about a 103 cm chair and an 84 cm limit on a booked flight. This is an industry account submitted to Australia’s infrastructure department. Neither case establishes an aircraft swap.
- [Qantas Group’s submission to Australia’s aviation disability standards consultation, §2.6.c, p. 62](https://www.infrastructure.gov.au/sites/default/files/documents/adscp-qantas-group.pdf#page=62) explains why an aircraft substitution can invalidate prior approval. Dimensions, battery restrictions and securement can all change. [Section 2.1.d, p. 44](https://www.infrastructure.gov.au/sites/default/files/documents/adscp-qantas-group.pdf#page=44) identifies dimensions and battery type as common barriers at check-in. These are the operator’s observations. No rate of swap-related problems is given.
- [The Guardian, 27 January 2016](https://www.theguardian.com/society/2016/jan/27/ba-and-london-city-airport-irreparably-damaged-25000-wheelchair) reported that London City Airport linked loading difficulties to an aircraft change while British Airways had no record of one. The cause remains uncertain.
- [Australia’s curfew dispensation report 12/2024, p. 2](https://www.infrastructure.gov.au/sites/default/files/documents/tabling-report-12-2024.pdf#page=2) records an actual aircraft swap on Emirates EK413 from Sydney to Dubai on 16 August 2024, with eight wheelchair users on board. It does not say the aircraft type changed, that any chair was powered or that anyone had a loading problem. This international flight is outside the tool’s scope.
- [US Department of Transportation, 2022 proposal, p. 42](https://www.transportation.gov/sites/dot.gov/files/2022-08/Airline%20Ticket%20Refund%20NPRM%20-%202022-08-03.pdf#page=42) used a replacement aircraft unable to carry a powered wheelchair as a hypothetical example. The frequency of such events remains unknown.
- [Qantas Disability Access Facilitation Plan, September 2026, §7.7(a), pp. 43–44](https://www.qantas.com/adobe/assets/urn%3Aaaid%3Aaem%3A2ea300c7-e414-4208-b7ee-f7dfb4aa29a8/original/as/qantas-disability-access-facilitation-plan.pdf#page=43) supplies the dimensional limits for the calculation. Table 1 describes maximum equipment dimensions in transport configuration. These are distinct from physical door measurements.

## Where the tool fits

[Will It Fly](https://apps.apple.com/la/app/will-it-fly-wheelchair-fit/id6800038159?platform=watch) is the closest alternative we found. Its listing describes per-leg checks, dated sources, aircraft that meet the chair’s dimensions, offline access and a phone script. It also warns about day-of-travel aircraft swaps. [WheelAir](https://www.wheelair.org/fit/) checks airline policies and recommends checking each leg. [Flighty](https://flighty.com/help/flighty-notifications) alerts travellers to aircraft changes. [United](https://ir.united.com/static-files/e42cc1a0-2225-412f-8df5-b1ea17e6cc48#page=6) offers a wheelchair filter during booking.

[Qantas Group itself, §2.1.d](https://www.infrastructure.gov.au/sites/default/files/documents/adscp-qantas-group.pdf#page=44), describes a possible future service matching saved mobility aid details against aircraft capabilities after a substitution. A service connected to a booking could spare travellers the manual entry here. We reviewed public descriptions and cannot establish feature exclusivity or how much coverage this issue receives today.

SECOND GATE lets a traveller compare successive notices on one leg today. Each axis has two margins and a change description. The message carries those differences to the current operator. For a 90 × 100 × 110 cm chair, changing from a Dash 8 to a B737 clears a 5 cm width excess and introduces a 16 cm height excess. A single “over limit” label would stay the same. This detail changes the question the traveller asks.

For a further change, **New aircraft notice** takes the last aircraft as the new baseline. Recheck the current operator and the table’s applicability each time.

The [Qantas mobility guidance](https://www.qantas.com/en-au/travel-information/specific-needs-assistance/mobility) describes alternate flights where possible. The tool’s list of aircraft is a dimension check only. No route, seat, departure or loading arrangement is implied. [QantasLink](https://www.qantas.com/en-au/where-we-fly/qantaslink) lists the Dash 8 in its fleet. Check the actual operator and applicability of both sets of limits, especially if the carrier changes.

## How to test the benefit

One published table and manual input make the calculation reproducible within a day. A useful outcome would be identifying the affected connection early enough to ask for an alternative. Actual time saved, earlier resolution and fewer separations remain unmeasured.

The [comparison protocol](evaluation.md) uses two simulated three-leg trips. Participants switch between the official table and SECOND GATE. Record the affected flight, exact margins, unknown aircraft, mistaken approvals and time. No traveller results are claimed.

A separate [boundary check](boundaries.test.cjs) tested 57,024 synthetic cases across 36 ordered aircraft pairs. In 360 cases, one excess disappeared while another appeared. A binary “over limit” result would obscure the change. The grid deliberately tests around published maxima. These counts describe software tests only and cannot estimate passenger risk.

## Two-minute demonstration

The example and change notice are simulated. The video uses timed screen captures of the working site, with English captions and a synthetic voice.

### 00:00–00:08 · After the headlines

> A traveller reached Canberra without her wheelchair. She could not use the loan chair independently.

### 00:08–00:16 · The booking gap

> Qantas cited a booking error. Seven years later, travel specialists reported a different chair was too tall.

### 00:16–00:24 · Why recheck?

> Neither story proves a swap. But Qantas says changing planes can invalidate earlier equipment approval.

### 00:24–00:32 · Other tools

> Will It Fly already checks each leg. Second Gate asks what changed on the same booking.

### 00:32–00:40 · Simulated trip

> Here is a simulated trip. The chair travels seventy centimetres wide, a hundred high and a hundred and ten long.

### 00:40–00:48 · First flight

> The first flight to Sydney stays on the same aircraft. All three measurements are within the published limits.

### 00:48–00:56 · Second flight

> On the connection to Canberra, a Boeing seven thirty seven replaces a Dash Eight.

### 00:56–01:04 · Check the rules

> Check the current operator and confirm the table applies. If you are unsure, leave it unconfirmed.

### 01:04–01:12 · What changed?

> The new aircraft allows more width and length, but the height limit drops by forty six centimetres.

### 01:12–01:20 · New conflict

> Thirty centimetres to spare becomes sixteen over. That is the flight to ask about before leaving home.

### 01:20–01:28 · A second chair

> Now try a wider chair. Both aircraft have a problem. A simple yes or no would look unchanged.

### 01:28–01:36 · Two different problems

> The width problem has cleared. The height problem is new. The operator needs to know exactly what changed.

### 01:36–01:44 · Ask about alternatives

> These aircraft meet the listed dimensions. Only the airline knows which alternatives are available on this route.

### 01:44–01:52 · Prepare a message

> The draft carries both sets of limits and the exact differences. The traveller decides whether to send it.

### 01:52–02:00 · Before you leave

> Ask about another flight and recheck batteries, weight and handling. Only the operator can confirm carriage.
