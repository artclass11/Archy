import { parseArchitecturalGeometry } from "./opensourceArch";
import type { PlanRequest } from "../src/types/architecture";

export interface DailyArchitecturalConcept {
  slug: string;
  englishTitle: string;
  marathiTitle: string;
  marathiLocationTag: string;
  marathiSummary: string;
  marathiDetailStory: string;
  request: PlanRequest;
}

export interface MarathiSocialPack {
  projectId: string;
  dateIso: string;
  marathiTitle: string;
  marathiPostCaption: string;
  marathiCarouselCaption: string;
  marathiReelCaption: string;
  marathiDetailStory: string;
  slideAltTexts: [string, string, string, string];
  svgPlates: [string, string, string, string];
}

export const DAILY_CONCEPT_CATALOG: DailyArchitecturalConcept[] = [
  {
    slug: "sahyadri-basalt-courtyard",
    englishTitle: "Sahyadri Basalt & Teak Courtyard Residence",
    marathiTitle: "सह्याद्री काळ्या पाषाणातील आधुनिक अंगण निवास",
    marathiLocationTag: "सह्याद्री पर्वतरांग · निसर्गस्नेही वास्तू",
    marathiSummary:
      "स्थानिक काळा बेसाल्ट दगड, सागवानी लाकडाच्या जाळ्या आणि मध्यभागी थंड पाण्याचे कुंड यांचा सुंदर संगम साधणारे हे पर्यावरणपूरक निवासस्थान आहे.",
    marathiDetailStory:
      "जेव्हा कच्चा काळा पाषाण आणि उबदार सागवानी लाकूड सकाळच्या कोवळ्या उन्हात एकत्र येतात, तेव्हा संपूर्ण घरात शांत, श्वास घेणारी जिवंत जागा निर्माण होते.",
    request: {
      prompt:
        "A serene Sahyadri basalt stone and Burmese teak courtyard villa featuring passive cross-ventilation, lotus reflection court, and deep cantilevered eaves.",
      plotSize: "50x80 ft (4,000 sq.ft)",
      facing: "East Facing",
      style: "Contemporary Indian",
      bedrooms: "4 BHK",
      budget: "Premium (Luxury Finishes & Amenities)",
      features: "Central courtyard water pond, terracotta jaali, teakwood louvers, terrace garden",
    },
  },
  {
    slug: "coastal-concrete-monolith",
    englishTitle: "Coastal Board-Formed Concrete Monolith",
    marathiTitle: "सागरकिनाऱ्यावरील काँक्रीट मोनोलिथ व्हिला",
    marathiLocationTag: "कोकण किनारपट्टी · मिनिमलिस्ट डिझाइन",
    marathiSummary:
      "समुद्राच्या दिशेने झुकलेली काँक्रीटची भव्य रचना, मजल्यापासून छतापर्यंत काचेच्या भिंती आणि नैसर्गिक वायुवीजनावर आधारित समकालीन वास्तुकला.",
    marathiDetailStory:
      "संध्याकाळच्या सोनेरी प्रकाशात पाण्यावर पडणारे घराचे प्रतिबिंब आणि दगडी चबुतऱ्यावरील शांत सावल्या वास्तूला एक अद्वितीय कलात्मक रूप देतात.",
    request: {
      prompt:
        "Cantilevered board-formed concrete residence overlooking coastal basalt cliffs with sunken courtyard, low-iron glazing, and infinity pool.",
      plotSize: "60x90 ft (5,400 sq.ft)",
      facing: "West Facing",
      style: "Modern Minimalist",
      bedrooms: "4 BHK",
      budget: "Ultra-Luxury (Bespoke Tectonics)",
      features: "Cantilevered infinity pool, sunken courtyard, double-height living room",
    },
  },
  {
    slug: "biophilic-tropical-pavilion",
    englishTitle: "Biophilic Tropical Timber Pavilion",
    marathiTitle: "हरित उष्णकटिबंधीय लाकडी पॅव्हेलियन",
    marathiLocationTag: "निसर्ग-संलग्न वास्तू · बायोफिलिक शैली",
    marathiSummary:
      "झाडांच्या छायेत वसलेले हे खुले पॅव्हेलियन नैसर्गिक वारा, पावसाच्या पाण्याचे संकलन आणि पारंपारिक ओसरीच्या आधुनिक रूपावर आधारित आहे.",
    marathiDetailStory:
      "प्रत्येक दालनातून दिसणारी हिरवाई आणि अंगणातील पाण्याचा खळखळाट घराला निसर्गाचाच एक अविभाज्य भाग बनवतो.",
    request: {
      prompt:
        "Climate-responsive tropical modernist pavilion organized around a shaded reflection pond, deep overhanging teak eaves, and lime plaster walls.",
      plotSize: "45x75 ft (3,375 sq.ft)",
      facing: "North Facing",
      style: "Tropical Modernism",
      bedrooms: "3 BHK",
      budget: "Premium (Luxury Finishes & Amenities)",
      features: "Shaded reflection pond, operable timber louvers, courtyard veranda",
    },
  },
  {
    slug: "rammed-earth-sanctuary",
    englishTitle: "Rammed-Earth & Limestone Desert Sanctuary",
    marathiTitle: "माती व चुनखडीच्या थरांचे शाश्वत निवास",
    marathiLocationTag: "रॅम्ड अर्थ आर्किटेक्चर · झिरो-कार्बन",
    marathiSummary:
      "नैसर्गिक मातीच्या भिंती उन्हाळ्यात घर थंड ठेवतात आणि हिवाळ्यात उबदारपणा देतात—परंपरा आणि आधुनिक तंत्रज्ञानाचा परिपूर्ण मेळ.",
    marathiDetailStory:
      "मातीच्या थरांमधील नैसर्गिक पोत आणि छतावरील क्लेरेस्टरी खिडक्यांमधून येणारा प्रकाश दिवसभर घरातील वातावरण बदलत राहतो.",
    request: {
      prompt:
        "Rammed-earth minimalist sanctuary with monolithic thermal walls, clerestory daylight spine, shaded internal courtyard, and travertine floors.",
      plotSize: "40x60 ft (2,400 sq.ft)",
      facing: "North-East Facing",
      style: "Modern Minimalist",
      bedrooms: "3 BHK",
      budget: "Standard (Good Quality Materials)",
      features: "Rammed earth thermal walls, clerestory daylighting, water court",
    },
  },
  {
    slug: "jaali-atrium-townhouse",
    englishTitle: "Terracotta Jaali Double-Height Atrium House",
    marathiTitle: "टेराकोटा जाळी आणि दुहेरी उंचीचे आधुनिक घर",
    marathiLocationTag: "शहरी आधुनिक घर · भारतीय स्पर्श",
    marathiSummary:
      "शहरातील छोट्या भूखंडावरही मुबलक नैसर्गिक प्रकाश आणि गोपनीयता देणारी टेराकोटा जाळी व डबल-हाईट लिव्हिंग हॉलची कल्पक रचना.",
    marathiDetailStory:
      "जाळीतून गाळून येणारे कवडसे दिवसभराच्या बदलत्या सूर्यासोबत घरातील भिंतींवर जिवंत नक्षीकाम कोरतात.",
    request: {
      prompt:
        "Urban townhouse featuring perforated terracotta jaali screens, double-height dining atrium, Kota limestone flooring, and rooftop terrace garden.",
      plotSize: "30x40 ft (1,200 sq.ft)",
      facing: "East Facing",
      style: "Contemporary Indian",
      bedrooms: "3 BHK",
      budget: "Premium (Luxury Finishes & Amenities)",
      features: "Terracotta jaali facade, double-height living room, terrace garden",
    },
  },
  {
    slug: "nordic-glulam-retreat",
    englishTitle: "Glulam Timber & Glass Forest Retreat",
    marathiTitle: "ग्लुलॅम लाकूड व काचेचे निसर्गरम्य घर",
    marathiLocationTag: "शाश्वत काष्ठ वास्तुकला · आधुनिक डिझाइन",
    marathiSummary:
      "हल्क्या वजनाच्या लाकडी बीम्स, पॅनोरॅमिक काचेच्या भिंती आणि मोकळ्या डेकसह तयार केलेली ही शांत डोंगराळ निवास रचना आहे.",
    marathiDetailStory:
      "लाकडाची उबदार मांडणी आणि बाहेरच्या धुक्यात विरघळणारी काच एकाच वेळी भक्कमपणा आणि हलकेपणाचा अनुभव देते.",
    request: {
      prompt:
        "Low-carbon glulam timber and charred cedar retreat with panoramic forest glass facade, stone hearth, and cantilevered timber terrace.",
      plotSize: "40x70 ft (2,800 sq.ft)",
      facing: "South Facing",
      style: "Modern Minimalist",
      bedrooms: "3 BHK",
      budget: "Premium (Luxury Finishes & Amenities)",
      features: "Glulam beams, timber deck, clerestory windows",
    },
  },
  {
    slug: "konkan-laterite-monolith",
    englishTitle: "Konkan Laterite & Timber Rain Courtyard House",
    marathiTitle: "कोकण जांभा दगड आणि पावसाळी अंगण घर",
    marathiLocationTag: "कोकण · स्थानिक जांभा दगड वास्तू",
    marathiSummary:
      "कोकणातील लाल जांभा दगड, उताराचे कौलारू छत आणि पावसाचे पाणी साठवणारे मध्यवर्ती अंगण यांचा सुंदर समतोल साधणारे हे निवासस्थान आहे.",
    marathiDetailStory:
      "पावसाच्या सरी थेट मधल्या अंगणातील दगडी कुंडात पडतात आणि जांभ्या दगडाच्या भिंती घराला नैसर्गिक गारवा देतात.",
    request: {
      prompt:
        "Konkan laterite masonry courtyard residence with deep overhanging monsoon eaves, inner rain court, and seasoned teakwood colonnade.",
      plotSize: "45x65 ft (2,925 sq.ft)",
      facing: "East Facing",
      style: "Traditional / Vernacular",
      bedrooms: "4 BHK",
      budget: "Premium (Luxury Finishes & Amenities)",
      features: "Rainwater courtyard, laterite masonry, shaded verandah",
    },
  },
  {
    slug: "modern-pune-wada-atrium",
    englishTitle: "Contemporary Wada Double-Court Residence",
    marathiTitle: "आधुनिक वाडा शैलीतील दुहेरी चौक घर",
    marathiLocationTag: "पुणे · समकालीन वाडा संकल्पना",
    marathiSummary:
      "पारंपारिक मराठी वाड्याच्या चौक संकल्पनेला आधुनिक काँक्रीट, काच आणि हिरव्या टेरेस गार्डनची जोड देणारी प्रशस्त रचना.",
    marathiDetailStory:
      "आतील चौकात खेळती हवा, सागवानी खांब आणि वरच्या मजल्यावरील लाकडी गॅलरी कुटुंबाला एकत्र बांधून ठेवतात.",
    request: {
      prompt:
        "Contemporary reinterpretation of a traditional Marathi Wada with central landscaped chowk, timber colonnade, and skylight gallery.",
      plotSize: "50x70 ft (3,500 sq.ft)",
      facing: "North-East Facing",
      style: "Contemporary Indian",
      bedrooms: "4 BHK",
      budget: "Premium (Luxury Finishes & Amenities)",
      features: "Central chowk courtyard, double-height dining, terrace garden",
    },
  },
  {
    slug: "bamboo-earth-ecopavilion",
    englishTitle: "Engineered Bamboo & Lime-Plaster Eco Villa",
    marathiTitle: "बांबू आणि चुन्याच्या गिलाव्याचा इको-व्हिला",
    marathiLocationTag: "झिरो-कार्बन · बांबू व माती तंत्रज्ञान",
    marathiSummary:
      "कमी कार्बन उत्सर्जन करणारे ट्रीटेड बांबू ट्रसेस, नैसर्गिक चुन्याचा गिलावा आणि क्रॉस-व्हेंटिलेशन असलेले शांत पर्यावरणपूरक घर.",
    marathiDetailStory:
      "बांबूच्या लयबद्ध रचनेतून तयार झालेले छत आणि मऊ नैसर्गिक प्रकाश घरात सकारात्मक ऊर्जेची अनुभूती देतात.",
    request: {
      prompt:
        "Biophilic eco-pavilion built with structural bamboo trusses, lime plaster walls, natural reflection pond, and solar pergola.",
      plotSize: "40x60 ft (2,400 sq.ft)",
      facing: "North Facing",
      style: "Tropical Modernism",
      bedrooms: "3 BHK",
      budget: "Standard (Good Quality Materials)",
      features: "Bamboo pergola, reflection pond, passive cross ventilation",
    },
  },
  {
    slug: "deccan-brick-vault-house",
    englishTitle: "Exposed Brick Vault & Courtyard House",
    marathiTitle: "उघड्या विटांच्या कमानी व अंगण निवास",
    marathiLocationTag: "दख्खन पठार · पॅसिव्ह कूलिंग",
    marathiSummary:
      "उष्ण हवामानासाठी खास उभारलेल्या विटांच्या कमानी, सावलीचे व्हरांडे आणि थंड पाण्याच्या पट्ट्याने वेढलेली रचना.",
    marathiDetailStory:
      "दुपारच्या कडक उन्हातही विटांच्या जाड भिंती आणि कमानींमुळे घराचा गाभा नैसर्गिकरीत्या थंड राहतो.",
    request: {
      prompt:
        "Exposed terracotta brick vault residence designed for Deccan climate with shaded verandas, water channel, and lime-rendered interiors.",
      plotSize: "40x75 ft (3,000 sq.ft)",
      facing: "East Facing",
      style: "Contemporary Indian",
      bedrooms: "3 BHK",
      budget: "Standard (Good Quality Materials)",
      features: "Shaded veranda, courtyard water channel, terracotta brick louvers",
    },
  },
  {
    slug: "cantilevered-hill-glass-studio",
    englishTitle: "Cantilevered Hilltop Glass & Steel Pavilion",
    marathiTitle: "डोंगरउतारावरील काच व स्टील पॅव्हेलियन",
    marathiLocationTag: "हिलस्टेशन व्हिला · पॅनोरॅमिक व्ह्यू",
    marathiSummary:
      "डोंगराच्या कड्यावर आधारलेला स्टील व काचेचा हलकाफुलका डेक, जिथून संपूर्ण दरीचे विहंगम दृश्य दिसते.",
    marathiDetailStory:
      "जमिनीला कमीत कमी धक्का लावता उभारलेले पिलर्स आणि मोकळ्या डेकवरील सकाळचे धुके या घराला स्वप्नवत बनवतात.",
    request: {
      prompt:
        "Cantilevered steel and low-iron glass hillside residence hovering above basalt slopes with wrap-around timber viewing deck.",
      plotSize: "50x80 ft (4,000 sq.ft)",
      facing: "West Facing",
      style: "Industrial Loft Style",
      bedrooms: "3 BHK",
      budget: "Ultra-Luxury (Bespoke Tectonics)",
      features: "Cantilevered viewing terrace, double-height glass hall, stone plinth",
    },
  },
  {
    slug: "limestone-zen-waterhouse",
    englishTitle: "Kota Limestone & Floating Water Courtyard",
    marathiTitle: "कोटा दगड आणि जलकुंड शांतता निवास",
    marathiLocationTag: "मिनिमलिस्ट आर्किटेक्चर · झेन रचना",
    marathiSummary:
      "मऊ रंगाचा कोटा व चुनखडी दगड, पाण्यावर तरंगणाऱ्या पायऱ्या आणि शांत बागेसह तयार केलेली ध्यानमग्न वास्तुकला.",
    marathiDetailStory:
      "भिंतीवर नाचणारी पाण्याची प्रतिबिंबे आणि मोजक्या फर्निचरची सुबक मांडणी मनाला असीम शांतता देते.",
    request: {
      prompt:
        "Minimalist Kota limestone residence centered around a calm lotus reflection courtyard, stepping stone entry, and acoustic timber ceilings.",
      plotSize: "45x60 ft (2,700 sq.ft)",
      facing: "North-East Facing",
      style: "Modern Minimalist",
      bedrooms: "3 BHK",
      budget: "Premium (Luxury Finishes & Amenities)",
      features: "Lotus reflection pool, stepping stone courtyard, timber ceiling",
    },
  },
];

export function selectDailyConcept(date = new Date(), offset = 0): DailyArchitecturalConcept {
  const startOfYear = new Date(Date.UTC(date.getUTCFullYear(), 0, 0));
  const diffDays = Math.floor((date.getTime() - startOfYear.getTime()) / 86_400_000);
  const index = Math.abs(diffDays + offset) % DAILY_CONCEPT_CATALOG.length;
  return DAILY_CONCEPT_CATALOG[index];
}

function escapeXml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildArchitecturalSvgPlates(
  request: PlanRequest,
  projectId: string
): [string, string, string, string] {
  const geo = parseArchitecturalGeometry(request);
  const titleText = escapeXml(`${request.style} · ${request.plotSize}`);
  const idText = escapeXml(projectId);

  const upperFloorSvg =
    geo.floors > 1
      ? `<rect x="270" y="420" width="620" height="175" fill="#d8d1c4" />
         <rect x="270" y="585" width="620" height="10" fill="rgba(0,0,0,0.42)" />
         <rect x="495" y="445" width="350" height="115" fill="url(#glassGlow)" />
         <rect x="610" y="445" width="6" height="115" fill="#141416" />
         <rect x="725" y="445" width="6" height="115" fill="#141416" />`
      : "";

  const roofY = geo.floors > 1 ? 394 : 520;
  const gfTop = geo.floors > 1 ? 600 : 546;

  // Slide 1: Exterior Hero
  const slide1 = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
  <defs>
    <linearGradient id="skyHero" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0f1522"/>
      <stop offset="58%" stop-color="#2c3549"/>
      <stop offset="86%" stop-color="#8b664b"/>
      <stop offset="100%" stop-color="#d2a577"/>
    </linearGradient>
    <linearGradient id="glassGlow" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#5a4533"/>
      <stop offset="48%" stop-color="#f2ba74"/>
      <stop offset="100%" stop-color="#9e6d3d"/>
    </linearGradient>
    <linearGradient id="poolWater" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1e3c4c"/>
      <stop offset="100%" stop-color="#0a161e"/>
    </linearGradient>
  </defs>
  <rect width="1080" height="900" fill="url(#skyHero)"/>
  <circle cx="840" cy="680" r="240" fill="rgba(255,220,165,0.22)"/>
  <ellipse cx="135" cy="720" rx="85" ry="125" fill="#151920"/>
  <ellipse cx="955" cy="710" rx="80" ry="120" fill="#151920"/>
  <rect y="850" width="1080" height="500" fill="#121413"/>
  <polygon points="120,965 960,965 1030,1245 50,1245" fill="url(#poolWater)"/>
  <rect x="330" y="965" width="400" height="190" fill="rgba(242,186,116,0.22)"/>
  <rect x="120" y="838" width="840" height="32" fill="#b7afa2"/>
  <rect x="165" y="${gfTop}" width="280" height="${838 - gfTop}" fill="${geo.concreteHex}"/>
  <rect x="445" y="${gfTop + 10}" width="380" height="${828 - gfTop}" fill="url(#glassGlow)"/>
  <rect x="570" y="${gfTop + 10}" width="6" height="${828 - gfTop}" fill="#141416"/>
  <rect x="695" y="${gfTop + 10}" width="6" height="${828 - gfTop}" fill="#141416"/>
  ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${182 + i * 32}" y="${gfTop + 8}" width="11" height="${822 - gfTop}" fill="${geo.timberHex}"/>`).join("")}
  ${upperFloorSvg}
  <rect x="125" y="${roofY}" width="830" height="24" fill="#1b1c20"/>
  <rect x="132" y="${roofY + 22}" width="816" height="7" fill="${geo.timberHex}"/>
  <rect y="1250" width="1080" height="100" fill="rgba(5,5,5,0.72)"/>
  <text x="56" y="1302" fill="#d4a853" font-family="monospace" font-size="22">${idText} · ${titleText} · @arcstudio91</text>
</svg>`;

  // Slide 2: Living Interior
  const slide2 = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
  <defs>
    <linearGradient id="extView" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1b283c"/>
      <stop offset="65%" stop-color="#60738b"/>
      <stop offset="100%" stop-color="#dba97d"/>
    </linearGradient>
    <linearGradient id="floorStone" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#9e968a"/>
      <stop offset="100%" stop-color="#2e2b27"/>
    </linearGradient>
  </defs>
  <rect width="1080" height="1350" fill="#141416"/>
  <rect x="135" y="185" width="810" height="740" fill="url(#extView)"/>
  <rect x="135" y="805" width="810" height="120" fill="#18333f"/>
  <polygon points="135,920 945,920 1080,1350 0,1350" fill="url(#floorStone)"/>
  <polygon points="0,0 1080,0 945,190 135,190" fill="#2c2119"/>
  ${Array.from({ length: 10 }, (_, i) => {
    const xt = i * 118;
    const xb = 135 + i * 88;
    return `<polygon points="${xt - 7},0 ${xt + 7},0 ${xb + 4},190 ${xb - 4},190" fill="${geo.timberHex}"/>`;
  }).join("")}
  <polygon points="0,0 140,190 140,920 0,1350" fill="${geo.concreteHex}"/>
  <polygon points="1080,0 940,190 940,920 1080,1350" fill="#464440"/>
  <rect x="135" y="184" width="810" height="14" fill="#121316"/>
  <rect x="135" y="914" width="810" height="14" fill="#121316"/>
  <rect x="405" y="190" width="10" height="730" fill="#121316"/>
  <rect x="675" y="190" width="10" height="730" fill="#121316"/>
  <polygon points="350,920 730,920 920,1350 160,1350" fill="rgba(255,223,176,0.24)"/>
  <rect x="295" y="965" width="490" height="68" fill="#d9d3c8"/>
  <rect x="295" y="938" width="490" height="32" fill="#c3bbb0"/>
  <rect x="405" y="1080" width="270" height="28" fill="#1d1a17"/>
  <line x1="540" y1="0" x2="540" y2="305" stroke="#18181b" stroke-width="4"/>
  <rect x="430" y="305" width="220" height="12" fill="#e5c384"/>
  <text x="56" y="1302" fill="#d4a853" font-family="monospace" font-size="22">INTERIOR PAVILION · ${idText} · @arcstudio91</text>
</svg>`;

  // Slide 3: Tectonic Material Detail
  const slide3 = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
  <defs>
    <linearGradient id="concBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#85837d"/>
      <stop offset="100%" stop-color="#4e4c48"/>
    </linearGradient>
  </defs>
  <rect width="1080" height="1350" fill="url(#concBg)"/>
  ${Array.from({ length: 8 }, (_, i) => `<line x1="0" y1="${110 + i * 155}" x2="610" y2="${110 + i * 155}" stroke="rgba(25,25,25,0.28)" stroke-width="3"/>`).join("")}
  <rect x="610" y="0" width="26" height="1350" fill="#161618"/>
  <rect x="636" y="0" width="444" height="1350" fill="#2b1d12"/>
  ${Array.from({ length: 6 }, (_, i) => `<rect x="${660 + i * 70}" y="0" width="42" height="1350" fill="${geo.timberHex}"/>`).join("")}
  ${Array.from({ length: 5 }, (_, i) => `<polygon points="0,${150 + i * 210} 610,${290 + i * 210} 610,${380 + i * 210} 0,${240 + i * 210}" fill="rgba(255,222,173,0.2)"/>`).join("")}
  <rect y="1140" width="1080" height="210" fill="#cfc7b9"/>
  <rect y="1140" width="1080" height="14" fill="rgba(0,0,0,0.34)"/>
  <text x="56" y="1280" fill="#18181b" font-family="monospace" font-size="22">MATERIAL TECTONICS · ${idText} · @arcstudio91</text>
</svg>`;

  // Slide 4: Wide Dusk Context
  const slide4 = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
  <defs>
    <linearGradient id="duskSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#070b14"/>
      <stop offset="55%" stop-color="#17243b"/>
      <stop offset="88%" stop-color="#4e546a"/>
      <stop offset="100%" stop-color="#a28067"/>
    </linearGradient>
  </defs>
  <rect width="1080" height="840" fill="url(#duskSky)"/>
  <polygon points="0,760 250,645 540,725 850,615 1080,700 1080,860 0,860" fill="#161d29"/>
  <rect y="815" width="1080" height="535" fill="#111513"/>
  <rect x="210" y="832" width="660" height="20" fill="#9e9689"/>
  <rect x="260" y="742" width="190" height="90" fill="${geo.concreteHex}"/>
  <rect x="450" y="746" width="285" height="86" fill="#f2b86d"/>
  ${geo.floors > 1 ? `<rect x="345" y="662" width="435" height="78" fill="#cec6b9"/><rect x="520" y="678" width="215" height="50" fill="#e0a55e"/>` : ""}
  <rect x="215" y="${geo.floors > 1 ? 644 : 724}" width="650" height="16" fill="#1a1b1f"/>
  <ellipse cx="120" cy="790" rx="85" ry="130" fill="#0b0e11"/>
  <ellipse cx="960" cy="785" rx="85" ry="125" fill="#0b0e11"/>
  <rect x="360" y="880" width="400" height="160" fill="#132934"/>
  <rect x="440" y="880" width="265" height="120" fill="rgba(242,184,109,0.34)"/>
  <text x="56" y="1302" fill="#d4a853" font-family="monospace" font-size="22">SITE CONTEXT · ${titleText} · @arcstudio91</text>
</svg>`;

  return [slide1, slide2, slide3, slide4];
}

export function generateMarathiSocialPack(
  concept: DailyArchitecturalConcept,
  projectId: string,
  date = new Date()
): MarathiSocialPack {
  const dateIso = date.toISOString().split("T")[0];
  const { request, marathiTitle, marathiLocationTag, marathiSummary, marathiDetailStory } = concept;

  const baseHashtags =
    "#मराठीवास्तुकला #आर्किटेक्चर #MarathiArchitecture #IndianArchitecture #ModernHomeDesign #CourtyardHouse #BiophilicDesign #ArchPlan #arcstudio91 #amormagics";

  const marathiPostCaption = `🏛️ ${marathiTitle} (${projectId})
📍 ${marathiLocationTag}

${marathiSummary}

📐 भूखंड क्षेत्रफळ: ${request.plotSize}
🧭 दिशा व सूर्यप्रकाश: ${request.facing}
✨ प्रमुख वैशिष्ट्ये: ${request.features}

${marathiDetailStory}

संपूर्ण ३डी प्रकल्प आणि डिझाइनसाठी फॉलो करा: @arcstudio91 | @amormagics

${baseHashtags}`;

  const marathiCarouselCaption = `🏛️ ${marathiTitle} — संपूर्ण ४ स्लाईड डिझाइन सफर (${projectId})

👉 स्लाईड १: बाह्य दर्शनी भाग — आधुनिक काँक्रीट आणि उबदार लाकडी रचनेचा समतोल
👉 स्लाईड २: अंतर्गत लिव्हिंग हॉल — नैसर्गिक प्रकाश आणि अंगणाकडे उघडणारे भव्य दालन
👉 स्लाईड ३: साहित्य व पोत — दगड, लाकूड आणि सावली-प्रकाशाचा सूक्ष्म संगम
👉 स्लाईड ४: सभोवतालचा निसर्ग — संध्याकाळच्या प्रकाशात वास्तूचे विहंगम दृश्य

📐 प्लॉट: ${request.plotSize} | 🧭 दिशा: ${request.facing} | 🏡 प्रकार: ${request.bedrooms}

${marathiDetailStory}

तुमच्या स्वप्नातील घरासाठी संपर्क साधा: @arcstudio91 | @amormagics

${baseHashtags} #ArchitectureCarousel`;

  const marathiReelCaption = `🎥 ९:१६ व्हर्च्युअल आर्किटेक्चर रील — ${marathiTitle} (${projectId})

सकाळच्या पहिल्या किरणापासून संध्याकाळच्या शांत प्रकाशापर्यंतचा घराचा जिवंत प्रवास पहा.
${marathiSummary}

📐 आकार: ${request.plotSize} | 🎨 शैली: ${request.style}
डिझाइन व ३डी व्हिज्युअलायझेशन: @arcstudio91 | @amormagics

${baseHashtags} #ArchitectureReels #ReelsMaharashtra #MarathiReels #3DArchitecture`;

  return {
    projectId,
    dateIso,
    marathiTitle,
    marathiPostCaption,
    marathiCarouselCaption,
    marathiReelCaption,
    marathiDetailStory,
    slideAltTexts: [
      `${marathiTitle} - बाह्य दर्शनी भाग`,
      `${marathiTitle} - लिव्हिंग रूम आणि अंतर्गत रचना`,
      `${marathiTitle} - दगड आणि लाकूड साहित्य पोत`,
      `${marathiTitle} - संध्याकाळचे विहंगम दृश्य`,
    ],
    svgPlates: buildArchitecturalSvgPlates(request, projectId),
  };
}
