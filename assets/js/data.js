/* =========================================================
   VisCote' Engineering Solutions – site content.
   Edit this file to change company details, services, projects
   and directors; every page updates from here.
   Project and director photos come from the company profile;
   a few background photos are free Unsplash images.
   ========================================================= */
const unsplash = (id, w = 1600) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`;
const local = (name) => `assets/img/${name}`;

const SITE = {
  name: "VisCote'",
  legalName: "VisCote' Engineering Solutions Limited",
  shortLegal: "VisCote' Engineering Solutions Ltd",
  slogan: "Engineering reimagined...",
  founded: "July 2023",
  tagline: "Specialist resin flooring, industrial concrete floors and screeds, waterproofing and protective coatings across East Africa.",
  phones: [
    { label: "+254 707 324 537", href: "+254707324537" },
    { label: "+254 705 360 851", href: "+254705360851" },
  ],
  email: "info@viscoteengineering.co.ke",
  office: ["Vision Plaza, Mombasa Road", "South B, Nairobi, Kenya"],
  postal: "P.O. Box 52683 – 00100, Nairobi",
  hours: "", // e.g. "Mon – Fri: 8:00am – 5:00pm". Left empty until VisCote confirms; the Contact page hides it when empty.
  countries: ["Kenya", "Uganda", "Tanzania", "Rwanda", "Somalia", "Ethiopia"],
  // To make forms send email directly, create a free access key at https://web3forms.com
  // (using the company email) and paste it here. Until then, forms open the visitor's
  // email app with the message already filled in.
  web3formsKey: "301c59d6-c730-4c2c-b127-aa61caba2ca5", // Web3Forms access key (public by design; sends only to the inbox it was created for)
  // Phone numbers on the site open WhatsApp with this message already typed in.
  whatsappText: "Hello VisCote' Engineering Solutions, I would like to enquire about your services.",
  linkedin: "https://www.linkedin.com/company/viscote-engineering-solutions-limited/",
  // Map uses a place search, so it pins the real building. Replace with an exact "Share > Embed" link from Google Maps if you prefer.
  mapEmbed: "https://maps.google.com/maps?q=Vision%20Plaza%2C%20Mombasa%20Road%2C%20Nairobi&z=16&output=embed",
  mapLink: "https://www.google.com/maps/search/?api=1&query=Vision%20Plaza%2C%20Mombasa%20Road%2C%20Nairobi",
};

/* Messages the floating info bar shows while each section is on screen (data-bar="key") */
const BAR_MESSAGES = {
  default: "Engineering reimagined...",
  services: "Resin floors, concrete & screeds, waterproofing & coatings",
  projects: "Trusted in hospitals, factories, labs & bridges",
  band: "Built to withstand time and environment",
  team: "The people behind VisCote'",
};

const HOME = {
  hero: {
    kicker: "VisCote' Engineering Solutions Limited",
    title: "Engineering reimagined...",
    lead: "Resin Flooring, Industrial Concrete Flooring & Special Screeds, Waterproofing And Protective Coatings for industry, institutions and infrastructure across East Africa.",
    sub: "From factory floors and laboratories to roof slabs, bridge decks and sports courts, we apply systems built to withstand time and environment.",
  },
  // "At a glance" section. Countries, services and projects are counted from the lists in this file.
  facts: {
    title: "VisCote' At A Glance",
    experience: ["18+", "Years of combined director experience", "Across complex construction, project management and construction chemicals."],
    projects: ["Featured projects", "Hospital, food and beverage, laboratory, showroom, marine and bridge deck work."],
    founded: ["2023", "Founded in Nairobi", "Established in July 2023, with our head office at Vision Plaza, Mombasa Road."],
  },
  // Hero background: Unsplash photo by Tommy Bond (unsplash.com/photos/SlpgFJWArNE, Unsplash License: free commercial use),
  // colour-graded to the brand blue with tools/grade_hero_stock.py. Wide for tablets/computers, tall for phones.
  heroImage: local("hero-hall.webp"),
  heroImageTall: local("hero-hall-tall.webp"),
  // Hero slideshow (switches every 5 s); free-licence photos, cut to 16:9 (and 3:4 for phones):
  //  2 Cementitious waterproofing (brush-applied): pexels.com/photo/26795776 (Pexels License), mirrored and blue-toned
  //  3 Industrial concrete flooring: unsplash.com/photos/NADTQRbS0s4 (Unsplash License)
  //  4 Paint works (roller): unsplash.com/photos/Cl-OpYWFFm0 (Unsplash License)
  heroSlides: [
    { label: "Resin flooring", wide: local("hero-hall.webp"), tall: local("hero-hall-tall.webp"), pos: "center 60%", tallPos: "center 70%" },
    { label: "Waterproofing", wide: local("hero-waterproofing-v2.webp"), tall: local("hero-waterproofing-v2-tall.webp"), pos: "70% center", tallPos: "center center" },
    { label: "Concrete flooring", wide: local("hero-concrete-v2.webp"), tall: local("hero-concrete-v2-tall.webp"), pos: "center 55%", tallPos: "center center" },
    { label: "Paint works", wide: local("hero-paint-v2.webp"), tall: local("hero-paint-v2-tall.webp"), pos: "70% center", tallPos: "center center" },
  ],
  eyebrow: "Engineering reimagined...",
  heroTitle: "Resin Flooring, Concrete Floors & Screeds, Waterproofing & Protective Coatings",
  heroText: "We deliver specialised construction chemical applications for industry, institutions and infrastructure across East Africa.",
  introTitle: "Welcome To VisCote' Engineering Solutions Limited",
  introText: "Founded in July 2023, VisCote' pushes the limits of engineering in the construction chemical industry. We follow international best practice, use robust field application techniques and keep investing in research and innovation, so every floor, membrane and coating we apply is built to last.",
  feature: {
    title: "Industrial & Resin Flooring Specialists",
    text: "From self-levelling epoxy in logistics hubs to antistatic floors in university laboratories and hygienic polyurethane in pharmaceutical plants, we install flooring systems engineered for durability, sanitation and heavy industrial traffic.",
    image: local("spiro-hq.webp"),
    slug: "resin-flooring",
  },
  stats: [
    { value: 6, suffix: "", label: "East African countries" },
    { value: 18, suffix: "+", label: "Years of combined director experience" },
    { value: 7, suffix: "+", label: "Flagship projects delivered" },
    { value: 2023, suffix: "", label: "Year founded, Nairobi" },
  ],
  band: {
    title: "Built To Withstand Time & Environment",
    text: "Our vision is to redefine expectations in the construction chemical field by delivering flawless specialised applications and building enduring trust with every stakeholder.",
    quote: "We approach every challenge with creative, high-performance solutions tailored to the modern construction landscape.",
    author: "VisCote' Engineering Solutions",
  },
};

const SERVICES = [
  {
    slug: "resin-flooring", title: "Resin & Cementitious Flooring", short: "Industrial Flooring Systems", band: "Resin Flooring", anatomyTitle: "resin floor",
    icon: "bi-grid-3x3-gap",
    summary: "Heavy-duty epoxy, polyurethane, antistatic and screed floors for industry, labs and showrooms.",
    image: local("service-resin-flooring.webp"), imageCaption: "Self-levelling resin being spread with a notched trowel over a prepared concrete floor",
    heading: "Cementitious & Resin Flooring Systems",
    intro: [
      "We install heavy-duty industrial flooring, self-levelling epoxies, antistatic coatings and specialised structural screeds, engineered for durability, sanitation and resistance to industrial traffic.",
      "Our systems serve factories, warehouses, pharmaceutical plants, laboratories, hospitals and corporate showrooms, where a floor has to perform every single day.",
    ],
    subTitle: "Floors Engineered For The Way You Work",
    subText: "Every installation starts with proper surface preparation and moisture assessment, followed by a resin system matched to the loads, chemicals and hygiene standards of your facility.",
    quote: "From antistatic laboratories to pharmaceutical production lines, we build floors to international standards.",
    benefitsTitle: "Flooring Systems We Install",
    benefitsIntro: "Specialist systems for demanding commercial and industrial environments:",
    benefits: [
      ["Self-levelling epoxy", "seamless, high-gloss floors for logistics hubs, manufacturing and showrooms."],
      ["Polyurethane (PU) flooring", "hygienic, chemical-resistant floors for food and pharmaceutical production."],
      ["Antistatic / ESD epoxy", "electrostatic-dissipative floors for laboratories and sensitive equipment."],
      ["Structural screeds", "cementitious and resin screeds that level and strengthen substrates."],
      ["Sports flooring", "durable, colourful courts and surfaces for community and national venues."],
    ],
    layers: [["Topcoat / seal", "finish"], ["Self-levelling body coat", "load-bearing"], ["Primer", "bond"], ["Prepared concrete substrate", "ground · repaired · tested"]],
    steps: [["Surface preparation", "Grinding, crack repair and moisture assessment so the system bonds to the concrete."], ["Primer", "Seals the substrate and anchors the layers above it."], ["Body coat", "Self-levelling resin builds a seamless, load-bearing surface."], ["Topcoat", "The finish layer: gloss, anti-slip, antistatic or chemical-resistant, as the space requires."]],
    projects: ["spiro-hq", "antistatic-lab", "pharma-pu"],
  },
  {
    slug: "concrete-flooring", title: "Industrial Concrete Flooring & Special Screeds", short: "Concrete & Screed Systems", band: "Concrete & Screeds", anatomyTitle: "concrete floor",
    icon: "bi-bricks",
    summary: "Power-floated industrial concrete floors and special screeds: a flat, dense, durable base for heavy traffic and for resin finishes.",
    image: local("service-concrete-flooring.webp"), imageCaption: "Ride-on power trowel finishing an industrial concrete floor",
    heading: "Industrial Concrete Flooring & Special Screeds",
    intro: [
      "We place and finish industrial concrete floors and lay special screeds for warehouses, factories, logistics hubs and commercial buildings.",
      "A flat, well-finished slab or screed carries heavy loads and forklift traffic, and gives resin and coating systems a sound base to bond to.",
    ],
    subTitle: "A Flat, Strong Base For Heavy Use",
    subText: "Every floor starts with a well-prepared base, careful levelling and proper curing. We match the concrete or screed to the loads, traffic and finish the space needs.",
    quote: "A good floor starts below the surface: the slab or screed is the base every finish depends on.",
    benefitsTitle: "Concrete & Screed Work We Do",
    benefitsIntro: "Floors and substrates for industrial and commercial spaces:",
    benefits: [
      ["Power-floated concrete floors", "dense, flat finishes for warehouses, factories and logistics hubs."],
      ["Levelling screeds", "bring uneven slabs to the right level before finishes go down."],
      ["Special screeds", "cementitious and polymer-modified screeds for demanding substrates."],
      ["Substrates for resin systems", "sound, flat bases ready for epoxy and polyurethane flooring."],
    ],
    layers: [["Cured, finished surface", "power-floated · sealed"], ["Concrete slab or screed", "placed · levelled"], ["Bond or separation layer", "as specified"], ["Prepared base", "compacted · cleaned"]],
    steps: [["Base preparation", "Check, clean and prepare the base or existing slab so the new floor sits right."], ["Placing & levelling", "Concrete or screed is placed and brought to the required level."], ["Power floating", "Ride-on and walk-behind trowels close and densify the surface."], ["Curing & protection", "Controlled curing so the floor gains strength without cracking or dusting."]],
    projects: [],
  },
  {
    slug: "waterproofing", title: "Waterproofing Systems", short: "Structural Protection", band: "Waterproofing", anatomyTitle: "waterproofing system",
    icon: "bi-droplet-half",
    summary: "Membranes and coatings for bridge decks, basements, roof slabs and chemical tanks.",
    image: local("service-waterproofing.webp"), imageCaption: "Liquid waterproofing membrane being rolled over a reinforcing fibreglass mesh",
    heading: "Waterproofing Systems For Every Structure",
    intro: [
      "We provide comprehensive structural protection, from heavy civil bridge decks to deep sub-surface basements, roof slabs and chemical retaining tanks.",
      "Each system is selected for the exposure it will face, whether that is coastal salinity, cyclical loading, ground water or aggressive chemicals.",
    ],
    subTitle: "Protection That Lasts",
    subText: "Water is the leading cause of structural deterioration. Our waterproofing protects reinforcement, finishes and the assets inside your building for the long term.",
    quote: "On the Dongo Kundu bridge deck, our systems guard vital marine infrastructure against coastal salinity and cyclical stress.",
    benefitsTitle: "Where We Waterproof",
    benefitsIntro: "Proven systems for civil, commercial and industrial structures:",
    benefits: [
      ["Bridge decks", "high-performance membranes for civil and marine infrastructure."],
      ["Basements", "protection for deep sub-surface structures against ground water."],
      ["Roof slabs", "durable membranes and coatings for flat concrete roofs."],
      ["Chemical & water tanks", "linings for retaining tanks and reservoirs."],
      ["Stadiums & public venues", "protective systems for terraces and large public areas."],
    ],
    layers: [["Protection layer / topcoat", "wear & UV"], ["Waterproofing membrane", "watertight barrier"], ["Primer", "bond"], ["Prepared structure", "deck · slab · wall · tank"]],
    steps: [["Inspection & preparation", "Survey the structure, repair defects and clean the surface for full adhesion."], ["Primer", "Prepares the substrate so the membrane bonds without gaps."], ["Membrane", "A continuous waterproofing layer selected for the exposure: salinity, ground water or chemicals."], ["Protection", "A wearing or protective coat that shields the membrane in service."]],
    projects: ["dongo-kundu"],
  },
  {
    slug: "paint-works", title: "Premium Paint Works", short: "Protective & Decorative Finishes", band: "Paint Works", anatomyTitle: "coating system",
    icon: "bi-paint-bucket",
    summary: "Commercial, structural, protective and decorative finishes built for long-term exposure.",
    image: local("service-paint-works.webp"), imageCaption: "Paint works: paint bucket and roller (illustration)",
    heading: "Premium Paint Works & Protective Coatings",
    intro: [
      "We apply high-grade commercial, structural, protective and aesthetic surface finishes using premium chemical formulations tailored for long-term environmental exposure.",
      "Our crews coat markets, institutions, commercial buildings and industrial structures, combining surface protection with a clean, professional appearance.",
    ],
    subTitle: "Finishes That Protect & Impress",
    subText: "The right coating extends the life of a structure and lowers maintenance costs. We specify and apply systems from leading manufacturers to suit each surface and environment.",
    quote: "For the Missionary Community of St. Paul the Apostle in Turkana, we coated and line-marked an outdoor sports court.",
    benefitsTitle: "Paint & Coating Services",
    benefitsIntro: "Surface protection and finishes for every type of project:",
    benefits: [
      ["Commercial finishes", "interior and exterior paint systems for business premises."],
      ["Structural coatings", "protective coatings for concrete and steel elements."],
      ["Protective systems", "coatings that resist weather, abrasion and chemicals."],
      ["Aesthetic finishes", "decorative paints that lift the look of any space."],
      ["Sports courts", "court surface coatings and line marking."],
      ["Public projects", "markets, institutions and community facilities."],
    ],
    layers: [["Finish coats", "colour & protection"], ["Undercoat", "build & opacity"], ["Primer / sealer", "adhesion"], ["Prepared surface", "cleaned · repaired"]],
    steps: [["Surface preparation", "Cleaning, repairs and making good so the coating system adheres properly."], ["Primer / sealer", "Stabilises the surface and improves adhesion."], ["Undercoat", "Builds film thickness and evens out the surface."], ["Finish coats", "Premium formulations for long-term environmental exposure."]],
    projects: ["turkana-court"],
  },
];

const PROJECT_FILTERS = [
  { key: "flooring", label: "Resin Flooring" },
  { key: "waterproofing", label: "Waterproofing" },
  { key: "sports", label: "Sports Courts" },
  { key: "paint", label: "Paint Works" },
];

const PROJECT_SECTORS = [
  { key: "infrastructure", title: "Infrastructure & Public Works", icon: "bi-signpost-split" },
  { key: "industrial", title: "Industrial & Pharmaceutical", icon: "bi-buildings" },
  { key: "institutional", title: "Commercial & Institutional", icon: "bi-mortarboard" },
];

const PROJECTS = [
  // stock: true = the photo is not of the job itself; the card shows "Illustrative photo".
  { id: "movit-uganda", sector: "industrial", demand: "Production floors need a finish that is even, clean and able to take daily traffic.", cat: "flooring", tag: "Resin Flooring", title: "Technical Finish (TF) Flooring – Movit Uganda", place: "Uganda", image: local("project-movit-uganda.webp"), stock: true,
    text: "A Technical Finish (TF) floor system applied across the facility's floors, giving a smooth, uniform and easily maintained working surface." },
  { id: "kenya-meat-commission", sector: "industrial", demand: "Meat processing floors face constant washing, organic residue and heavy movement.", cat: "flooring", tag: "Resin Flooring", title: "4mm CPU MF Flooring – Kenya Meat Commission", place: "Kenya", image: local("project-kenya-meat-commission.webp"),
    text: "A 4mm CPU MF (cementitious polyurethane) floor, trowelled and rolled by our team into a dense, continuous surface suited to demanding food-processing areas." },
  { id: "azam-sea-link", sector: "infrastructure", demand: "Ship decks meet salt water, sun and foot traffic every day at sea.", cat: "flooring", tag: "Deck Coating", title: "Deckshield LXP Deck Coating – Azam Sea Link One", place: "Tanzania", image: local("project-azam-sea-link.webp"), stock: true,
    text: "Deckshield LXP applied to the ship's deck as a continuous protective coating for an exposed marine environment." },
  { id: "diani-beach-hospital", sector: "institutional", demand: "Hospital floors must be hygienic, easy to clean and comfortable under steady foot traffic.", cat: "flooring", tag: "Resin Flooring", title: "Nitoflor SL2000 Flooring – Diani Beach Hospital", place: "Diani, Kenya", image: local("project-diani-beach-hospital.webp"), stock: true,
    text: "Nitoflor SL2000, a self-smoothing epoxy floor topping, laid as a seamless surface that leaves no joints for dirt to collect in." },
  { id: "aga-khan-mombasa", sector: "institutional", demand: "Operating theatres call for floors that can be cleaned thoroughly and often.", cat: "flooring", tag: "Resin Flooring", title: "Theatre Room Flooring – Aga Khan Hospital, Mombasa", place: "Mombasa, Kenya", image: local("project-aga-khan-mombasa.webp"),
    text: "Nitoflor SL2000 self-smoothing epoxy installed in the theatre rooms, creating a glossy, joint-free floor that supports strict cleaning routines." },
  { id: "united-millers", sector: "industrial", demand: "Milling facilities need tough floors that stay clean and clearly zoned.", cat: "flooring", tag: "Resin Flooring", title: "4mm PU Epoxy Flooring – United Millers", place: "Nakuru, Kenya", image: local("project-united-millers.webp"),
    text: "A 4mm PU epoxy floor finished in green with contrasting grey walkways, combining a hard-wearing surface with clear separation of work areas." },
  { id: "toyota-kenya-eldoret", sector: "institutional", demand: "A vehicle showroom floor must look immaculate while carrying cars and visitors.", cat: "flooring", tag: "Resin Flooring", title: "ExTech SL2000 Showroom Flooring – Toyota Kenya", place: "Eldoret, Kenya", image: local("project-toyota-kenya-eldoret.webp"), stock: true,
    text: "ExTech SL2000 applied to the showroom floor for a smooth, refined finish that complements the vehicles on display." },
  { id: "mtrh-laboratory", sector: "institutional", demand: "Laboratory floors must cope with spills, frequent cleaning and continuous use.", cat: "flooring", tag: "Resin Flooring", title: "Sikafloor-264 Laboratory Flooring – Moi Teaching & Referral Hospital", place: "Eldoret, Kenya", image: local("project-mtrh-laboratory.webp"), stock: true,
    text: "Sikafloor-264, a coloured two-part epoxy resin, applied to the laboratory floors for a seamless, hard-wearing and easily cleaned finish." },
  { id: "kenya-wine-agencies", sector: "industrial", demand: "Beverage production areas combine wet conditions, regular washing and heavy equipment.", cat: "flooring", tag: "Resin Flooring", title: "4mm PU Epoxy Flooring – Kenya Wine Agencies Limited", place: "Kenya", image: local("project-kenya-wine-agencies.webp"), stock: true,
    text: "A 4mm PU epoxy floor laid as a robust, continuous surface for the demands of beverage production." },
  { id: "dongo-kundu", sector: "infrastructure", demand: "Coastal salinity and constant traffic stress on a marine bridge deck.", cat: "waterproofing", tag: "Waterproofing Systems", title: "Bridge Deck Waterproofing – Dongo Kundu Bridge", place: "Mombasa, Kenya", image: local("bridge-deck.webp"),
    text: "A high-performance waterproofing system that seals the deck and protects its reinforcement." },
  { id: "antistatic-lab", sector: "institutional", demand: "Static-sensitive research equipment in university laboratories.", cat: "flooring", tag: "Resin Flooring", title: "Antistatic Epoxy – Dedan Kimathi University", place: "Nyeri, Kenya", image: local("antistatic-lab.webp"),
    text: "Electrostatic-dissipative (ESD) epoxy flooring that safely carries static charge away." },
  { id: "pharma-pu", sector: "industrial", demand: "Meeting international hygiene standards for pharmaceutical production.", cat: "flooring", tag: "Resin Flooring", title: "Polyurethane Flooring – Piston Pharma", place: "Kampala, Uganda", image: local("pharma-pu.webp"),
    text: "A seamless, chemical-resistant polyurethane floor that is easy to clean and sanitise." },
  { id: "turkana-court", sector: "institutional", demand: "An outdoor court exposed to Turkana's hot, dry climate.", cat: "sports", tag: "Sports Court Coating", title: "Sports Court Coating – Missionary Community Of St. Paul The Apostle", place: "Turkana, Kenya", image: local("turkana-court.webp"),
    text: "A durable court surface coating finished with precise line marking." },
  { id: "spiro-hq", sector: "institutional", demand: "A showroom floor that must look polished and stay rigid under heavy use.", cat: "flooring", tag: "Resin Flooring", title: "Self-Levelling Epoxy – SPIRO Headquarters", place: "Mombasa Road, Nairobi", image: local("spiro-hq.webp"),
    text: "A self-levelling epoxy floor with a high-gloss, hard-wearing finish." },
];

/* System Finder: "what needs protecting?" → the matching service, using only the applications
   the company profile lists. project: an example from PROJECTS (optional). */
const FINDER = [
  { key: "warehouse", label: "Warehouse or factory floor", icon: "bi-box-seam", service: "resin-flooring", system: "Self-levelling epoxy or structural screed" },
  { key: "lab", label: "Laboratory or electronics area", icon: "bi-cpu", service: "resin-flooring", system: "Antistatic / ESD epoxy flooring", project: "antistatic-lab" },
  { key: "pharma", label: "Pharmaceutical or food production", icon: "bi-capsule", service: "resin-flooring", system: "Hygienic, chemical-resistant polyurethane flooring", project: "pharma-pu" },
  { key: "showroom", label: "Showroom or office floor", icon: "bi-shop", service: "resin-flooring", system: "Polished self-levelling epoxy", project: "spiro-hq" },
  { key: "sports", label: "Sports court", icon: "bi-dribbble", service: "paint-works", system: "Court surface coating and line marking", project: "turkana-court" },
  { key: "roof", label: "Leaking roof slab", icon: "bi-cloud-rain", service: "waterproofing", system: "Roof slab waterproofing system" },
  { key: "basement", label: "Basement or below-ground structure", icon: "bi-layers", service: "waterproofing", system: "Sub-surface (basement) waterproofing" },
  { key: "tank", label: "Water or chemical tank", icon: "bi-droplet", service: "waterproofing", system: "Tank and retaining structure lining" },
  { key: "bridge", label: "Bridge deck or civil structure", icon: "bi-signpost-2", service: "waterproofing", system: "Bridge deck waterproofing system", project: "dongo-kundu" },
  { key: "walls", label: "Building walls, market or institution", icon: "bi-building", service: "paint-works", system: "Protective and decorative coating system" },
];

/* Map pins: coordinates from Wikipedia (Nairobi, Mombasa, Nyeri, Kampala).
   tools/make_map.py checks the same points fall inside the right country. label: name always shown on the map. */
const MAP_PINS = [
  { name: "Nairobi · Head office", note: "Vision Plaza, Mombasa Road", lat: -1.267, lon: 36.800, hq: true, label: true, dir: "right" },
  { name: "Mombasa", note: "Dongo Kundu bridge deck waterproofing", lat: -4.050, lon: 39.667, label: true, dir: "right" },
  { name: "Nyeri", note: "Antistatic epoxy, Dedan Kimathi University", lat: -0.417, lon: 36.950 },
  { name: "Kampala", note: "Polyurethane flooring, Piston Pharma", lat: 0.314, lon: 32.581, label: true, dir: "left" },
];

const DIRECTORS = [
  { name: "Eng. Erick Ngesa", role: "CEO & Managing Director",
    bio: "A civil engineer, Erick holds a Master's degree in Project Management from the University of Cape Town. With over 8 years of hands-on experience in complex construction and large-scale project management, he leads corporate strategy and engineering excellence at VisCote'." },
  { name: "Mr. Nicholas Omondi", role: "Operations Director",
    bio: "Nicholas leads logistics and cross-border delivery. With more than 10 years of specialised experience in the construction chemical industry, he has earned deep trust among clients and partners, and has expanded VisCote' operations into Tanzania, Uganda, Rwanda, Somalia and Ethiopia." },
];

const PARTNERS = ["Mapei", "Sika", "Crown Paints Kenya", "Saint-Gobain", "Bostik", "Muthokinju Paints & Cement", "DuraCoat", "Ministry of Sports, Culture & the Arts"];
