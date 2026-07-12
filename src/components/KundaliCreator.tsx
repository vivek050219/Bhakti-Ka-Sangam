import React, { useState } from "react";
import { Sparkles, Compass, User, Calendar, Clock, MapPin, CheckCircle2, AlertTriangle, HelpCircle } from "lucide-react";

interface Planet {
  name: string;
  house: number;
  degree: string;
}

interface KundaliData {
  lagna: string;
  planets: Planet[];
  doshas: {
    manglikStatus: string;
    kaalSarpStatus: string;
    gunasScore: number;
  };
  report: string;
}

export default function KundaliCreator() {
  const [formData, setFormData] = useState({
    name: "",
    gender: "Male",
    dob: "",
    tob: "",
    pob: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [kundali, setKundali] = useState<KundaliData | null>(null);

  // Form submit to call backend api
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.dob || !formData.tob || !formData.pob) {
      setError("Please fill out all birth details to compute your Kundali.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/astrology/kundali", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!res.ok) {
        throw new Error("Failed to calculate Kundali report.");
      }
      const data = await res.json();
      setKundali(data);
    } catch (err: any) {
      setError(err.message || "An error occurred during chart generation.");
    } finally {
      setLoading(false);
    }
  };

  // Helper to find which planets are in which house
  const getPlanetsInHouse = (houseNumber: number) => {
    if (!kundali) return [];
    return kundali.planets.filter((p) => p.house === houseNumber);
  };

  return (
    <div className="bg-[#2D0909]/80 backdrop-blur-md rounded-2xl border border-[#FFD700]/20 shadow-2xl p-4 sm:p-8 max-w-4xl mx-auto text-[#F5F5DC]">
      {/* Intro Header */}
      <div className="text-center space-y-2 mb-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-cinzel font-bold text-[#FF9933] uppercase tracking-widest bg-[#2D0909]/60 px-3 py-1 rounded-full border border-[#FFD700]/20">
          <Compass className="w-3.5 h-3.5 animate-spin-slow text-[#FFD700]" /> Online Jyotish Kendra
        </span>
        <h2 className="text-3xl font-black font-cinzel text-[#FFD700]">
          Free Vedic Kundali Chart Maker
        </h2>
        <p className="text-sm text-[#F5F5DC]/70 max-w-xl mx-auto font-serif">
          Enter your precise birth parameters to calculate your Lagna (Ascendant), map planet coordinates across houses, check crucial Doshas, and generate an in-depth spiritual horoscope report.
        </p>
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#2D0909]/40 p-4 sm:p-6 rounded-xl border border-[#FFD700]/10">
        <div>
          <label className="block text-xs font-bold text-[#FFD700]/80 uppercase tracking-wider mb-1 font-cinzel">
            Full Name (Devotee Name)
          </label>
          <div className="relative">
            <User className="absolute left-3 top-2.5 w-4 h-4 text-[#FF9933]" />
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Ramesh Sharma"
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#4A0E0E] text-[#F5F5DC] border border-[#FFD700]/20 rounded-lg focus:outline-none focus:border-[#FFD700]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#FFD700]/80 uppercase tracking-wider mb-1 font-cinzel">
            Gender
          </label>
          <select
            value={formData.gender}
            onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
            className="w-full px-3 py-2 text-sm bg-[#4A0E0E] text-[#F5F5DC] border border-[#FFD700]/20 rounded-lg focus:outline-none focus:border-[#FFD700] font-sans"
          >
            <option value="Male" className="bg-[#2D0909] text-[#F5F5DC]">Male (Purush)</option>
            <option value="Female" className="bg-[#2D0909] text-[#F5F5DC]">Female (Mahila)</option>
            <option value="Spiritual" className="bg-[#2D0909] text-[#F5F5DC]">Rather not say</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#FFD700]/80 uppercase tracking-wider mb-1 font-cinzel">
            Date of Birth (Janam Tithi)
          </label>
          <div className="relative">
            <Calendar className="absolute left-3 top-2.5 w-4 h-4 text-[#FF9933]" />
            <input
              type="date"
              required
              value={formData.dob}
              onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#4A0E0E] text-[#F5F5DC] border border-[#FFD700]/20 rounded-lg focus:outline-none focus:border-[#FFD700]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#FFD700]/80 uppercase tracking-wider mb-1 font-cinzel">
            Time of Birth (Samay)
          </label>
          <div className="relative">
            <Clock className="absolute left-3 top-2.5 w-4 h-4 text-[#FF9933]" />
            <input
              type="time"
              required
              value={formData.tob}
              onChange={(e) => setFormData({ ...formData, tob: e.target.value })}
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#4A0E0E] text-[#F5F5DC] border border-[#FFD700]/20 rounded-lg focus:outline-none focus:border-[#FFD700]"
            />
          </div>
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-bold text-[#FFD700]/80 uppercase tracking-wider mb-1 font-cinzel">
            Place of Birth (Janam Sthan)
          </label>
          <div className="relative">
            <MapPin className="absolute left-3 top-2.5 w-4 h-4 text-[#FF9933]" />
            <input
              type="text"
              required
              value={formData.pob}
              onChange={(e) => setFormData({ ...formData, pob: e.target.value })}
              placeholder="e.g. Varanasi, Uttar Pradesh, India"
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#4A0E0E] text-[#F5F5DC] border border-[#FFD700]/20 rounded-lg focus:outline-none focus:border-[#FFD700]"
            />
          </div>
        </div>

        <div className="md:col-span-2 text-center mt-3">
          <button
            type="submit"
            id="btn-compute-kundali"
            disabled={loading}
            className="px-8 py-3 bg-gradient-to-r from-[#FF9933] to-[#FFD700] text-[#2D0909] font-black font-cinzel text-sm uppercase tracking-wider rounded-full shadow-xl transition-all cursor-pointer hover:scale-105"
          >
            {loading ? "Calculating Natal Chart (Pratikhya karein)..." : "Calculate My Kundali Report"}
          </button>
        </div>
      </form>

      {error && <p className="text-red-400 font-bold text-center mt-4 text-sm">{error}</p>}

      {/* Results Block */}
      {kundali && (
        <div className="mt-10 space-y-8 animate-fadeIn">
          {/* Top Scoreboards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-[#4A0E0E]/60 border border-[#FFD700]/10 rounded-xl text-center">
              <span className="text-xs uppercase tracking-wider text-[#FF9933] font-cinzel font-bold">Lagna Sign</span>
              <p className="text-xl font-bold font-serif text-[#FFD700] mt-1">{kundali.lagna}</p>
            </div>
            <div className="p-4 bg-[#4A0E0E]/60 border border-[#FFD700]/10 rounded-xl text-center">
              <span className="text-xs uppercase tracking-wider text-[#FF9933] font-cinzel font-bold">Guna Compatibility</span>
              <p className="text-xl font-bold font-serif text-[#FFD700] mt-1">{kundali.doshas.gunasScore} / 36 Gunas</p>
            </div>
            <div className="p-4 bg-[#4A0E0E]/60 border border-[#FFD700]/10 rounded-xl text-center">
              <span className="text-xs uppercase tracking-wider text-[#FF9933] font-cinzel font-bold">Manglik Check</span>
              <p className="text-sm font-bold font-serif text-[#FFD700] mt-1 flex items-center justify-center gap-1">
                {kundali.doshas.manglikStatus.includes("Present") ? (
                  <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                )}
                {kundali.doshas.manglikStatus}
              </p>
            </div>
          </div>

          {/* Visual Kundali Square (Traditional North Indian Natal Chart) */}
          <div className="bg-gradient-to-br from-[#2D0909] to-[#4A0E0E] border-4 border-[#FFD700]/30 rounded-2xl p-6 sm:p-8 text-white text-center shadow-2xl max-w-xl mx-auto">
            <h3 className="font-cinzel text-lg font-bold text-[#FFD700] mb-1">
              Janam Kundali Chart (Lagna)
            </h3>
            <p className="text-[10px] text-[#F5F5DC]/40 font-mono mb-4">
              Vedic North Indian House Layout &amp; Planetary Alignments
            </p>

            {/* SVG North Indian Grid */}
            <div className="relative w-72 h-72 sm:w-96 sm:h-96 mx-auto bg-[#2D0909] border border-[#FFD700]/30 shadow-inner">
              {/* Outer boundary */}
              <svg className="w-full h-full" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                {/* Diagonal crosses */}
                <line x1="0" y1="0" x2="100" y2="100" stroke="#FFD700" strokeWidth="0.8" opacity="0.6" />
                <line x1="100" y1="0" x2="0" y2="100" stroke="#FFD700" strokeWidth="0.8" opacity="0.6" />
                {/* Inner diamond */}
                <polygon points="50,0 100,50 50,100 0,50" fill="none" stroke="#FFD700" strokeWidth="0.8" opacity="0.6" />

                {/* Draw House Numbers (1 to 12) & Planet lists in text */}
                {/* House 1 - Top Center Diamond */}
                <text x="50" y="32" fill="#FFD700" fontSize="3.5" fontWeight="bold" textAnchor="middle">1</text>
                {/* House 2 - Top Left side */}
                <text x="32" y="16" fill="#FF9933" fontSize="3" fontWeight="bold" textAnchor="middle">2</text>
                {/* House 3 - Left Top */}
                <text x="16" y="32" fill="#FF9933" fontSize="3" fontWeight="bold" textAnchor="middle">3</text>
                {/* House 4 - Left Middle Diamond */}
                <text x="32" y="50" fill="#FFD700" fontSize="3.5" fontWeight="bold" textAnchor="middle">4</text>
                {/* House 5 - Left Bottom */}
                <text x="16" y="68" fill="#FF9933" fontSize="3" fontWeight="bold" textAnchor="middle">5</text>
                {/* House 6 - Bottom Left */}
                <text x="32" y="84" fill="#FF9933" fontSize="3" fontWeight="bold" textAnchor="middle">6</text>
                {/* House 7 - Bottom Center Diamond */}
                <text x="50" y="68" fill="#FFD700" fontSize="3.5" fontWeight="bold" textAnchor="middle">7</text>
                {/* House 8 - Bottom Right */}
                <text x="68" y="84" fill="#FF9933" fontSize="3" fontWeight="bold" textAnchor="middle">8</text>
                {/* House 9 - Right Bottom */}
                <text x="84" y="68" fill="#FF9933" fontSize="3" fontWeight="bold" textAnchor="middle">9</text>
                {/* House 10 - Right Middle Diamond */}
                <text x="68" y="50" fill="#FFD700" fontSize="3.5" fontWeight="bold" textAnchor="middle">10</text>
                {/* House 11 - Right Top */}
                <text x="84" y="32" fill="#FF9933" fontSize="3" fontWeight="bold" textAnchor="middle">11</text>
                {/* House 12 - Top Right side */}
                <text x="68" y="16" fill="#FF9933" fontSize="3" fontWeight="bold" textAnchor="middle">12</text>
              </svg>

              {/* Planet Placements over SVG using absolute layouts */}
              {/* House 1: Top Center */}
              <div className="absolute top-[35%] left-[50%] -translate-x-1/2 -translate-y-1/2 text-center text-[10px] w-14">
                {getPlanetsInHouse(1).map((p) => (
                  <div key={p.name} className="text-[#FFD700] font-bold truncate" title={`${p.name} at ${p.degree}`}>
                    {p.name.split(" ")[0]}
                  </div>
                ))}
              </div>

              {/* House 2: Top Left */}
              <div className="absolute top-[18%] left-[28%] -translate-x-1/2 -translate-y-1/2 text-center text-[9px] w-12">
                {getPlanetsInHouse(2).map((p) => (
                  <div key={p.name} className="text-[#FF9933] truncate">{p.name.split(" ")[0]}</div>
                ))}
              </div>

              {/* House 3: Far Left Top */}
              <div className="absolute top-[32%] left-[15%] -translate-x-1/2 -translate-y-1/2 text-center text-[9px] w-12">
                {getPlanetsInHouse(3).map((p) => (
                  <div key={p.name} className="text-[#FF9933] truncate">{p.name.split(" ")[0]}</div>
                ))}
              </div>

              {/* House 4: Left Center */}
              <div className="absolute top-[50%] left-[20%] -translate-x-1/2 -translate-y-1/2 text-center text-[10px] w-14">
                {getPlanetsInHouse(4).map((p) => (
                  <div key={p.name} className="text-[#FFD700] font-bold truncate">{p.name.split(" ")[0]}</div>
                ))}
              </div>

              {/* House 5: Far Left Bottom */}
              <div className="absolute top-[68%] left-[15%] -translate-x-1/2 -translate-y-1/2 text-center text-[9px] w-12">
                {getPlanetsInHouse(5).map((p) => (
                  <div key={p.name} className="text-[#FF9933] truncate">{p.name.split(" ")[0]}</div>
                ))}
              </div>

              {/* House 6: Bottom Left */}
              <div className="absolute top-[82%] left-[28%] -translate-x-1/2 -translate-y-1/2 text-center text-[9px] w-12">
                {getPlanetsInHouse(6).map((p) => (
                  <div key={p.name} className="text-[#FF9933] truncate">{p.name.split(" ")[0]}</div>
                ))}
              </div>

              {/* House 7: Bottom Center */}
              <div className="absolute top-[58%] left-[50%] -translate-x-1/2 -translate-y-1/2 text-center text-[10px] w-14">
                {getPlanetsInHouse(7).map((p) => (
                  <div key={p.name} className="text-[#FFD700] font-bold truncate">{p.name.split(" ")[0]}</div>
                ))}
              </div>

              {/* House 8: Bottom Right */}
              <div className="absolute top-[82%] left-[72%] -translate-x-1/2 -translate-y-1/2 text-center text-[9px] w-12">
                {getPlanetsInHouse(8).map((p) => (
                  <div key={p.name} className="text-[#FF9933] truncate">{p.name.split(" ")[0]}</div>
                ))}
              </div>

              {/* House 9: Far Right Bottom */}
              <div className="absolute top-[68%] left-[85%] -translate-x-1/2 -translate-y-1/2 text-center text-[9px] w-12">
                {getPlanetsInHouse(9).map((p) => (
                  <div key={p.name} className="text-[#FF9933] truncate">{p.name.split(" ")[0]}</div>
                ))}
              </div>

              {/* House 10: Right Center */}
              <div className="absolute top-[50%] left-[80%] -translate-x-1/2 -translate-y-1/2 text-center text-[10px] w-14">
                {getPlanetsInHouse(10).map((p) => (
                  <div key={p.name} className="text-[#FFD700] font-bold truncate">{p.name.split(" ")[0]}</div>
                ))}
              </div>

              {/* House 11: Far Right Top */}
              <div className="absolute top-[32%] left-[85%] -translate-x-1/2 -translate-y-1/2 text-center text-[9px] w-12">
                {getPlanetsInHouse(11).map((p) => (
                  <div key={p.name} className="text-[#FF9933] truncate">{p.name.split(" ")[0]}</div>
                ))}
              </div>

              {/* House 12: Top Right */}
              <div className="absolute top-[18%] left-[72%] -translate-x-1/2 -translate-y-1/2 text-center text-[9px] w-12">
                {getPlanetsInHouse(12).map((p) => (
                  <div key={p.name} className="text-[#FF9933] truncate">{p.name.split(" ")[0]}</div>
                ))}
              </div>
            </div>

            <p className="text-[11px] text-[#FFD700]/90 italic mt-4">
              ✨ Traditional interpretation: Your Soul is aligned with {kundali.lagna} Lagna.
            </p>
          </div>

          {/* Coordinate Table */}
          <div className="bg-[#4A0E0E]/40 p-4 rounded-xl border border-[#FFD700]/10 text-[#F5F5DC]">
            <h4 className="font-cinzel text-xs font-bold text-[#FFD700] uppercase tracking-widest mb-3 border-b border-[#FFD700]/10 pb-1">
              Planet Degrees &amp; House Placements
            </h4>
            <div className="grid grid-cols-3 gap-2 text-xs border-b border-[#FFD700]/10 pb-1 font-bold font-cinzel text-[#FF9933]">
              <div>Planet (Graha)</div>
              <div className="text-center">House (Bhava)</div>
              <div className="text-right">Degree (Spashta)</div>
            </div>
            <div className="divide-y divide-[#FFD700]/10 max-h-48 overflow-y-auto">
              {kundali.planets.map((p) => (
                <div key={p.name} className="grid grid-cols-3 py-1.5 text-xs text-[#F5F5DC]/80 font-mono">
                  <div className="font-sans font-medium text-[#F5F5DC]">{p.name}</div>
                  <div className="text-center font-bold text-[#FFD700]">{p.house}</div>
                  <div className="text-right text-[#FF9933]">{p.degree}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Horoscope report text */}
          <div className="prose prose-invert max-w-none prose-sm p-6 bg-gradient-to-br from-[#4A0E0E]/60 to-[#2D0909]/80 border border-[#FFD700]/20 rounded-xl font-serif leading-relaxed text-[#F5F5DC]/90 shadow-2xl">
            <h3 className="font-cinzel font-black text-xl text-[#FFD700] border-b border-[#FFD700]/20 pb-2 mb-4 text-center">
              Detailed Astrological Analysis (Jyotish Shastra)
            </h3>
            <div className="whitespace-pre-line leading-relaxed text-sm sm:text-base">
              {kundali.report}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
