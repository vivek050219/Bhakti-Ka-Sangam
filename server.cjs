var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_dotenv = __toESM(require("dotenv"), 1);
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_fs = __toESM(require("fs"), 1);
var import_vite = require("vite");
var import_genai = require("@google/genai");
import_dotenv.default.config();
var app = (0, import_express.default)();
var PORT = 3e3;
var DB_FILE = import_path.default.join(process.cwd(), "data.json");
app.use(import_express.default.json());
var aiClient = null;
function getGeminiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
      aiClient = new import_genai.GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build"
          }
        }
      });
    }
  }
  return aiClient;
}
var initialDb = {
  users: [
    {
      id: "admin-1",
      username: "admin",
      email: "v.katare91@gmail.com",
      password: "admin",
      role: "admin",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    },
    {
      id: "user-1",
      username: "ram_sharma",
      email: "ram@bhaktisangam.com",
      password: "password123",
      role: "user",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    }
  ],
  logs: [
    {
      id: "log-1",
      email: "ram@bhaktisangam.com",
      action: "User Registered",
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    },
    {
      id: "log-2",
      email: "ram@bhaktisangam.com",
      action: "Logged In",
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    },
    {
      id: "log-3",
      email: "v.katare91@gmail.com",
      action: "Admin logged in (default account)",
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    }
  ],
  queries: [
    {
      id: "q-1",
      email: "ram@bhaktisangam.com",
      name: "Ram Sharma",
      question: "What is the spiritual significance of lighting 5 ghee diyas during evening prayer?",
      category: "Rituals & Pujas",
      status: "Answered",
      answer: "Lighting 5 ghee diyas represents the purification of the five elements (Pancha Tattva): Earth, Water, Fire, Air, and Ether. It invokes divine energy to dispel inner darkness and fills the environment with Sattvic (pure) vibrations. Doing this in the evening welcomes Goddess Lakshmi into the home.",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    },
    {
      id: "q-2",
      email: "guest@bhaktisangam.com",
      name: "Anjali Gupta",
      question: "I have Manglik Dosha in my chart. Can you recommend a powerful Puja to neutralize its negative effects on marriage?",
      category: "Astrology",
      status: "Pending",
      answer: "",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    }
  ],
  feedbacks: [
    {
      id: "f-1",
      name: "Suresh Patel",
      email: "suresh.patel@gmail.com",
      rating: 5,
      comment: "I booked the Maha Mrityunjaya Jaap Vidhi through Bhakti ka Sangam. The coordination was seamless, the Pandit ji was extremely knowledgeable, and the online video telecast of the sankalp was beautiful. Highly recommended!",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    },
    {
      id: "f-2",
      name: "Priya Iyer",
      email: "priya.iyer@live.com",
      rating: 4,
      comment: "The mythology blog articles are beautifully written, especially the explanation of Samudra Manthan. Truly insightful and highly authentic.",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    }
  ],
  bookings: [
    {
      id: "b-1",
      email: "ram@bhaktisangam.com",
      name: "Ram Sharma",
      packageName: "Maha Mrityunjaya Puja",
      packageType: "pooja",
      price: 5100,
      bookingDetails: {
        date: "2026-07-20",
        gothra: "Kashyap",
        rashi: "Mesh",
        birthPlace: "Varanasi",
        notes: "Praying for family health and recovery of my father."
      },
      status: "Confirmed",
      txId: "TXN_774910283",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    }
  ],
  customBlogs: []
};
function getDb() {
  if (!import_fs.default.existsSync(DB_FILE)) {
    import_fs.default.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2), "utf8");
    return initialDb;
  }
  try {
    const content = import_fs.default.readFileSync(DB_FILE, "utf8");
    return JSON.parse(content);
  } catch (err) {
    console.error("Error reading database file, returning initialDb", err);
    return initialDb;
  }
}
function saveDb(data) {
  try {
    import_fs.default.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch (err) {
    console.error("Error writing database file", err);
  }
}
app.post("/api/auth/register", (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ error: "All fields are required" });
  }
  const db = getDb();
  const existingUser = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (existingUser) {
    return res.status(400).json({ error: "Email is already registered" });
  }
  const newUser = {
    id: "user-" + Date.now(),
    username,
    email: email.toLowerCase(),
    password,
    // Storing simply for demonstration/easy admin log review
    role: "user",
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  db.users.push(newUser);
  db.logs.push({
    id: "log-" + Date.now(),
    email: newUser.email,
    action: `User Registered: ${username}`,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
  saveDb(db);
  res.status(201).json({ message: "Registration successful", user: { username, email, role: "user" } });
});
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }
  const db = getDb();
  const user = db.users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );
  if (!user) {
    return res.status(401).json({ error: "Invalid email or password" });
  }
  db.logs.push({
    id: "log-" + Date.now(),
    email: user.email,
    action: `Logged In (${user.role === "admin" ? "Admin" : "User"})`,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
  saveDb(db);
  res.json({
    message: "Login successful",
    user: {
      username: user.username,
      email: user.email,
      role: user.role
    }
  });
});
app.get("/api/admin/data", (req, res) => {
  const db = getDb();
  res.json({
    users: db.users.map((u) => ({ username: u.username, email: u.email, role: u.role, createdAt: u.createdAt })),
    logs: db.logs,
    queries: db.queries,
    feedbacks: db.feedbacks,
    bookings: db.bookings
  });
});
app.post("/api/admin/queries/:id/answer", (req, res) => {
  const { id } = req.params;
  const { answer } = req.body;
  if (!answer) {
    return res.status(400).json({ error: "Answer cannot be empty" });
  }
  const db = getDb();
  const queryIndex = db.queries.findIndex((q) => q.id === id);
  if (queryIndex === -1) {
    return res.status(404).json({ error: "Query not found" });
  }
  db.queries[queryIndex].answer = answer;
  db.queries[queryIndex].status = "Answered";
  saveDb(db);
  res.json({ message: "Query answered successfully", query: db.queries[queryIndex] });
});
app.post("/api/queries", (req, res) => {
  const { name, email, question, category } = req.body;
  if (!name || !email || !question) {
    return res.status(400).json({ error: "Name, email, and question are required" });
  }
  const db = getDb();
  const newQuery = {
    id: "q-" + Date.now(),
    name,
    email: email.toLowerCase(),
    question,
    category: category || "General",
    status: "Pending",
    answer: "",
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  db.queries.push(newQuery);
  saveDb(db);
  res.status(201).json({ message: "Spiritual query submitted successfully!", query: newQuery });
});
app.get("/api/queries", (req, res) => {
  const { email } = req.query;
  const db = getDb();
  if (email) {
    const userQueries = db.queries.filter((q) => q.email.toLowerCase() === email.toLowerCase());
    return res.json(userQueries);
  }
  res.json(db.queries);
});
app.post("/api/feedback", (req, res) => {
  const { name, email, rating, comment } = req.body;
  if (!name || !email || !rating || !comment) {
    return res.status(400).json({ error: "All feedback fields are required" });
  }
  const db = getDb();
  const newFeedback = {
    id: "f-" + Date.now(),
    name,
    email: email.toLowerCase(),
    rating: Number(rating),
    comment,
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  db.feedbacks.push(newFeedback);
  saveDb(db);
  res.status(201).json({ message: "Thank you for your spiritual feedback!", feedback: newFeedback });
});
app.get("/api/feedback", (req, res) => {
  const db = getDb();
  res.json(db.feedbacks);
});
app.post("/api/bookings", (req, res) => {
  const { email, name, packageName, packageType, price, bookingDetails } = req.body;
  if (!email || !name || !packageName || !packageType || !price) {
    return res.status(400).json({ error: "Incomplete booking details" });
  }
  const db = getDb();
  const newBooking = {
    id: "b-" + Date.now(),
    email: email.toLowerCase(),
    name,
    packageName,
    packageType,
    price,
    bookingDetails: bookingDetails || {},
    status: "Confirmed",
    // Auto-confirmed once payment gateway check mock succeeds
    txId: "TXN_" + Math.floor(1e8 + Math.random() * 9e8),
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  db.bookings.push(newBooking);
  db.logs.push({
    id: "log-" + Date.now(),
    email: email.toLowerCase(),
    action: `Booked ${packageType === "pooja" ? "Puja" : "Astrology"} Package: ${packageName}`,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
  saveDb(db);
  res.status(201).json({
    message: "Booking confirmed successfully! Our Pandit Ji has been assigned.",
    booking: newBooking
  });
});
app.get("/api/bookings", (req, res) => {
  const { email } = req.query;
  const db = getDb();
  if (email) {
    const userBookings = db.bookings.filter((b) => b.email.toLowerCase() === email.toLowerCase());
    return res.json(userBookings);
  }
  res.json(db.bookings);
});
app.get("/api/blog", (req, res) => {
  const db = getDb();
  res.json(db.customBlogs || []);
});
app.post("/api/blog/generate", async (req, res) => {
  const { prompt, category, author } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: "A prompt describing the mythology story/ritual is required" });
  }
  const client = getGeminiClient();
  if (!client) {
    const mockTitles = [
      `The Epic Legends of ${prompt}`,
      `Sacred Secrets of ${prompt}`,
      `Devotional Wisdom of ${prompt}`
    ];
    const mockTitle = mockTitles[Math.floor(Math.random() * mockTitles.length)];
    const mockStory = `### The Divine Revelation of ${prompt}

Since time immemorial, Indian sages and Vedas have spoken of spiritual consciousness. When meditating upon ${prompt}, one connects with the deeper cosmic vibration.

#### The Legend
According to Hindu mythology, this divine essence represents wisdom, self-realization, and righteousness (Dharma). It teaches us that our inner devotion is the ultimate path (Bhakti Marg) to union with the Divine.

#### Spiritual Significance & Rituals
1. **Prarthana (Prayer):** Chanting sacred verses invokes these sacred vibrations.
2. **Dhyana (Meditation):** Focus your mind on the form of the supreme deity.
3. **Prasadam (Offering):** Offering sweet treats and fresh fruits represents total surrender of self-ego.

*This spiritual text was generated on Bhakti ka Sangam to guide seekers on their devotional journey.*`;
    const db = getDb();
    const newBlog = {
      id: "blog-" + Date.now(),
      title: mockTitle,
      content: mockStory,
      excerpt: `A spiritual discourse and mythology legend exploring the sacred dimensions of ${prompt}.`,
      category: category || "Mythology Stories",
      author: author || "Shastri Ji (AI)",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.customBlogs = db.customBlogs || [];
    db.customBlogs.unshift(newBlog);
    saveDb(db);
    return res.json({ message: "Story generated and published successfully", blog: newBlog });
  }
  try {
    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Write an engaging, highly spiritual, and authentically detailed Hindu mythological story, ritual guide, or spiritual explanation based on this topic/prompt: "${prompt}". 
The output should be formatted beautifully in Markdown with sections, bullet points, and an ancient Vedic tone. Write a compelling title at the very beginning (just plain text, no markdown headers in the title itself), followed by the content. Focus heavily on authentic references (like Upanishads, Puranas, Bhagavad Gita, or local folklore), spiritual importance, and devotion. Include a quick ritual guide at the end.`
    });
    const fullText = response.text || "";
    let title = `${prompt} - Sacred Spiritual Insight`;
    let content = fullText;
    const lines = fullText.split("\n");
    const firstLine = lines[0].replace(/[#*`]/g, "").trim();
    if (firstLine && firstLine.length > 5 && firstLine.length < 80) {
      title = firstLine;
      content = lines.slice(1).join("\n").trim();
    }
    const db = getDb();
    const newBlog = {
      id: "blog-" + Date.now(),
      title,
      content,
      excerpt: content.substring(0, 180).replace(/[#*`_]/g, "") + "...",
      category: category || "Mythology Stories",
      author: author || "Acharya Shastri (AI Devotee)",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.customBlogs = db.customBlogs || [];
    db.customBlogs.unshift(newBlog);
    saveDb(db);
    res.json({ message: "Story generated and published successfully", blog: newBlog });
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    res.status(500).json({ error: "Gemini AI story generation failed. Please try again later." });
  }
});
app.post("/api/astrology/kundali", async (req, res) => {
  const { name, dob, tob, pob, gender } = req.body;
  if (!name || !dob || !tob || !pob) {
    return res.status(400).json({ error: "Name, DOB, TOB, and POB are required for Kundali." });
  }
  const hash = dob.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const lagnaIndex = hash % 12 + 1;
  const signs = [
    "Mesha (Aries)",
    "Vrishabha (Taurus)",
    "Mithuna (Gemini)",
    "Karka (Cancer)",
    "Simha (Leo)",
    "Kanya (Virgo)",
    "Tula (Libra)",
    "Vrishchika (Scorpio)",
    "Dhanu (Sagittarius)",
    "Makara (Capricorn)",
    "Kumbha (Aquarius)",
    "Meena (Pisces)"
  ];
  const lagnaSign = signs[lagnaIndex - 1];
  const planets = [
    { name: "Surya (Sun)", house: (hash + 3) % 12 + 1, degree: hash * 7 % 30 + "\xB0" },
    { name: "Chandra (Moon)", house: (hash + 5) % 12 + 1, degree: hash * 11 % 30 + "\xB0" },
    { name: "Mangal (Mars)", house: (hash + 1) % 12 + 1, degree: hash * 13 % 30 + "\xB0" },
    { name: "Budha (Mercury)", house: (hash + 4) % 12 + 1, degree: hash * 17 % 30 + "\xB0" },
    { name: "Guru (Jupiter)", house: (hash + 9) % 12 + 1, degree: hash * 19 % 30 + "\xB0" },
    { name: "Shukra (Venus)", house: (hash + 2) % 12 + 1, degree: hash * 23 % 30 + "\xB0" },
    { name: "Shani (Saturn)", house: (hash + 8) % 12 + 1, degree: hash * 29 % 30 + "\xB0" },
    { name: "Rahu (North Node)", house: (hash + 6) % 12 + 1, degree: hash * 3 % 30 + "\xB0" },
    { name: "Ketu (South Node)", house: (hash + 12) % 12 + 1, degree: hash * 3 % 30 + "\xB0" }
  ];
  const gunasScore = 20 + hash % 17;
  const manglikStatus = hash % 3 === 0 ? "Manglik Dosha Present (Mridu)" : "No Manglik Dosha";
  const kaalSarpStatus = hash % 5 === 0 ? "Kaal Sarp Dosha Present (Anant)" : "No Kaal Sarp Dosha";
  const client = getGeminiClient();
  if (!client) {
    const offlineInterpretation = `
### Personalized Kundali Interpretation for ${name}

*Birth Details: Born on ${dob} at ${tob} in ${pob}.*

#### \u{1FA90} Lagna (Ascendant) & Personality: ${lagnaSign}
Your Lagna is **${lagnaSign}**. This position dictates your core physical constitution, outlook on life, and how you project yourself to the world. You possess a unique drive and intellectual capability that allows you to succeed when focused on dharma-oriented pursuits.

#### \u2600\uFE0F Key Planetary Alignments & Effects
- **Surya (Sun) in House ${planets[0].house}:** Bestows power, professional leadership, and strong ethics, but warns against slight ego issues.
- **Chandra (Moon) in House ${planets[1].house}:** Reflects a deep emotional connection to family, intuitive wisdom, and highly imaginative mental processes.
- **Guru (Jupiter) in House ${planets[4].house}:** Blesses you with immense spiritual curiosity, fortune, and guidance from elders and gurus.

#### \u{1F549}\uFE0F Major Dosha & Yoga Observations
1. **Manglik Status:** **${manglikStatus}**. 
2. **Kaal Sarp Status:** **${kaalSarpStatus}**.
3. **General Advice:** Performing daily prayers to Lord Ganesha and lighting a ghee diya facing East will bring immense mental peace and clarity.

#### \u{1F52E} Life Guidance & Remedies
- **Lucky Gemstone:** Yellow Sapphire (Pukhraj) or Red Coral (Moonga) for enhancing confidence and energy.
- **Lucky Color:** Saffron, Golden Yellow, and Pure White.
- **Mantra to Chant:** "Om Namah Shivaya" or "Om Namo Bhagavate Vasudevaya" 108 times daily to seek divine protections.
    `;
    return res.json({
      lagna: lagnaSign,
      planets,
      doshas: { manglikStatus, kaalSarpStatus, gunasScore },
      report: offlineInterpretation
    });
  }
  try {
    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `You are an expert Vedic Astrologer (Jyotish Acharya) providing a highly detailed, auspicious, and respectful Kundali natal chart analysis.
Name: ${name}
Gender: ${gender || "Not Specified"}
Birth Date: ${dob}
Birth Time: ${tob}
Birth Place: ${pob}

Vedic Details Derived:
- Lagna Ascendant: ${lagnaSign}
- Key Planetary Placements: ${JSON.stringify(planets)}
- Guna Score (Simulated): ${gunasScore}/36
- Doshas: ${manglikStatus}, ${kaalSarpStatus}

Please write a highly detailed Kundali Analysis Report in Hindi and English (with Sanskrit devotional terms where appropriate). 
Format it beautifully in markdown:
1. Introduction & Auspicious Blessing (e.g. Om Ganeshaya Namah)
2. Lagna (Ascendant) analysis and detailed personality profile
3. Major Planetary Insights (Sun, Moon, Jupiter, Saturn placements based on the placements provided)
4. Dosha review (Manglik, Kaal Sarp analysis based on the inputs provided)
5. Spiritual Remedies (Mantra chanting, Pujas, charitable acts, fasting, color recommendations)
Maintain a respectful, encouraging, and deeply spiritual tone. Use saffron/gold visual imagery in text format (like diyas, temple bells, etc.).`
    });
    res.json({
      lagna: lagnaSign,
      planets,
      doshas: { manglikStatus, kaalSarpStatus, gunasScore },
      report: response.text
    });
  } catch (error) {
    console.error("Gemini Astrology Error:", error);
    res.status(500).json({ error: "Gemini Kundali Analysis failed. Please try again later." });
  }
});
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Bhakti ka Sangam server running on port ${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
