/**
 * DubaiProp AI - Smart Property Matcher & Lead Assistant
 * Data Module: Default Agency Branding, 12 Pre-loaded Dubai Properties & CRM Sample Leads
 */

const DEFAULT_AGENCY = {
  name: "Elysian Crown Real Estate",
  tagline: "Luxury Property & Investment Advisory",
  reraOrn: "29481",
  brn: "54210",
  address: "Level 42, Boulevard Plaza Tower 1, Downtown Dubai, UAE",
  whatsapp: "+971508889922",
  phone: "+971 4 888 9922",
  email: "vip@elysiancrown.ae",
  website: "www.elysiancrown.ae",
  currency: "AED",
  logoBase64: ""
};

const DEFAULT_PROPERTIES = [
  {
    id: "prop-1",
    title: "Marina Bayfront Residences",
    community: "Dubai Marina",
    price: 2450000,
    bedrooms: 2,
    bathrooms: 2,
    sizeSqFt: 1420,
    handoverYear: "2025 (Q4)",
    isReady: false,
    paymentPlan: "60/40 (40% on Handover)",
    roi: 8.2,
    developer: "Select Group",
    image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
    description: "Panoramic full yacht harbor views with expansive floor-to-ceiling glass balconies, Italian porcelain flooring, and direct marina boardwalk promenade access.",
    amenities: ["Private Yacht Berth Access", "Infinity Sky Pool", "State-of-the-Art Gym", "Valet Concierge", "Sauna & Steam Room"],
    type: "Apartment"
  },
  {
    id: "prop-2",
    title: "The Address Opera View",
    community: "Downtown Dubai",
    price: 4850000,
    bedrooms: 3,
    bathrooms: 4,
    sizeSqFt: 1980,
    handoverYear: "Ready to Move",
    isReady: true,
    paymentPlan: "50/50 with 3-Year Post-Handover",
    roi: 7.8,
    developer: "Emaar Properties",
    image: "https://images.unsplash.com/photo-1546412414-e1885259563a?auto=format&fit=crop&w=1200&q=80",
    description: "Front-row unobstructed vistas of the iconic Burj Khalifa and Dubai Fountain. Five-star serviced living, direct bridge to Dubai Mall, and Michelin-star dining downstairs.",
    amenities: ["Burj Khalifa View", "24/7 Hotel Concierge", "Infinity Pool", "Kids Club", "Fine Dining Lounge", "Direct Mall Access"],
    type: "Serviced Apartment"
  },
  {
    id: "prop-3",
    title: "Palm Azure Sky Villa",
    community: "Palm Jumeirah",
    price: 12900000,
    bedrooms: 4,
    bathrooms: 5,
    sizeSqFt: 3850,
    handoverYear: "2026 (Q2)",
    isReady: false,
    paymentPlan: "70/30 Linked to Construction",
    roi: 9.1,
    developer: "Nakheel & Kerzner",
    image: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80",
    description: "Ultra-prime beachfront penthouse villa with a private cantilevered infinity pool, private elevator foyer, bespoke Poliform Italian kitchens, and golden sunset views over the Arabian Gulf.",
    amenities: ["Private Beach Access", "Private Sky Pool", "Private Elevator", "Smart Home Automation", "Sunset Terrace", "Yacht Mooring"],
    type: "Penthouse / Sky Villa"
  },
  {
    id: "prop-4",
    title: "Canal Horizon Luxe",
    community: "Business Bay",
    price: 1650000,
    bedrooms: 1,
    bathrooms: 2,
    sizeSqFt: 890,
    handoverYear: "2025 (Q3)",
    isReady: false,
    paymentPlan: "1% Monthly (4-Year Post-Handover)",
    roi: 8.9,
    developer: "Omniyat",
    image: "https://images.unsplash.com/photo-1528702748617-c64d49f918af?auto=format&fit=crop&w=1200&q=80",
    description: "Direct frontage on the Dubai Water Canal with designer Zaha Hadid architectural touches. Prime rental hotspot for multinational corporate executives with guaranteed high short-term yields.",
    amenities: ["Canal Boardwalk Access", "Rooftop Pool", "Co-Working Lounge", "Technogym Center", "EV Charging Stations"],
    type: "Apartment"
  },
  {
    id: "prop-5",
    title: "Parkside Haven Investor Suite",
    community: "JVC (Jumeirah Village Circle)",
    price: 620000,
    bedrooms: 0, // Studio
    bathrooms: 1,
    sizeSqFt: 490,
    handoverYear: "Ready to Move",
    isReady: true,
    paymentPlan: "Cash / Mortgage (70/30)",
    roi: 9.6,
    developer: "Ellington Properties",
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80",
    description: "Exceptional turnkey investment studio boasting low service charges, boutique hotel finishes, resort pool deck, and consistent 9.5%+ net returns in Dubai's highest rental demand community.",
    amenities: ["Resort Style Pool", "Boutique Lobby Cafe", "Fitness Studio", "Yoga Deck", "Covered Parking", "Low Service Charges"],
    type: "Studio"
  },
  {
    id: "prop-6",
    title: "Creekside Panoramic Heights",
    community: "Dubai Creek Harbour",
    price: 2150000,
    bedrooms: 2,
    bathrooms: 2,
    sizeSqFt: 1280,
    handoverYear: "2026 (Q1)",
    isReady: false,
    paymentPlan: "80/20 on Handover",
    roi: 8.4,
    developer: "Emaar Properties",
    image: "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=1200&q=80",
    description: "Unrivalled panoramic skyline views looking directly across the Ras Al Khor Wildlife Sanctuary and Creek Marina. Steps away from Central Park, metro link, and luxury promenade cafes.",
    amenities: ["Marina Promenade", "Flamingo Sanctuary Views", "Infinity Pool", "Squash Courts", "Kids Splash Pad", "Pet-Friendly Park"],
    type: "Apartment"
  },
  {
    id: "prop-7",
    title: "Marina Gate High-Floor Jewel",
    community: "Dubai Marina",
    price: 1890000,
    bedrooms: 1,
    bathrooms: 2,
    sizeSqFt: 940,
    handoverYear: "Ready to Move",
    isReady: true,
    paymentPlan: "Cash / Mortgage Ready",
    roi: 8.5,
    developer: "Select Group",
    image: "https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=1200&q=80",
    description: "Sun-drenched corner apartment with dual aspects over the Marina lagoon and Palm Jumeirah skyline. Fully furnished with high-end designer pieces and tenant in place paying 160K AED/yr.",
    amenities: ["Duplex Health Club", "Championship Squash Court", "Illuminated Basketball Court", "Dual Infinity Pools", "Direct Tram Link"],
    type: "Apartment"
  },
  {
    id: "prop-8",
    title: "Burj Crown Luxe Suite",
    community: "Downtown Dubai",
    price: 3200000,
    bedrooms: 2,
    bathrooms: 2,
    sizeSqFt: 1350,
    handoverYear: "Ready to Move",
    isReady: true,
    paymentPlan: "60/40 (2-Year Post-Handover)",
    roi: 7.9,
    developer: "Emaar Properties",
    image: "https://images.unsplash.com/photo-1574362848149-11496d93a7c7?auto=format&fit=crop&w=1200&q=80",
    description: "Located right in the coveted Downtown Opera District. High floor with private terrace looking onto the Burj Khalifa, curated artwork accents, and rapid capital appreciation potential.",
    amenities: ["Opera District Location", "Rooftop Viewing Deck", "Burj Khalifa Sightlines", "Barbecue Pavilion", "Leisure Pool"],
    type: "Apartment"
  },
  {
    id: "prop-9",
    title: "Royal Atlantis Royal Penthouse",
    community: "Palm Jumeirah",
    price: 24500000,
    bedrooms: 5,
    bathrooms: 6,
    sizeSqFt: 5600,
    handoverYear: "2026 (Q4)",
    isReady: false,
    paymentPlan: "50/50 Balanced Payment Plan",
    roi: 8.7,
    developer: "Kerzner International",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
    description: "The pinnacle of ultra-luxury global living. 360-degree dual water views, 150-meter cloud-level infinity pool privileges, celebrity chef room service, and private yacht berth privileges.",
    amenities: ["Celebrity Chef Dining", "Cloud 22 Pool Club", "Private Yacht Berth", "Private Helipad Access", "Dedicated Butler Service"],
    type: "Penthouse"
  },
  {
    id: "prop-10",
    title: "Dorchester Residences Waterfront",
    community: "Business Bay",
    price: 7400000,
    bedrooms: 3,
    bathrooms: 4,
    sizeSqFt: 2650,
    handoverYear: "Ready to Move",
    isReady: true,
    paymentPlan: "70/30 Post-Handover 2 Years",
    roi: 7.5,
    developer: "Omniyat x Dorchester",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
    description: "Managed exclusively by the Dorchester Collection. Bespoke Gilles & Boissier French interiors, Calacatta marble throughout, soundproof glazing, and private marina slip for residents.",
    amenities: ["Dorchester Hospitality", "Private Resident Marina", "Spa & Wellness Suites", "Dedicated Chauffeur Service", "Sommelier Room"],
    type: "Luxury Residence"
  },
  {
    id: "prop-11",
    title: "Binghatti Rosecrest Suites",
    community: "JVC (Jumeirah Village Circle)",
    price: 1180000,
    bedrooms: 2,
    bathrooms: 2,
    sizeSqFt: 1150,
    handoverYear: "2025 (Q4)",
    isReady: false,
    paymentPlan: "1% Monthly (Post-Handover Available)",
    roi: 9.4,
    developer: "Binghatti Developers",
    image: "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80",
    description: "Signature hyper-tower design featuring private balcony plunge pools, ultra-contemporary architectural angles, and automated AI smart home lighting, climate, and sound systems.",
    amenities: ["Private Balcony Plunge Pool", "AI Smart Automation", "Sky Garden Lounge", "Crossfit Gym", "Electric Car Chargers"],
    type: "Apartment"
  },
  {
    id: "prop-12",
    title: "Creek Horizon Signature Duplex",
    community: "Dubai Creek Harbour",
    price: 3750000,
    bedrooms: 3,
    bathrooms: 4,
    sizeSqFt: 2100,
    handoverYear: "2025 (Q3)",
    isReady: false,
    paymentPlan: "60/40 (3-Year Post Handover)",
    roi: 8.1,
    developer: "Emaar Properties",
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
    description: "Dramatic double-height living room overlooking the vibrant marina yachts and the sunset horizon of Downtown Dubai skyline. Master suite features a freestanding soaking tub with panoramic skyline glazing.",
    amenities: ["Double-Height Ceilings", "Private Observation Deck", "Boutique Retail Podium", "Temperature-Controlled Pools", "Direct Marina Access"],
    type: "Duplex Apartment"
  }
];

const DEFAULT_LEADS = [
  {
    id: "lead-1",
    name: "Tariq Al-Mansoor",
    phone: "+971529124455",
    email: "tariq.mansoor@investmentcorp.ae",
    budget: "12,000,000 - 15,000,000 AED",
    preferredDate: "2026-12-05",
    propertyInterested: "Palm Azure Sky Villa (Palm Jumeirah)",
    status: "Viewing Scheduled",
    notes: "HNWI cash buyer looking for private beachfront property. Requested VIP limousine pickup from DIFC.",
    createdAt: "2026-11-28T09:30:00Z"
  },
  {
    id: "lead-2",
    name: "Sarah Jenkins",
    phone: "+447911123456",
    email: "sarah.jenkins@londontech.co.uk",
    budget: "2,000,000 - 2,500,000 AED",
    preferredDate: "2026-12-08",
    propertyInterested: "Marina Bayfront Residences (Dubai Marina)",
    status: "Contacted",
    notes: "UK ex-pat relocating to Dubai in January. Needs 2-bedroom with flexible payment plan or mortgage.",
    createdAt: "2026-11-28T14:15:00Z"
  },
  {
    id: "lead-3",
    name: "Rajesh Sharma",
    phone: "+919820012345",
    email: "rajesh.sharma@mumbaiholdings.in",
    budget: "600,000 - 1,500,000 AED",
    preferredDate: "2026-12-10",
    propertyInterested: "Parkside Haven Investor Suite (JVC)",
    status: "New",
    notes: "International investor seeking high rental yields (>9%). Inquired about UAE Golden Visa eligibility.",
    createdAt: "2026-11-29T10:45:00Z"
  },
  {
    id: "lead-4",
    name: "Alexander Petrov",
    phone: "+971507771234",
    email: "a.petrov@genevacapital.ch",
    budget: "4,500,000 - 5,000,000 AED",
    preferredDate: "2026-12-03",
    propertyInterested: "The Address Opera View (Downtown Dubai)",
    status: "Viewing Scheduled",
    notes: "Interested in Burj Khalifa view for luxury holiday home and short-term Airbnb rental management.",
    createdAt: "2026-11-29T11:20:00Z"
  }
];

// Storage Keys
const STORAGE_KEYS = {
  AGENCY: "dubaiprop_agency_profile",
  PROPERTIES: "dubaiprop_properties_inventory",
  LEADS: "dubaiprop_leads_crm",
  SETTINGS: "dubaiprop_user_settings",
  CHAT_HISTORY: "dubaiprop_chat_history",
  ADMIN_PASSWORD_HASH: "dubaiprop_admin_password_hash"
};

const SESSION_KEYS = {
  ADMIN_AUTH: "dubaiprop_admin_auth_session"
};

// Precomputed SHA-256 digest so no plaintext credential exists in client source or storage
const DEFAULT_ADMIN_PASSWORD_HASH = "54d8963a407354036e5cb1970f37b12f0787925165138804d4a08b2b1d70c65c";

function sha256Hex(str) {
  const bytes = new TextEncoder().encode(str);
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];
  let H = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
  ];
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const rotr = (n, x) => (x >>> n) | (x << (32 - n));
  const W = new Uint32Array(64);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) W[i] = view.getUint32(offset + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(7, W[i - 15]) ^ rotr(18, W[i - 15]) ^ (W[i - 15] >>> 3);
      const s1 = rotr(17, W[i - 2]) ^ rotr(19, W[i - 2]) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ ((~e) & g);
      const temp1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + temp1) >>> 0;
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }
    H = [
      (H[0] + a) >>> 0, (H[1] + b) >>> 0, (H[2] + c) >>> 0, (H[3] + d) >>> 0,
      (H[4] + e) >>> 0, (H[5] + f) >>> 0, (H[6] + g) >>> 0, (H[7] + h) >>> 0
    ];
  }
  return H.map(n => n.toString(16).padStart(8, '0')).join('');
}

// Global Store Helper Functions
const DubaiPropData = {
  getAdminPasswordHash() {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.ADMIN_PASSWORD_HASH);
      if (stored && /^[a-f0-9]{64}$/i.test(stored.trim())) return stored.trim().toLowerCase();
    } catch (e) {
      console.warn("Error reading admin credentials", e);
    }
    return DEFAULT_ADMIN_PASSWORD_HASH;
  },

  validateStrongPassword(password) {
    if (!password || typeof password !== 'string') {
      return { valid: false, score: 0, message: "Password is required." };
    }
    const checks = {
      length: password.length >= 8,
      upper: /[A-Z]/.test(password),
      lower: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[^A-Za-z0-9\s]/.test(password)
    };
    const score = Object.values(checks).filter(Boolean).length;
    const missing = [];
    if (!checks.length) missing.push("8+ characters");
    if (!checks.upper) missing.push("1 uppercase letter");
    if (!checks.lower) missing.push("1 lowercase letter");
    if (!checks.number) missing.push("1 number");
    if (!checks.special) missing.push("1 special character");

    return {
      valid: missing.length === 0,
      score,
      checks,
      message: missing.length === 0
        ? "Strong password"
        : `Password must include ${missing.join(", ")}.`
    };
  },

  setAdminPassword(newPassword) {
    try {
      if (!newPassword || typeof newPassword !== 'string') return false;
      localStorage.setItem(STORAGE_KEYS.ADMIN_PASSWORD_HASH, sha256Hex(newPassword.trim()));
      return true;
    } catch (e) {
      console.error("Error saving admin password", e);
      return false;
    }
  },

  verifyAdminPassword(password) {
    if (!password || typeof password !== 'string') return false;
    return sha256Hex(password.trim()) === this.getAdminPasswordHash();
  },

  isAdminAuthenticated() {
    try {
      return sessionStorage.getItem(SESSION_KEYS.ADMIN_AUTH) === "true";
    } catch (e) {
      return false;
    }
  },

  setAdminAuthenticated(isAuthenticated) {
    try {
      if (isAuthenticated) {
        sessionStorage.setItem(SESSION_KEYS.ADMIN_AUTH, "true");
      } else {
        sessionStorage.removeItem(SESSION_KEYS.ADMIN_AUTH);
      }
      return true;
    } catch (e) {
      return false;
    }
  },
  getAgency() {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.AGENCY);
      if (stored) return { ...DEFAULT_AGENCY, ...JSON.parse(stored) };
    } catch (e) {
      console.warn("Error reading agency profile, using defaults", e);
    }
    return { ...DEFAULT_AGENCY };
  },

  saveAgency(data) {
    try {
      localStorage.setItem(STORAGE_KEYS.AGENCY, JSON.stringify(data));
      return true;
    } catch (e) {
      console.error("Error saving agency profile", e);
      return false;
    }
  },

  getProperties() {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.PROPERTIES);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn("Error reading properties, using defaults", e);
    }
    return [...DEFAULT_PROPERTIES];
  },

  saveProperties(properties) {
    try {
      localStorage.setItem(STORAGE_KEYS.PROPERTIES, JSON.stringify(properties));
      return true;
    } catch (e) {
      console.error("Error saving properties", e);
      return false;
    }
  },

  getLeads() {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.LEADS);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.warn("Error reading leads, using defaults", e);
    }
    return [...DEFAULT_LEADS];
  },

  saveLeads(leads) {
    try {
      localStorage.setItem(STORAGE_KEYS.LEADS, JSON.stringify(leads));
      return true;
    } catch (e) {
      console.error("Error saving leads", e);
      return false;
    }
  },

  getSettings() {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.warn("Error reading settings", e);
    }
    return {
      geminiApiKey: "",
      geminiModel: "gemini-1.5-flash",
      temperature: 0.7
    };
  },

  saveSettings(settings) {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
      return true;
    } catch (e) {
      console.error("Error saving settings", e);
      return false;
    }
  },

  resetAllToDefaults() {
    try {
      localStorage.removeItem(STORAGE_KEYS.AGENCY);
      localStorage.removeItem(STORAGE_KEYS.PROPERTIES);
      localStorage.removeItem(STORAGE_KEYS.LEADS);
      localStorage.removeItem(STORAGE_KEYS.SETTINGS);
      localStorage.removeItem(STORAGE_KEYS.CHAT_HISTORY);
      return true;
    } catch (e) {
      console.error("Error resetting data", e);
      return false;
    }
  }
};
