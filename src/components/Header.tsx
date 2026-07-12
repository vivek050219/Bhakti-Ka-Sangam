import React from "react";
import { User } from "../types";
import { Compass, BookOpen, Calendar, HelpCircle, Shield, LogOut, User as UserIcon } from "lucide-react";

interface HeaderProps {
  currentUser: User | null;
  onLogout: () => void;
  onOpenLogin: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Header({
  currentUser,
  onLogout,
  onOpenLogin,
  activeTab,
  setActiveTab,
}: HeaderProps) {
  const navItems = [
    { id: "home", label: "Ghar (Home)", icon: Compass },
    { id: "poojas", label: "Pujas & Vidhi", icon: Calendar },
    { id: "astrology", label: "Kundali & Jyotish", icon: Compass },
    { id: "blog", label: "Bhakti Blog", icon: BookOpen },
    { id: "queries", label: "Prashna & Feedback", icon: HelpCircle },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#2D0909] text-[#F5F5DC] border-b-2 border-[#FFD700] shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Branding */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab("home")}>
            <div className="relative flex items-center justify-center w-12 h-12 bg-gradient-to-br from-[#FF9933] to-[#FFD700] rounded-full shadow-lg border border-[#FFD700]/50">
              <span className="text-xl font-bold font-cinzel text-[#2D0909]">ॐ</span>
              <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-[#FFD700] rounded-full animate-ping opacity-75"></div>
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black font-cinzel tracking-wider text-[#FF9933] uppercase drop-shadow">
                Bhakti ka Sangam
              </h1>
              <p className="text-[10px] sm:text-xs font-serif italic text-[#FFD700]/70 tracking-widest uppercase">
                Gateway to the Divine
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center space-x-1.5 px-4 py-2 rounded-md font-medium text-sm transition-all ${
                    isActive
                      ? "bg-gradient-to-r from-[#FF9933] to-[#FFD700] text-[#2D0909] font-bold border border-[#FFD700]/40 shadow-inner"
                      : "text-[#F5F5DC]/80 hover:text-[#FF9933] hover:bg-white/5"
                  }`}
                >
                  <Icon className="w-4 h-4 text-[#FFD700]" />
                  <span className="font-cinzel text-xs tracking-wider">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Side: Account Actions */}
          <div className="flex items-center space-x-3">
            {currentUser ? (
              <div className="flex items-center space-x-2">
                {currentUser.role === "admin" && (
                  <button
                    id="nav-admin"
                    onClick={() => setActiveTab("admin")}
                    className={`flex items-center space-x-1 px-3 py-1.5 rounded bg-[#FFD700]/10 hover:bg-[#FFD700]/20 text-[#FFD700] text-xs border border-[#FFD700]/30 transition-all ${
                      activeTab === "admin" ? "bg-[#FFD700]/30 border-[#FFD700]" : ""
                    }`}
                  >
                    <Shield className="w-3.5 h-3.5 text-[#FFD700]" />
                    <span className="font-semibold">Admin Panel</span>
                  </button>
                )}
                <div className="hidden sm:flex flex-col items-end text-right">
                  <span className="text-xs font-medium text-[#FFD700]/80">Pranam,</span>
                  <span className="text-sm font-bold text-[#F5F5DC] max-w-[120px] truncate">
                    {currentUser.username}
                  </span>
                </div>
                <button
                  onClick={onLogout}
                  className="p-2 rounded-full hover:bg-white/5 text-[#FFD700]/80 hover:text-white transition-all"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5 text-red-400" />
                </button>
              </div>
            ) : (
              <button
                id="btn-login-header"
                onClick={onOpenLogin}
                className="flex items-center space-x-1.5 px-4 py-2 border border-[#FFD700] text-[#FFD700] hover:bg-[#FFD700] hover:text-[#4A0E0E] text-xs uppercase tracking-widest font-bold shadow-lg transition-all"
              >
                <UserIcon className="w-4 h-4" />
                <span>Pravesh (Login)</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Navigation Bar */}
      <div className="lg:hidden bg-[#2D0909] border-t border-[#FFD700]/30">
        <div className="flex justify-around items-center h-12 px-2 overflow-x-auto">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`m-nav-${item.id}`}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center flex-1 py-1 text-[10px] font-cinzel tracking-tight transition-all ${
                  isActive ? "text-[#FFD700] font-bold" : "text-[#F5F5DC]/60 hover:text-white"
                }`}
              >
                <item.icon className={`w-4 h-4 mb-0.5 ${isActive ? "text-[#FFD700]" : "text-[#F5F5DC]/40"}`} />
                <span className="text-[9px] truncate max-w-[65px]">{item.label.split(" ")[0]}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
