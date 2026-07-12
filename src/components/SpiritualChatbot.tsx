import React, { useState, useEffect } from "react";
import { MessageSquare, Send, Sparkles, AlertCircle, RefreshCw, Bookmark } from "lucide-react";

interface QueryItem {
  id: string;
  question: string;
  status: "Pending" | "Answered";
  answer: string;
  createdAt: string;
}

interface SpiritualChatbotProps {
  userEmail: string | null;
  userName: string | null;
  onOpenLogin: () => void;
}

export default function SpiritualChatbot({
  userEmail,
  userName,
  onOpenLogin,
}: SpiritualChatbotProps) {
  const [question, setQuestion] = useState("");
  const [category, setCategory] = useState("Philosophy & Gita");
  const [submitting, setSubmitting] = useState(false);
  const [queries, setQueries] = useState<QueryItem[]>([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const categories = [
    "Philosophy & Gita",
    "Rituals & Pujas",
    "Astrology",
    "Mythology Stories",
    "Life Guidance",
  ];

  // Fetch past queries by user
  const fetchQueries = async () => {
    if (!userEmail) return;
    try {
      const res = await fetch(`/api/queries?email=${encodeURIComponent(userEmail)}`);
      if (res.ok) {
        const data = await res.json();
        setQueries(data);
      }
    } catch (err) {
      console.error("Error fetching queries", err);
    }
  };

  useEffect(() => {
    fetchQueries();
  }, [userEmail]);

  // Submit query to database
  const handleQuerySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    if (!userEmail) {
      setError("Please login first to submit a query to Shastri Ji.");
      onOpenLogin();
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/queries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: userName || "Devotee",
          email: userEmail,
          question,
          category,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to submit query.");
      }

      setSuccess("Your spiritual query has been successfully offered to Shastri Ji. You will find his answer right here once reviewed.");
      setQuestion("");
      fetchQueries();
    } catch (err: any) {
      setError(err.message || "An error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Query Submission Form */}
      <div className="lg:col-span-2 bg-[#2D0909]/80 backdrop-blur-md rounded-2xl border border-[#FFD700]/20 shadow-2xl p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5 border-b border-[#FFD700]/10 pb-4">
          <h3 className="text-xl font-bold font-cinzel text-[#FFD700] flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-[#FF9933]" /> Ask Shastri Ji a Spiritual Question
          </h3>
          <p className="text-xs text-[#F5F5DC]/70 font-serif leading-relaxed">
            Have a dilemma in life? Confused about a specific ritual, vrata, or seeking advice on spiritual growth according to the holy scriptures like Bhagavad Gita or Upanishads? Post your question below.
          </p>
        </div>

        <form onSubmit={handleQuerySubmit} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-950/60 border border-red-500/30 text-red-300 text-xs rounded-lg flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-4 bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 text-xs rounded-lg">
              <span className="font-semibold block mb-1 text-[#FFD700]">Auspicious Offering!</span>
              {success}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#FFD700]/80 uppercase tracking-wider mb-1 font-cinzel">
                Your Spiritual Topic
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#4A0E0E] text-[#F5F5DC] border border-[#FFD700]/20 rounded-lg focus:outline-none focus:border-[#FFD700] font-sans"
              >
                {categories.map((c) => (
                  <option key={c} value={c} className="bg-[#2D0909] text-[#F5F5DC]">
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#FFD700]/80 uppercase tracking-wider mb-1 font-cinzel">
                Devotee Identity
              </label>
              <input
                type="text"
                disabled
                value={userEmail ? `${userName} (${userEmail})` : "Guest (Please login)"}
                className="w-full px-3 py-2 text-sm bg-[#2D0909]/50 text-[#F5F5DC]/40 border border-[#FFD700]/20 rounded-lg outline-none cursor-not-allowed"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#FFD700]/80 uppercase tracking-wider mb-1 font-cinzel">
              Your Prashna (Detailed Question)
            </label>
            <textarea
              required
              rows={4}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g. In the Bhagavad Gita, how does Lord Krishna teach Arjun to manage emotional attachments and execute one's duties without anxiety about the final fruits?"
              className="w-full px-3 py-2 text-sm bg-[#4A0E0E] text-[#F5F5DC] border border-[#FFD700]/20 rounded-lg focus:outline-none focus:border-[#FFD700] placeholder-[#F5F5DC]/30 font-serif leading-relaxed"
            ></textarea>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[10px] text-[#FF9933]/60 font-serif">
              🛡 Shastri Ji reviews and posts replies usually within 2 hours.
            </span>
            <button
              type="submit"
              id="btn-ask-question"
              disabled={submitting}
              className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-[#FF9933] to-[#FFD700] text-[#2D0909] text-xs font-black uppercase tracking-wider font-cinzel shadow-xl transition-all flex items-center gap-1 cursor-pointer hover:scale-105"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? "Sending..." : "Send Prashna"}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Devotee's Past Queries & Answer logs */}
      <div className="bg-gradient-to-br from-[#2D0909] via-[#4A0E0E] to-[#2D0909] border-2 border-[#FFD700]/30 rounded-2xl p-6 text-white space-y-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#FFD700]/20 pb-3">
          <h4 className="font-cinzel text-base font-bold text-[#FFD700] flex items-center gap-1.5">
            <Bookmark className="w-4 h-4 text-[#FF9933]" /> Your Query Logs
          </h4>
          {userEmail && (
            <button onClick={fetchQueries} className="p-1 hover:bg-white/10 rounded text-[#FF9933] hover:text-[#FFD700]" title="Refresh list">
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {!userEmail ? (
          <div className="text-center py-10 space-y-3">
            <p className="text-xs text-[#F5F5DC]/60 font-serif italic">
              Please enter the virtual temple (Login) to see your personal answered queries from Shastri Ji.
            </p>
            <button
              id="btn-login-chatbot"
              onClick={onOpenLogin}
              className="px-4 py-1.5 bg-gradient-to-r from-[#FF9933] to-[#FFD700] text-[#2D0909] text-xs font-black rounded font-cinzel transition-all uppercase tracking-wider cursor-pointer"
            >
              Login
            </button>
          </div>
        ) : queries.length === 0 ? (
          <div className="text-center py-10 text-xs text-[#F5F5DC]/40 font-serif italic">
            You have not submitted any queries yet. Ask a question and Shastri Ji will answer!
          </div>
        ) : (
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1 scrollbar-thin">
            {queries.map((q) => (
              <div key={q.id} className="p-3 bg-[#4A0E0E]/40 border border-[#FFD700]/10 rounded-lg space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[10px] bg-[#4A0E0E]/80 px-2 py-0.5 rounded text-[#FFD700] font-cinzel border border-[#FFD700]/10">
                    ID: {q.id}
                  </span>
                  <span
                    className={`text-[9px] px-1.5 py-0.5 rounded font-semibold uppercase ${
                      q.status === "Answered" ? "bg-emerald-950 text-emerald-300 border border-emerald-500/20" : "bg-amber-950 text-amber-300 border border-amber-500/20"
                    }`}
                  >
                    {q.status}
                  </span>
                </div>
                <p className="text-xs text-[#F5F5DC] font-medium font-serif line-clamp-2">
                  &ldquo;{q.question}&rdquo;
                </p>
                {q.answer ? (
                  <div className="mt-2 pt-2 border-t border-[#FFD700]/10 space-y-1">
                    <span className="text-[9px] uppercase tracking-wider text-[#FFD700] font-bold block font-cinzel">
                      Shastri Ji Response:
                    </span>
                    <p className="text-xs text-[#F5F5DC]/90 font-serif leading-relaxed italic">
                      {q.answer}
                    </p>
                  </div>
                ) : (
                  <p className="text-[10px] text-[#F5F5DC]/40 italic">
                    * Priest is currently channeling answers based on scriptures. Please wait...
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
