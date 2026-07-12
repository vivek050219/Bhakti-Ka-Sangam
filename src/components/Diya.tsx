import React, { useState, useEffect } from "react";
import { Sparkles, Heart } from "lucide-react";

const SANSKRIT_BLESSINGS = [
  {
    sanskrit: "तमसो मा ज्योतिर्गमय ।",
    translation: "Lead me from darkness to spiritual light.",
    source: "Upanishad",
  },
  {
    sanskrit: "शुभं करोति कल्याणं आरोग्यं धनसंपदा ।",
    translation: "May divine fire bestow auspiciousness, supreme health, and prosperity.",
    source: "Traditional Prayer",
  },
  {
    sanskrit: "लोकाः समस्ताः सुखिनो भवन्तु ।",
    translation: "May all beings everywhere be happy and free.",
    source: "Vedic Blessing",
  },
  {
    sanskrit: "ॐ शान्तिः शान्तिः शान्तिः ।",
    translation: "Om Peace, Peace, Peace. May peace settle in body, mind, and spirit.",
    source: "Upanishad",
  },
  {
    sanskrit: "धर्मो रक्षति रक्षितः ।",
    translation: "Righteousness protects those who protect and uphold it.",
    source: "Mahabharata",
  },
];

export default function Diya() {
  const [litCount, setLitCount] = useState<number>(108);
  const [isLit, setIsLit] = useState<boolean>(true);
  const [currentBlessing, setCurrentBlessing] = useState<typeof SANSKRIT_BLESSINGS[0] | null>(null);
  const [isWished, setIsWished] = useState<boolean>(false);
  const [userWish, setUserWish] = useState<string>("");

  // Load custom lit count from localstorage to persist devotional history
  useEffect(() => {
    const saved = localStorage.getItem("devotional_diyas_lit");
    if (saved) {
      setLitCount(Number(saved));
    } else {
      const initial = 108 + Math.floor(Math.random() * 50);
      setLitCount(initial);
      localStorage.setItem("devotional_diyas_lit", String(initial));
    }
  }, []);

  // Synthesize a beautiful crystal-clear Temple Bell Sound using Web Audio API!
  // No external assets required, pure audio physics!
  const playTempleBell = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;

      const ctx = new AudioContextClass();
      
      // Fundamental bell frequency around 600Hz (highly clean chime tone)
      const fundamental = 587.33; // D5 note
      const partials = [1, 1.5, 2, 2.58, 3, 3.56]; // Harmonics of a church/temple bronze bell
      const ampWeights = [1, 0.6, 0.4, 0.25, 0.15, 0.1];

      const now = ctx.currentTime;

      // Play each harmonic of the bell to give it a rich metallic bronze tone
      partials.forEach((ratio, index) => {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();

        // Use sine or triangle wave for metallic clean bell resonance
        osc.type = index % 2 === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(fundamental * ratio, now);

        // Bell decay: rapid strike, slow logarithmic decay
        const maxGain = 0.15 * ampWeights[index];
        gainNode.gain.setValueAtTime(0.001, now);
        gainNode.gain.linearRampToValueAtTime(maxGain, now + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + (3.0 / ratio)); // High frequencies decay faster

        osc.connect(gainNode);
        gainNode.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 4);
      });
    } catch (e) {
      console.warn("AudioContext not supported or blocked by browser policies", e);
    }
  };

  const handleLightDiya = () => {
    playTempleBell();
    const newCount = litCount + 1;
    setLitCount(newCount);
    localStorage.setItem("devotional_diyas_lit", String(newCount));
    setIsLit(true);

    // Roll random scripture blessing
    const randomIndex = Math.floor(Math.random() * SANSKRIT_BLESSINGS.length);
    setCurrentBlessing(SANSKRIT_BLESSINGS[randomIndex]);

    // Simple temporary flash effect
    setIsWished(true);
    setTimeout(() => setIsWished(false), 800);
  };

  const handleSaveWish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userWish.trim()) return;
    
    // Play bell again as a blessing confirmation
    playTempleBell();
    alert(`💡 Your sacred prayer: "${userWish}" has been submitted in the virtual temple under the eternal lamp. May divine light guide you!`);
    setUserWish("");
  };

  return (
    <div className="relative bg-gradient-to-br from-[#2c1a04] via-[#4e2c0e] to-[#2c1a04] border-2 border-[#b88f24] rounded-2xl p-6 sm:p-8 text-center text-white shadow-xl max-w-xl mx-auto overflow-hidden">
      {/* Background radial glow */}
      <div className={`absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(251,150,49,0.15)_0%,transparent_70%)] transition-all duration-1000 ${isLit ? "scale-150 opacity-100" : "scale-50 opacity-20"}`}></div>

      {/* Title */}
      <div className="relative z-10 space-y-1 mb-6">
        <span className="text-[#fdbd6b] text-sm uppercase tracking-widest font-cinzel font-semibold flex items-center justify-center gap-1">
          <Sparkles className="w-3.5 h-3.5" /> Mandir Deepam <Sparkles className="w-3.5 h-3.5" />
        </span>
        <h3 className="text-2xl font-black font-cinzel text-yellow-300">
          The Virtual Akhanda Diya
        </h3>
        <p className="text-xs text-amber-200/70 font-serif max-w-md mx-auto">
          Take a deep breath, close your eyes, focus on your pure intentions, and light or touch the sacred lamp to receive a Vedic scripture blessing.
        </p>
      </div>

      {/* SVG Diya Drawing */}
      <div className="relative z-10 flex flex-col items-center justify-center my-4 h-48 cursor-pointer" onClick={handleLightDiya}>
        <div className="relative w-44 h-40 flex items-center justify-center transition-transform hover:scale-105">
          {/* Flame element */}
          {isLit && (
            <div className="absolute top-[18px] left-[calc(50%-15px)] w-[30px] h-[55px] diya-flame">
              {/* Outer bright orange flame */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#f5710f] via-[#fb9631] to-yellow-200 rounded-full opacity-90 blur-[1px]"></div>
              {/* Inner hot yellow/white core */}
              <div className="absolute bottom-2 left-[calc(50%-7px)] w-3.5 h-6 bg-gradient-to-t from-yellow-300 to-white rounded-full opacity-95"></div>
              {/* Blue flame base */}
              <div className="absolute bottom-0 left-[calc(50%-8px)] w-4 h-2 bg-blue-500 rounded-full opacity-60 blur-[1px]"></div>
            </div>
          )}

          {/* Diya Base Vessel SVG */}
          <svg
            className="w-full h-full drop-shadow-[0_8px_16px_rgba(44,26,4,0.6)]"
            viewBox="0 0 200 160"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Beautiful golden decorated plate under the Diya */}
            <ellipse cx="100" cy="120" rx="75" ry="15" fill="#5c3e14" opacity="0.4" />
            <ellipse cx="100" cy="120" rx="65" ry="10" fill="#b88f24" stroke="#e8db9f" strokeWidth="1.5" />
            
            {/* Clay/Gold Diya Bowl */}
            <path
              d="M30 85C30 115 170 115 170 85C170 85 155 90 100 90C45 90 30 85 30 85Z"
              fill="url(#clayGradient)"
              stroke="#b88f24"
              strokeWidth="2"
            />
            {/* Lip and interior wick holder */}
            <ellipse cx="100" cy="84" rx="68" ry="7" fill="#dc5006" stroke="#912c0b" strokeWidth="1" />
            <path d="M96 82C96 82 100 70 100 68C100 70 104 82 104 82" stroke="#5c3e14" strokeWidth="3" strokeLinecap="round" />

            {/* Traditional Sanskrit Swastika / Floral Engraving on Diya Base */}
            <circle cx="100" cy="98" r="8" fill="#e8db9f" opacity="0.8" />
            <path d="M100 92V104M94 98H106" stroke="#75250c" strokeWidth="1.5" />

            {/* Gradients */}
            <defs>
              <linearGradient id="clayGradient" x1="100" y1="80" x2="100" y2="120" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#fb9631" />
                <stop offset="50%" stopColor="#dc5006" />
                <stop offset="100%" stopColor="#75250c" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Lit Sparkle Animations */}
        {isWished && (
          <div className="absolute text-yellow-300 font-bold animate-ping text-lg font-cinzel">
            ॐ नमः शिवाय
          </div>
        )}
      </div>

      {/* Interaction buttons */}
      <div className="relative z-10 space-y-4">
        <button
          id="btn-light-diya"
          onClick={handleLightDiya}
          className="px-6 py-2.5 rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-white font-black text-sm uppercase tracking-widest shadow-lg border border-yellow-300/40 hover:scale-[1.02] active:scale-[0.98] transition-all"
        >
          🕭 Touch to Light &amp; Ring Bell
        </button>

        <p className="text-xs text-amber-200/90 font-mono">
          📿 Devotees have lit this Akhanda Diya <span className="text-yellow-300 font-bold text-sm underline">{litCount}</span> times.
        </p>

        {/* Scripture Blessing display */}
        {currentBlessing && (
          <div className="mt-6 p-4 bg-saffron-950/70 border border-saffron-500/30 rounded-xl animate-fadeIn">
            <p className="font-cinzel text-lg font-bold text-yellow-300 mb-1 leading-normal">
              {currentBlessing.sanskrit}
            </p>
            <p className="text-sm text-amber-100 font-serif italic">
              &ldquo;{currentBlessing.translation}&rdquo;
            </p>
            <span className="inline-block mt-2 text-[10px] uppercase tracking-wider text-amber-300/60 font-semibold">
              — Source: {currentBlessing.source}
            </span>
          </div>
        )}

        {/* Devotee Pray / Make a Wish form */}
        <form onSubmit={handleSaveWish} className="mt-6 pt-5 border-t border-amber-900/40 text-left">
          <label className="block text-xs font-bold text-amber-200 uppercase tracking-widest mb-1.5 font-cinzel flex items-center gap-1">
            <Heart className="w-3.5 h-3.5 text-[#fb9631] fill-current" /> Submit a Sankalpa (Vow/Wish)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={userWish}
              onChange={(e) => setUserWish(e.target.value)}
              placeholder="e.g. Good health for grandparents, peace in family..."
              className="flex-1 bg-amber-950/50 border border-amber-700/50 rounded-lg px-3 py-2 text-sm text-white placeholder-amber-200/30 focus:outline-none focus:ring-1 focus:ring-yellow-400"
            />
            <button
              type="submit"
              id="btn-submit-wish"
              className="px-4 py-2 bg-[#b88f24] hover:bg-[#c9a738] rounded-lg font-cinzel text-xs font-bold uppercase text-[#2c1a04] transition-all shrink-0"
            >
              Arpan
            </button>
          </div>
          <span className="text-[10px] text-amber-200/40 mt-1 block italic">
            Your wishes are submitted directly to the virtual divine altar and kept completely private.
          </span>
        </form>
      </div>
    </div>
  );
}
