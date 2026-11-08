"use client";

import React, { useEffect, useState, useRef } from "react";
import { FiArrowRight, FiHeart, FiMessageCircle, FiSend, FiInfo, FiVideo, FiPhone } from "react-icons/fi";
import { MessageSquare, Gift, UserPlus, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const CommentToDMContent = ({ step }: { step: number }) => {
  return (
    <>
      <div className="text-center mt-2 mb-6 shrink-0 flex flex-col items-center gap-0.5">
        <div className="w-[84px] h-[84px] rounded-full bg-[#efefef] overflow-hidden mb-2">
          <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80" className="w-full h-full object-cover" alt="User" />
        </div>
        <div className="font-semibold text-[16px] text-black leading-tight">Sarah Johnson</div>
        <div className="text-gray-500 text-[13px]">sarah_j • Instagram</div>
        <button className="mt-3 bg-[#efefef] hover:bg-[#e0e0e0] text-black font-semibold px-4 py-1.5 rounded-[8px] text-[13px] transition-colors">
          View Profile
        </button>
        <span className="text-gray-400 text-[11px] mt-4 font-medium">Oct 24, 10:00 AM</span>
      </div>

      {step >= 1 && (
        <div className="flex justify-center mb-6 animate-[fadeIn_0.5s_ease-out] shrink-0">
          <div className="bg-gray-50 border border-gray-100 rounded-xl p-3 max-w-[85%] text-xs flex gap-3 items-center">
            <div className="w-10 h-10 bg-gray-200 rounded shrink-0 overflow-hidden">
               <img src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=100&q=80" className="w-full h-full object-cover" alt="Post" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">sarah_j commented on your post:</p>
              <p className="text-gray-600">"PRICE! 😍 Need this for summer!"</p>
            </div>
          </div>
        </div>
      )}

      {step >= 2 && (
        <div className="flex justify-start animate-[fadeIn_0.5s_ease-out] shrink-0 mt-2 gap-2 items-end">
          <div className="w-7 h-7 rounded-full overflow-hidden shrink-0">
            <div className="w-full h-full bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 flex items-center justify-center text-white font-bold text-[10px]">FV</div>
          </div>
          <div className="flex flex-col gap-1 max-w-[80%] items-start">
            <div className="bg-[#efefef] text-black px-4 py-[10px] rounded-[22px] rounded-bl-sm text-[14px] leading-[1.35]">
              Hey Sarah! 👋 Thanks for commenting. Here is the direct link to shop our new Summer Jacket:
            </div>
            <div className="bg-[#efefef] text-black px-4 py-[10px] rounded-[22px] rounded-tl-sm text-[14px] leading-[1.35]">
              <a href="#" className="text-[#3797F0] font-medium">https://fixvil.com/summer-jacket</a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const StoryMentionContent = ({ step }: { step: number }) => {
  return (
    <>
      <div className="text-center mt-2 mb-6 shrink-0 flex flex-col items-center gap-0.5">
        <div className="w-[84px] h-[84px] rounded-full bg-[#efefef] overflow-hidden mb-2">
          <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80" className="w-full h-full object-cover" alt="User" />
        </div>
        <div className="font-semibold text-[16px] text-black leading-tight">Mike Chen</div>
        <div className="text-gray-500 text-[13px]">mike_chen • Instagram</div>
        <button className="mt-3 bg-[#efefef] hover:bg-[#e0e0e0] text-black font-semibold px-4 py-1.5 rounded-[8px] text-[13px] transition-colors">
          View Profile
        </button>
        <span className="text-gray-400 text-[11px] mt-4 font-medium">Oct 24, 11:30 AM</span>
      </div>

      {step >= 1 && (
        <div className="flex justify-end mb-4 animate-[fadeIn_0.5s_ease-out] shrink-0">
          <div className="bg-gray-50 border border-gray-100 rounded-2xl p-2 max-w-[70%] text-xs flex flex-col gap-2">
            <div className="text-gray-500 text-center text-[10px] uppercase font-bold tracking-wide">Mentioned you in their story</div>
            <div className="w-full h-40 bg-gray-200 rounded-xl overflow-hidden relative">
               <img src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=300&q=80" className="w-full h-full object-cover" alt="Story" />
               <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                 <span className="bg-white/90 text-black font-bold px-2 py-1 rounded text-[10px]">@fixvil_official is amazing!</span>
               </div>
            </div>
          </div>
        </div>
      )}

      {step >= 2 && (
        <div className="flex justify-start animate-[fadeIn_0.5s_ease-out] shrink-0 mt-2 gap-2 items-end">
          <div className="w-7 h-7 rounded-full overflow-hidden shrink-0">
            <div className="w-full h-full bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 flex items-center justify-center text-white font-bold text-[10px]">FV</div>
          </div>
          <div className="flex flex-col gap-1 max-w-[80%] items-start">
            <div className="bg-[#efefef] text-black px-4 py-[10px] rounded-[22px] rounded-bl-sm text-[14px] leading-[1.35]">
              We saw your story! ❤️ Thank you so much for the love.
            </div>
            <div className="bg-[#efefef] text-black px-4 py-[10px] rounded-[22px] rounded-tl-sm text-[14px] leading-[1.35]">
              As a token of appreciation, use code <span className="font-bold text-[#3797F0]">STORY15</span> for 15% off your next order! 🎁
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const DMRepliesContent = ({ step }: { step: number }) => {
  return (
    <>
      <div className="text-center mt-2 mb-6 shrink-0 flex flex-col items-center gap-0.5">
        <div className="w-[84px] h-[84px] rounded-full bg-[#efefef] overflow-hidden mb-2">
          <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80" className="w-full h-full object-cover" alt="User" />
        </div>
        <div className="font-semibold text-[16px] text-black leading-tight">Emma Watson</div>
        <div className="text-gray-500 text-[13px]">emma_w • Instagram</div>
        <span className="text-gray-400 text-[11px] mt-4 font-medium">Oct 24, 02:15 PM</span>
      </div>

      {step >= 1 && (
        <div className="flex justify-end animate-[fadeIn_0.5s_ease-out] shrink-0">
          <div className="bg-[#3797F0] text-white px-4 py-[10px] rounded-[22px] rounded-tr-sm max-w-[75%] text-[14px] leading-[1.35]">
            Hi! What are your store hours this weekend?
          </div>
        </div>
      )}

      {step >= 2 && (
        <div className="flex justify-start animate-[fadeIn_0.5s_ease-out] shrink-0 mt-4 gap-2 items-end">
          <div className="w-7 h-7 rounded-full overflow-hidden shrink-0">
            <div className="w-full h-full bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 flex items-center justify-center text-white font-bold text-[10px]">FV</div>
          </div>
          <div className="flex flex-col gap-1 max-w-[80%] items-start">
            <div className="bg-[#efefef] text-black px-4 py-[10px] rounded-[22px] rounded-bl-sm text-[14px] leading-[1.35]">
              Hello! 👋 We are open from 10:00 AM to 8:00 PM this Saturday and Sunday.
            </div>
            <div className="w-full mt-1 flex flex-col gap-1.5">
               <button className="bg-white border border-gray-200 text-[#3797F0] font-semibold py-2 rounded-xl text-[13px] hover:bg-gray-50 transition-colors w-full">View Location</button>
               <button className="bg-white border border-gray-200 text-[#3797F0] font-semibold py-2 rounded-xl text-[13px] hover:bg-gray-50 transition-colors w-full">Browse Catalog</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const LeadCaptureContent = ({ step }: { step: number }) => {
  return (
    <>
      <div className="text-center mt-2 mb-6 shrink-0 flex flex-col items-center gap-0.5">
        <div className="w-[84px] h-[84px] rounded-full bg-[#efefef] overflow-hidden mb-2">
          <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80" className="w-full h-full object-cover" alt="User" />
        </div>
        <div className="font-semibold text-[16px] text-black leading-tight">David Miller</div>
        <div className="text-gray-500 text-[13px]">david_m • Instagram</div>
        <span className="text-gray-400 text-[11px] mt-4 font-medium">Oct 24, 04:30 PM</span>
      </div>

      {step >= 1 && (
        <div className="flex justify-end animate-[fadeIn_0.5s_ease-out] shrink-0">
          <div className="bg-[#3797F0] text-white px-4 py-[10px] rounded-[22px] rounded-tr-sm max-w-[75%] text-[14px] leading-[1.35]">
            I'm interested in the VIP Membership!
          </div>
        </div>
      )}

      {step >= 2 && (
        <div className="flex justify-start animate-[fadeIn_0.5s_ease-out] shrink-0 mt-4 gap-2 items-end">
          <div className="w-7 h-7 rounded-full overflow-hidden shrink-0">
            <div className="w-full h-full bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 flex items-center justify-center text-white font-bold text-[10px]">FV</div>
          </div>
          <div className="flex flex-col gap-1 max-w-[80%] items-start">
            <div className="bg-[#efefef] text-black px-4 py-[10px] rounded-[22px] rounded-bl-sm text-[14px] leading-[1.35]">
              Awesome! 🎉 To send you the exclusive invite link, please reply with your email address.
            </div>
          </div>
        </div>
      )}

      {step >= 3 && (
        <div className="flex justify-end animate-[fadeIn_0.5s_ease-out] shrink-0 mt-4">
          <div className="bg-[#3797F0] text-white px-4 py-[10px] rounded-[22px] rounded-tr-sm max-w-[75%] text-[14px] leading-[1.35]">
            david.miller@example.com
          </div>
        </div>
      )}
      
      {step >= 4 && (
        <div className="flex justify-start animate-[fadeIn_0.5s_ease-out] shrink-0 mt-4 gap-2 items-end">
          <div className="w-7 h-7 rounded-full overflow-hidden shrink-0">
            <div className="w-full h-full bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 flex items-center justify-center text-white font-bold text-[10px]">FV</div>
          </div>
          <div className="flex flex-col gap-1 max-w-[80%] items-start">
            <div className="bg-[#efefef] text-black px-4 py-[10px] rounded-[22px] rounded-bl-sm text-[14px] leading-[1.35]">
              Got it! Check your inbox in a few minutes. We've added you to the VIP list. 🚀
            </div>
          </div>
        </div>
      )}
    </>
  );
};


const TABS = [
  { name: "Comment to DM", icon: MessageSquare, color: "text-rose-500" },
  { name: "Story Mentions", icon: Heart, color: "text-amber-500" },
  { name: "DM Auto-Replies", icon: Zap, color: "text-purple-500" },
  { name: "Lead Capture", icon: UserPlus, color: "text-blue-500" },
];

function Heart(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
    </svg>
  );
}

const InstagramHero = () => {
  const [step, setStep] = useState(0);
  const laptopChatRef = useRef<HTMLDivElement>(null);
  const phoneChatRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState("Comment to DM");

  useEffect(() => {
    const interval = setInterval(() => {
      setStep((currentStep) => {
        let maxStep = activeTab === "Lead Capture" ? 5 : 3; 
        
        if (currentStep >= maxStep) {
          const currentIndex = TABS.findIndex(t => t.name === activeTab);
          let nextIndex = (currentIndex + 1) % TABS.length;
          setActiveTab(TABS[nextIndex].name);
          return 0; 
        }
        return currentStep + 1;
      });
    }, 2500); 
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
            Unlock the power of <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600">Instagram API Automation</span>
          </h1>
          <p className="text-lg text-gray-600 font-medium leading-relaxed">
            Experience the official Meta API capabilities firsthand. Click through the features below to see how Fixvil transforms your Instagram DMs into an automated sales engine.
          </p>
        </div>

        {/* Feature Selector Tabs */}
        <div className="grid grid-cols-2 lg:flex lg:flex-wrap items-center justify-center gap-3 mb-12 max-w-[500px] lg:max-w-none mx-auto">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.name;
            return (
              <button
                key={tab.name}
                onClick={() => {
                  setActiveTab(tab.name);
                  setStep(0);
                }}
                className={`flex items-center justify-center gap-2 px-3 sm:px-6 py-3 rounded-full font-bold transition-all shadow-sm border text-[11px] sm:text-[14px] ${
                  isActive 
                    ? `bg-white text-gray-900 border-gray-200 shadow-md transform scale-105 ring-2 ring-rose-400 ring-offset-2` 
                    : `bg-gray-50 text-gray-600 border-transparent hover:bg-gray-100`
                }`}
              >
                <tab.icon className={`w-4 h-4 sm:w-5 sm:h-5 ${isActive ? tab.color : 'text-gray-400'}`} />
                <span className="truncate whitespace-nowrap">{tab.name}</span>
              </button>
            )
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center justify-center">

          {/* Right Content - Mockup */}
          <div className="relative w-full lg:col-span-10 lg:col-start-2">
            
            {/* Phone Mockup (Mobile) */}
            <div className="lg:hidden relative w-full max-w-[320px] mx-auto mt-6">
              <div className="absolute top-[100px] -left-[2px] w-[3px] h-8 bg-[#1f2937] rounded-l-sm z-0"></div>
              <div className="absolute top-[140px] -left-[2px] w-[3px] h-12 bg-[#1f2937] rounded-l-sm z-0"></div>
              <div className="absolute top-[200px] -left-[2px] w-[3px] h-12 bg-[#1f2937] rounded-l-sm z-0"></div>
              <div className="absolute top-[150px] -right-[2px] w-[3px] h-16 bg-[#1f2937] rounded-r-sm z-0"></div>

              <div className="relative z-10 w-full aspect-[9/19] bg-black rounded-[42px] border-[10px] border-black shadow-2xl overflow-hidden ring-1 ring-gray-300 flex flex-col">
                <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-[85px] h-[26px] bg-black rounded-[14px] z-50"></div>

                <div className="flex-1 flex flex-col h-full bg-white relative overflow-hidden rounded-[32px]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeTab}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="w-full h-full flex flex-col"
                    >
                      {/* Instagram Native Header */}
                      <div className="h-20 bg-white border-b border-gray-100 flex items-end px-4 pb-3 shrink-0 z-10 pt-10">
                        <div className="flex items-center justify-between w-full text-black">
                          <div className="flex items-center gap-3">
                            <FiArrowRight className="w-5 h-5 rotate-180" />
                            <div className="flex items-center gap-1.5">
                              <div className="w-6 h-6 rounded-full overflow-hidden bg-gray-200">
                                <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80" className="w-full h-full object-cover" alt="User" />
                              </div>
                              <div className="font-bold text-[14px] tracking-tight">user_account</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-4 text-gray-800">
                            <FiPhone className="w-5 h-5" />
                            <FiVideo className="w-5 h-5" />
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex-1 p-3 pb-8 relative bg-white overflow-hidden flex flex-col min-h-0">
                        <div ref={phoneChatRef} className="relative z-10 flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] flex flex-col scroll-smooth pr-1 pb-10">
                          {activeTab === 'Comment to DM' && <CommentToDMContent step={step} />}
                          {activeTab === 'Story Mentions' && <StoryMentionContent step={step} />}
                          {activeTab === 'DM Auto-Replies' && <DMRepliesContent step={step} />}
                          {activeTab === 'Lead Capture' && <LeadCaptureContent step={step} />}
                        </div>
                      </div>

                      {/* Instagram Native Footer */}
                      <div className="bg-white px-3 py-2 flex items-center gap-3 border-t border-gray-100 shrink-0">
                         <div className="w-9 h-9 rounded-full bg-[#3797F0] flex items-center justify-center shrink-0">
                           <FiHeart className="w-5 h-5 text-white" />
                         </div>
                         <div className="flex-1 bg-gray-100 rounded-full py-2 px-4 flex items-center justify-between">
                            <span className="text-gray-400 text-sm">Message...</span>
                         </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[110px] h-[4px] bg-black rounded-full z-50"></div>
                </div>
              </div>
            </div>

            {/* Modern Desktop Display Window Mockup */}
            <div className="hidden lg:block relative w-full">
              <div className="absolute -inset-2 bg-gradient-to-tr from-pink-500/10 via-rose-400/5 to-amber-500/10 rounded-3xl blur-2xl opacity-70 pointer-events-none"></div>

              <div className="relative w-full aspect-[1.8/1] max-w-[900px] mx-auto bg-white rounded-2xl border border-gray-200/80 shadow-[0_35px_100px_-15px_rgba(0,0,0,0.15)] overflow-hidden flex flex-col z-40 transform hover:scale-[1.01] transition-transform duration-500">
                <div className="flex-1 flex overflow-hidden bg-white">
                  
                  {/* Left Sidebar (Desktop DM list) */}
                  <div className="w-[300px] border-r border-gray-200 flex flex-col">
                     <div className="h-[70px] border-b border-gray-200 flex items-center justify-between px-6 font-bold text-lg">
                       fixvil_official
                       <FiMessageCircle className="w-6 h-6" />
                     </div>
                     <div className="p-4 flex-1 overflow-y-auto">
                        <div className="flex items-center justify-between mb-4">
                           <span className="font-bold">Messages</span>
                           <span className="text-gray-400 font-semibold text-sm">Requests</span>
                        </div>
                        {[
                          {name: "Sarah Johnson", user: "sarah_j", time: "1h", active: activeTab === 'Comment to DM'},
                          {name: "Mike Chen", user: "mike_chen", time: "2h", active: activeTab === 'Story Mentions'},
                          {name: "Emma Watson", user: "emma_w", time: "4h", active: activeTab === 'DM Auto-Replies'},
                          {name: "David Miller", user: "david_m", time: "5h", active: activeTab === 'Lead Capture'}
                        ].map(m => (
                          <div key={m.user} className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer ${m.active ? 'bg-gray-100' : 'hover:bg-gray-50'}`}>
                             <div className="w-12 h-12 bg-gray-300 rounded-full overflow-hidden shrink-0">
                                <img src={`https://ui-avatars.com/api/?name=${m.name.replace(' ','+')}&background=random&color=fff`} className="w-full h-full object-cover"/>
                             </div>
                             <div className="flex-1 overflow-hidden">
                                <div className="text-sm text-gray-900 truncate">{m.name}</div>
                                <div className="text-xs text-gray-500 truncate">Sent a message • {m.time}</div>
                             </div>
                          </div>
                        ))}
                     </div>
                  </div>

                  {/* Dashboard Main View Area */}
                  <div className="flex-1 flex flex-col h-full bg-white relative overflow-hidden">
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
                        <div className="h-[70px] border-b border-gray-200 flex items-center justify-between px-6 shrink-0 z-10">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-200">
                               <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80" className="w-full h-full object-cover" />
                            </div>
                            <div className="font-bold text-black text-sm tracking-wide">user_account</div>
                          </div>
                          <div className="flex items-center gap-5 text-gray-900">
                            <FiPhone className="w-6 h-6" />
                            <FiVideo className="w-6 h-6" />
                            <FiInfo className="w-6 h-6" />
                          </div>
                        </div>

                        {/* Chat / Content Wrapper */}
                        <div className="flex-1 p-6 relative overflow-hidden flex flex-col min-h-0 bg-white">
                          <div
                            ref={laptopChatRef}
                            className="relative z-10 flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] flex flex-col scroll-smooth pr-2 pb-10 mx-auto w-full max-w-2xl"
                          >
                            {activeTab === 'Comment to DM' && <CommentToDMContent step={step} />}
                            {activeTab === 'Story Mentions' && <StoryMentionContent step={step} />}
                            {activeTab === 'DM Auto-Replies' && <DMRepliesContent step={step} />}
                            {activeTab === 'Lead Capture' && <LeadCaptureContent step={step} />}
                          </div>
                        </div>
                        
                        {/* Input Footer */}
                        <div className="p-4 bg-white shrink-0">
                           <div className="border border-gray-300 rounded-full py-2.5 px-4 flex items-center gap-3">
                             <FiHeart className="w-6 h-6 text-gray-900" />
                             <input type="text" placeholder="Message..." className="flex-1 outline-none text-sm bg-transparent text-gray-800 placeholder:text-gray-400" disabled />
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

export default InstagramHero;
