import React, { useState, useEffect } from "react";
import { User, Booking, Feedback } from "./types";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Diya from "./components/Diya";
import KundaliCreator from "./components/KundaliCreator";
import SpiritualChatbot from "./components/SpiritualChatbot";
import MythologyBlog from "./components/MythologyBlog";
import AdminPanel from "./components/AdminPanel";
import { POOJA_PACKAGES, ASTROLOGY_PACKAGES } from "./data";
import { 
  Sparkles, Calendar, Award, Phone, Mail, MapPin, Star, MessageSquare, 
  Clock, Shield, User as UserIcon, LogIn, Lock, HelpCircle, Heart,
  Compass, ShoppingBag, CheckCircle2, ChevronRight, X 
} from "lucide-react";

export default function App() {
  // Navigation & session state
  const [activeTab, setActiveTab] = useState<string>("home");
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);
  const [loginEmail, setLoginEmail] = useState<string>("");
  const [loginPassword, setLoginPassword] = useState<string>("");
  const [registerUsername, setRegisterUsername] = useState<string>("");
  const [registerEmail, setRegisterEmail] = useState<string>("");
  const [registerPassword, setRegisterPassword] = useState<string>("");
  const [isRegisterMode, setIsRegisterMode] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string>("");
  const [authSuccess, setAuthSuccess] = useState<string>("");

  // Booking & Gateway checkout state
  const [checkoutPackage, setCheckoutPackage] = useState<any | null>(null);
  const [checkoutType, setCheckoutType] = useState<"pooja" | "astrology">("pooja");
  const [gothra, setGothra] = useState<string>("");
  const [rashi, setRashi] = useState<string>("Mesh");
  const [birthPlace, setBirthPlace] = useState<string>("");
  const [bookingDate, setBookingDate] = useState<string>("");
  const [bookingNotes, setBookingNotes] = useState<string>("");
  const [showGateway, setShowGateway] = useState<boolean>(false);
  const [gatewayStep, setGatewayStep] = useState<"details" | "pay" | "success">("details");
  const [cardNumber, setCardNumber] = useState<string>("");
  const [cardExpiry, setCardExpiry] = useState<string>("");
  const [cardCVV, setCardCVV] = useState<string>("");
  const [mockBookingReceipt, setMockBookingReceipt] = useState<Booking | null>(null);

  // Feedback State
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [feedbackName, setFeedbackName] = useState<string>("");
  const [feedbackEmail, setFeedbackEmail] = useState<string>("");
  const [feedbackRating, setFeedbackRating] = useState<number>(5);
  const [feedbackComment, setFeedbackComment] = useState<string>("");
  const [feedbackSuccess, setFeedbackSuccess] = useState<string>("");

  // Contact Form State
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactSubject, setContactSubject] = useState("General Query");
  const [contactMessage, setContactMessage] = useState("");
  const [contactSuccess, setContactSuccess] = useState("");

  // Daily Panchang Data (derived based on local date: 2026-07-11)
  const panchangData = {
    date: "July 11, 2026 (Ashadha Krishna Dwadashi)",
    surya: "Surya Udaya: 05:32 AM | Surya Asta: 07:12 PM",
    tithi: "Krishna Dwadashi (ends at 04:15 PM, followed by Trayodashi / Pradosh)",
    nakshatra: "Krittika Nakshatra (ends at 08:30 PM)",
    yoga: "Vriddhi Yoga (highly auspicious for career, study, and property)",
    rahuKaal: "Rahu Kaal: 09:00 AM - 10:30 AM (avoid starting major business trades)",
  };

  // Initialize session and pull reviews
  useEffect(() => {
    // Read cached login sessions
    const session = localStorage.getItem("bhakti_session");
    if (session) {
      setCurrentUser(JSON.parse(session));
    }

    // Pull feedbacks
    fetchFeedbacks();
  }, []);

  const fetchFeedbacks = async () => {
    try {
      const res = await fetch("/api/feedback");
      if (res.ok) {
        const data = await res.json();
        setFeedbacks(data);
      }
    } catch (e) {
      console.error("Error fetching feedback, offline simulation active.");
    }
  };

  // Auth Handlers
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccess("");

    if (!loginEmail || !loginPassword) {
      setAuthError("Please fill out both email and password.");
      return;
    }

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Login credentials verification failed.");
      }

      setCurrentUser(data.user);
      localStorage.setItem("bhakti_session", JSON.stringify(data.user));
      setAuthSuccess("Auspicious Entry! Welcoming you back to Bhakti ka Sangam.");
      setTimeout(() => {
        setShowLoginModal(false);
        setAuthSuccess("");
        // Clear forms
        setLoginEmail("");
        setLoginPassword("");
      }, 1200);
    } catch (err: any) {
      setAuthError(err.message || "An unexpected error occurred during sign-in.");
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccess("");

    if (!registerUsername || !registerEmail || !registerPassword) {
      setAuthError("All fields are required to register.");
      return;
    }

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: registerUsername,
          email: registerEmail,
          password: registerPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Registration failed.");
      }

      setAuthSuccess("Registration successful! You may now log in.");
      setIsRegisterMode(false);
      setLoginEmail(registerEmail);
      setLoginPassword(registerPassword);
      
      // Clear forms
      setRegisterUsername("");
      setRegisterEmail("");
      setRegisterPassword("");
    } catch (err: any) {
      setAuthError(err.message || "An unexpected error occurred during signup.");
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("bhakti_session");
    setActiveTab("home");
  };

  // Feedback Handlers
  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackName || !feedbackEmail || !feedbackComment) return;

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: feedbackName,
          email: feedbackEmail,
          rating: feedbackRating,
          comment: feedbackComment,
        }),
      });

      if (res.ok) {
        setFeedbackSuccess("Har Har Mahadev! Thank you for sharing your spiritual review with us.");
        setFeedbackName("");
        setFeedbackEmail("");
        setFeedbackComment("");
        setFeedbackRating(5);
        fetchFeedbacks();
        setTimeout(() => setFeedbackSuccess(""), 4000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Booking Checkout & Payment Workflows
  const handleOpenCheckout = (pkg: any, type: "pooja" | "astrology") => {
    if (!currentUser) {
      setShowLoginModal(true);
      return;
    }
    setCheckoutPackage(pkg);
    setCheckoutType(type);
    setGatewayStep("details");
    setShowGateway(true);
  };

  const handleProceedToPayment = () => {
    if (checkoutType === "pooja" && (!bookingDate || !gothra)) {
      alert("Please fill out your auspicious Date and Gothra details for the Sankalpa.");
      return;
    }
    setGatewayStep("pay");
  };

  const handleProcessPayment = async () => {
    if (!cardNumber || !cardExpiry || !cardCVV) {
      alert("Please enter card details to verify transaction.");
      return;
    }

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: currentUser?.email,
          name: currentUser?.username,
          packageName: checkoutPackage.title,
          packageType: checkoutType,
          price: checkoutPackage.price,
          bookingDetails: {
            date: bookingDate,
            gothra,
            rashi,
            birthPlace,
            notes: bookingNotes,
          },
        }),
      });

      if (!res.ok) throw new Error("Booking registration failed.");
      
      const data = await res.json();
      setMockBookingReceipt(data.booking);
      setGatewayStep("success");
      
      // Clear forms
      setBookingDate("");
      setGothra("");
      setBirthPlace("");
      setBookingNotes("");
      setCardNumber("");
      setCardExpiry("");
      setCardCVV("");
    } catch (e) {
      alert("Payment processing simulated error. Please retry.");
    }
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName || !contactEmail || !contactMessage) return;

    setContactSuccess("Jai Shree Krishna! Your message was received securely in our temple desk. Our shastris will connect back via email.");
    setContactName("");
    setContactEmail("");
    setContactMessage("");
    setTimeout(() => setContactSuccess(""), 5000);
  };

  // Helper to pre-populate logins for testing
  const fillQuickLogin = (role: "user" | "admin") => {
    setIsRegisterMode(false);
    if (role === "admin") {
      setLoginEmail("v.katare91@gmail.com");
      setLoginPassword("admin");
    } else {
      setLoginEmail("ram@bhaktisangam.com");
      setLoginPassword("password123");
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#4A0E0E]">
      {/* Decorative Top Holy String Margin */}
      <div className="h-1.5 bg-gradient-to-r from-[#FF9933] via-[#FFD700] via-[#F5F5DC] via-[#FFD700] to-[#FF9933] w-full"></div>

      {/* Header component */}
      <Header
        currentUser={currentUser}
        onLogout={handleLogout}
        onOpenLogin={() => {
          setAuthError("");
          setAuthSuccess("");
          setShowLoginModal(true);
        }}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* HOMEPAGE */}
        {activeTab === "home" && (
          <div className="space-y-12">
            {/* Elegant Devotional Hero Section */}
            <div className="relative overflow-hidden bg-gradient-to-br from-[#2D0909] via-[#4A0E0E] to-[#2D0909] rounded-3xl p-6 sm:p-12 text-[#F5F5DC] border-2 border-[#FFD700]/30 shadow-2xl">
              {/* Spiritual Backdrop Elements */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,215,0,0.15)_0%,transparent_60%)]"></div>
              
              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                <div className="space-y-6 text-left">
                  <span className="inline-flex items-center gap-1.5 text-xs font-cinzel font-bold text-[#FFD700] uppercase tracking-widest bg-[#2D0909]/60 border border-[#FF9933]/30 px-3 py-1 rounded-full">
                    <Sparkles className="w-3.5 h-3.5 animate-pulse text-[#FF9933]" /> Sharanam Gachhami
                  </span>
                  <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black font-cinzel leading-tight tracking-wide text-[#FFD700] drop-shadow-md">
                    Where Devotion Meets Sacred Wisdom
                  </h2>
                  <p className="text-sm sm:text-base font-serif text-[#F5F5DC]/90 leading-relaxed">
                    Welcome to <strong>Bhakti ka Sangam</strong>. A pure digital sanctuary crafted to empower your spiritual journey. Request authentic Vedic Pujas performed directly at Varanasi, match Kundali, consult Vedic Astrologers, and explore the divine nectar of Hindu mythological stories.
                  </p>
                  <div className="flex gap-3 flex-wrap">
                    <button
                      onClick={() => setActiveTab("poojas")}
                      className="px-6 py-3 bg-gradient-to-r from-[#FF9933] to-[#FFD700] text-[#2D0909] font-black text-xs uppercase tracking-widest rounded-full font-cinzel shadow-lg hover:scale-105 transition-all cursor-pointer"
                    >
                      Book Vedic Puja
                    </button>
                    <button
                      onClick={() => setActiveTab("astrology")}
                      className="px-6 py-3 bg-transparent hover:bg-white/5 border border-[#FFD700]/30 text-[#FFD700] hover:text-white font-bold text-xs uppercase tracking-widest rounded-full font-cinzel transition-all cursor-pointer"
                    >
                      Analyze Kundali
                    </button>
                  </div>
                </div>

                {/* Animated Diya & Quote Column */}
                <div className="flex flex-col items-center justify-center">
                  <Diya />
                </div>
              </div>
            </div>

            {/* Panchang & Daily Astrological Insights Banner */}
            <div className="bg-[#2D0909]/80 backdrop-blur-md border border-[#FFD700]/20 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-[#F5F5DC]">
              <div className="md:border-r border-[#FFD700]/10 pr-0 md:pr-6 space-y-2">
                <span className="text-[10px] uppercase font-cinzel font-bold text-[#FF9933] tracking-widest block">Aaj ka Panchang</span>
                <h3 className="text-lg font-black font-cinzel text-[#FFD700]">Daily Vedic Altar</h3>
                <p className="text-xs text-[#F5F5DC]/60 font-serif leading-relaxed">
                  Plan your sacred tasks, family agreements, and devotional vows according to the precise alignments of the solar and lunar transits.
                </p>
              </div>
              <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-serif">
                <div className="space-y-1.5">
                  <p className="font-bold text-[#FFD700]/80">📅 Date &amp; Tithi:</p>
                  <p className="text-[#F5F5DC] bg-[#4A0E0E]/40 px-2.5 py-1 rounded border border-[#FFD700]/10">{panchangData.date}</p>
                  <p className="text-[#F5F5DC]/60 text-[11px] italic leading-snug">{panchangData.tithi}</p>
                </div>
                <div className="space-y-1.5">
                  <p className="font-bold text-[#FFD700]/80">🪐 Astrological Elements:</p>
                  <p className="text-[#F5F5DC] bg-[#4A0E0E]/40 px-2.5 py-1 rounded border border-[#FFD700]/10">Nakshatra: {panchangData.nakshatra}</p>
                  <p className="text-[#F5F5DC]/60 text-[11px] italic leading-snug">{panchangData.yoga}</p>
                  <p className="text-[#FF9933] text-[10px] font-bold mt-1 font-sans">⚠️ {panchangData.rahuKaal}</p>
                </div>
              </div>
            </div>

            {/* Unique Offerings Features Grid */}
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-2xl font-black font-cinzel text-[#FFD700]">Sanatan Seva Pillars</h3>
                <p className="text-xs text-[#F5F5DC]/60 font-serif">Three pillars keeping our ancestral wisdom shining bright.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-[#2D0909]/80 backdrop-blur-md p-6 rounded-2xl border border-[#FFD700]/20 hover:border-[#FFD700]/50 transition-all text-center space-y-3">
                  <div className="w-12 h-12 bg-[#4A0E0E] text-[#FF9933] rounded-full flex items-center justify-center mx-auto border border-[#FFD700]/20">
                    <Calendar className="w-6 h-6" />
                  </div>
                  <h4 className="font-cinzel text-base font-bold text-[#FFD700]">Vedic Pujas &amp; Vidhi</h4>
                  <p className="text-xs text-[#F5F5DC]/80 font-serif leading-relaxed">
                    Sankalpa-focused traditional pujas conducted at clean riverside ghats in Varanasi. Complete online telecasts, holy Prasad home deliveries, and genuine Sanskrit chants.
                  </p>
                  <button onClick={() => setActiveTab("poojas")} className="text-xs font-bold text-[#FF9933] hover:text-[#FFD700] hover:underline font-cinzel flex items-center gap-0.5 justify-center mx-auto cursor-pointer">
                    Explore Pujas <ChevronRight className="w-3 h-3" />
                  </button>
                </div>

                <div className="bg-[#2D0909]/80 backdrop-blur-md p-6 rounded-2xl border border-[#FFD700]/20 hover:border-[#FFD700]/50 transition-all text-center space-y-3">
                  <div className="w-12 h-12 bg-[#4A0E0E] text-[#FF9933] rounded-full flex items-center justify-center mx-auto border border-[#FFD700]/20">
                    <Compass className="w-6 h-6 animate-spin-slow" />
                  </div>
                  <h4 className="font-cinzel text-base font-bold text-[#FFD700]">Kundali &amp; Jyotish</h4>
                  <p className="text-xs text-[#F5F5DC]/80 font-serif leading-relaxed">
                    Get precise natal chart drawings and dynamic reports powered by advanced Vedic calculations. Seek answers for health, career transit, matching, and gemstones.
                  </p>
                  <button onClick={() => setActiveTab("astrology")} className="text-xs font-bold text-[#FF9933] hover:text-[#FFD700] hover:underline font-cinzel flex items-center gap-0.5 justify-center mx-auto cursor-pointer">
                    Calculate Chart <ChevronRight className="w-3 h-3" />
                  </button>
                </div>

                <div className="bg-[#2D0909]/80 backdrop-blur-md p-6 rounded-2xl border border-[#FFD700]/20 hover:border-[#FFD700]/50 transition-all text-center space-y-3">
                  <div className="w-12 h-12 bg-[#4A0E0E] text-[#FF9933] rounded-full flex items-center justify-center mx-auto border border-[#FFD700]/20">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <h4 className="font-cinzel text-base font-bold text-[#FFD700]">Scriptural Answers</h4>
                  <p className="text-xs text-[#F5F5DC]/80 font-serif leading-relaxed">
                    Direct query desk to priests. Get replies grounded strictly in Upanishads, Bhagavad Gita, and Smritis to help resolve your existential queries.
                  </p>
                  <button onClick={() => setActiveTab("queries")} className="text-xs font-bold text-[#FF9933] hover:text-[#FFD700] hover:underline font-cinzel flex items-center gap-0.5 justify-center mx-auto cursor-pointer">
                    Ask Shastri Ji <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>

            {/* Testimonials Banner & Review Form */}
            <div className="bg-[#2D0909]/40 border border-[#FFD700]/10 rounded-3xl p-6 sm:p-8 space-y-8">
              <div className="text-center space-y-1">
                <h3 className="text-xl font-bold font-cinzel text-[#FFD700]">Devotee Reviews (Bhakti Anubhav)</h3>
                <p className="text-xs text-[#F5F5DC]/60 font-serif">True feedback from our devotional community worldwide.</p>
              </div>

              {/* Feedbacks grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {feedbacks.length === 0 ? (
                  <p className="text-xs text-[#F5F5DC]/40 italic text-center col-span-3">Loading divine experiences...</p>
                ) : (
                  feedbacks.slice(0, 3).map((f) => (
                    <div key={f.id} className="bg-[#2D0909]/80 backdrop-blur-md p-4 rounded-xl border border-[#FFD700]/20 shadow-sm space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold font-cinzel text-[#FFD700]">{f.name}</span>
                        <div className="flex text-[#FF9933]">
                          {Array.from({ length: f.rating }).map((_, i) => (
                            <Star key={i} className="w-3 h-3 fill-current" />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-[#F5F5DC]/80 font-serif italic leading-relaxed">&ldquo;{f.comment}&rdquo;</p>
                    </div>
                  ))
                )}
              </div>

              {/* Add Feedback Inline Form */}
              <div className="bg-[#2D0909]/90 backdrop-blur-md p-6 rounded-2xl border border-[#FFD700]/30 max-w-2xl mx-auto space-y-4">
                <h4 className="font-cinzel text-sm font-bold text-[#FFD700] text-center uppercase tracking-wide">
                  Share Your Spiritual Experience
                </h4>
                {feedbackSuccess && (
                  <p className="p-2 bg-emerald-950 text-emerald-300 border border-emerald-500/30 text-center text-xs rounded">
                    {feedbackSuccess}
                  </p>
                )}
                <form onSubmit={handleFeedbackSubmit} className="space-y-3 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[#FFD700]/80 mb-1 font-medium font-cinzel uppercase text-[10px]">Your Name</label>
                      <input
                        type="text"
                        required
                        value={feedbackName}
                        onChange={(e) => setFeedbackName(e.target.value)}
                        placeholder="e.g. Anand Iyer"
                        className="w-full px-3 py-1.5 bg-[#4A0E0E] text-[#F5F5DC] border border-[#FFD700]/20 rounded-lg focus:outline-none focus:border-[#FFD700]"
                      />
                    </div>
                    <div>
                      <label className="block text-[#FFD700]/80 mb-1 font-medium font-cinzel uppercase text-[10px]">Email Address</label>
                      <input
                        type="email"
                        required
                        value={feedbackEmail}
                        onChange={(e) => setFeedbackEmail(e.target.value)}
                        placeholder="e.g. anand@gmail.com"
                        className="w-full px-3 py-1.5 bg-[#4A0E0E] text-[#F5F5DC] border border-[#FFD700]/20 rounded-lg focus:outline-none focus:border-[#FFD700]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                    <div>
                      <label className="block text-[#FFD700]/80 mb-1 font-medium font-cinzel uppercase text-[10px]">Devotional Rating</label>
                      <select
                        value={feedbackRating}
                        onChange={(e) => setFeedbackRating(Number(e.target.value))}
                        className="w-full px-3 py-1.5 bg-[#4A0E0E] text-[#F5F5DC] border border-[#FFD700]/20 rounded-lg focus:outline-none focus:border-[#FFD700] font-sans"
                      >
                        <option value={5}>⭐⭐⭐⭐⭐ (Excellent / Shubh)</option>
                        <option value={4}>⭐⭐⭐⭐ (Very Good)</option>
                        <option value={3}>⭐⭐⭐ (Satisfactory)</option>
                      </select>
                    </div>
                    <span className="text-[10px] text-[#F5F5DC]/40 font-serif">
                      * Your feedback helps maintain pristine Vedic standards in our services.
                    </span>
                  </div>

                  <div>
                    <label className="block text-[#FFD700]/80 mb-1 font-medium font-cinzel uppercase text-[10px]">Anubhav (Your comment)</label>
                    <textarea
                      required
                      rows={2}
                      value={feedbackComment}
                      onChange={(e) => setFeedbackComment(e.target.value)}
                      placeholder="How did you feel about our services, articles or virtual diyas?"
                      className="w-full px-3 py-1.5 bg-[#4A0E0E] text-[#F5F5DC] border border-[#FFD700]/20 rounded-lg focus:outline-none focus:border-[#FFD700] leading-relaxed"
                    ></textarea>
                  </div>

                  <div className="text-center">
                    <button
                      type="submit"
                      id="btn-submit-feedback"
                      className="px-6 py-2 bg-gradient-to-r from-[#FF9933] to-[#FFD700] text-[#2D0909] font-black font-cinzel uppercase tracking-wider text-[10px] rounded hover:scale-105 transition-all cursor-pointer"
                    >
                      Publish Feedback
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* POOJAS & VIDHI PAGE */}
        {activeTab === "poojas" && (
          <div className="space-y-8 animate-fadeIn">
            {/* Title */}
            <div className="text-center space-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-cinzel font-bold text-[#FF9933] uppercase tracking-widest bg-[#2D0909]/60 px-3 py-1 rounded-full border border-[#FFD700]/20">
                <Calendar className="w-3.5 h-3.5 text-[#FFD700]" /> Sacred Vedic Karmakand
              </span>
              <h2 className="text-3xl font-black font-cinzel text-[#FFD700]">
                Pooja &amp; Vidhi Seva Packages
              </h2>
              <p className="text-sm text-[#F5F5DC]/70 max-w-xl mx-auto font-serif">
                Complete scripture-compliant rituals performed by certified Pandits. Book custom dates, enter Gothra details, and participate via online live links or receive home Prasad.
              </p>
            </div>

            {/* Packages Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {POOJA_PACKAGES.map((pkg) => (
                <div key={pkg.id} className="bg-[#2D0909]/80 backdrop-blur-md rounded-2xl border border-[#FFD700]/20 overflow-hidden shadow-2xl hover:border-[#FFD700]/40 transition-all flex flex-col justify-between">
                  <div className="relative h-48 overflow-hidden">
                    <img referrerPolicy="no-referrer" src={pkg.image} alt={pkg.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent"></div>
                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <span className="text-[10px] uppercase font-cinzel text-[#FFD700] font-bold bg-[#4A0E0E]/80 border border-[#FFD700]/20 px-2.5 py-0.5 rounded-full">
                        Duration: {pkg.duration}
                      </span>
                      <h3 className="font-cinzel text-lg font-black mt-1 text-[#FFD700]">{pkg.title}</h3>
                    </div>
                  </div>

                  <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                    <div className="space-y-3">
                      <p className="text-xs text-[#FF9933] font-semibold italic">{pkg.subtitle}</p>
                      <p className="text-xs text-[#F5F5DC]/70 font-serif leading-relaxed">{pkg.description}</p>
                      
                      <div className="space-y-1.5">
                        <span className="text-[10px] uppercase font-cinzel text-[#FFD700]/80 font-bold tracking-wider block">Benefits:</span>
                        <ul className="space-y-1">
                          {pkg.benefits.map((b, i) => (
                            <li key={i} className="text-xs text-[#F5F5DC]/80 font-serif flex items-start gap-1">
                              <span className="text-[#FF9933]">🌸</span> {b}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#FFD700]/10 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-[#F5F5DC]/40 block uppercase font-cinzel">Seva Dakshina</span>
                        <span className="text-xl font-bold font-mono text-[#FFD700]">₹{pkg.price}</span>
                      </div>
                      <button
                        id={`btn-book-${pkg.id}`}
                        onClick={() => handleOpenCheckout(pkg, "pooja")}
                        className="px-6 py-2 bg-gradient-to-r from-[#FF9933] to-[#FFD700] text-[#2D0909] rounded-full font-cinzel text-xs font-bold uppercase tracking-wider shadow-lg hover:scale-105 transition-all cursor-pointer"
                      >
                        Book Seva
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ASTROLOGY & KUNDALI PAGE */}
        {activeTab === "astrology" && (
          <div className="space-y-12 animate-fadeIn">
            {/* Interactive Kundali Creator widget */}
            <KundaliCreator />

            {/* Consultation Packages Section */}
            <div className="space-y-8 pt-8 border-t border-[#FFD700]/20">
              <div className="text-center space-y-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-cinzel font-bold text-[#FF9933] uppercase tracking-widest bg-[#2D0909]/60 px-3 py-1 rounded-full border border-[#FFD700]/20">
                  <Compass className="w-3.5 h-3.5 text-[#FFD700]" /> Daivajna Jyotish Consultations
                </span>
                <h2 className="text-2xl font-black font-cinzel text-[#FFD700]">
                  Personal Astrology Consultation Packages
                </h2>
                <p className="text-sm text-[#F5F5DC]/70 max-w-xl mx-auto font-serif">
                  Book a private call or chat session with our learned astrologers for highly confidential, authentic life guidance based on Lahiri Jyotish.
                </p>
              </div>

              {/* Consultation Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {ASTROLOGY_PACKAGES.map((pkg) => (
                  <div key={pkg.id} className="bg-[#2D0909]/80 backdrop-blur-md rounded-xl border border-[#FFD700]/20 p-6 flex flex-col justify-between shadow-2xl hover:border-[#FFD700]/40 transition-all">
                    <div className="space-y-3">
                      <span className="text-[10px] uppercase font-cinzel text-[#FF9933] bg-[#4A0E0E] px-2 py-0.5 rounded border border-[#FFD700]/10 font-bold">
                        Duration: {pkg.duration}
                      </span>
                      <h3 className="font-cinzel font-bold text-base text-[#FFD700] leading-tight">{pkg.title}</h3>
                      <p className="text-xs text-[#F5F5DC]/70 font-serif leading-relaxed">{pkg.description}</p>
                      
                      <div className="space-y-1 pt-2">
                        <span className="text-[10px] uppercase font-cinzel text-[#FFD700]/80 font-bold tracking-wider block">Consultation Includes:</span>
                        {pkg.includes.map((inc, index) => (
                          <div key={index} className="text-xs text-[#F5F5DC]/80 font-serif flex items-center gap-1">
                            <span className="text-[#FF9933]">✨</span> {inc}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="pt-5 border-t border-[#FFD700]/10 mt-5 flex items-center justify-between">
                      <div>
                        <span className="text-[9px] text-[#F5F5DC]/40 block uppercase font-cinzel">Dakshina</span>
                        <span className="text-lg font-bold font-mono text-[#FFD700]">₹{pkg.price}</span>
                      </div>
                      <button
                        id={`btn-consult-${pkg.id}`}
                        onClick={() => handleOpenCheckout(pkg, "astrology")}
                        className="px-4 py-1.5 bg-gradient-to-r from-[#FF9933] to-[#FFD700] text-[#2D0909] rounded font-cinzel text-xs font-bold uppercase tracking-wider shadow cursor-pointer hover:scale-105 transition-all"
                      >
                        Book Call
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* MYTHOLOGY BLOG SECTION */}
        {activeTab === "blog" && (
          <MythologyBlog currentUser={currentUser} onOpenLogin={() => setShowLoginModal(true)} />
        )}

        {/* QUERIES & CONTACT PAGE */}
        {activeTab === "queries" && (
          <div className="space-y-12 animate-fadeIn">
            {/* Spiritual Chatbot/Queries offer desk */}
            <SpiritualChatbot
              userEmail={currentUser ? currentUser.email : null}
              userName={currentUser ? currentUser.username : null}
              onOpenLogin={() => setShowLoginModal(true)}
            />

            {/* Contact Form with WhatsApp Integration */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-[#FFD700]/20">
              {/* Left Column: Traditional Sampark Details */}
              <div className="space-y-6 text-[#F5F5DC]">
                <div className="space-y-2">
                  <span className="text-xs font-cinzel font-extrabold uppercase text-[#FF9933]">Sampark Desk</span>
                  <h3 className="text-2xl font-black font-cinzel text-[#FFD700]">Connect with Varanasi Altar</h3>
                  <p className="text-sm text-[#F5F5DC]/70 font-serif leading-relaxed">
                    Have any custom puja requirements? Wish to perform physical rituals directly at Varanasi, Haridwar or Rishikesh with live telecasting? Want support with corporate puja arrangements? Our Pandits are here to guide you.
                  </p>
                </div>

                <div className="space-y-4 text-xs font-serif">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-5 h-5 text-[#FF9933] shrink-0 mt-0.5" />
                    <div>
                      <strong className="block font-cinzel uppercase text-[#FFD700] text-[10px]">Headquarters (Kutir):</strong>
                      <span className="text-[#F5F5DC]/70">Shastri Kutir, Kedar Ghat Road, Varanasi, Uttar Pradesh - 221001</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Mail className="w-5 h-5 text-[#FF9933] shrink-0 mt-0.5" />
                    <div>
                      <strong className="block font-cinzel uppercase text-[#FFD700] text-[10px]">E-Mail Support:</strong>
                      <span className="text-[#F5F5DC]/70">support@bhaktisangam.com</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Phone className="w-5 h-5 text-[#FF9933] shrink-0 mt-0.5" />
                    <div>
                      <strong className="block font-cinzel uppercase text-[#FFD700] text-[10px]">Direct Helpline:</strong>
                      <span className="text-[#F5F5DC]/70">+91 99999 99999</span>
                    </div>
                  </div>
                </div>

                {/* Direct WhatsApp Box */}
                <div className="p-4 bg-emerald-950/40 border border-emerald-500/20 rounded-xl space-y-2 text-xs">
                  <h4 className="font-cinzel font-bold text-emerald-300 uppercase tracking-wide">Direct WhatsApp Support</h4>
                  <p className="text-[#F5F5DC]/80 font-serif">Get instant replies regarding ritual samagri, pandit credentials, and dynamic timing updates directly on your WhatsApp.</p>
                  <a
                    href="https://wa.me/919999999999?text=Pranam%20Shastri%20Ji%2C%20I%20have%20questions%20regarding%20Bhakti%20ka%20Sangam."
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2 rounded shadow transition-all uppercase font-cinzel"
                  >
                    <span>Message Shastri Ji</span>
                  </a>
                </div>
              </div>

              {/* Right Column: Contact Us Form */}
              <div className="bg-[#2D0909]/80 backdrop-blur-md rounded-2xl border border-[#FFD700]/20 p-6 sm:p-8 shadow-2xl text-[#F5F5DC]">
                <h3 className="font-cinzel font-bold text-[#FFD700] text-lg border-b border-[#FFD700]/10 pb-3 mb-4">
                  Send a Spiritual Message
                </h3>
                {contactSuccess && (
                  <p className="p-3 bg-emerald-950 text-emerald-300 border border-emerald-500/20 text-xs rounded mb-4 leading-relaxed font-serif">
                    {contactSuccess}
                  </p>
                )}
                <form onSubmit={handleContactSubmit} className="space-y-4 text-xs font-serif">
                  <div>
                    <label className="block text-[#FFD700]/80 font-medium mb-1 font-cinzel uppercase text-[10px]">Your Holy Name</label>
                    <input
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="e.g. Ramesh Chandra"
                      className="w-full px-3 py-2 bg-[#4A0E0E] text-[#F5F5DC] border border-[#FFD700]/20 rounded-lg focus:outline-none focus:border-[#FFD700]"
                    />
                  </div>
                  <div>
                    <label className="block text-[#FFD700]/80 font-medium mb-1 font-cinzel uppercase text-[10px]">Email Address</label>
                    <input
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="e.g. ramesh@gmail.com"
                      className="w-full px-3 py-2 bg-[#4A0E0E] text-[#F5F5DC] border border-[#FFD700]/20 rounded-lg focus:outline-none focus:border-[#FFD700]"
                    />
                  </div>
                  <div>
                    <label className="block text-[#FFD700]/80 font-medium mb-1 font-cinzel uppercase text-[10px]">Topic of Discussion</label>
                    <select
                      value={contactSubject}
                      onChange={(e) => setContactSubject(e.target.value)}
                      className="w-full px-3 py-2 bg-[#4A0E0E] text-[#F5F5DC] border border-[#FFD700]/20 rounded-lg focus:outline-none focus:border-[#FFD700] font-sans"
                    >
                      <option value="General Query">General Inquiry / Help</option>
                      <option value="Corporate Puja">Corporate / Bulk Havan</option>
                      <option value="Varanasi Pilgrimage">Pilgrimage Coordination</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[#FFD700]/80 font-medium mb-1 font-cinzel uppercase text-[10px]">Your Detailed Message</label>
                    <textarea
                      required
                      rows={4}
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      placeholder="Specify your auspicious date, deity preference, or specific query..."
                      className="w-full px-3 py-2 bg-[#4A0E0E] text-[#F5F5DC] border border-[#FFD700]/20 rounded-lg focus:outline-none focus:border-[#FFD700] leading-relaxed"
                    ></textarea>
                  </div>
                  <button
                    type="submit"
                    id="btn-submit-contact"
                    className="w-full py-2.5 bg-gradient-to-r from-[#FF9933] to-[#FFD700] text-[#2D0909] font-black font-cinzel uppercase tracking-wider rounded-lg transition-all shadow-xl hover:scale-105 cursor-pointer"
                  >
                    Submit message
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* ADMIN PAGE */}
        {activeTab === "admin" && currentUser?.role === "admin" && (
          <AdminPanel />
        )}
      </main>

      {/* Footer component */}
      <Footer />

      {/* LOGIN & REGISTRATION POPUP DIALOG */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-amber-200 overflow-hidden shadow-2xl relative animate-scaleIn">
            {/* Close Button */}
            <button
              onClick={() => setShowLoginModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-all p-1"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Saffron Top Header */}
            <div className="bg-gradient-to-r from-[#75250c] to-[#dc5006] p-6 text-white text-center">
              <span className="text-xl font-bold font-cinzel text-yellow-300">ॐ</span>
              <h3 className="text-xl font-bold font-cinzel tracking-wide mt-1 text-yellow-300">
                {isRegisterMode ? "Sadasyata Pravesh" : "Devotee Sign-In"}
              </h3>
              <p className="text-[10px] text-amber-100/70 font-serif mt-1">
                {isRegisterMode ? "Create a free devotee account for Pujas & Astrology" : "Enter the portal for sacred Vedic wisdom services"}
              </p>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 text-xs font-serif">
              {authError && (
                <p className="p-2.5 bg-red-50 text-red-700 border border-red-100 rounded text-center">
                  {authError}
                </p>
              )}

              {authSuccess && (
                <p className="p-2.5 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded text-center font-bold">
                  {authSuccess}
                </p>
              )}

              {/* Developer Testing / Demonstration Bypass Buttons */}
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200/50 space-y-2">
                <span className="text-[9px] uppercase font-cinzel font-extrabold text-amber-800 block text-center">
                  🛠 Demonstration Quick Login (One-click fill)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => fillQuickLogin("user")}
                    className="p-1.5 bg-white border border-amber-300 rounded hover:bg-amber-100 text-[#75250c] text-[10px] font-bold font-sans transition-all text-center"
                  >
                    Login as Devotee
                  </button>
                  <button
                    onClick={() => fillQuickLogin("admin")}
                    className="p-1.5 bg-white border border-amber-300 rounded hover:bg-amber-100 text-[#75250c] text-[10px] font-bold font-sans transition-all text-center"
                  >
                    Login as Admin
                  </button>
                </div>
              </div>

              {/* Real Credentials Form */}
              {!isRegisterMode ? (
                // Login Mode
                <form onSubmit={handleLoginSubmit} className="space-y-3">
                  <div>
                    <label className="block text-gray-700 font-bold font-cinzel uppercase text-[9px] mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="e.g. ram@bhaktisangam.com"
                      className="w-full px-3 py-2 bg-gray-50 border border-amber-200 rounded-lg focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-700 font-bold font-cinzel uppercase text-[9px] mb-1">Password</label>
                    <input
                      type="password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter account security key"
                      className="w-full px-3 py-2 bg-gray-50 border border-amber-200 rounded-lg focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    id="btn-login-modal-submit"
                    className="w-full py-2.5 bg-[#f5710f] hover:bg-[#dc5006] text-white font-bold font-cinzel uppercase tracking-wider rounded-lg shadow transition-all mt-2"
                  >
                    Enter Sanctuary (Sign-In)
                  </button>
                </form>
              ) : (
                // Register Mode
                <form onSubmit={handleRegisterSubmit} className="space-y-3">
                  <div>
                    <label className="block text-gray-700 font-bold font-cinzel uppercase text-[9px] mb-1">Username</label>
                    <input
                      type="text"
                      required
                      value={registerUsername}
                      onChange={(e) => setRegisterUsername(e.target.value)}
                      placeholder="e.g. Anand_Kumar"
                      className="w-full px-3 py-2 bg-gray-50 border border-amber-200 rounded-lg focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-700 font-bold font-cinzel uppercase text-[9px] mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={registerEmail}
                      onChange={(e) => setRegisterEmail(e.target.value)}
                      placeholder="e.g. anand@bhaktisangam.com"
                      className="w-full px-3 py-2 bg-gray-50 border border-amber-200 rounded-lg focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-700 font-bold font-cinzel uppercase text-[9px] mb-1">Password</label>
                    <input
                      type="password"
                      required
                      value={registerPassword}
                      onChange={(e) => setRegisterPassword(e.target.value)}
                      placeholder="Create security key"
                      className="w-full px-3 py-2 bg-gray-50 border border-amber-200 rounded-lg focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    id="btn-register-modal-submit"
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold font-cinzel uppercase tracking-wider rounded-lg shadow transition-all mt-2"
                  >
                    Create Devotee Ledger (Register)
                  </button>
                </form>
              )}

              {/* Mode Toggle Footer */}
              <div className="pt-4 border-t border-gray-100 text-center text-xs">
                {isRegisterMode ? (
                  <p className="text-gray-500">
                    Already registered?{" "}
                    <button
                      onClick={() => setIsRegisterMode(false)}
                      className="text-[#f5710f] hover:underline font-bold"
                    >
                      Login Here
                    </button>
                  </p>
                ) : (
                  <p className="text-gray-500">
                    New devotee?{" "}
                    <button
                      onClick={() => setIsRegisterMode(true)}
                      className="text-[#f5710f] hover:underline font-bold"
                    >
                      Register Devotee Ledger
                    </button>
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECURE PAYMENT GATEWAY & CHECKOUT POPUP */}
      {showGateway && checkoutPackage && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full border border-amber-200 shadow-2xl relative overflow-hidden my-8">
            {/* Header */}
            <div className="bg-gradient-to-r from-[#2c1a04] to-[#4e2c0e] p-6 text-white relative">
              <button
                onClick={() => setShowGateway(false)}
                className="absolute top-4 right-4 text-amber-200 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
              <span className="text-xs uppercase font-cinzel text-yellow-400 block tracking-widest font-semibold">
                Bhakti ka Sangam Checkout
              </span>
              <h3 className="text-xl font-bold font-cinzel text-yellow-300 mt-1">
                Seva Dakshina Checkout
              </h3>
            </div>

            {/* Gateway Stepper */}
            <div className="flex border-b border-gray-100 text-center text-[10px] font-cinzel font-bold tracking-widest uppercase bg-amber-50/50">
              <div className={`flex-1 py-3 border-b-2 ${gatewayStep === "details" ? "border-[#f5710f] text-[#f5710f]" : "border-transparent text-gray-400"}`}>
                1. Ritual Sankalpa
              </div>
              <div className={`flex-1 py-3 border-b-2 ${gatewayStep === "pay" ? "border-[#f5710f] text-[#f5710f]" : "border-transparent text-gray-400"}`}>
                2. Secure Dakshina
              </div>
              <div className={`flex-1 py-3 border-b-2 ${gatewayStep === "success" ? "border-[#f5710f] text-[#f5710f]" : "border-transparent text-gray-400"}`}>
                3. Confirmed Receipt
              </div>
            </div>

            {/* Gateway Body */}
            <div className="p-6 text-xs font-serif space-y-4 max-h-[450px] overflow-y-auto">
              
              {/* STAGE 1: RITUAL SANKALPA PARAMETERS */}
              {gatewayStep === "details" && (
                <div className="space-y-4">
                  <div className="p-3 bg-amber-50 rounded-xl border border-amber-100">
                    <span className="text-[9px] uppercase tracking-wider text-gray-400 block font-cinzel">Selected Seva Dakshina</span>
                    <strong className="text-[#75250c] font-cinzel text-sm">{checkoutPackage.title}</strong>
                    <p className="text-emerald-700 font-bold font-mono text-xs mt-0.5">₹{checkoutPackage.price}</p>
                  </div>

                  <h4 className="font-cinzel text-xs font-bold text-gray-800 border-b border-gray-100 pb-1 uppercase tracking-wide">
                    Enter Sankalpa Details (Your Intention parameters)
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-gray-700 mb-1 font-cinzel uppercase text-[9px] font-semibold">Puja/Consultation Date</label>
                      <input
                        type="date"
                        required
                        value={bookingDate}
                        onChange={(e) => setBookingDate(e.target.value)}
                        className="w-full px-3 py-1.5 border border-amber-200 rounded focus:outline-none bg-white font-sans text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 mb-1 font-cinzel uppercase text-[9px] font-semibold">Auspicious Gothra (Clan)</label>
                      <input
                        type="text"
                        required
                        value={gothra}
                        placeholder="e.g. Kashyap, Shandilya"
                        onChange={(e) => setGothra(e.target.value)}
                        className="w-full px-3 py-1.5 border border-amber-200 rounded focus:outline-none bg-white text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-gray-700 mb-1 font-cinzel uppercase text-[9px] font-semibold">Janam Rashi (Moon sign)</label>
                      <select
                        value={rashi}
                        onChange={(e) => setRashi(e.target.value)}
                        className="w-full px-3 py-1.5 border border-amber-200 rounded focus:outline-none bg-white text-xs font-sans"
                      >
                        {["Mesh (Aries)", "Vrish (Taurus)", "Mithun (Gemini)", "Kark (Cancer)", "Simha (Leo)", "Kanya (Virgo)", "Tula (Libra)", "Vrishchika (Scorpio)", "Dhanu (Sagittarius)", "Makar (Capricorn)", "Kumbh (Aquarius)", "Meen (Pisces)"].map((r) => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-gray-700 mb-1 font-cinzel uppercase text-[9px] font-semibold">Devotee Birth Place</label>
                      <input
                        type="text"
                        value={birthPlace}
                        placeholder="e.g. Pune, Maharashtra"
                        onChange={(e) => setBirthPlace(e.target.value)}
                        className="w-full px-3 py-1.5 border border-amber-200 rounded focus:outline-none bg-white text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-700 mb-1 font-cinzel uppercase text-[9px] font-semibold">Special Prayers (Sankalpa Notes)</label>
                    <textarea
                      rows={2}
                      value={bookingNotes}
                      placeholder="Prayers for father's longevity, family recovery, career blocks removal..."
                      onChange={(e) => setBookingNotes(e.target.value)}
                      className="w-full px-3 py-1.5 border border-amber-200 rounded focus:outline-none bg-white text-xs leading-relaxed"
                    ></textarea>
                  </div>

                  <button
                    onClick={handleProceedToPayment}
                    className="w-full py-2.5 bg-gradient-to-r from-[#b88f24] to-[#f5710f] text-white font-bold font-cinzel text-xs uppercase tracking-widest rounded-lg shadow-md transition-all mt-2"
                  >
                    Proceed to secure gateway
                  </button>
                </div>
              )}

              {/* STAGE 2: SECURE DAKSHINA PAYMENT MOCK */}
              {gatewayStep === "pay" && (
                <div className="space-y-4 font-sans">
                  <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center justify-between text-xs font-medium">
                    <span className="text-gray-600 font-serif">Dakshina Fee to Process:</span>
                    <strong className="text-emerald-800 font-mono text-base">₹{checkoutPackage.price}</strong>
                  </div>

                  <h4 className="font-cinzel text-xs font-bold text-gray-800 border-b border-gray-100 pb-1 uppercase tracking-wide">
                    Secure Debit/Credit Card Gateway
                  </h4>

                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block text-[10px] text-gray-500 uppercase font-semibold mb-1">Cardholder Name</label>
                      <input
                        type="text"
                        disabled
                        value={currentUser?.username}
                        className="w-full px-3 py-2 bg-gray-100 border border-gray-200 text-gray-500 rounded cursor-not-allowed"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] text-gray-500 uppercase font-semibold mb-1">16-Digit Card Number</label>
                      <input
                        type="text"
                        required
                        maxLength={16}
                        value={cardNumber}
                        placeholder="4111 2222 3333 4444"
                        onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, ""))}
                        className="w-full px-3 py-2 bg-white border border-amber-200 rounded focus:outline-none font-mono"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] text-gray-500 uppercase font-semibold mb-1">Expiry (MM/YY)</label>
                        <input
                          type="text"
                          required
                          maxLength={5}
                          value={cardExpiry}
                          placeholder="12/28"
                          onChange={(e) => setCardExpiry(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-amber-200 rounded focus:outline-none font-mono text-center"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-gray-500 uppercase font-semibold mb-1">CVV Key</label>
                        <input
                          type="password"
                          required
                          maxLength={3}
                          value={cardCVV}
                          placeholder="***"
                          onChange={(e) => setCardCVV(e.target.value.replace(/\D/g, ""))}
                          className="w-full px-3 py-2 bg-white border border-amber-200 rounded focus:outline-none font-mono text-center"
                        />
                      </div>
                    </div>
                  </div>

                  <p className="text-[10px] text-gray-400 font-serif leading-relaxed italic text-center pt-2">
                    🛡️ Authenticated by Bhakti Altar Security. Transactions are simulated for demonstration. No real charges are made.
                  </p>

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => setGatewayStep("details")}
                      className="flex-1 py-2.5 bg-gray-200 text-gray-700 font-bold font-cinzel text-xs uppercase tracking-wider rounded-lg"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleProcessPayment}
                      className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold font-cinzel text-xs uppercase tracking-wider rounded-lg shadow-md transition-all"
                    >
                      Process Dakshina
                    </button>
                  </div>
                </div>
              )}

              {/* STAGE 3: SUCCESS CONFIRMED RECEIPT */}
              {gatewayStep === "success" && mockBookingReceipt && (
                <div className="space-y-4 text-center py-4">
                  <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-2">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h4 className="font-cinzel text-lg font-black text-emerald-800">
                    Sankalpa Registered Successfully!
                  </h4>
                  <p className="text-xs text-gray-600 font-serif max-w-sm mx-auto leading-relaxed">
                    Our Shastri and priest ledger have accepted your offering of <strong>{mockBookingReceipt.packageName}</strong>. Your ritual Sankalpa has been scheduled.
                  </p>

                  {/* Printable receipt card */}
                  <div className="p-4 bg-gray-50 border border-dashed border-gray-300 rounded-xl text-left space-y-2 font-mono text-[11px] leading-relaxed max-w-sm mx-auto">
                    <div className="text-center font-cinzel font-bold text-gray-700 uppercase tracking-widest pb-1 border-b border-gray-200">
                      Vedic Ledger Receipt
                    </div>
                    <div>
                      <span className="text-gray-400">Transaction ID:</span>{" "}
                      <span className="text-gray-800 font-bold">{mockBookingReceipt.txId}</span>
                    </div>
                    <div>
                      <span className="text-gray-400">Auspicious Date:</span>{" "}
                      <span className="text-gray-800 font-bold">
                        {mockBookingReceipt.bookingDetails.date || "Next Auspicious Nakshatra"}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400">Devotee:</span>{" "}
                      <span className="text-gray-800">{currentUser?.username}</span>
                    </div>
                    <div>
                      <span className="text-gray-400">Gothra / Rashi:</span>{" "}
                      <span className="text-gray-800">
                        {mockBookingReceipt.bookingDetails.gothra} / {mockBookingReceipt.bookingDetails.rashi}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400">Dakshina Fee Paid:</span>{" "}
                      <span className="text-emerald-700 font-bold">₹{mockBookingReceipt.price}</span>
                    </div>
                    <div className="text-[9px] text-gray-400 text-center pt-2 italic">
                      * Bring peace, remove stress, keep seeking truth.
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setShowGateway(false);
                      setActiveTab("queries"); // direct to history tracker
                    }}
                    className="px-6 py-2 bg-gradient-to-r from-[#b88f24] to-[#f5710f] text-white font-bold font-cinzel text-xs uppercase tracking-widest rounded-lg shadow mt-2"
                  >
                    View Booking History
                  </button>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
