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
  const titleText = escapeXml(`${request.style.toUpperCase()}  ·  ${request.plotSize}`);
  const idText = escapeXml(projectId);

  const upperFloorSvg =
    geo.floors > 1
      ? `<g>
          <rect x="255" y="428" width="610" height="168" fill="#cfc9be"/>
          <rect x="255" y="428" width="610" height="168" fill="url(#grainOverlay)" opacity="0.22"/>
          <rect x="255" y="586" width="610" height="12" fill="rgba(5,6,8,0.68)"/>
          <rect x="468" y="446" width="368" height="122" fill="#0d1015"/>
          <rect x="472" y="450" width="360" height="114" fill="url(#glassWarm)"/>
          <polygon points="472,450 618,450 518,564 472,564" fill="rgba(255,255,255,0.08)"/>
          <rect x="590" y="450" width="4" height="114" fill="#0b0c0e"/>
          <rect x="710" y="450" width="4" height="114" fill="#0b0c0e"/>
        </g>`
      : "";

  const roofY = geo.floors > 1 ? 406 : 522;
  const gfTop = geo.floors > 1 ? 604 : 546;

  const sharedDefs = `
    <filter id="softBloom" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="22"/>
    </filter>
    <filter id="mistBlur" x="-10%" y="-10%" width="120%" height="120%">
      <feGaussianBlur stdDeviation="8"/>
    </filter>
    <filter id="fineGrain">
      <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="3" seed="11"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>
    <radialGradient id="vignette" cx="50%" cy="46%" r="72%">
      <stop offset="42%" stop-color="rgba(0,0,0,0)"/>
      <stop offset="100%" stop-color="rgba(0,0,0,0.68)"/>
    </radialGradient>
    <linearGradient id="grainOverlay" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="rgba(255,255,255,0.06)"/>
      <stop offset="50%" stop-color="rgba(0,0,0,0.08)"/>
      <stop offset="100%" stop-color="rgba(255,255,255,0.04)"/>
    </linearGradient>`;

  const editorialFooter = (label: string) => `
    <rect width="1080" height="1350" fill="url(#vignette)"/>
    <rect width="1080" height="1350" filter="url(#fineGrain)" opacity="0.06"/>
    <line x1="72" y1="1264" x2="1008" y2="1264" stroke="rgba(255,255,255,0.14)" stroke-width="1"/>
    <text x="72" y="1300" fill="rgba(244,241,234,0.82)" font-family="sans-serif" font-size="16" letter-spacing="3.5">${label}</text>
    <text x="1008" y="1300" text-anchor="end" fill="rgba(214,185,134,0.75)" font-family="sans-serif" font-size="15" letter-spacing="2.5">@ARCSTUDIO91</text>`;

  // Slide 1: Minimal Modern Exterior Monolith at Blue-Hour / Golden Dusk
  const slide1 = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
  <defs>
    ${sharedDefs}
    <linearGradient id="skyHero" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#090d14"/>
      <stop offset="48%" stop-color="#192334"/>
      <stop offset="78%" stop-color="#534946"/>
      <stop offset="100%" stop-color="#b9936c"/>
    </linearGradient>
    <linearGradient id="glassWarm" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#2c241d"/>
      <stop offset="38%" stop-color="#c9935b"/>
      <stop offset="72%" stop-color="#f0c184"/>
      <stop offset="100%" stop-color="#7c5634"/>
    </linearGradient>
    <linearGradient id="poolMirror" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#13222b"/>
      <stop offset="55%" stop-color="#0a1218"/>
      <stop offset="100%" stop-color="#06080b"/>
    </linearGradient>
  </defs>
  <rect width="1080" height="900" fill="url(#skyHero)"/>
  <circle cx="845" cy="705" r="245" fill="rgba(248,208,154,0.22)" filter="url(#softBloom)"/>
  <!-- Misty horizon mountain layers -->
  <polygon points="0,785 180,685 430,745 730,660 1080,735 1080,880 0,880" fill="rgba(18,24,35,0.68)"/>
  <polygon points="0,815 280,745 580,785 880,720 1080,775 1080,880 0,880" fill="rgba(12,15,20,0.86)"/>
  <!-- Minimalist foreground basalt terrain -->
  <rect y="846" width="1080" height="504" fill="#0d0e10"/>
  <!-- Architectural reflection water plane -->
  <polygon points="108,956 972,956 1055,1238 25,1238" fill="url(#poolMirror)"/>
  <rect x="380" y="958" width="380" height="210" fill="rgba(240,193,132,0.16)" filter="url(#softBloom)"/>
  <line x1="210" y1="1010" x2="860" y2="1010" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>
  <line x1="160" y1="1075" x2="910" y2="1075" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
  <line x1="115" y1="1145" x2="960" y2="1145" stroke="rgba(255,255,255,0.04)" stroke-width="1"/>
  <!-- Minimalist concrete plinth & shadow reveal -->
  <rect x="118" y="834" width="844" height="24" fill="#b4ada0"/>
  <rect x="118" y="858" width="844" height="10" fill="#050506"/>
  <!-- Warm architectural uplighting -->
  <rect x="425" y="810" width="390" height="50" fill="rgba(240,193,132,0.22)" filter="url(#softBloom)"/>
  <!-- Ground floor concrete monolith & recessed glass -->
  <rect x="155" y="${gfTop}" width="275" height="${834 - gfTop}" fill="${geo.concreteHex}"/>
  <rect x="155" y="${gfTop}" width="275" height="${834 - gfTop}" fill="url(#grainOverlay)" opacity="0.25"/>
  <rect x="430" y="${gfTop + 6}" width="390" height="${828 - gfTop}" fill="#0c0e12"/>
  <rect x="434" y="${gfTop + 10}" width="382" height="${824 - gfTop}" fill="url(#glassWarm)"/>
  <polygon points="434,${gfTop + 10} 620,${gfTop + 10} 490,834 434,834" fill="rgba(255,255,255,0.09)"/>
  <rect x="558" y="${gfTop + 10}" width="4" height="${824 - gfTop}" fill="#0a0b0d"/>
  <rect x="686" y="${gfTop + 10}" width="4" height="${824 - gfTop}" fill="#0a0b0d"/>
  <!-- Vertical timber fins -->
  ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${174 + i * 33}" y="${gfTop + 8}" width="9" height="${820 - gfTop}" fill="${geo.timberHex}" opacity="0.88"/>`).join("")}
  ${upperFloorSvg}
  <!-- Razor cantilevered dark steel fascia -->
  <rect x="112" y="${roofY}" width="856" height="18" fill="#141518"/>
  <rect x="118" y="${roofY + 18}" width="844" height="5" fill="${geo.timberHex}" opacity="0.85"/>
  <!-- Minimalist landscape boundary walls & slender architectural silhouettes -->
  <rect x="0" y="794" width="140" height="40" fill="#17191d"/>
  <rect x="940" y="794" width="140" height="40" fill="#17191d"/>
  <g opacity="0.86">
    <rect x="74" y="695" width="3" height="145" fill="#090b0e"/>
    <polygon points="75,610 46,745 104,745" fill="#0b0e13"/>
    <polygon points="75,650 38,765 112,765" fill="#0b0e13"/>
    <rect x="996" y="705" width="3" height="135" fill="#090b0e"/>
    <polygon points="997,620 968,750 1026,750" fill="#0b0e13"/>
  </g>
  ${editorialFooter(`${idText}  ·  ${titleText}`)}
</svg>`;

  // Slide 2: Minimalist Double-Height Living Pavilion (Architectural Digest stillness)
  const slide2 = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
  <defs>
    ${sharedDefs}
    <linearGradient id="extHorizon" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#111927"/>
      <stop offset="62%" stop-color="#48596e"/>
      <stop offset="100%" stop-color="#c49d79"/>
    </linearGradient>
    <linearGradient id="honedFloor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#7c766d"/>
      <stop offset="48%" stop-color="#3a3733"/>
      <stop offset="100%" stop-color="#151412"/>
    </linearGradient>
  </defs>
  <rect width="1080" height="1350" fill="#121214"/>
  <!-- Panoramic glazed horizon opening -->
  <rect x="148" y="180" width="784" height="740" fill="url(#extHorizon)"/>
  <polygon points="148,745 360,678 620,722 932,658 932,812 148,812" fill="rgba(16,22,31,0.72)"/>
  <rect x="148" y="805" width="784" height="115" fill="#10222b"/>
  <!-- Honed stone perspective floor -->
  <polygon points="148,920 932,920 1080,1350 0,1350" fill="url(#honedFloor)"/>
  <!-- Architectural timber slat ceiling -->
  <polygon points="0,0 1080,0 932,184 148,184" fill="#231a14"/>
  ${Array.from({ length: 12 }, (_, i) => {
    const xt = i * 98;
    const xb = 148 + i * 71;
    return `<polygon points="${xt - 4},0 ${xt + 4},0 ${xb + 2},184 ${xb - 2},184" fill="${geo.timberHex}" opacity="0.82"/>`;
  }).join("")}
  <!-- Left & right board-formed concrete walls with recessed tie lines -->
  <polygon points="0,0 150,184 150,920 0,1350" fill="${geo.concreteHex}"/>
  <polygon points="1080,0 930,184 930,920 1080,1350" fill="#3b3936"/>
  <line x1="0" y1="450" x2="150" y2="470" stroke="rgba(0,0,0,0.28)" stroke-width="2"/>
  <line x1="0" y1="760" x2="150" y2="700" stroke="rgba(0,0,0,0.28)" stroke-width="2"/>
  <!-- Razor black anodized window mullions -->
  <rect x="148" y="178" width="784" height="8" fill="#0b0b0d"/>
  <rect x="148" y="914" width="784" height="8" fill="#0b0b0d"/>
  <rect x="410" y="182" width="6" height="736" fill="#0b0b0d"/>
  <rect x="670" y="182" width="6" height="736" fill="#0b0b0d"/>
  <!-- Soft natural daylight floor spill -->
  <polygon points="320,920 760,920 970,1350 110,1350" fill="rgba(246,216,174,0.18)" filter="url(#mistBlur)"/>
  <!-- Minimalist architectural sofa & monolithic basalt coffee plinth -->
  <rect x="280" y="972" width="520" height="58" rx="4" fill="#cbc4b8"/>
  <rect x="280" y="948" width="520" height="28" rx="3" fill="#b4ada1"/>
  <rect x="405" y="1088" width="270" height="22" fill="#171615"/>
  <!-- Warm 2700K minimal pendant fixture & subtle bloom -->
  <line x1="540" y1="0" x2="540" y2="305" stroke="#111113" stroke-width="3"/>
  <rect x="425" y="302" width="230" height="5" fill="#e8c88c"/>
  <rect x="410" y="294" width="260" height="24" fill="rgba(242,199,130,0.34)" filter="url(#softBloom)"/>
  ${editorialFooter(`INTERIOR PAVILION  ·  ${idText}`)}
</svg>`;

  // Slide 3: Tectonic Material Macro (Board-Formed Concrete, Burma Teak & Shadow)
  const slide3 = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
  <defs>
    ${sharedDefs}
    <linearGradient id="rawConc" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#7c7a74"/>
      <stop offset="60%" stop-color="#585651"/>
      <stop offset="100%" stop-color="#3c3a37"/>
    </linearGradient>
  </defs>
  <rect width="1080" height="1350" fill="url(#rawConc)"/>
  ${Array.from({ length: 8 }, (_, i) => `<line x1="0" y1="${115 + i * 150}" x2="612" y2="${115 + i * 150}" stroke="rgba(14,14,15,0.32)" stroke-width="2"/>`).join("")}
  ${Array.from({ length: 6 }, (_, i) => `<circle cx="${160 + (i % 2) * 280}" cy="${190 + Math.floor(i / 2) * 300}" r="6" fill="rgba(16,16,18,0.45)"/>`).join("")}
  <!-- Recessed blackened steel shadow reveal -->
  <rect x="612" y="0" width="22" height="1350" fill="#0b0c0e"/>
  <rect x="634" y="0" width="446" height="1350" fill="#21170f"/>
  ${Array.from({ length: 6 }, (_, i) => `<rect x="${658 + i * 70}" y="0" width="38" height="1350" fill="${geo.timberHex}" opacity="0.92"/>`).join("")}
  <!-- Grazing golden-hour diagonal sunlight shafts -->
  ${Array.from({ length: 5 }, (_, i) => `<polygon points="0,${145 + i * 205} 612,${285 + i * 205} 612,${368 + i * 205} 0,${228 + i * 205}" fill="rgba(255,222,175,0.16)" filter="url(#mistBlur)"/>`).join("")}
  <rect y="1125" width="1080" height="225" fill="#bfb7aa"/>
  <rect y="1125" width="1080" height="12" fill="rgba(0,0,0,0.42)"/>
  ${editorialFooter(`MATERIAL TECTONICS  ·  ${idText}`)}
</svg>`;

  // Slide 4: Cinematic Wide Horizon at Blue Hour
  const slide4 = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
  <defs>
    ${sharedDefs}
    <linearGradient id="duskHorizon" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#05080f"/>
      <stop offset="52%" stop-color="#131f33"/>
      <stop offset="84%" stop-color="#3c4356"/>
      <stop offset="100%" stop-color="#9e7b62"/>
    </linearGradient>
  </defs>
  <rect width="1080" height="840" fill="url(#duskHorizon)"/>
  <polygon points="0,765 245,650 545,730 855,618 1080,705 1080,860 0,860" fill="rgba(14,20,30,0.78)"/>
  <rect y="815" width="1080" height="535" fill="#0c0f0e"/>
  <rect x="200" y="832" width="680" height="16" fill="#9a9285"/>
  <rect x="255" y="742" width="195" height="90" fill="${geo.concreteHex}"/>
  <rect x="450" y="746" width="285" height="86" fill="#eab26a"/>
  <rect x="435" y="732" width="315" height="110" fill="rgba(234,178,106,0.28)" filter="url(#softBloom)"/>
  ${geo.floors > 1 ? `<rect x="342" y="662" width="438" height="78" fill="#c7bfb2"/><rect x="520" y="678" width="215" height="50" fill="#dfa45e"/>` : ""}
  <rect x="210" y="${geo.floors > 1 ? 648 : 726}" width="660" height="12" fill="#121316"/>
  <rect x="0" y="802" width="215" height="32" fill="#14171b"/>
  <rect x="865" y="802" width="215" height="32" fill="#14171b"/>
  <g opacity="0.86">
    <polygon points="92,645 64,798 120,798" fill="#080a0d"/>
    <polygon points="135,690 112,802 158,802" fill="#0a0c10"/>
    <polygon points="975,652 948,798 1002,798" fill="#080a0d"/>
  </g>
  <rect x="355" y="882" width="410" height="168" fill="#0e1e27"/>
  <rect x="430" y="882" width="275" height="125" fill="rgba(234,178,106,0.26)" filter="url(#softBloom)"/>
  ${editorialFooter(`SITE HORIZON  ·  ${titleText}`)}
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
    "#मराठीवास्तुकला #आर्किटेक्चर #MarathiArchitecture #IndianArchitecture #MinimalArchitecture #ModernHomeDesign #BiophilicDesign #ArchPlan";

  const marathiPostCaption = `${marathiTitle} (${projectId})
${marathiLocationTag}

${marathiSummary}

भूखंड: ${request.plotSize} · दिशा: ${request.facing}
वैशिष्ट्ये: ${request.features}

${marathiDetailStory}

@arcstudio91 · @amormagics

${baseHashtags}`;

  const marathiCarouselCaption = `${marathiTitle} — वास्तूची ४ दृश्ये (${projectId})

01 बाह्य दर्शनी भाग — काँक्रीट आणि लाकडी रचनेचा शांत समतोल
02 अंतर्गत लिव्हिंग पॅव्हेलियन — नैसर्गिक प्रकाश आणि मोकळा अवकाश
03 साहित्य व पोत — दगड, लाकूड आणि सावली-प्रकाशाचा सूक्ष्म संगम
04 सभोवतालचा निसर्ग — संध्याकाळच्या प्रकाशात वास्तूचे विहंगम दृश्य

प्लॉट: ${request.plotSize} · दिशा: ${request.facing} · ${request.bedrooms}

${marathiDetailStory}

@arcstudio91 · @amormagics

${baseHashtags} #ArchitectureCarousel`;

  const marathiReelCaption = `${marathiTitle} — ९:१६ आर्किटेक्चर रील (${projectId})

सकाळच्या कोवळ्या किरणापासून संध्याकाळच्या शांत प्रकाशापर्यंतचा प्रवास.
${marathiSummary}

आकार: ${request.plotSize} · शैली: ${request.style}
@arcstudio91 · @amormagics

${baseHashtags} #ArchitectureReels #MarathiReels`;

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
