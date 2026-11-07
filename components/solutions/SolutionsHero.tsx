"use client";

import React, { useEffect, useState, useRef } from "react";
import { FiArrowRight } from "react-icons/fi";
import { CheckCheck, CheckCircle2, MessageSquare, ShoppingBag, GraduationCap, Building2, Stethoscope, Search, Settings } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const ECommerceContent = ({ step }: { step: number }) => {
  return (
    <>
      <div className="text-center my-2 shrink-0">
        <span className="bg-[#e1f5fe] text-gray-600 text-xs px-3 py-1 rounded-lg shadow-sm">Today</span>
      </div>

      {step >= 1 && (
        <div className="flex justify-end animate-[fadeIn_0.5s_ease-out] shrink-0">
          <div className="bg-[#dcf8c6] text-[#111b21] px-3 py-2 rounded-lg rounded-tr-none shadow-sm max-w-[85%] text-[15px]">
            Hi, I want to see your new collection
            <span className="text-[10px] text-gray-500 ml-2 float-right mt-1.5"><CheckCheck size={14} className="inline text-blue-500" /></span>
          </div>
        </div>
      )}

      {step >= 2 && (
        <div className="flex justify-start animate-[fadeIn_0.5s_ease-out] shrink-0">
          <div className="bg-white text-[#111b21] p-3 rounded-lg rounded-tl-none shadow-sm max-w-[85%] text-[15px]">
            <p className="mb-3 font-semibold">Welcome to FashionStore! 🛍️</p>
            <p className="mb-2">Here is our latest catalog. Please select a category:</p>
            <div className="flex flex-col gap-2 border-t border-gray-100 pt-3">
              <button className="text-[#00a884] font-medium text-center py-2 bg-gray-50 border border-gray-100 rounded hover:bg-gray-100 transition-colors">Men's Wear</button>
              <button className="text-[#00a884] font-medium text-center py-2 bg-gray-50 border border-gray-100 rounded hover:bg-gray-100 transition-colors">Women's Collection</button>
              <button className="text-[#00a884] font-medium text-center py-2 bg-gray-50 border border-gray-100 rounded hover:bg-gray-100 transition-colors">Accessories</button>
            </div>
            <span className="text-[10px] text-gray-400 float-right mt-1">10:00 AM</span>
          </div>
        </div>
      )}

      {step >= 3 && (
        <div className="flex justify-end animate-[fadeIn_0.5s_ease-out] shrink-0">
          <div className="bg-[#dcf8c6] text-[#111b21] px-3 py-2 rounded-lg rounded-tr-none shadow-sm max-w-[85%] text-[15px]">
            Men's Wear
            <span className="text-[10px] text-gray-500 ml-2 float-right mt-1.5"><CheckCheck size={14} className="inline text-blue-500" /></span>
          </div>
        </div>
      )}

      {step >= 4 && (
        <div className="flex justify-start animate-[fadeIn_0.5s_ease-out] shrink-0">
          <div className="bg-white text-[#111b21] rounded-xl rounded-tl-none shadow-sm max-w-[85%] w-[260px] sm:w-[280px] text-[14px] overflow-hidden">
            {/* Header / Text area */}
            <div className="p-2 pb-1.5 text-[14px] leading-snug">
              Here is our Men's Collection for you to check out!
            </div>
            
            {/* Catalog Image Grid (WhatsApp Style) */}
            <div className="px-1.5 pb-2">
              <div className="rounded-xl overflow-hidden grid grid-cols-2 gap-[2px]">
                <img src="/solutions-whatsapp/dress1.jpg" className="w-full aspect-square object-cover bg-gray-200" alt="Mens Wear" loading="lazy" />
                <img src="/solutions-whatsapp/dress2.webp" className="w-full aspect-square object-cover bg-gray-200" alt="Mens Wear" loading="lazy" />
                <img src="/solutions-whatsapp/dress3.webp" className="w-full aspect-square object-cover bg-gray-200" alt="Mens Wear" loading="lazy" />
                <div className="w-full aspect-square relative flex items-center justify-center">
                  <img src="/solutions-whatsapp/dress4.webp" className="w-full h-full object-cover bg-gray-200" alt="Mens Wear" loading="lazy" />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <span className="text-white text-[17px] font-semibold">+21</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Catalog Details */}
            <div className="px-3 pb-1 flex flex-col">
              <span className="font-semibold text-[14px] text-[#111b21]">Men's Collection</span>
              <span className="text-[#54656f] text-[13px] mt-0.5">24 items</span>
            </div>

            {/* Time */}
            <div className="px-2 pb-1.5 flex justify-end">
              <span className="text-[11px] text-[#667781]">10:01 AM</span>
            </div>

            {/* Native WhatsApp Button */}
            <div className="border-t border-[#e9edef] mt-1">
              <button className="w-full flex items-center justify-center gap-2 py-3 text-[#00a884] font-medium text-[15px] hover:bg-gray-50 transition-colors">
                <ShoppingBag size={18} /> View catalog
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const ClinicContent = ({ step }: { step: number }) => {
  return (
    <>
      <div className="text-center my-2 shrink-0">
        <span className="bg-[#e1f5fe] text-gray-600 text-xs px-3 py-1 rounded-lg shadow-sm">Today</span>
      </div>

      {step >= 1 && (
        <div className="flex justify-end animate-[fadeIn_0.5s_ease-out] shrink-0">
          <div className="bg-[#dcf8c6] text-[#111b21] px-3 py-2 rounded-lg rounded-tr-none shadow-sm max-w-[85%] text-[15px]">
            I need to book an appointment
            <span className="text-[10px] text-gray-500 ml-2 float-right mt-1.5"><CheckCheck size={14} className="inline text-blue-500" /></span>
          </div>
        </div>
      )}

      {step >= 2 && (
        <div className="flex justify-start animate-[fadeIn_0.5s_ease-out] shrink-0">
          <div className="bg-white text-[#111b21] px-3 py-2 rounded-lg rounded-tl-none shadow-sm max-w-[85%] text-[15px]">
            <p className="mb-2">Welcome to City Clinic 🏥 Which department?</p>
            <div className="flex flex-col gap-2 border-t border-gray-100 pt-2">
              <button className="text-[#00a884] font-medium text-center py-1 bg-gray-50 rounded hover:bg-gray-100 transition-colors">General Physician</button>
              <button className="text-[#00a884] font-medium text-center py-1 bg-gray-50 rounded hover:bg-gray-100 transition-colors">Dentist</button>
              <button className="text-[#00a884] font-medium text-center py-1 bg-gray-50 rounded hover:bg-gray-100 transition-colors">Cardiology</button>
            </div>
            <span className="text-[10px] text-gray-400 float-right mt-1">11:30 AM</span>
          </div>
        </div>
      )}

      {step >= 3 && (
        <div className="flex justify-end animate-[fadeIn_0.5s_ease-out] shrink-0">
          <div className="bg-[#dcf8c6] text-[#111b21] px-3 py-2 rounded-lg rounded-tr-none shadow-sm max-w-[85%] text-[15px]">
            Dentist
            <span className="text-[10px] text-gray-500 ml-2 float-right mt-1.5"><CheckCheck size={14} className="inline text-blue-500" /></span>
          </div>
        </div>
      )}

      {step >= 4 && (
        <div className="flex justify-start animate-[fadeIn_0.5s_ease-out] shrink-0">
          <div className="bg-white text-[#111b21] px-3 py-2 rounded-lg rounded-tl-none shadow-sm max-w-[85%] text-[15px]">
            <div className="flex items-center gap-2 text-[#00a884] mb-2 font-medium">
              <CheckCircle2 size={18} /> Slot Available!
            </div>
            <p className="text-sm">Dr. Smith is available today at 4:00 PM. Would you like to confirm?</p>
            <div className="flex gap-2 border-t border-gray-100 pt-2 mt-2">
              <button className="flex-1 text-white font-medium text-center py-1 bg-[#059669] rounded transition-colors">Confirm</button>
              <button className="flex-1 text-gray-600 font-medium text-center py-1 bg-gray-100 rounded transition-colors">Reschedule</button>
            </div>
            <span className="text-[10px] text-gray-400 float-right mt-1">11:31 AM</span>
          </div>
        </div>
      )}
    </>
  );
};

const EducationContent = ({ step }: { step: number }) => {
  return (
    <>
      <div className="text-center my-2 shrink-0">
        <span className="bg-[#e1f5fe] text-gray-600 text-xs px-3 py-1 rounded-lg shadow-sm">Today</span>
      </div>

      {step >= 1 && (
        <div className="flex justify-end animate-[fadeIn_0.5s_ease-out] shrink-0">
          <div className="bg-[#dcf8c6] text-[#111b21] px-3 py-2 rounded-lg rounded-tr-none shadow-sm max-w-[85%] text-[15px]">
            I'm interested in programming courses
            <span className="text-[10px] text-gray-500 ml-2 float-right mt-1.5"><CheckCheck size={14} className="inline text-blue-500" /></span>
          </div>
        </div>
      )}

      {step >= 2 && (
        <div className="flex justify-start animate-[fadeIn_0.5s_ease-out] shrink-0">
          <div className="bg-white text-[#111b21] p-3 rounded-lg rounded-tl-none shadow-sm max-w-[85%] text-[15px]">
            <p className="mb-2">Hello! 🎓 Welcome to Fixvil Academy. We have top-rated programming courses.</p>
            <div className="flex flex-col gap-2 border-t border-gray-100 pt-2">
              <button className="text-[#00a884] font-medium text-center py-1.5 bg-gray-50 rounded hover:bg-gray-100 transition-colors">Full-Stack Web Dev</button>
              <button className="text-[#00a884] font-medium text-center py-1.5 bg-gray-50 rounded hover:bg-gray-100 transition-colors">Data Science with Python</button>
              <button className="text-[#00a884] font-medium text-center py-1.5 bg-gray-50 rounded hover:bg-gray-100 transition-colors">Talk to Counselor</button>
            </div>
            <span className="text-[10px] text-gray-400 float-right mt-1">09:15 AM</span>
          </div>
        </div>
      )}

      {step >= 3 && (
        <div className="flex justify-end animate-[fadeIn_0.5s_ease-out] shrink-0">
          <div className="bg-[#dcf8c6] text-[#111b21] px-3 py-2 rounded-lg rounded-tr-none shadow-sm max-w-[85%] text-[15px]">
            Full-Stack Web Dev
            <span className="text-[10px] text-gray-500 ml-2 float-right mt-1.5"><CheckCheck size={14} className="inline text-blue-500" /></span>
          </div>
        </div>
      )}

      {step >= 4 && (
        <div className="flex justify-start animate-[fadeIn_0.5s_ease-out] shrink-0">
          <div className="bg-white text-[#111b21] px-3 py-2 rounded-lg rounded-tl-none shadow-sm max-w-[85%] text-[15px]">
            <p className="text-sm mb-2">Great choice! Our 6-month bootcamp covers React, Node.js, and MongoDB.</p>
            <div className="bg-gray-100 p-2 rounded text-sm mb-2 font-medium">Batch starts: Nov 1st<br/>Fee: $499</div>
            <button className="w-full text-white font-medium py-2 bg-[#00a884] rounded transition-colors">Download Syllabus (PDF)</button>
            <span className="text-[10px] text-gray-400 float-right mt-1">09:16 AM</span>
          </div>
        </div>
      )}
    </>
  );
};

const RealEstateContent = ({ step }: { step: number }) => {
  return (
    <>
      <div className="text-center my-2 shrink-0">
        <span className="bg-[#e1f5fe] text-gray-600 text-xs px-3 py-1 rounded-lg shadow-sm">Today</span>
      </div>

      {step >= 1 && (
        <div className="flex justify-end animate-[fadeIn_0.5s_ease-out] shrink-0">
          <div className="bg-[#dcf8c6] text-[#111b21] px-3 py-2 rounded-lg rounded-tr-none shadow-sm max-w-[85%] text-[15px]">
            I'm looking for a 2BHK apartment to rent.
            <span className="text-[10px] text-gray-500 ml-2 float-right mt-1.5"><CheckCheck size={14} className="inline text-blue-500" /></span>
          </div>
        </div>
      )}

      {step >= 2 && (
        <div className="flex justify-start animate-[fadeIn_0.5s_ease-out] shrink-0">
          <div className="bg-white text-[#111b21] p-3 rounded-lg rounded-tl-none shadow-sm max-w-[85%] text-[15px]">
            <p className="mb-2">Hello! 🏢 Welcome to Fixvil Properties. Which area are you interested in?</p>
            <div className="flex flex-col gap-2 border-t border-gray-100 pt-2">
              <button className="text-[#00a884] font-medium text-center py-1.5 bg-gray-50 rounded hover:bg-gray-100 transition-colors">Downtown</button>
              <button className="text-[#00a884] font-medium text-center py-1.5 bg-gray-50 rounded hover:bg-gray-100 transition-colors">Suburbs</button>
              <button className="text-[#00a884] font-medium text-center py-1.5 bg-gray-50 rounded hover:bg-gray-100 transition-colors">Tech Park Area</button>
            </div>
            <span className="text-[10px] text-gray-400 float-right mt-1">02:45 PM</span>
          </div>
        </div>
      )}

      {step >= 3 && (
        <div className="flex justify-end animate-[fadeIn_0.5s_ease-out] shrink-0">
          <div className="bg-[#dcf8c6] text-[#111b21] px-3 py-2 rounded-lg rounded-tr-none shadow-sm max-w-[85%] text-[15px]">
            Downtown
            <span className="text-[10px] text-gray-500 ml-2 float-right mt-1.5"><CheckCheck size={14} className="inline text-blue-500" /></span>
          </div>
        </div>
      )}

      {step >= 4 && (
        <div className="flex justify-start animate-[fadeIn_0.5s_ease-out] shrink-0">
          <div className="bg-white text-[#111b21] px-3 py-2 rounded-lg rounded-tl-none shadow-sm max-w-[85%] text-[15px]">
            <div className="w-full h-32 bg-gray-200 rounded-lg mb-2 overflow-hidden relative">
              <img src="https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=400&auto=format&fit=crop" className="w-full h-full object-cover" alt="Apartment" />
              <div className="absolute bottom-2 left-2 bg-black/60 text-white px-2 py-1 text-xs rounded font-medium">$2,100 / mo</div>
            </div>
            <p className="text-sm font-medium mb-1">Luxury 2BHK - Downtown Hub</p>
            <p className="text-xs text-gray-500 mb-2">2 Beds • 2 Baths • Pool Access</p>
            <button className="w-full text-white font-medium py-1.5 bg-[#059669] rounded transition-colors text-sm">Schedule a Visit</button>
            <span className="text-[10px] text-gray-400 float-right mt-1">02:46 PM</span>
          </div>
        </div>
      )}
    </>
  );
};


const TABS = [
  { name: "E-Commerce", icon: ShoppingBag, color: "text-blue-500", bg: "bg-blue-50" },
  { name: "Clinic", icon: Stethoscope, color: "text-red-500", bg: "bg-red-50" },
  { name: "Education", icon: GraduationCap, color: "text-purple-500", bg: "bg-purple-50" },
  { name: "Real Estate", icon: Building2, color: "text-orange-500", bg: "bg-orange-50" },
];

const SolutionsHero = () => {
  const [step, setStep] = useState(0);
  const laptopChatRef = useRef<HTMLDivElement>(null);
  const phoneChatRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState("E-Commerce");

  useEffect(() => {
    const interval = setInterval(() => {
      setStep((currentStep) => {
        let maxStep = 5; 
        
        if (currentStep >= maxStep) {
          const currentIndex = TABS.findIndex(t => t.name === activeTab);
          let nextIndex = (currentIndex + 1) % TABS.length;
          setActiveTab(TABS[nextIndex].name);
          return 0; 
        }
        return currentStep + 1;
      });
    }, 2200); 
    return () => clearInterval(interval);
  }, [activeTab]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (laptopChatRef.current) {
        laptopChatRef.current.scrollTo({
          top: laptopChatRef.current.scrollHeight,
          behavior: 'smooth'
        });
      }
      if (phoneChatRef.current) {
        phoneChatRef.current.scrollTo({
          top: phoneChatRef.current.scrollHeight,
          behavior: 'smooth'
        });
      }
    }, 100);
    return () => clearTimeout(timeout);
  }, [step, activeTab]);

  return (
    <section className="relative pt-24 pb-16 lg:pt-32 lg:pb-24 overflow-hidden bg-white border-b border-gray-100">
      <style dangerouslySetInnerHTML={{
        __html: `
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-4xl lg:text-5xl font-extrabold text-[#111827] leading-tight mb-6">
            Intelligent Automation for <span className="text-[#059669]">Every Industry</span>
          </h1>
          <p className="text-lg text-gray-600 font-medium leading-relaxed">
            Discover how Fixvil's industry-specific automation flows solve real-world problems. Select a business type below to experience the magic in real-time.
          </p>
        </div>

        {/* Business Selector Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-4 mb-12">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.name;
            return (
              <button
                key={tab.name}
                onClick={() => {
                  setActiveTab(tab.name);
                  setStep(0);
                }}
                className={`flex items-center gap-2.5 px-6 py-3 rounded-full font-bold transition-all shadow-sm border ${
                  isActive 
                    ? `bg-[#059669] text-white border-[#059669] shadow-md transform scale-105` 
                    : `bg-white text-gray-600 border-gray-200 hover:border-gray-300 hover:bg-gray-50`
                }`}
              >
                <tab.icon className={`w-5 h-5 ${isActive ? 'text-white' : tab.color}`} />
                {tab.name}
              </button>
            )
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center justify-center">

          {/* Right Content - Mockup */}
          <div className="relative w-full lg:col-span-10 lg:col-start-2">
            
            {/* Phone Mockup (Mobile) */}
            <div className="lg:hidden relative w-full max-w-[290px] mx-auto mt-6">
              <div className="absolute top-[100px] -left-[2px] w-[3px] h-8 bg-[#1f2937] rounded-l-sm z-0"></div>
              <div className="absolute top-[140px] -left-[2px] w-[3px] h-12 bg-[#1f2937] rounded-l-sm z-0"></div>
              <div className="absolute top-[200px] -left-[2px] w-[3px] h-12 bg-[#1f2937] rounded-l-sm z-0"></div>
              <div className="absolute top-[150px] -right-[2px] w-[3px] h-16 bg-[#1f2937] rounded-r-sm z-0"></div>

              <div className="relative z-10 w-full aspect-[9/18] bg-black rounded-[42px] border-[10px] border-black shadow-2xl overflow-hidden ring-1 ring-gray-300 flex flex-col">
                <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-[85px] h-[26px] bg-black rounded-[14px] z-50"></div>

                <div className="flex-1 flex flex-col h-full bg-[#f9fafb] relative overflow-hidden rounded-[32px]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeTab}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="w-full h-full flex flex-col"
                    >
                      <div className="h-20 bg-[#007b5e] flex items-end px-5 pb-3 shrink-0 z-10">
                        <div className="flex items-center gap-3 w-full text-white">
                          <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center font-extrabold text-[#007b5e] text-lg tracking-tight">
                            FV
                          </div>
                          <div className="flex flex-col">
                            <div className="font-bold text-[16px] leading-tight">Fixvil {activeTab}</div>
                            <div className="text-[11px] text-white/90 leading-tight">bot • online</div>
                          </div>
                        </div>
                      </div>
                      <div className="flex-1 p-3 pb-8 relative bg-[#f0eee9] overflow-hidden flex flex-col min-h-0">
                        <div className="absolute inset-0 z-0 opacity-40 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#b4afa3 1.5px, transparent 1.5px)', backgroundSize: '20px 20px' }}></div>
                        <div ref={phoneChatRef} className="relative z-10 flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] flex flex-col gap-4 scroll-smooth pr-1 pb-10">
                          {activeTab === 'E-Commerce' && <ECommerceContent step={step} />}
                          {activeTab === 'Clinic' && <ClinicContent step={step} />}
                          {activeTab === 'Education' && <EducationContent step={step} />}
                          {activeTab === 'Real Estate' && <RealEstateContent step={step} />}
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[110px] h-[4px] bg-gray-400 rounded-full z-50"></div>
                </div>
              </div>
            </div>

            {/* Modern Desktop Display Window Mockup */}
            <div className="hidden lg:block relative w-full">
              <div className="absolute -inset-2 bg-gradient-to-tr from-[#059669]/10 via-emerald-400/5 to-teal-500/10 rounded-3xl blur-2xl opacity-70 pointer-events-none"></div>

              <div className="relative w-full aspect-[1.8/1] max-w-[900px] mx-auto bg-white rounded-2xl border border-gray-200/80 shadow-[0_35px_100px_-15px_rgba(0,0,0,0.15)] overflow-hidden flex flex-col z-40 transform hover:scale-[1.01] transition-transform duration-500">
                <div className="flex-1 flex overflow-hidden bg-white">
                  
                  {/* Dashboard Main View Area */}
                  <div className="flex-1 flex flex-col h-full bg-[#f9fafb] relative overflow-hidden">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.25, ease: "easeInOut" }}
                        className="w-full h-full flex flex-col"
                      >
                        {/* Header */}
                        <div className="h-16 bg-[#007b5e] flex items-center justify-between px-6 shrink-0 z-10 shadow-sm">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center font-extrabold text-[#007b5e] text-xl tracking-tight shadow-sm">
                              FV
                            </div>
                            <div className="flex flex-col">
                              <div className="font-bold text-white text-lg leading-tight tracking-wide">Fixvil {activeTab} Solutions</div>
                              <div className="text-xs text-emerald-100 leading-tight font-medium">Verified Business Account</div>
                            </div>
                          </div>
                        </div>

                        {/* Chat / Content Wrapper */}
                        <div className="flex-1 p-6 relative overflow-hidden flex flex-col min-h-0 bg-[#efeae2]">
                          <div className="absolute inset-0 z-0 opacity-40 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#d4cec3 1.5px, transparent 1.5px)', backgroundSize: '24px 24px' }}></div>

                          <div
                            ref={laptopChatRef}
                            className="relative z-10 flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] flex flex-col gap-5 scroll-smooth pr-2 pb-10 mx-auto w-full max-w-2xl"
                          >
                            {activeTab === 'E-Commerce' && <ECommerceContent step={step} />}
                            {activeTab === 'Clinic' && <ClinicContent step={step} />}
                            {activeTab === 'Education' && <EducationContent step={step} />}
                            {activeTab === 'Real Estate' && <RealEstateContent step={step} />}
                          </div>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
};

export default SolutionsHero;
