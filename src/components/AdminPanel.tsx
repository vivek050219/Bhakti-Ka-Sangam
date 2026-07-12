import React, { useState, useEffect } from "react";
import { Shield, Users, Activity, MessageSquare, Star, Gift, Send, RefreshCw, CheckCircle2 } from "lucide-react";

interface AdminData {
  users: Array<{ username: string; email: string; role: string; createdAt: string }>;
  logs: Array<{ id: string; email: string; action: string; timestamp: string }>;
  queries: Array<{ id: string; email: string; name: string; question: string; category: string; status: string; answer: string; createdAt: string }>;
  feedbacks: Array<{ id: string; name: string; email: string; rating: number; comment: string; createdAt: string }>;
  bookings: Array<{ id: string; email: string; name: string; packageName: string; packageType: string; price: number; status: string; txId: string; createdAt: string }>;
}

export default function AdminPanel() {
  const [data, setData] = useState<AdminData | null>(null);
  const [loading, setLoading] = useState(true);
  const [answeringId, setAnsweringId] = useState<string | null>(null);
  const [adminAnswer, setAdminAnswer] = useState("");
  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<"users" | "logs" | "queries" | "feedback" | "bookings">("users");

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/data");
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error("Error fetching admin dashboard data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handlePublishAnswer = async (queryId: string) => {
    if (!adminAnswer.trim()) return;
    setSubmittingAnswer(true);
    try {
      const res = await fetch(`/api/admin/queries/${queryId}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answer: adminAnswer }),
      });
      if (res.ok) {
        setAnsweringId(null);
        setAdminAnswer("");
        fetchData();
      }
    } catch (err) {
      console.error("Error answering query", err);
    } finally {
      setSubmittingAnswer(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-3">
        <RefreshCw className="w-8 h-8 text-[#FF9933] animate-spin" />
        <p className="text-sm font-cinzel text-[#FFD700] font-bold">Loading Sacred Temple Registry Logs...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-12 text-red-400 font-bold text-sm">
        Failed to authenticate or load administrative datastore.
      </div>
    );
  }

  const pendingQueries = data.queries.filter((q) => q.status === "Pending");
  const answeredQueries = data.queries.filter((q) => q.status === "Answered");

  return (
    <div className="bg-[#2D0909]/80 backdrop-blur-md rounded-2xl border border-[#FFD700]/20 shadow-2xl p-4 sm:p-8 max-w-6xl mx-auto text-[#F5F5DC]">
      {/* Banner */}
      <div className="flex items-center justify-between border-b border-[#FFD700]/10 pb-5 mb-6 flex-wrap gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-[#FF9933]/10 border border-[#FF9933]/30 rounded-xl">
            <Shield className="w-6 h-6 text-[#FF9933]" />
          </div>
          <div>
            <h2 className="text-2xl font-black font-cinzel text-[#FFD700] uppercase tracking-wide">
              Temple Command &amp; Registry Panel
            </h2>
            <p className="text-xs text-[#F5F5DC]/60 font-serif">
              Administrative overview of registrations, security logs, queries, feedback, and active bookings.
            </p>
          </div>
        </div>
        <button
          onClick={fetchData}
          className="flex items-center space-x-1.5 px-4 py-2 bg-[#4A0E0E] hover:bg-[#4A0E0E]/80 text-[#FFD700] border border-[#FFD700]/20 rounded-lg text-xs font-bold font-cinzel transition-all cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Synchronize Ledger</span>
        </button>
      </div>

      {/* Admin stats widgets */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
        <div className="p-3.5 bg-[#4A0E0E]/40 border border-[#FFD700]/10 rounded-xl text-center">
          <Users className="w-5 h-5 text-[#FF9933] mx-auto mb-1" />
          <span className="text-[10px] uppercase font-cinzel tracking-wider font-bold text-[#FF9933] block">Total Users</span>
          <span className="text-lg font-bold text-[#FFD700] font-mono">{data.users.length}</span>
        </div>
        <div className="p-3.5 bg-[#4A0E0E]/40 border border-[#FFD700]/10 rounded-xl text-center">
          <Activity className="w-5 h-5 text-[#FF9933] mx-auto mb-1" />
          <span className="text-[10px] uppercase font-cinzel tracking-wider font-bold text-[#FF9933] block">Access Logs</span>
          <span className="text-lg font-bold text-[#FFD700] font-mono">{data.logs.length}</span>
        </div>
        <div className="p-3.5 bg-[#4A0E0E]/40 border border-[#FFD700]/10 rounded-xl text-center">
          <MessageSquare className="w-5 h-5 text-[#FF9933] mx-auto mb-1" />
          <span className="text-[10px] uppercase font-cinzel tracking-wider font-bold text-[#FF9933] block">All Queries</span>
          <span className="text-lg font-bold text-[#FFD700] font-mono">{data.queries.length}</span>
        </div>
        <div className="p-3.5 bg-[#4A0E0E]/40 border border-[#FFD700]/10 rounded-xl text-center">
          <Star className="w-5 h-5 text-[#FF9933] mx-auto mb-1" />
          <span className="text-[10px] uppercase font-cinzel tracking-wider font-bold text-[#FF9933] block">Feedback</span>
          <span className="text-lg font-bold text-[#FFD700] font-mono">{data.feedbacks.length}</span>
        </div>
        <div className="p-3.5 bg-[#4A0E0E]/40 border border-[#FFD700]/10 rounded-xl text-center col-span-2 md:col-span-1">
          <Gift className="w-5 h-5 text-[#FF9933] mx-auto mb-1" />
          <span className="text-[10px] uppercase font-cinzel tracking-wider font-bold text-[#FF9933] block">Bookings</span>
          <span className="text-lg font-bold text-[#FFD700] font-mono">{data.bookings.length}</span>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="flex border-b border-[#FFD700]/10 mb-6 overflow-x-auto gap-1 scrollbar-none">
        {[
          { id: "users", label: "Registered Users", icon: Users },
          { id: "logs", label: "Security & Login Logs", icon: Activity },
          { id: "queries", label: "Spiritual Queries", icon: MessageSquare },
          { id: "feedback", label: "Devotee Feedbacks", icon: Star },
          { id: "bookings", label: "Sacred Bookings", icon: Gift },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`flex items-center space-x-1.5 px-4 py-2 border-b-2 text-xs font-cinzel font-bold tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                activeSubTab === tab.id
                  ? "border-[#FF9933] text-[#FF9933]"
                  : "border-transparent text-[#F5F5DC]/60 hover:text-[#FFD700]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <div className="min-h-[300px]">
        {/* Users Panel */}
        {activeSubTab === "users" && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold font-cinzel uppercase tracking-wider text-[#FFD700]">
              Registered Users Directory (Sadasyata)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs border border-[#FFD700]/10">
                <thead>
                  <tr className="bg-[#4A0E0E]/60 text-[#FFD700] uppercase font-cinzel tracking-widest font-bold">
                    <th className="p-3 border-b border-[#FFD700]/10">Username</th>
                    <th className="p-3 border-b border-[#FFD700]/10">Email Address</th>
                    <th className="p-3 border-b border-[#FFD700]/10">Assigned Role</th>
                    <th className="p-3 text-right border-b border-[#FFD700]/10">Registration Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#FFD700]/10 font-serif">
                  {data.users.map((u, i) => (
                    <tr key={i} className="hover:bg-[#4A0E0E]/20">
                      <td className="p-3 font-semibold text-[#F5F5DC]">{u.username}</td>
                      <td className="p-3 text-[#F5F5DC]/80">{u.email}</td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9px] uppercase font-sans font-bold border ${
                            u.role === "admin"
                              ? "bg-red-950/60 text-red-300 border-red-500/20"
                              : "bg-amber-950/60 text-[#FFD700] border-[#FFD700]/20"
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="p-3 text-right text-[#F5F5DC]/60 font-mono">
                        {new Date(u.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Access Logs Panel */}
        {activeSubTab === "logs" && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold font-cinzel uppercase tracking-wider text-[#FFD700]">
              Security Access &amp; Devotee Sign-in Events
            </h3>
            <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
              <table className="w-full text-left border-collapse text-xs border border-[#FFD700]/10">
                <thead>
                  <tr className="bg-[#4A0E0E]/60 text-[#FFD700] uppercase font-cinzel tracking-widest font-bold sticky top-0">
                    <th className="p-3 border-b border-[#FFD700]/10">User Email</th>
                    <th className="p-3 border-b border-[#FFD700]/10">Action Completed</th>
                    <th className="p-3 text-right border-b border-[#FFD700]/10">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#FFD700]/10 font-serif">
                  {[...data.logs].reverse().map((l, i) => (
                    <tr key={i} className="hover:bg-[#4A0E0E]/20">
                      <td className="p-3 font-semibold text-[#F5F5DC]">{l.email}</td>
                      <td className="p-3 text-[#FF9933]">{l.action}</td>
                      <td className="p-3 text-right text-[#F5F5DC]/60 font-mono">
                        {new Date(l.timestamp).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Queries Panel */}
        {activeSubTab === "queries" && (
          <div className="space-y-6">
            <div className="space-y-3">
              <h3 className="text-sm font-bold font-cinzel uppercase tracking-wider text-[#FFD700]">
                Spiritual Queries Inbox
              </h3>
              {pendingQueries.length === 0 ? (
                <p className="text-xs text-[#F5F5DC]/40 italic">No pending questions from devotees. Everything is answered!</p>
              ) : (
                <div className="space-y-4">
                  {pendingQueries.map((q) => (
                    <div key={q.id} className="p-4 bg-[#4A0E0E]/40 border-l-4 border-[#FF9933] rounded-r-xl space-y-3">
                      <div className="flex items-center justify-between text-xs font-cinzel flex-wrap gap-2">
                        <span className="font-bold text-[#FF9933]">
                          {q.name} ({q.email})
                        </span>
                        <span className="text-[#F5F5DC]/60">
                          Topic: {q.category} | {new Date(q.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-[#F5F5DC] font-serif leading-relaxed font-semibold">
                        &ldquo;{q.question}&rdquo;
                      </p>

                      {answeringId === q.id ? (
                        <div className="space-y-2 animate-fadeIn">
                          <textarea
                            rows={3}
                            value={adminAnswer}
                            onChange={(e) => setAdminAnswer(e.target.value)}
                            placeholder="Type Shastri Ji's deep scripture response here (Markdown supported)..."
                            className="w-full text-sm p-3 bg-[#2D0909] text-[#F5F5DC] border border-[#FFD700]/20 rounded-lg focus:outline-none focus:border-[#FFD700] font-serif"
                          ></textarea>
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => setAnsweringId(null)}
                              className="px-3 py-1.5 bg-[#4A0E0E] text-[#F5F5DC]/80 hover:bg-[#4A0E0E]/70 rounded text-xs uppercase font-cinzel cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handlePublishAnswer(q.id)}
                              disabled={submittingAnswer}
                              className="px-4 py-1.5 bg-gradient-to-r from-[#FF9933] to-[#FFD700] text-[#2D0909] rounded text-xs uppercase font-cinzel flex items-center gap-1 font-black cursor-pointer"
                            >
                              <Send className="w-3 h-3" />
                              <span>{submittingAnswer ? "Publishing..." : "Publish Answer"}</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setAnsweringId(q.id);
                            setAdminAnswer("");
                          }}
                          className="px-3.5 py-1.5 bg-gradient-to-r from-[#FF9933] to-[#FFD700] text-[#2D0909] font-black font-cinzel text-xs rounded transition-all uppercase tracking-wide cursor-pointer hover:scale-105"
                        >
                          Draft Answer
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-6 border-t border-[#FFD700]/10">
              <h4 className="text-sm font-bold font-cinzel uppercase tracking-wider text-[#FFD700] mb-4">
                Answered Queries Archives
              </h4>
              <div className="space-y-4 max-h-[300px] overflow-y-auto">
                {answeredQueries.map((q) => (
                  <div key={q.id} className="p-4 bg-[#2D0909]/60 border border-[#FFD700]/10 rounded-xl space-y-2 text-xs">
                    <div className="flex justify-between items-center text-[#F5F5DC]/60 font-cinzel flex-wrap">
                      <span className="font-bold text-[#FFD700]">{q.name} ({q.category})</span>
                      <span>{new Date(q.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="font-serif italic font-medium text-[#F5F5DC]">&ldquo;{q.question}&rdquo;</p>
                    <div className="pt-2 border-t border-[#FFD700]/10 mt-2">
                      <span className="font-bold text-[#FFD700] font-cinzel block mb-1">Answered:</span>
                      <p className="text-[#F5F5DC]/80 font-serif leading-relaxed whitespace-pre-line">{q.answer}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Feedback Panel */}
        {activeSubTab === "feedback" && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold font-cinzel uppercase tracking-wider text-[#FFD700]">
              Devotee Feedbacks &amp; Reviews (Pratigya)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.feedbacks.map((f) => (
                <div key={f.id} className="p-4 bg-[#4A0E0E]/30 border border-[#FFD700]/10 rounded-xl space-y-2 text-xs">
                  <div className="flex items-center justify-between flex-wrap gap-1">
                    <span className="font-cinzel font-bold text-[#FFD700]">{f.name}</span>
                    <span className="text-[#F5F5DC]/60 font-mono">{f.email}</span>
                  </div>
                  <div className="flex text-[#FF9933]">
                    {Array.from({ length: f.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="font-serif text-[#F5F5DC]/80 italic leading-relaxed">&ldquo;{f.comment}&rdquo;</p>
                  <p className="text-[10px] text-[#F5F5DC]/40 font-mono text-right">
                    {new Date(f.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bookings Panel */}
        {activeSubTab === "bookings" && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold font-cinzel uppercase tracking-wider text-[#FFD700]">
              Sacred Booking Registry Ledger
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs border border-[#FFD700]/10">
                <thead>
                  <tr className="bg-[#4A0E0E]/60 text-[#FFD700] uppercase font-cinzel tracking-widest font-bold">
                    <th className="p-3 border-b border-[#FFD700]/10">Tx ID</th>
                    <th className="p-3 border-b border-[#FFD700]/10">Devotee Name</th>
                    <th className="p-3 border-b border-[#FFD700]/10">Package Name</th>
                    <th className="p-3 border-b border-[#FFD700]/10">Fee Paid</th>
                    <th className="p-3 border-b border-[#FFD700]/10">Status</th>
                    <th className="p-3 text-right border-b border-[#FFD700]/10">Booking Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#FFD700]/10 font-serif">
                  {data.bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-[#4A0E0E]/20">
                      <td className="p-3 font-mono font-bold text-[#FF9933]">{b.txId}</td>
                      <td className="p-3">
                        <span className="font-semibold text-[#F5F5DC]">{b.name}</span>
                        <br/>
                        <span className="text-[10px] text-[#F5F5DC]/60 font-sans">{b.email}</span>
                      </td>
                      <td className="p-3 text-[#FFD700]">
                        <span className="font-sans font-bold">{b.packageName}</span>
                        <br/>
                        <span className="text-[10px] uppercase font-cinzel text-[#FF9933]">{b.packageType}</span>
                      </td>
                      <td className="p-3 font-bold font-mono text-emerald-400">₹{b.price}</td>
                      <td className="p-3">
                        <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-950/60 text-emerald-300 px-2 py-0.5 border border-emerald-500/20 rounded-full font-sans font-bold">
                          <CheckCircle2 className="w-3 h-3" /> Confirmed
                        </span>
                      </td>
                      <td className="p-3 text-right text-[#F5F5DC]/60 font-mono">
                        {new Date(b.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
