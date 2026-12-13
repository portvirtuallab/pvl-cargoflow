/* PVL CargoFlow · English text. To translate, copy this file, change "en" and translate the values. */
window.CF_I18N = window.CF_I18N || {};
window.CF_I18N.en = {
  langName: "English",
  by: "By Escola Europea",
  module: "Haulier",
  nav: { home: "Overview", academy: "Academy", calculator: "Quote desk", fcl: "Full loads", docs: "Documents", simulator: "Load & run", missions: "Missions", erp: "Click & Cargo", trainer: "Trainers" },
  name: "Your name", team: "Team", mail: "Email", pin: "Course PIN",
  sess: { sign: "Sign in to your course", title: "Your session", hint: "Used on quotations, missions and reports. Stored only in this browser.", site: "Play Haulier website" },
  promo: { eyebrow: "New in v2", title: "A real quotation desk, connected to the classroom", lead: "Students quote several consignments at once, see why each one pays by metres, volume or weight, check that the shipment fits the trailer and send the request. It is saved in the course database and arrives by email, with the trainer in copy.", a: "Open the quote desk", b: "Visit the Play Haulier website", pts: ["Multi-consignment groupage", "Worksheet: you calculate", "Database + email", "Editable tariff for any centre"] }, route: "Route", equipment: "Equipment",
  copy: "Copy", copied: "Copied.", selected: "Text selected: press Ctrl+C to copy.",
  sample: "Sample data", minutes: "min", hours: "h",

  /* ---------------- home ---------------- */
  home: {
    eyebrow: "PVL.ONE · Haulier module",
    title1: "Run the traffic office of a", hl: "road freight", title2: "operator.",
    lead: "PVL CargoFlow puts your students in the traffic office of Play Haulier, the simulated road carrier of the PVL port community. They price groupage consignments, load the trailer, plan the trip within the driving-time rules, issue the CMR and invoice the customer. Then they record the same operation in the Click & Cargo ERP.",
    tag: "Included in Open Lab",
    start: "Start the Academy", open: "Open the simulator",
    pathEyebrow: "One operation, five steps", pathTitle: "From the quotation request to the invoice",
    path: [
      ["Learn", "Ten short units on groupage, equipment, CMR, driving time and invoicing."],
      ["Quote", "Price each consignment by gross, volumetric or loading-metre weight. Compare LTL and FTL."],
      ["Load", "Place consignments on a 13.6 m trailer, a mega trailer, a 40' container or a rigid truck."],
      ["Run", "Check axle loads and unloading order, plan the trip and get the ETA of every stop."],
      ["Invoice", "Issue sales invoices with the right VAT treatment and measure the trip margin."]
    ],
    insideEyebrow: "What is inside", insideTitle: "A complete road freight lab",
    inside: [
      ["Academy", "10 units, worked examples and 30 quick checks, from chargeable weight to VAT on transport services."],
      ["Quote desk", "Multi-consignment groupage quotation sent to the course database and emailed, a 12-step worksheet and the LTL vs FTL comparison."],
      ["Load & run", "Top and side view of the load, axle loads, driving-time planner, trip economics and invoices."],
      ["Missions", "Eight scored missions with a timer and a report for the trainer."],
      ["Click & Cargo workbook", "Eight activities that move the same operation into the ERP: offer, shipment, CMR, invoices, incidents."],
      ["For trainers", "Learning outcomes, session plans for a full term, assessment rubric and editable routes."]
    ],
    whoEyebrow: "Who it is for", whoTitle: "Built with teachers of the PVL network",
    who: [
      ["Vocational training", "Transport and Logistics, International Trade, Financial Management."],
      ["Universities and business schools", "Logistics, supply chain and international trade courses."],
      ["Companies and port communities", "Onboarding for traffic office and customer service teams."]
    ],
    figures: [["10", "units"], ["8", "missions"], ["5", "routes"], ["4", "vehicle types"]]
  },

  /* ---------------- academy ---------------- */
  acad: {
    eyebrow: "Academy", title: "Road freight, unit by unit",
    lead: "Each unit has the key ideas, a worked example, a quick check and the Click & Cargo activity that applies it. Complete the quick check to mark the unit as done.",
    progress: "{d} of {t} units completed", unit: "Unit {n}", example: "Worked example", check: "Quick check",
    erpLink: "Apply it in Click & Cargo", tryIt: "Try it in the simulator", prev: "Previous", next: "Next unit",
    right: "Correct.", wrong: "Not quite.",
    blocks: ["Foundations", "Pricing", "Loading", "Rules and documents", "Economics and finance"]
  },
  units: [
    { b: 0, t: "Road freight and groupage", lead: "Road transport moves about three quarters of inland freight in the EU. Groupage operators consolidate small consignments from many shippers into full trucks.",
      sec: [
        ["Three ways to sell a truck", "<p><strong>FTL (full truck load)</strong>: one shipper hires the whole vehicle and pays per trip. <strong>Part load</strong>: a large consignment shares the truck with one or two others, usually without passing through a warehouse. <strong>LTL or groupage</strong>: many small consignments are collected, consolidated at a hub or cross-dock and delivered along a corridor.</p>"],
        ["How a groupage network works", "<ul><li><strong>Collection</strong>: small vans or rigid trucks pick up consignments in the origin area.</li><li><strong>Consolidation</strong>: at the hub, consignments are checked, labelled and grouped by destination.</li><li><strong>Line haul</strong>: a semi-trailer runs the main leg, often overnight.</li><li><strong>Distribution</strong>: the receiving hub or the same truck delivers each consignment.</li></ul>"],
        ["Who does what at Play Haulier", "<p>The <strong>traffic office</strong> prices, plans and follows every trip. The <strong>warehouse</strong> receives, measures and loads the goods. The <strong>driver</strong> is responsible for the vehicle, the load securing and the CMR at each stop. <strong>Customer service</strong> handles quotations, incidents and invoices. In this lab your students act as the traffic office.</p>"]
      ],
      ex: ["A groupage line Irun – Paris", ["Six shippers each send 2–8 pallets to four French cities.", "None of them fills a truck: an FTL for each would cost six trips.", "Play Haulier consolidates them in one 13.6 m trailer and charges each shipper only for the space or weight it uses.", "The truck stops four times. The loading order must follow the delivery order in reverse."]],
      wid: null, erp: ["a1"],
      quiz: [
        ["In groupage, how is freight normally charged?", ["Per trip, whatever the load", "Per consignment, based on chargeable weight", "Per pallet, always at the same price"], 1, "Each consignment pays by its chargeable weight. The price per trip only applies to full truck loads."],
        ["What happens at a cross-dock?", ["Goods are stored for months", "Consignments are received, sorted by destination and reloaded quickly", "Trucks are repaired"], 1, "A cross-dock moves goods from inbound to outbound vehicles with little or no storage time."],
        ["Why does a haulier accept extra groupage cargo on a planned trip?", ["To fill spare capacity and raise revenue per km", "Because it removes the need for a CMR", "Because extra stops never cost anything"], 0, "The cost of the trip is almost fixed, so every extra consignment that fits adds revenue to the same kilometres."]
      ] },

    { b: 1, t: "Chargeable weight", lead: "Every groupage consignment is charged on the highest of three values: gross weight, volumetric weight and loading-metre weight.",
      sec: [
        ["Why not just weight?", "<p>A truck runs out of <strong>space</strong> long before it runs out of <strong>payload</strong> with light goods such as furniture or empty packaging. If only weight counted, bulky consignments would take a lot of the trailer and pay very little. Chargeable weight converts space into an equivalent weight.</p>"],
        ["The three measures", "<ul><li><strong>Gross weight</strong>: goods, packaging and pallets on the scale.</li><li><strong>Volumetric weight</strong> = m³ × conversion factor. In European road groupage 333 kg/m³ (1 m³ = 333 kg) is common.</li><li><strong>Loading-metre weight</strong> = LDM × factor. Factors between 1,500 and 1,850 kg per LDM are common; this lab uses 1,800.</li></ul><p>The tariff always applies to the <strong>highest</strong> value. Factors are part of the carrier's general conditions, so always check them in the rate sheet.</p>"]
      ],
      ex: ["Six pallets of upholstered furniture", ["6 euro pallets, 1.6 m high, 250 kg each.", "Gross weight: 6 × 250 = 1,500 kg.", "Volume: 6 × 0.96 m² × 1.6 m = 9.22 m³ → 9.22 × 333 = 3,069 kg.", "Loading metres: 6 × 0.4 = 2.4 LDM → 2.4 × 1,800 = 4,320 kg.", "Chargeable weight = 4,320 kg. Loading metres rule, because the pallets cannot be stacked."]],
      wid: "lab", erp: ["a1"],
      quiz: [
        ["A consignment of 1.6 m³ weighs 300 kg. With 333 kg/m³ and no LDM rule, what is its chargeable weight?", ["300 kg", "533 kg", "1.6 kg"], 1, "1.6 × 333 = 533 kg, which is higher than the 300 kg gross weight."],
        ["Which measure usually rules for mattresses or empty plastic crates?", ["Gross weight", "Volume or loading metres", "Number of pallets"], 1, "They take a lot of space for very little weight, so volume or loading metres set the price."],
        ["Where do the conversion factors come from?", ["They are fixed by EU law", "The carrier's rate sheet and general conditions", "The CMR convention"], 1, "Each carrier sets them in its conditions. 333 kg/m³ is common, but it is not a legal value."]
      ] },

    { b: 2, t: "Loading metres, pallets and equipment", lead: "A loading metre (LDM) is one metre of trailer floor across the full width. It is the unit carriers use to sell floor space.",
      sec: [
        ["Pallets and loading metres", "<p>The pricing convention divides the pallet area by 2.4 m, the internal width of a standard trailer.</p><ul><li><strong>Euro pallet</strong> 1.2 × 0.8 m = 0.96 m² → <strong>0.4 LDM</strong>.</li><li><strong>Industrial (ISO) pallet</strong> 1.2 × 1.0 m = 1.2 m² → <strong>0.5 LDM</strong>.</li></ul><p>If goods are <strong>stackable</strong> and two layers fit under the internal height, two pallets share one floor position. Stacking halves the floor space, but not the weight.</p>"],
        ["The Play Haulier fleet", "<div class=\"tbl-wrap\"><table><thead><tr><th>Equipment</th><th class=\"num\">Internal L × W × H</th><th class=\"num\">Euro / ISO pallets</th><th class=\"num\">Payload</th></tr></thead><tbody><tr><td>Tautliner (curtainsider)</td><td class=\"num\">13.6 × 2.48 × 2.65 m</td><td class=\"num\">33 / 26</td><td class=\"num\">≈ 24 t</td></tr><tr><td>Mega trailer</td><td class=\"num\">13.6 × 2.48 × 3.0 m</td><td class=\"num\">33 / 26</td><td class=\"num\">≈ 23.5 t</td></tr><tr><td>40' high cube on chassis</td><td class=\"num\">12.03 × 2.35 × 2.69 m</td><td class=\"num\">25 / 21</td><td class=\"num\">≈ 26.5 t (road limits apply)</td></tr><tr><td>Rigid truck 18 t</td><td class=\"num\">7.2 × 2.45 × 2.5 m</td><td class=\"num\">18 / 14</td><td class=\"num\">≈ 9.5 t</td></tr></tbody></table></div><p>A 40' container is narrower (2.35 m) and shorter (12.03 m) than a trailer, so it takes 21 ISO pallets instead of 26.</p>"],
        ["Space, weight and height", "<p>Always check three limits: <strong>floor positions</strong>, <strong>payload</strong> and <strong>internal height</strong>. A load can fit on the floor and still be too heavy, or fit by weight and be too tall to stack.</p>"]
      ],
      ex: ["Will 33 ISO pallets of 1.65 m fit in a 40' container?", ["A 40' high cube takes 21 ISO pallets on the floor.", "Two layers would need 2 × 1.65 = 3.30 m. The internal height is 2.69 m, so they cannot be stacked.", "Maximum: 21 pallets. The other 12 need a second unit.", "On a 13.6 m tautliner the same pallets give 26 positions: still not enough for 33."]],
      wid: "fit", erp: ["a3"],
      quiz: [
        ["Six non-stackable euro pallets occupy…", ["1.2 LDM", "2.4 LDM", "4.8 LDM"], 1, "6 × 0.4 = 2.4 loading metres."],
        ["The same six euro pallets, stackable and 1.0 m high, occupy…", ["1.2 LDM", "2.4 LDM", "0.6 LDM"], 0, "Two layers fit (2 × 1.0 m < 2.65 m), so 3 floor positions × 0.4 = 1.2 LDM."],
        ["How many 1.65 m ISO pallets fit in a 40' high cube container?", ["21", "26", "33"], 0, "21 floor positions, and they cannot be stacked because 2 × 1.65 m is more than 2.69 m."]
      ] },

    { b: 1, t: "Tariffs, FTL or LTL, and surcharges", lead: "Groupage tariffs give a price per 100 kg of chargeable weight, by destination and weight band. Full loads are priced per kilometre or per trip.",
      sec: [
        ["Reading a groupage rate sheet", "<ul><li>Chargeable weight is rounded <strong>up</strong> to the next 100 kg.</li><li>Heavier bands get a <strong>lower rate</strong> per 100 kg, because handling costs are spread over more kilos.</li><li>A <strong>minimum charge</strong> protects small consignments from being unprofitable (45 € in this lab).</li><li>A <strong>fuel surcharge</strong> (%) is added on top of the net freight and is updated with the price of diesel.</li></ul>"],
        ["LTL or FTL?", "<p>As a consignment grows, its groupage price grows almost in proportion. At some point it is cheaper to hire a full truck. Many carriers move large consignments (more than about 8–10 LDM or 10–12 t) to part-load or FTL pricing. The Haulier calculator shows both prices side by side.</p>"],
        ["Other charges you may find", "<p>Tail-lift delivery, appointment booking, waiting time beyond the free period (often 1–2 hours), ADR handling, Sunday or night deliveries and tolls passed on separately. They must appear in the quotation, or the customer can refuse them on the invoice.</p>"]
      ],
      ex: ["Freight for 1,240 kg chargeable", ["Round up: 1,240 kg → 13 × 100 kg.", "Band ≤ 2,500 kg, rate 9.20 €/100 kg → 13 × 9.20 = 119.60 €.", "Fuel surcharge 12 % → 119.60 × 1.12 = 133.95 €.", "Above the 45 € minimum, so the freight is 133.95 € before VAT."]],
      wid: null, erp: ["a1", "a2"],
      quiz: [
        ["Chargeable weight 1,240 kg, rate 9.20 €/100 kg, fuel surcharge 12 %. Freight?", ["114.08 €", "127.68 €", "133.95 €"], 2, "1,240 kg rounds up to 13 × 100 kg. 13 × 9.20 = 119.60 €. Plus 12 % = 133.95 €."],
        ["Why does the rate per 100 kg drop in heavier bands?", ["Handling and admin costs are spread over more kilos", "Heavy goods are always cheaper to move", "It is required by the CMR convention"], 0, "Each consignment has fixed handling costs; a bigger one spreads them over more kilos."],
        ["A customer sends 11 LDM to one destination. What should the traffic office check first?", ["Whether an FTL price is cheaper than the groupage tariff", "The colour of the pallets", "The vessel name"], 0, "Above roughly 8–10 LDM a full or part load is usually cheaper and simpler than groupage."]
      ] },

    { b: 2, t: "Load planning, securing and axle loads", lead: "How you place the cargo decides whether the truck unloads smoothly, stays legal on every axle and arrives without damage.",
      sec: [
        ["Loading order", "<p>Load in <strong>reverse delivery order</strong>: the last stop goes against the front wall, the first stop by the rear doors. Otherwise the driver has to unload and reload other customers' goods on the way, which costs time and causes damage.</p>"],
        ["Axle loads", "<p>Weight on a semi-trailer splits between the <strong>kingpin</strong> (carried by the tractor) and the <strong>trailer axle group</strong>. The further forward the load sits, the more weight goes to the tractor.</p><ul><li>Reference limits (Directive 96/53/EC): drive axle <strong>11.5 t</strong>, tri-axle group <strong>24 t</strong>, articulated vehicle <strong>40 t</strong> (44 t in several countries and in intermodal transport).</li><li>In international traffic the drive axle must carry at least <strong>25 %</strong> of the total weight.</li><li>Heavy, dense consignments go over or slightly in front of the axle group, never all at the front.</li></ul>"],
        ["Load securing", "<p>The European standard <strong>EN 12195-1</strong> calculates securing for forces of 0.8 g forward and 0.5 g backward and sideways. A curtainsider certified <strong>EN 12642 XL</strong> can take 50 % of the payload on the front wall, 40 % on the sides and 30 % on the rear, if the load is placed tight against them. Gaps must be filled or the load lashed. The curtain alone is not a securing device unless the body is certified for it.</p>"]
      ],
      ex: ["The drive axle is at 11.6 t", ["Route A → B → C. The heavy consignment for C is loaded first, against the front wall.", "That puts too much weight on the kingpin and the drive axle goes over 11.5 t.", "Option 1: move the heavy consignment back over the trailer axles, if the delivery order allows it.", "Option 2: swap it with a light, bulky consignment for the same stop."]],
      wid: null, erp: ["a3", "a5"],
      quiz: [
        ["Route A → B → C. Which consignment goes against the front wall?", ["The one for A", "The one for B", "The one for C"], 2, "C is unloaded last, so it is loaded first, at the front."],
        ["The drive axle is overloaded. What do you do?", ["Move heavy pallets towards the doors", "Move heavy pallets towards the front wall", "Add more cargo at the front"], 0, "Moving weight back shifts load from the kingpin to the trailer axles."],
        ["Under EN 12195-1, which forward force must the securing withstand?", ["0.2 g", "0.5 g", "0.8 g"], 2, "0.8 g forward, 0.5 g backward and sideways."]
      ] },

    { b: 3, t: "The CMR consignment note and eCMR", lead: "The CMR Convention governs the contract for the international carriage of goods by road. The consignment note is its proof.",
      sec: [
        ["When CMR applies", "<p>CMR applies to carriage for reward when the place of taking over and the place of delivery are in <strong>two different countries</strong>, at least one of them a contracting state (art. 1). National carriage follows national law, for example Ley 15/2009 in Spain.</p>"],
        ["The consignment note", "<p>It is made out in <strong>three originals</strong>: the first for the sender, the second travels with the goods to the consignee, and the third stays with the carrier. Key boxes: sender, consignee, place and date of taking over, place of delivery, documents attached, marks and number of packages, nature of the goods, gross weight, volume, carriage charges and instructions, carrier and successive carriers, and the carrier's <strong>reservations</strong>.</p>"],
        ["Liability and claims", "<ul><li>The carrier is liable for loss, damage and delay from taking over to delivery.</li><li>Compensation for loss or damage is limited to <strong>8.33 SDR per kg</strong> of gross weight missing (art. 23). Delay is limited to the carriage charges.</li><li>Reservations: apparent damage at delivery; non-apparent damage in writing within <strong>7 days</strong> (Sundays and public holidays excluded); delay within <strong>21 days</strong> (art. 30).</li><li>Legal actions expire after <strong>1 year</strong>, or 3 years in case of wilful misconduct (art. 32).</li></ul>"],
        ["eCMR", "<p>The 2008 Additional Protocol allows an electronic consignment note with the same legal value. The EU eFTI Regulation (EU) 2020/1056 requires authorities to accept freight information in electronic form. In PVL, the CMR data prepared here feed the eCMR activity in Click & Cargo.</p>"]
      ],
      ex: ["A pallet arrives with a crushed corner", ["The damage is visible, so the consignee writes a reservation on the CMR at delivery, signed by the driver.", "The 2nd original goes back to Play Haulier with the reservation.", "The claim is valued: 120 kg of goods lost at 8.33 SDR/kg is the maximum, unless a higher value was declared.", "Customer service opens an incident in BOMB / Quality and informs the shipper."]],
      wid: null, erp: ["a4", "a8"],
      quiz: [
        ["How many originals of a CMR note are made out?", ["One", "Three", "Five"], 1, "Sender, goods (consignee) and carrier each keep one original."],
        ["Damage that is not apparent at delivery must be reported…", ["Within 7 days, in writing", "Within 1 year", "Only at delivery"], 0, "Art. 30 CMR: 7 days for non-apparent damage, Sundays and public holidays excluded."],
        ["The CMR liability limit for loss or damage is…", ["8.33 SDR per kg of gross weight", "17 SDR per kg", "The full invoice value always"], 0, "Art. 23 CMR. A higher value can be declared on the note against an extra charge."]
      ] },

    { b: 3, t: "Driving time and trip planning", lead: "Regulation (EC) 561/2006 sets how long a driver may drive and how long they must rest. Every ETA you promise must respect it.",
      sec: [
        ["The main limits", "<ul><li><strong>Daily driving</strong>: 9 hours, extendable to 10 hours twice a week.</li><li><strong>Break</strong>: 45 minutes after 4.5 hours of driving (can be split into 15 + 30 minutes).</li><li><strong>Daily rest</strong>: 11 hours, reducible to 9 hours up to three times between weekly rests.</li><li><strong>Weekly driving</strong>: 56 hours, and no more than 90 hours in two consecutive weeks.</li><li><strong>Weekly rest</strong>: 45 hours, or a reduced rest of at least 24 hours with compensation.</li></ul><p>The tachograph records everything. Infringements fall on the driver and the company.</p>"],
        ["Planning a groupage trip", "<p>Trip time = loading + driving + breaks + rests + unloading at each stop. This lab uses an average speed of 70 km/h for trucks (they are limited to 90 km/h, and traffic and borders slow them down), 1 hour of loading and 45 minutes per delivery. The planner in <em>Load & run</em> inserts breaks and rests automatically.</p>"],
        ["Mobility Package", "<p>Since 2020 the vehicle must return to the operator's country every 8 weeks, drivers must be able to return home every 4 weeks, and regular weekly rests cannot be taken in the cab.</p>"]
      ],
      ex: ["Irun → Paris, 810 km", ["Loading: 1 h. Depart 08:00 → on the road at 09:00.", "4.5 h driving (315 km), break 45 min, 4.5 h driving (another 315 km). 9 h of daily driving reached.", "Daily rest 11 h, then the remaining 180 km (2.6 h).", "Add unloading at the stops on the way: the last delivery is the next morning, not the same evening."]],
      wid: "hours", erp: ["a5"],
      quiz: [
        ["After how much driving must the driver take a 45-minute break?", ["2 hours", "4.5 hours", "9 hours"], 1, "45 minutes after 4.5 hours of driving, or 15 + 30 minutes."],
        ["What is the normal daily driving limit?", ["8 hours", "9 hours", "12 hours"], 1, "9 hours, extendable to 10 hours twice a week."],
        ["The maximum driving in two consecutive weeks is…", ["56 hours", "90 hours", "112 hours"], 1, "90 hours in any two consecutive weeks, with 56 hours maximum in a single week."]
      ] },

    { b: 3, t: "Cabotage, dangerous goods and borders", lead: "International road freight in Europe has its own market rules. A traffic office must know them before accepting a load.",
      sec: [
        ["Cabotage", "<p>Cabotage is a national transport carried out by a foreign haulier. After an international delivery, a carrier may do up to <strong>3 cabotage operations in 7 days</strong> in the host country. After that, a cooling-off period of <strong>4 days</strong> applies before doing cabotage again in that country with the same vehicle. Drivers doing cabotage are posted workers and must be paid under the host country's rules.</p>"],
        ["Dangerous goods (ADR)", "<p>The ADR agreement governs dangerous goods by road: classification, packaging, labels, vehicle orange plates, driver training certificate and transport document. Small quantities can be partly exempt under ADR 1.1.3.6 (the 1,000-point rule). In groupage, incompatible classes must not be loaded together, and the carrier must know in advance: an ADR consignment is never accepted without its data.</p>"],
        ["Borders inside and outside the EU", "<p>Inside the EU single market there are no customs formalities, but the CMR, the delivery note and the commercial invoice still travel with the goods. Exports outside the EU need an export declaration (MRN), and the goods move under transit (T1) or TIR. The H1 simulator in PVL covers EU import declarations.</p>"]
      ],
      ex: ["A Spanish truck in France", ["It delivers in Paris (international carriage from Irun).", "It may now do up to 3 domestic French jobs within 7 days, for example Paris → Lille.", "Then it must leave France or wait: 4 days before new cabotage in France with that vehicle.", "Better option for the traffic office: find a return load from France to Spain."]],
      wid: null, erp: ["a8"],
      quiz: [
        ["After an international delivery, how many cabotage operations are allowed?", ["1 in 3 days", "3 in 7 days", "Unlimited"], 1, "Up to 3 operations within 7 days, then 4 days of cooling-off in that country."],
        ["What does ADR regulate?", ["Driving time", "Carriage of dangerous goods by road", "Axle weights"], 1, "ADR is the European agreement on the international carriage of dangerous goods by road."],
        ["A load from Irun to Paris needs…", ["An export declaration", "A CMR and the commercial documents, without customs formalities", "A TIR carnet"], 1, "Both countries are in the EU single market: no customs formalities, but CMR applies."]
      ] },

    { b: 4, t: "Trip economics", lead: "A good groupage trip is full, legal and profitable. The numbers tell you which offers to accept.",
      sec: [
        ["Cost structure of a truck", "<ul><li><strong>Fixed costs</strong> (per year): vehicle depreciation or lease, insurance, taxes, driver salary, overheads.</li><li><strong>Variable costs</strong> (per km): fuel (often 30–35 % of the total), tyres, maintenance, tolls.</li><li>Costs are usually expressed in <strong>€ per km</strong>. This lab uses 1.30 €/km for an articulated truck.</li></ul>"],
        ["Revenue and margin", "<p><strong>Revenue</strong> = the freight of every consignment on board. <strong>Trip cost</strong> = km to the furthest stop × €/km, plus a cost for each extra stop (35 € here). <strong>Margin</strong> = revenue − cost. <strong>Revenue per km</strong> helps compare trips.</p>"],
        ["Empty running", "<p>A truck that returns empty doubles its cost per paid kilometre. In groupage, the traffic office looks for <strong>return loads</strong> or plans triangular trips. Load boards and freight exchanges help fill those gaps.</p>"]
      ],
      ex: ["Is the trip worth it?", ["800 km at 1.30 €/km = 1,040 €. Two extra stops × 35 € = 70 €. Cost: 1,110 €.", "Revenue from six consignments: 1,900 €.", "Margin: 790 €, which is 41.6 % of revenue.", "Revenue per km: 1,900 / 800 = 2.38 €/km."]],
      wid: null, erp: ["a7"],
      quiz: [
        ["Trip of 800 km at 1.30 €/km plus 2 extra stops at 35 €. Revenue 1,900 €. Margin?", ["41.6 %", "45.3 %", "58.4 %"], 0, "Cost = 1,040 + 70 = 1,110 €. Margin = 790 €, which is 41.6 % of revenue."],
        ["Which is usually the largest variable cost of a truck?", ["Tyres", "Fuel", "Tolls"], 1, "Fuel is typically around a third of total cost."],
        ["An offer brings 4.8 t of steel coils on only 1 LDM. What is the main risk?", ["Running out of floor space", "Axle loads and payload", "A higher volumetric weight"], 1, "Dense cargo uses little floor but a lot of payload, and can overload an axle if badly placed."]
      ] },

    { b: 4, t: "Invoicing and finance", lead: "The operation ends when the customer pays. Invoicing correctly, with the right VAT and terms, is part of the traffic office's job.",
      sec: [
        ["Sales and supplier invoices", "<p>Play Haulier issues a <strong>sales invoice</strong> to whoever pays the freight. If part of the trip is subcontracted, it receives a <strong>supplier invoice</strong> from the subcontractor. Each invoice line comes from the quotation: freight, fuel surcharge and extras that were agreed in advance.</p>"],
        ["Who pays: Incoterms and freight terms", "<p>The Incoterm in the sales contract tells you who pays the main carriage. Under <strong>EXW or FCA</strong> the buyer usually pays, so the invoice goes to the consignee (freight collect). Under <strong>CPT, CIP, DAP, DPU or DDP</strong> the seller pays (freight prepaid).</p>"],
        ["VAT on road freight in the EU", "<ul><li>For services between businesses (B2B), the place of supply is where the <strong>customer</strong> is established (art. 44, Directive 2006/112/EC).</li><li>Customer in the same country as the carrier: invoice with <strong>local VAT</strong> (21 % in Spain, 20 % in France, 22 % in Italy).</li><li>Customer in another EU country: invoice <strong>without VAT</strong>, with the mention <em>reverse charge</em> and both VAT numbers. The customer accounts for the VAT.</li></ul>"],
        ["Payment terms and KPIs", "<p>The EU Late Payment Directive (2011/7/EU) sets 30 days by default between businesses, and up to 60 days if expressly agreed. Check national rules for transport. Useful indicators: margin per trip, revenue per km, <strong>DSO</strong> (days sales outstanding) and the share of trips with incidents.</p>"]
      ],
      ex: ["Invoice to a French consignee", ["Freight 119.60 € + fuel 12 % = 133.95 €.", "Incoterm FCA Irun: the French buyer pays the freight.", "B2B customer in another EU country: no Spanish VAT, mention reverse charge.", "Invoice total: 133.95 €, due in 30 days."]],
      wid: null, erp: ["a6", "a7"],
      quiz: [
        ["A Spanish carrier invoices a Spanish shipper for a trip Irun → Paris. VAT?", ["No VAT, reverse charge", "Spanish VAT, 21 %", "French VAT, 20 %"], 1, "B2B: place of supply is the customer's country. Customer in Spain → Spanish VAT."],
        ["The same trip is invoiced to the French consignee (FCA Irun). VAT?", ["No VAT, reverse charge", "Spanish VAT, 21 %", "French VAT charged by the Spanish carrier"], 0, "Customer established in another EU country: invoice without VAT with the reverse charge mention."],
        ["Under EXW or FCA, who usually pays the main carriage?", ["The seller", "The buyer", "The carrier"], 1, "With EXW and FCA the buyer organises and pays the main transport."]
      ] }
  ],

  /* ---------------- widgets ---------------- */
  lab: { title: "Chargeable weight explorer", hint: "Change the consignment and watch which measure sets the price." },
  fit: { title: "Will it fit?", hint: "Choose equipment and pallets. The calculator checks floor positions, height for stacking and payload.", fits: "Maximum: {n} pallets", reason: "{p} floor positions × {l} layer(s). Payload allows {w}.", layers: "layers" },
  hrs: { title: "Driving-time planner", hint: "Distance and speed give the driving time. Breaks and daily rests are added according to Regulation 561/2006.", km: "Distance km", speed: "Average speed km/h", total: "Total trip time", arrive: "Arrival" },

  /* ---------------- calculator ---------------- */
  calc: {
    eyebrow: "Haulier calculator", title: "Request a road freight quotation",
    lead: "Price one consignment as groupage (LTL) and as a full truck (FTL). The quotation states the requested loading date, the transit time and the ETA, so the customer can plan.",
    customer: "Customer", from: "Origin", to: "Destination", loadDate: "Requested loading date", goods: "Goods",
    ltl: "Groupage (LTL)", ftl: "Full truck (FTL)", rec: "Recommended", cheaper: "{m} is {d} € cheaper for this consignment.",
    netFreight: "Net freight", fuel: "Fuel surcharge", total: "Total before VAT", perKg: "€ per kg",
    chg: "Chargeable weight", band: "Band", rate: "Rate", tt: "Transit time", eta: "ETA", validity: "Valid until",
    quote: "Quotation", issue: "Issue date", ref: "Reference", dateWarn: "The requested loading date is before the issue date. Choose a later date.",
    letter: "Quotation letter", conditions: "Carriage under the CMR Convention and Play Haulier general conditions. Prices before VAT. Chargeable weight: higher of gross weight, m³ × {v} kg and LDM × {l} kg. Waiting time beyond 2 hours and extra services are charged separately.",
    addSim: "Load it in the simulator", added: "Added to the simulator."
  },

  /* ---------------- simulator ---------------- */
  sim: {
    eyebrow: "Load & run", title: "Plan, load and run the trip",
    free: "Free practice", freeHint: "Load, reorder and price the trip. Open Missions for scored exercises.",
    verdict: { eyebrow: "On the trailer right now", lead: "You sold this. Three questions decide whether you can actually run it, and the trailer answers all three.", fromQuote: "These are the consignments you just quoted. Now find out whether you can carry them.", fitQ: "Does it fit?", axleQ: "Is it legal on the axles?", payQ: "Does the trip pay?", fitOk: "It fits", fitNo: "It does not fit", axleOk: "Within every limit", axleNo: "Over a limit", payOk: "It pays", payNo: "It loses money", na: "Nothing loaded", blocked: "{n} consignment(s) sit behind a later delivery: the driver has to unload them to reach the goods in front.", empty: "The trailer is empty. Add a consignment below, take one from the load board, or", goQuote: "quote a shipment and bring it across." },
    tabs: { plan: "Load plan", trip: "Trip and ETA", money: "Economics", invoices: "Invoices", docs: "CMR data" },
    h1: "Consignments on board", h1hint: "Table order is loading order: the first row sits against the front wall, the last one by the doors. Drag rows or use ▲▼.",
    thClient: "Shipper / destination", thPal: "Pallets", thGross: "Gross kg", thChg: "Chargeable kg", thRule: "Rule", thPrice: "Freight €",
    fCli: "Shipper", fDest: "Destination", fType: "Pallet type", fN: "No. of pallets", fH: "Height m", fKg: "kg per pallet", fStack: "Stackable", fGoods: "Goods", fAdd: "Add consignment", newCli: "New consignment",
    eur: "Euro pallet 1.2 × 0.8", ind: "ISO pallet 1.2 × 1.0",
    h2: "Load board", h2hint: "Last-minute offers on the same route. They fill the truck, but they also load the axles.", accept: "Accept and load", noOffers: "No offers left.",
    h3: "Load plan", h3hint: "Top and side view. The number on each block is its unloading stop.",
    front: "FRONT", doors: "DOORS", kingpin: "KINGPIN", axles: "AXLES", cg: "LOAD CG", top: "TOP VIEW", side: "SIDE VIEW", stackedTone: "Darker tone = double-stacked",
    kFloor: "Floor used", kGross: "Payload", kGvw: "Gross weight", kStops: "Stops",
    aOver: "The load needs {u} m of floor and the {e} has {L} m: {x} m too many.",
    aPay: "Payload exceeded: {w} kg on board, the {e} takes {p} kg.",
    aBlock: "{a} ({sa}) sits in front of {b} ({sb}): it would have to be unloaded and reloaded on the way.", aMore: "And {n} more unloading-order conflicts.",
    aAxle: "{ax} overloaded: {v} kg (limit {l} kg). Move weight towards the {dir}.", dirFront: "front", dirDoors: "doors",
    aDrive: "The drive axle carries only {p} % of total weight; international traffic requires at least 25 %.",
    aGvw: "Gross weight {v} kg is above the {l} kg limit.",
    aStack: "{c}: {h} m pallets cannot be double-stacked in this equipment (internal height {ih} m).", aOk: "Load OK: it fits, unloads in order and every axle is within limits.",
    stacked: "stacked", noStack: "too tall to stack", empty: "No consignments. Add one below or accept an offer from the load board.",
    h4: "Axle loads", h4hint: "Simplified teaching model. Payload splits between the two supports according to its centre of gravity.",
    steer: "Steer axle", drive: "Drive axle", grp: "Trailer axle group", rigidFront: "Front axle", rigidRear: "Rear (drive) axle", gvw: "Gross vehicle weight",
    h5: "Trip economics", revStop: "Freight {s}", rev: "Trip revenue", trac: "Traction {o} → {d} ({k} km × {r} €)", stopsC: "Extra stops ({n} × {c} €)", margin: "Trip margin", perKm: "Revenue per km",
    hParams: "Pricing settings", pVol: "kg per m³", pLdm: "kg per LDM", pKm: "Cost €/km", pFuel: "Fuel surcharge %", pGvw: "Max. gross weight",
    ratesSum: "Edit route and rates", ratesHint: "Adapt stops, distances (km from origin) and €/100 kg rates by weight band to your market. Stops must be in route order.", rStop: "Stop",
    trip: { title: "Trip planner", hint: "Departure, average speed and stops give the ETA of every delivery. Breaks and daily rests follow Regulation 561/2006.", dep: "Departure", speed: "Average speed km/h", load: "Loading", drive: "Driving", brk: "Break 45 min", rest: "Daily rest 11 h", unload: "Unloading", arrive: "Arrival", total: "Total trip time", drv: "Driving time" },
    inv: { title: "Sales invoices", hint: "One invoice per consignment. Choose who pays the freight: the VAT treatment follows the customer's country.", payer: "Payer", sender: "Sender (prepaid)", consignee: "Consignee (collect)", net: "Net freight", fuel: "Fuel surcharge", base: "Taxable base", vat: "VAT", rc: "Reverse charge", total: "Total", due: "Due date", terms: "Payment terms (days)", sum: "Total invoiced", sumNet: "Net (before VAT)", sumVat: "VAT charged", rcNote: "No VAT: reverse charge, art. 196 Directive 2006/112/EC.", no: "Invoice" },
    hSheet: "CMR and ERP data sheet", hSheetHint: "Everything you need for the CMR boxes and for the Land and Documents modules in Click & Cargo.",
    reset: "Reset load",
    basis: { peso: "Weight", vol: "Volume", ldm: "Metres" }
  },
  fleet: {
    tautliner: ["Tautliner 13.6 m", "Curtainsider semi-trailer, side and rear loading. The standard groupage vehicle."],
    mega: ["Mega trailer 13.6 m", "3.0 m internal height for light, bulky goods that can be stacked."],
    cont40: ["40' high cube container", "Container on a chassis: narrower and shorter than a trailer. Used for import and export via the port."],
    rigid: ["Rigid truck 18 t", "Two-axle truck for collection and urban distribution."]
  },
  goods: [
    ["Bottled wine, cartons on pallets", "Cartons"], ["Spare parts in cardboard boxes", "Boxes"], ["Canned food, cartons", "Cartons"],
    ["Printing paper, wrapped reams", "Pallets"], ["Upholstered furniture, wrapped", "Pieces"], ["Electronic components, cartons", "Cartons"],
    ["Household appliances, boxed", "Boxes"], ["Steel coils on skids", "Coils"], ["Fine clothing, garments in cartons", "Cartons"]
  ],
  sheet: { title: "PVL CARGOFLOW · CMR / ERP DATA SHEET", carrier: "Carrier", route: "Route", veh: "Vehicle", sender: "Sender", consignee: "Consignee", taking: "Place of taking over", delivery: "Place of delivery", marks: "Packages", nature: "Nature of goods", gross: "Gross weight", volume: "Volume", chg: "Chargeable weight", freight: "Carriage charges", pos: "Position on trailer", eta: "ETA", total: "Totals", axles: "Axles" },

  /* ---------------- missions ---------------- */
  mis: {
    eyebrow: "Missions", title: "Scored missions",
    lead: "Each mission resets the load, starts a timer and ends with a report you can send to your trainer. Missions marked with a calculator are answered with numbers.",
    start: "Start mission", restart: "Restart", finish: "Finish and get report", quit: "Leave mission", best: "Best: {s} pts", noBest: "Not played yet",
    points: "points", lvl: { 1: "Basic", 2: "Intermediate", 3: "Advanced" },
    ask: "Your answer", check: "Check", ok: "Correct.", no: "Not yet. Check your calculation.",
    report: "Mission report", reportHint: "Copy this report and send it to your trainer.",
    rName: "Student", rTeam: "Team / PIN", rRoute: "Route", rMission: "Mission", rScore: "Score", rTime: "Time", rDate: "Date", rDone: "done", rNot: "not done",
    list: {
      order: { t: "Unload without reshuffling", d: "The truck was loaded in a hurry. Reorder the consignments so every stop can be unloaded without moving the others.", o: { blocked: "No unloading-order conflicts" } },
      axle: { t: "Save the drive axle", d: "The drive axle is over its limit. Fix the loading order and keep every axle legal.", o: { blocked: "No unloading-order conflicts", axles: "Every axle within limits, drive axle ≥ 25 %" } },
      price: { t: "Price check", d: "Before loading, the traffic office needs the chargeable weight of three consignments. Calculate them yourself.", o: { q0: "Consignment A correct", q1: "Consignment B correct", q2: "Consignment C correct" } },
      fit: { t: "Container or trailer?", d: "A shipper wants to send ISO pallets 1.2 × 1.0 × 1.65 m, 450 kg each, not stackable. How many fit in each unit?", o: { q0: "40' high cube container", q1: "Tautliner 13.6 m", q2: "Euro pallets 1.2 m high, 300 kg, stackable, in a mega trailer" } },
      fill: { t: "Full and legal", d: "Use the load board to fill the trailer. It must fit, unload in order and stay legal.", o: { offer: "Accept at least one offer", fill: "Use at least 12.4 m of floor", blocked: "No unloading-order conflicts", axles: "Every axle within limits" } },
      eta: { t: "Promise a real ETA", d: "The customer at the last stop asks when the goods will arrive. Use the rules: 70 km/h, 1 h loading, 45 min per delivery, 45 min break after 4.5 h driving, 11 h rest after 9 h driving.", o: { q0: "Hours from departure to arrival at the last stop", q1: "Hours of driving in total" } },
      invoice: { t: "Invoice it right", d: "Invoice consignment A (first row of the sample load). Fuel surcharge 12 %. Payment by the sender in the origin country first, then by the consignee.", o: { q0: "Total invoice, paid by the sender (€)", q1: "Total invoice, paid by the consignee (€)" } },
      margin: { t: "Best trip of the week", d: "Your manager wants at least 40 % margin on this trip, with a legal load.", o: { margin: "Trip margin ≥ 40 %", fits: "Everything fits and payload is legal", blocked: "No unloading-order conflicts", axles: "Every axle within limits" } }
    },
    qLabels: { A: "Consignment A", B: "Consignment B", C: "Consignment C" }
  },

  /* ---------------- Click & Cargo ---------------- */
  erp: {
    eyebrow: "Click & Cargo workbook", title: "Do it again in the ERP",
    lead: "CargoFlow is where students think and calculate. Click & Cargo is where a forwarder records the operation. These activities take the same trip into the ERP, module by module, using the data sheet from the simulator.",
    note: "CargoFlow does not connect to Click & Cargo. Each activity tells you which ERP module to use, which data to bring from CargoFlow and what to hand in. Module names follow the PVL Glossary & ERP guide; screens may vary between ERP versions.",
    module: "ERP module", unit: "Unit", steps: "Steps", data: "Data from CargoFlow", deliver: "Deliverable", copyData: "Copy data",
    acts: {
      a1: { m: "Commercial", t: "Create the commercial offer", s: ["Open a new commercial offer, transport mode Road, flow Export.", "Enter the customer and the route from the quotation.", "Add the freight line using the chargeable weight and the rate of its band.", "Add the fuel surcharge as a percentage line.", "Save the offer in Draft status and send it to the customer by email."], d: "Offer PDF sent from the team mailbox.", k: "quote" },
      a2: { m: "Master Tables", t: "Register customers and the subcontracted haulier", s: ["Check that the shipper and the consignee exist as customers; create them if needed with address and VAT number.", "Create the subcontracted haulier as a supplier.", "Record the road tariff (rate per 100 kg by band) if your delegation uses tariff tables."], d: "Screenshot of the customer and supplier records.", k: "parties" },
      a3: { m: "Land", t: "Open the road shipment from the offer", s: ["Create the shipment from the accepted offer (Create from Offer).", "In Goods Summarized, enter packages, gross weight, volume and loading metres.", "Assign the equipment chosen in CargoFlow (tautliner, mega, container or rigid).", "Link the shipment to the group of consignments travelling on the same trip."], d: "Shipment number and goods summary.", k: "goods" },
      a4: { m: "Documents", t: "Issue the CMR / eCMR", s: ["From the shipment, generate the consignment note.", "Check the boxes: sender, consignee, places and dates of taking over and delivery, packages, nature of goods, gross weight, volume, carrier.", "Add documents attached (commercial invoice, packing list, delivery note).", "Preview the PDF and send it to the driver and the consignee."], d: "CMR or eCMR PDF for each consignment.", k: "cmr" },
      a5: { m: "Land · Trip data", t: "Record the trip: vehicle, driver and ETA", s: ["Change trip data: tractor and trailer plates, driver name.", "Enter the ETD and the ETA of each stop calculated with the planner in CargoFlow.", "Send a pre-alert email to each consignee with the ETA."], d: "Pre-alert emails with ETA.", k: "trip" },
      a6: { m: "Invoicing", t: "Issue sales and supplier invoices", s: ["Create one sales invoice per consignment from the shipment valuation.", "Choose the customer who pays (sender or consignee) and apply the VAT treatment from CargoFlow.", "Record the supplier invoice of the subcontracted haulier for the traction cost.", "Check due dates against the payment terms."], d: "Sales invoices and supplier invoice.", k: "invoices" },
      a7: { m: "Accounting · Valuation", t: "Check the trip margin", s: ["Open the valuation of the shipment group.", "Compare revenue and cost with the trip economics in CargoFlow.", "Explain any difference (extras not invoiced, waiting time, credit notes)."], d: "Short margin report (half a page).", k: "money" },
      a8: { m: "BOMB · Quality", t: "Handle an incident", s: ["Your trainer assigns one incident from the deck below, or BOMB raises one.", "Record it in Quality with date, type and description.", "Decide the action and the documents needed (reservations on the CMR, photos, claim letter).", "Inform the customer by email and close the incident with the solution."], d: "Incident record and customer email.", k: "incident" }
    },
    deckTitle: "Incident deck", deckLead: "Real situations of a road groupage operation. Use them with activity 8 or as class discussion.",
    deck: [
      ["Damaged pallet at delivery", "The consignee in stop 2 finds a crushed carton. What goes on the CMR, and who claims to whom?"],
      ["Delivery refused", "The consignee refuses the goods: it ordered something else. Who decides what to do with the goods, and who pays the return?"],
      ["Waiting time", "The truck waits 3.5 hours to unload at a warehouse. The quotation included 2 free hours. What can be invoiced?"],
      ["ETA missed", "Traffic at the border delays the truck 4 hours. The driver cannot reach the last stop before reaching the daily driving limit. What do you tell the customer?"],
      ["Undeclared dangerous goods", "At loading, the warehouse sees ADR labels on a carton declared as \"spare parts\". What do you do?"],
      ["Overweight at weighbridge", "Police weigh the truck: the drive axle is at 12.1 t. Who is responsible and how do you fix it on the spot?"]
    ]
  },

  /* ---------------- trainer ---------------- */
  trainer: {
    eyebrow: "For trainers", title: "Teach road freight with PVL",
    lead: "CargoFlow works in any centre: pick a route or build your own, teach with the Academy, practise in the simulator, assess with missions and close the loop in Click & Cargo.",
    outcomes: "Learning outcomes", out: [
      "Explain the difference between FTL, part load and groupage, and how groupage freight is charged.",
      "Calculate gross, volumetric and loading-metre weight and determine the chargeable weight.",
      "Choose suitable equipment and check floor positions, stacking height and payload.",
      "Price a consignment with banded rates, minimum charge and fuel surcharge, and compare LTL with FTL.",
      "Plan a loading sequence that respects unloading order, legal axle loads and load securing.",
      "Plan a trip within the driving-time rules and promise a realistic ETA.",
      "Apply the CMR Convention: consignment note, reservations and carrier liability.",
      "Issue invoices with the correct VAT treatment and evaluate the margin of a trip.",
      "Record a road groupage operation in an ERP from offer to invoice."],
    plans: "Session plans", plan90: "One session · 90 minutes", planTerm: "A full term · 8 sessions of 2 hours",
    p90: [["0–15", "Units 1–3 in pairs. Use the chargeable-weight explorer."], ["15–30", "Haulier calculator: each pair quotes one consignment, LTL and FTL."], ["30–50", "Missions: Unload without reshuffling and Save the drive axle."], ["50–75", "Missions: Price check and Full and legal."], ["75–90", "Debrief with the mission reports."]],
    pTerm: [["1", "Units 1–2. Calculator: first quotations."], ["2", "Units 3–4. Mission Container or trailer? Click & Cargo activity 1 (offer)."], ["3", "Unit 5. Simulator: load plan and axles. Missions Unload without reshuffling and Save the drive axle."], ["4", "Unit 6. CMR data sheet. Click & Cargo activities 2–4 (parties, shipment, CMR)."], ["5", "Units 7–8. Trip planner. Mission Promise a real ETA. Click & Cargo activity 5."], ["6", "Unit 9. Missions Full and legal and Best trip of the week."], ["7", "Unit 10, with the Financial Management team. Mission Invoice it right. Click & Cargo activities 6–7."], ["8", "Incident deck and activity 8. Final assessment with the rubric."]],
    rubric: "Assessment rubric", rubricHead: ["Criterion", "Developing", "Competent", "Excellent"],
    rub: [
      ["Pricing", "Uses gross weight only", "Applies chargeable weight and the right band", "Compares LTL and FTL and justifies the choice"],
      ["Loading", "Load fits but blocks deliveries", "Correct order and legal axles", "Also optimises fill rate and margin"],
      ["Trip planning", "ETA ignores driving rules", "ETA respects breaks and rests", "Plans alternatives when an ETA cannot be met"],
      ["Documents", "CMR incomplete", "CMR complete and consistent with the shipment", "Handles reservations and claims correctly"],
      ["Finance", "Wrong VAT treatment", "Correct invoices and due dates", "Explains margin deviations with data"]],
    adapt: "Adapt it to your centre", adaptList: [
      "In <em>Load & run</em>, open <strong>Edit route and rates</strong> to change stops, kilometres and rates for your market.",
      "Use the buttons below to export the current route as JSON, share it with other trainers, or import one.",
      "To make a route permanent for everyone, add it to <code>assets/data.js</code> in the repository.",
      "Students type their name and team/PIN at the top; it appears in every mission report."],
    share: "Share a route", exportBtn: "Copy route as JSON", importBtn: "Import route", importHint: "Paste a route exported from CargoFlow, or choose a .json file.", importOk: "Route imported and selected.", importErr: "That JSON is not a valid CargoFlow route: {e}",
    model: "Model assumptions", modelList: [
      "Pricing LDM = pallet area ÷ 2.4 m. Physical floor use depends on the equipment (positions per pallet type).",
      "Stacking: two layers when 2 × pallet height ≤ internal height of the equipment.",
      "Axle loads: two-support beam. On semi-trailers 80 % of the kingpin load goes to the drive axle. Tare weights are typical values.",
      "Trip cost = km to the furthest stop × €/km + 35 € per extra stop. No empty return, tolls or waiting time.",
      "Trip planner: constant average speed, 1 h loading, 45 min per delivery, 45 min break every 4.5 h driving, 11 h rest after 9 h driving."],
    glossT: "Glossary", gloss: [
      ["Groupage / LTL", "Grupaje / carga fraccionada"], ["FTL (full truck load)", "Carga completa"], ["Part load", "Carga parcial"], ["Chargeable weight", "Peso tasable"],
      ["Volumetric weight", "Peso volumétrico"], ["Loading metre (LDM)", "Metro lineal"], ["Stackable", "Remontable"], ["Curtainsider / tautliner", "Lona / tautliner"],
      ["Kingpin", "Pivote / quinta rueda"], ["Axle group", "Grupo de ejes"], ["Drive axle", "Eje motor"], ["Fuel surcharge", "Recargo por gasóleo"],
      ["Load board", "Bolsa de cargas"], ["Consignment note (CMR)", "Carta de porte (CMR)"], ["Reservation", "Reserva"], ["Cabotage", "Cabotaje"],
      ["Daily rest", "Descanso diario"], ["Reverse charge", "Inversión del sujeto pasivo"], ["Freight prepaid / collect", "Porte pagado / debido"], ["Proof of delivery (POD)", "Prueba de entrega"]]
  },

  footer: "PVL CargoFlow · Haulier module of Port Virtual Lab. Play Haulier is a simulated company that exists only in the PVL virtual port community. Rates, distances, tare weights and shippers are sample classroom data; legal figures follow EU rules in force in 2026 and must be checked against national law before real use.",
  legal: "© Escola Europea – Intermodal Transport. Port Virtual Lab® is a trademark of The Escola Europea de Short Sea Shipping AEIE. Licensed under CC BY-NC-ND 4.0."
};
