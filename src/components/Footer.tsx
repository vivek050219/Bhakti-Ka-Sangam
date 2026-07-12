import React from "react";
import { MessageSquare, PhoneCall, Mail, MapPin } from "lucide-react";

export default function Footer() {
  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(
      "Pranam Shastri Ji, I want to inquire about Pooja and Astrology packages on Bhakti ka Sangam."
    );
    window.open(`https://wa.me/919999999999?text=${text}`, "_blank");
  };

  return (
    <footer className="bg-black text-[#F5F5DC] border-t-2 border-[#FFD700]/30">
      {/* Devotional Sanskrit Blessing banner */}
      <div className="bg-gradient-to-r from-[#4A0E0E] via-[#FF9933] to-[#4A0E0E] py-4 text-center border-b border-[#FFD700]/20 px-4">
        <p className="font-cinzel text-base md:text-lg lg:text-xl font-bold text-[#FFD700] tracking-widest leading-relaxed">
          ॐ असतो मा सद्गमय । तमसो मा ज्योतिर्गमय । मृत्योर्मामृतं गमय ॥
        </p>
        <p className="text-xs text-[#F5F5DC]/80 italic mt-1 font-serif">
          &ldquo;Lead me from ignorance to truth, from darkness to light, from mortality to immortality.&rdquo; — Brihadaranyaka Upanishad
        </p>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* About Column */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold font-cinzel text-[#FFD700] border-b border-[#FFD700]/20 pb-2">
              Bhakti ka Sangam
            </h3>
            <p className="text-sm text-[#F5F5DC]/70 leading-relaxed font-serif">
              A sacred convergence of ancient Vedic heritage, authentic spiritual rituals, and celestial wisdom. We bridge pure temple traditions with modern ease, guiding devotees on their path to self-realization and life balance.
            </p>
            <div className="flex space-x-3 pt-2">
              <span className="text-xs bg-[#4A0E0E] text-[#FFD700] border border-[#FFD700]/30 px-3 py-1.5 rounded-full font-cinzel font-semibold">
                Sattvik Marg
              </span>
              <span className="text-xs bg-[#4A0E0E] text-[#FFD700] border border-[#FFD700]/30 px-3 py-1.5 rounded-full font-cinzel font-semibold">
                Sanatan Dharma
              </span>
            </div>
          </div>

          {/* Quick Contact & WhatsApp column */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold font-cinzel text-[#FFD700] border-b border-[#FFD700]/20 pb-2">
              Sampark (Contact Us)
            </h3>
            <div className="space-y-3 text-sm text-[#F5F5DC]/80">
              <div className="flex items-start space-x-2.5">
                <MapPin className="w-5 h-5 text-[#FF9933] shrink-0 mt-0.5" />
                <span>Shastri Kutir, Kedar Ghat Road, Varanasi, Uttar Pradesh - 221001</span>
              </div>
              <div className="flex items-center space-x-2.5">
                <Mail className="w-5 h-5 text-[#FF9933] shrink-0" />
                <span>support@bhaktisangam.com</span>
              </div>
              <div className="flex items-center space-x-2.5">
                <PhoneCall className="w-5 h-5 text-[#FF9933] shrink-0" />
                <span>+91 99999 99999</span>
              </div>
            </div>

            {/* Quick WhatsApp button */}
            <div className="pt-2">
              <button
                id="footer-whatsapp"
                onClick={handleWhatsAppShare}
                className="inline-flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2.5 rounded-lg shadow-md transition-all uppercase tracking-wider border border-emerald-400/30"
              >
                <MessageSquare className="w-4 h-4 fill-current" />
                <span>WhatsApp Consultation</span>
              </button>
            </div>
          </div>

          {/* Guidelines and Disclaimer column */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold font-cinzel text-[#FFD700] border-b border-[#FFD700]/20 pb-2">
              Niyamas & Disclaimers
            </h3>
            <div className="text-xs text-[#F5F5DC]/60 space-y-2.5 leading-relaxed font-serif">
              <p>
                * Pujas are performed exactly as per Vedic scriptures by certified, learned Pandits. Sarp-dosha and specialized rituals include complete customized samagri.
              </p>
              <p>
                * Astrology consultations and Kundali reports are prepared with maximum mathematical accuracy based on the Lahiri Ayanamsa system.
              </p>
              <p>
                * All transactions are 100% secure. Online bookings support simple simulated digital payments for global devotees.
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-[#FFD700]/20 mt-10 pt-6 text-center">
          <p className="text-xs text-[#F5F5DC]/50">
            &copy; {new Date().getFullYear()} Bhakti ka Sangam - Spiritual Wellness Defined. All spiritual rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
