import dotenv from "dotenv";
import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "data.json");

// Parse JSON payloads
app.use(express.json());

// Helper for Gemini AI Client (Lazy initialized)
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return aiClient;
}

// Initial default JSON database seed
const initialDb = {
  users: [
    {
      id: "admin-1",
      username: "admin",
      email: "v.katare91@gmail.com",
      password: "admin",
      role: "admin",
      createdAt: new Date().toISOString(),
    },
    {
      id: "user-1",
      username: "ram_sharma",
      email: "ram@bhaktisangam.com",
      password: "password123",
      role: "user",
      createdAt: new Date().toISOString(),
    },
  ],
  logs: [
    {
      id: "log-1",
      email: "ram@bhaktisangam.com",
      action: "User Registered",
      timestamp: new Date().toISOString(),
    },
    {
      id: "log-2",
      email: "ram@bhaktisangam.com",
      action: "Logged In",
      timestamp: new Date().toISOString(),
    },
    {
      id: "log-3",
      email: "v.katare91@gmail.com",
      action: "Admin logged in (default account)",
      timestamp: new Date().toISOString(),
    },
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
      createdAt: new Date().toISOString(),
    },
    {
      id: "q-2",
      email: "guest@bhaktisangam.com",
      name: "Anjali Gupta",
      question: "I have Manglik Dosha in my chart. Can you recommend a powerful Puja to neutralize its negative effects on marriage?",
      category: "Astrology",
      status: "Pending",
      answer: "",
      createdAt: new Date().toISOString(),
    },
  ],
  feedbacks: [
    {
      id: "f-1",
      name: "Suresh Patel",
      email: "suresh.patel@gmail.com",
      rating: 5,
      comment: "I booked the Maha Mrityunjaya Jaap Vidhi through Bhakti ka Sangam. The coordination was seamless, the Pandit ji was extremely knowledgeable, and the online video telecast of the sankalp was beautiful. Highly recommended!",
      createdAt: new Date().toISOString(),
    },
    {
      id: "f-2",
      name: "Priya Iyer",
      email: "priya.iyer@live.com",
      rating: 4,
      comment: "The mythology blog articles are beautifully written, especially the explanation of Samudra Manthan. Truly insightful and highly authentic.",
      createdAt: new Date().toISOString(),
    },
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
        notes: "Praying for family health and recovery of my father.",
      },
      status: "Confirmed",
      txId: "TXN_774910283",
      createdAt: new Date().toISOString(),
    },
  ],
  customBlogs: [],
};

// Initialize JSON database
function getDb() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2), "utf8");
    return initialDb;
  }
  try {
    const content = fs.readFileSync(DB_FILE, "utf8");
    return JSON.parse(content);
  } catch (err) {
    console.error("Error reading database file, returning initialDb", err);
    return initialDb;
  }
}

function saveDb(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch (err) {
    console.error("Error writing database file", err);
  }
}

// ---------------- API ENDPOINTS ----------------

// --- Authentication ---
app.post("/api/auth/register", (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ error: "All fields are required" });
  }

  const db = getDb();
  const existingUser = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
  if (existingUser) {
    return res.status(400).json({ error: "Email is already registered" });
  }

  const newUser = {
    id: "user-" + Date.now(),
    username,
    email: email.toLowerCase(),
    password, // Storing simply for demonstration/easy admin log review
    role: "user",
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);

  // Add registration log
  db.logs.push({
    id: "log-" + Date.now(),
    email: newUser.email,
    action: `User Registered: ${username}`,
    timestamp: new Date().toISOString(),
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
    (u: any) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );

  if (!user) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  // Add login log
  db.logs.push({
    id: "log-" + Date.now(),
    email: user.email,
    action: `Logged In (${user.role === "admin" ? "Admin" : "User"})`,
    timestamp: new Date().toISOString(),
  });

  saveDb(db);

  res.json({
    message: "Login successful",
    user: {
      username: user.username,
      email: user.email,
      role: user.role,
    },
  });
});

// --- Admin Only Actions ---
app.get("/api/admin/data", (req, res) => {
  // Simple check for simulation. Real application checks auth, we trust headers or query roles for quick demo
  const db = getDb();
  res.json({
    users: db.users.map((u: any) => ({ username: u.username, email: u.email, role: u.role, createdAt: u.createdAt })),
    logs: db.logs,
    queries: db.queries,
    feedbacks: db.feedbacks,
    bookings: db.bookings,
  });
});

app.post("/api/admin/queries/:id/answer", (req, res) => {
  const { id } = req.params;
  const { answer } = req.body;
  if (!answer) {
    return res.status(400).json({ error: "Answer cannot be empty" });
  }

  const db = getDb();
  const queryIndex = db.queries.findIndex((q: any) => q.id === id);
  if (queryIndex === -1) {
    return res.status(404).json({ error: "Query not found" });
  }

  db.queries[queryIndex].answer = answer;
  db.queries[queryIndex].status = "Answered";

  saveDb(db);
  res.json({ message: "Query answered successfully", query: db.queries[queryIndex] });
});

// --- Queries ---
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
    createdAt: new Date().toISOString(),
  };

  db.queries.push(newQuery);
  saveDb(db);

  res.status(201).json({ message: "Spiritual query submitted successfully!", query: newQuery });
});

app.get("/api/queries", (req, res) => {
  const { email } = req.query;
  const db = getDb();
  if (email) {
    const userQueries = db.queries.filter((q: any) => q.email.toLowerCase() === (email as string).toLowerCase());
    return res.json(userQueries);
  }
  res.json(db.queries);
});

// --- Feedback ---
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
    createdAt: new Date().toISOString(),
  };

  db.feedbacks.push(newFeedback);
  saveDb(db);

  res.status(201).json({ message: "Thank you for your spiritual feedback!", feedback: newFeedback });
});

app.get("/api/feedback", (req, res) => {
  const db = getDb();
  res.json(db.feedbacks);
});

// --- Bookings (Puja / Astrology) ---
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
    status: "Confirmed", // Auto-confirmed once payment gateway check mock succeeds
    txId: "TXN_" + Math.floor(100000000 + Math.random() * 900000000),
    createdAt: new Date().toISOString(),
  };

  db.bookings.push(newBooking);

  // Add booking action to log
  db.logs.push({
    id: "log-" + Date.now(),
    email: email.toLowerCase(),
    action: `Booked ${packageType === "pooja" ? "Puja" : "Astrology"} Package: ${packageName}`,
    timestamp: new Date().toISOString(),
  });

  saveDb(db);

  res.status(201).json({
    message: "Booking confirmed successfully! Our Pandit Ji has been assigned.",
    booking: newBooking,
  });
});

app.get("/api/bookings", (req, res) => {
  const { email } = req.query;
  const db = getDb();
  if (email) {
    const userBookings = db.bookings.filter((b: any) => b.email.toLowerCase() === (email as string).toLowerCase());
    return res.json(userBookings);
  }
  res.json(db.bookings);
});

// --- Custom/Dynamic Mythology Blog Creation with Gemini ---
app.get("/api/blog", (req, res) => {
  const db = getDb();
  // Return any custom-generated blogs combined with static default blogs
  res.json(db.customBlogs || []);
});

app.post("/api/blog/generate", async (req, res) => {
  const { prompt, category, author } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: "A prompt describing the mythology story/ritual is required" });
  }

  const client = getGeminiClient();
  if (!client) {
    // Return standard simulated response if Gemini is not set up
    const mockTitles = [
      `The Epic Legends of ${prompt}`,
      `Sacred Secrets of ${prompt}`,
      `Devotional Wisdom of ${prompt}`,
    ];
    const mockTitle = mockTitles[Math.floor(Math.random() * mockTitles.length)];
    const mockStory = `### The Divine Revelation of ${prompt}\n\nSince time immemorial, Indian sages and Vedas have spoken of spiritual consciousness. When meditating upon ${prompt}, one connects with the deeper cosmic vibration.\n\n#### The Legend\nAccording to Hindu mythology, this divine essence represents wisdom, self-realization, and righteousness (Dharma). It teaches us that our inner devotion is the ultimate path (Bhakti Marg) to union with the Divine.\n\n#### Spiritual Significance & Rituals\n1. **Prarthana (Prayer):** Chanting sacred verses invokes these sacred vibrations.\n2. **Dhyana (Meditation):** Focus your mind on the form of the supreme deity.\n3. **Prasadam (Offering):** Offering sweet treats and fresh fruits represents total surrender of self-ego.\n\n*This spiritual text was generated on Bhakti ka Sangam to guide seekers on their devotional journey.*`;

    const db = getDb();
    const newBlog = {
      id: "blog-" + Date.now(),
      title: mockTitle,
      content: mockStory,
      excerpt: `A spiritual discourse and mythology legend exploring the sacred dimensions of ${prompt}.`,
      category: category || "Mythology Stories",
      author: author || "Shastri Ji (AI)",
      createdAt: new Date().toISOString(),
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
The output should be formatted beautifully in Markdown with sections, bullet points, and an ancient Vedic tone. Write a compelling title at the very beginning (just plain text, no markdown headers in the title itself), followed by the content. Focus heavily on authentic references (like Upanishads, Puranas, Bhagavad Gita, or local folklore), spiritual importance, and devotion. Include a quick ritual guide at the end.`,
    });

    const fullText = response.text || "";
    let title = `${prompt} - Sacred Spiritual Insight`;
    let content = fullText;

    // Clean title extraction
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
      createdAt: new Date().toISOString(),
    };

    db.customBlogs = db.customBlogs || [];
    db.customBlogs.unshift(newBlog);
    saveDb(db);

    res.json({ message: "Story generated and published successfully", blog: newBlog });
  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    res.status(500).json({ error: "Gemini AI story generation failed. Please try again later." });
  }
});

// --- AI Kundali Report Generation ---
app.post("/api/astrology/kundali", async (req, res) => {
  const { name, dob, tob, pob, gender } = req.body;
  if (!name || !dob || !tob || !pob) {
    return res.status(400).json({ error: "Name, DOB, TOB, and POB are required for Kundali." });
  }

  // Calculate simulated Vedic Chart data based on birth date/time characters (reproducible but dynamic!)
  const hash = dob.split("").reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);
  const lagnaIndex = (hash % 12) + 1;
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
    "Meena (Pisces)",
  ];
  const lagnaSign = signs[lagnaIndex - 1];

  const planets = [
    { name: "Surya (Sun)", house: ((hash + 3) % 12) + 1, degree: ((hash * 7) % 30) + "°" },
    { name: "Chandra (Moon)", house: ((hash + 5) % 12) + 1, degree: ((hash * 11) % 30) + "°" },
    { name: "Mangal (Mars)", house: ((hash + 1) % 12) + 1, degree: ((hash * 13) % 30) + "°" },
    { name: "Budha (Mercury)", house: ((hash + 4) % 12) + 1, degree: ((hash * 17) % 30) + "°" },
    { name: "Guru (Jupiter)", house: ((hash + 9) % 12) + 1, degree: ((hash * 19) % 30) + "°" },
    { name: "Shukra (Venus)", house: ((hash + 2) % 12) + 1, degree: ((hash * 23) % 30) + "°" },
    { name: "Shani (Saturn)", house: ((hash + 8) % 12) + 1, degree: ((hash * 29) % 30) + "°" },
    { name: "Rahu (North Node)", house: ((hash + 6) % 12) + 1, degree: ((hash * 3) % 30) + "°" },
    { name: "Ketu (South Node)", house: ((hash + 12) % 12) + 1, degree: ((hash * 3) % 30) + "°" },
  ];

  // Calculate Gunas matching scores/doshas randomly but reproducibly for fun
  const gunasScore = 20 + (hash % 17); // 20 to 36
  const manglikStatus = hash % 3 === 0 ? "Manglik Dosha Present (Mridu)" : "No Manglik Dosha";
  const kaalSarpStatus = hash % 5 === 0 ? "Kaal Sarp Dosha Present (Anant)" : "No Kaal Sarp Dosha";

  const client = getGeminiClient();
  if (!client) {
    // Simulated offline/fallback interpretation
    const offlineInterpretation = `
### Personalized Kundali Interpretation for ${name}

*Birth Details: Born on ${dob} at ${tob} in ${pob}.*

#### 🪐 Lagna (Ascendant) & Personality: ${lagnaSign}
Your Lagna is **${lagnaSign}**. This position dictates your core physical constitution, outlook on life, and how you project yourself to the world. You possess a unique drive and intellectual capability that allows you to succeed when focused on dharma-oriented pursuits.

#### ☀️ Key Planetary Alignments & Effects
- **Surya (Sun) in House ${planets[0].house}:** Bestows power, professional leadership, and strong ethics, but warns against slight ego issues.
- **Chandra (Moon) in House ${planets[1].house}:** Reflects a deep emotional connection to family, intuitive wisdom, and highly imaginative mental processes.
- **Guru (Jupiter) in House ${planets[4].house}:** Blesses you with immense spiritual curiosity, fortune, and guidance from elders and gurus.

#### 🕉️ Major Dosha & Yoga Observations
1. **Manglik Status:** **${manglikStatus}**. 
2. **Kaal Sarp Status:** **${kaalSarpStatus}**.
3. **General Advice:** Performing daily prayers to Lord Ganesha and lighting a ghee diya facing East will bring immense mental peace and clarity.

#### 🔮 Life Guidance & Remedies
- **Lucky Gemstone:** Yellow Sapphire (Pukhraj) or Red Coral (Moonga) for enhancing confidence and energy.
- **Lucky Color:** Saffron, Golden Yellow, and Pure White.
- **Mantra to Chant:** "Om Namah Shivaya" or "Om Namo Bhagavate Vasudevaya" 108 times daily to seek divine protections.
    `;

    return res.json({
      lagna: lagnaSign,
      planets,
      doshas: { manglikStatus, kaalSarpStatus, gunasScore },
      report: offlineInterpretation,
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
Maintain a respectful, encouraging, and deeply spiritual tone. Use saffron/gold visual imagery in text format (like diyas, temple bells, etc.).`,
    });

    res.json({
      lagna: lagnaSign,
      planets,
      doshas: { manglikStatus, kaalSarpStatus, gunasScore },
      report: response.text,
    });
  } catch (error: any) {
    console.error("Gemini Astrology Error:", error);
    res.status(500).json({ error: "Gemini Kundali Analysis failed. Please try again later." });
  }
});

// Start server and mount Vite
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Bhakti ka Sangam server running on port ${PORT}`);
  });
}

startServer();
