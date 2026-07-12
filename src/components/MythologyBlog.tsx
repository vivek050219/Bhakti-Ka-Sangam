import React, { useState, useEffect } from "react";
import { BlogPost } from "../types";
import { BookOpen, Sparkles, AlertCircle, RefreshCw, Feather, Check, Award } from "lucide-react";
import { STATIC_BLOGS } from "../data";

interface MythologyBlogProps {
  currentUser: any;
  onOpenLogin: () => void;
}

export default function MythologyBlog({
  currentUser,
  onOpenLogin,
}: MythologyBlogProps) {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [category, setCategory] = useState("Mythology Stories");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selectedBlog, setSelectedBlog] = useState<BlogPost | null>(STATIC_BLOGS[0]);

  // Load custom-generated blogs from backend and join with static ones
  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/blog");
      if (res.ok) {
        const customBlogs = await res.json();
        setBlogs([...customBlogs, ...STATIC_BLOGS]);
      } else {
        setBlogs(STATIC_BLOGS);
      }
    } catch (err) {
      console.error("Error fetching custom blogs, falling back to static database.", err);
      setBlogs(STATIC_BLOGS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  // Churn new story via Gemini
  const handleGenerateStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setGenerating(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/blog/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          category,
          author: currentUser ? currentUser.username : "Anonymous Seeker",
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate mythology story via Gemini.");
      }

      const data = await response.json();
      setSuccess("Success! The cosmic scriptures have been churned. Your new story is published below!");
      setPrompt("");
      
      // Refresh list & auto-select the newly generated story!
      await fetchBlogs();
      setSelectedBlog(data.blog);
    } catch (err: any) {
      setError(err.message || "An error occurred during story churning.");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Introduction Title */}
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-cinzel font-bold text-[#FF9933] uppercase tracking-widest bg-[#2D0909]/60 px-3 py-1 rounded-full border border-[#FFD700]/20">
          <BookOpen className="w-3.5 h-3.5 text-[#FFD700]" /> Sacred Purana &amp; Upanishad Gatha
        </span>
        <h2 className="text-3xl font-black font-cinzel text-[#FFD700]">
          Bhakti ka Sangam - Mythology Blog
        </h2>
        <p className="text-sm text-[#F5F5DC]/70 max-w-xl mx-auto font-serif">
          Dive into pure mythological stories, spiritual guidance, and ritual guidelines authored by certified Shastri and enlightened seekers.
        </p>
      </div>

      {/* AI Story Generator Container */}
      <div className="bg-gradient-to-br from-[#2D0909] via-[#4A0E0E] to-[#2D0909] border-2 border-[#FFD700]/30 rounded-3xl p-6 sm:p-8 text-[#F5F5DC] shadow-2xl max-w-4xl mx-auto">
        <div className="flex items-center space-x-3 border-b border-[#FFD700]/10 pb-4 mb-6">
          <div className="p-2 bg-[#FF9933]/10 border border-[#FF9933]/30 rounded-xl">
            <Feather className="w-6 h-6 text-[#FF9933]" />
          </div>
          <div>
            <h3 className="text-xl font-bold font-cinzel text-[#FFD700] flex items-center gap-1.5">
              AI Gatha Churner <Sparkles className="w-4 h-4 text-[#FFD700] animate-pulse" />
            </h3>
            <p className="text-xs text-[#F5F5DC]/70 font-serif">
              Harness the power of server-side Gemini AI to churn customizable, highly engaging, and authentic mythological stories or ritual explanations instantly!
            </p>
          </div>
        </div>

        <form onSubmit={handleGenerateStory} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-950/60 border border-red-500/30 text-red-300 text-xs rounded-lg flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3 bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 text-xs rounded-lg flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400" />
              <span>{success}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#FFD700] uppercase tracking-widest mb-1.5 font-cinzel">
                Describe the mythological character or ritual topic
              </label>
              <input
                type="text"
                required
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. Shiva Tandava Stotram significance, Draupadi's surrender, or fasting rules..."
                className="w-full bg-[#4A0E0E] border border-[#FFD700]/20 rounded-lg px-3 py-2 text-sm text-[#F5F5DC] placeholder-[#F5F5DC]/30 focus:outline-none focus:border-[#FFD700]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#FFD700] uppercase tracking-widest mb-1.5 font-cinzel">
                Select Genre
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-[#4A0E0E] border border-[#FFD700]/20 rounded-lg px-3 py-2 text-sm text-[#F5F5DC] focus:outline-none focus:border-[#FFD700] font-sans"
              >
                <option value="Mythology Stories" className="bg-[#2D0909]">Mythology Stories</option>
                <option value="Rituals & Guidance" className="bg-[#2D0909]">Rituals &amp; Guidance</option>
                <option value="Astrology Insights" className="bg-[#2D0909]">Astrology Insights</option>
              </select>
            </div>
          </div>

          <div className="flex justify-between items-center pt-2 flex-wrap gap-2">
            <span className="text-[10px] text-[#F5F5DC]/40 italic">
              * Powered by server-side Gemini and authored on your behalf.
            </span>
            <button
              type="submit"
              id="btn-churn-story"
              disabled={generating}
              className="px-6 py-2 bg-gradient-to-r from-[#FF9933] to-[#FFD700] text-[#2D0909] font-black font-cinzel text-xs uppercase tracking-widest rounded-lg shadow-xl transition-all flex items-center gap-1.5 cursor-pointer hover:scale-105"
            >
              {generating ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Churning Cosmic Sea...</span>
                </>
              ) : (
                <>
                  <Feather className="w-3.5 h-3.5" />
                  <span>Churn Divine Story</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Main Blog Split: Left List of Blogs, Right Details Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Story List */}
        <div className="space-y-4 max-h-[700px] overflow-y-auto pr-2 scrollbar-thin">
          <h3 className="font-cinzel text-xs font-extrabold text-[#FFD700] uppercase tracking-widest border-b border-[#FFD700]/10 pb-2">
            Select a Holy Gatha to Read
          </h3>
          {blogs.map((b) => {
            const isSelected = selectedBlog?.id === b.id;
            return (
              <div
                key={b.id}
                id={`blog-item-${b.id}`}
                onClick={() => setSelectedBlog(b)}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  isSelected
                    ? "bg-[#4A0E0E] border-[#FFD700] shadow-2xl translate-x-1 text-[#F5F5DC]"
                    : "bg-[#2D0909]/80 border-[#FFD700]/10 hover:bg-[#4A0E0E]/40 text-[#F5F5DC]/90"
                }`}
              >
                <div className="flex items-center justify-between text-[10px] uppercase font-cinzel text-[#FF9933] mb-1">
                  <span>{b.category}</span>
                  <span className="font-mono text-[#F5F5DC]/40">
                    {new Date(b.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h4 className={`font-cinzel text-sm font-bold leading-snug line-clamp-2 ${isSelected ? "text-[#FFD700]" : "text-[#FFD700]/80"}`}>
                  {b.title}
                </h4>
                <p className="text-xs text-[#F5F5DC]/60 font-serif mt-1 line-clamp-2 leading-relaxed">
                  {b.excerpt}
                </p>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#FFD700]/10 text-[10px] text-[#F5F5DC]/40">
                  <span className="flex items-center gap-0.5">
                    <Feather className="w-3 h-3 text-[#FF9933]" /> By {b.author}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Side: Active Reader */}
        <div className="lg:col-span-2 bg-[#2D0909]/80 backdrop-blur-md rounded-2xl border border-[#FFD700]/20 shadow-2xl p-6 sm:p-10 text-[#F5F5DC]">
          {selectedBlog ? (
            <div className="space-y-6">
              {/* Reader Header */}
              <div className="space-y-2 border-b border-[#FFD700]/10 pb-5">
                <div className="flex items-center justify-between text-xs font-cinzel text-[#FF9933]">
                  <span className="font-extrabold bg-[#4A0E0E] px-2.5 py-1 rounded-full border border-[#FFD700]/10">
                    {selectedBlog.category}
                  </span>
                  <span className="font-mono text-[#F5F5DC]/40">
                    Published: {new Date(selectedBlog.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-black font-cinzel text-[#FFD700] leading-tight">
                  {selectedBlog.title}
                </h1>
                <div className="flex items-center gap-1 text-xs text-[#F5F5DC]/60 font-serif">
                  <Award className="w-4 h-4 text-[#FFD700]" />
                  <span>Compiled and authorized by <strong>{selectedBlog.author}</strong></span>
                </div>
              </div>

              {/* Reader Body Content */}
              <div className="prose prose-invert prose-amber prose-sm sm:prose max-w-none font-serif text-[#F5F5DC]/90 leading-relaxed whitespace-pre-line text-sm sm:text-base">
                {selectedBlog.content}
              </div>
            </div>
          ) : (
            <div className="text-center py-20 text-xs text-[#F5F5DC]/40 font-serif italic">
              Please choose a sacred chronicle from the left sidebar to begin reading.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
