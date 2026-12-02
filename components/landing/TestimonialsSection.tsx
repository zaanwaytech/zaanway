// "use client";

// import React, { useState, useEffect } from "react";
// import { FaStar, FaChevronLeft, FaChevronRight } from "react-icons/fa";
// import { motion, AnimatePresence } from "framer-motion";

// const TestimonialsSection = () => {
//   const testimonials = [
//     {
//       id: 1,
//       content: "Fixvil's automation has transformed our business. We save 20+ hours every week and our response time is faster than ever!",
//       author: "Ramesh K.",
//       role: "Owner, ABC Traders",
//       avatarSeed: "20",
//       rating: 5.0
//     },
//     {
//       id: 2,
//       content: "Their WhatsApp automation and AI agents are game-changers. Highly recommended for any growing business looking to scale efficiently.",
//       author: "Priya N.",
//       role: "Marketing Head, TechNova",
//       avatarSeed: "45",
//       rating: 5.0
//     },
//     {
//       id: 3,
//       content: "Professional team, great support, and amazing results. Our sales have increased by 2x within just the first three months of implementation!",
//       author: "Anas P.",
//       role: "CEO, GreenLeaf Organics",
//       avatarSeed: "12",
//       rating: 5.0
//     },
//     {
//       id: 4,
//       content: "The custom workflows they built for us are flawless. It feels like we hired an entire operations team, but without the massive overhead.",
//       author: "Sarah L.",
//       role: "Operations Manager, FastTrack",
//       avatarSeed: "9",
//       rating: 5.0
//     },
//     {
//       id: 5,
//       content: "Incredible service. We went from chaotic spreadsheets to a perfectly automated CRM in just days. The visibility we have now is unbelievable.",
//       author: "David M.",
//       role: "Founder, Peak Solutions",
//       avatarSeed: "2",
//       rating: 5.0
//     },
//   ];

//   const [currentIndex, setCurrentIndex] = useState(0);
//   const [isMobile, setIsMobile] = useState(false);

//   useEffect(() => {
//     const handleResize = () => {
//       setIsMobile(window.innerWidth < 768);
//     };
    
//     // Initial check
//     handleResize();
    
//     window.addEventListener('resize', handleResize);
//     return () => window.removeEventListener('resize', handleResize);
//   }, []);

//   const nextTestimonial = () => {
//     setCurrentIndex((prevIndex) =>
//       prevIndex === testimonials.length - 1 ? 0 : prevIndex + 1
//     );
//   };

//   const prevTestimonial = () => {
//     setCurrentIndex((prevIndex) =>
//       prevIndex === 0 ? testimonials.length - 1 : prevIndex - 1
//     );
//   };

//   // Optional: Auto-play functionality
//   useEffect(() => {
//     const interval = setInterval(() => {
//       nextTestimonial();
//     }, 4000);
//     return () => clearInterval(interval);
//   }, [currentIndex]);

//   const getCardStyle = (index: number) => {
//     const difference = index - currentIndex;
    
//     // Determine standard positions for wrap-around
//     let offset = difference;
//     if (difference > testimonials.length / 2) {
//       offset = difference - testimonials.length;
//     } else if (difference < -testimonials.length / 2) {
//       offset = difference + testimonials.length;
//     }

//     const isCenter = offset === 0;
    
//     // On mobile, reduce translation to avoid horizontal scroll and overlap nicely
//     const translateMultiplier = isMobile ? 35 : 65;
    
//     // Exact overlap matching the image
//     const scale = isCenter ? 1 : isMobile ? 0.9 : 0.85;
//     const translateX = offset * translateMultiplier; 
//     const zIndex = isCenter ? 20 : 10 - Math.abs(offset);
    
//     // Show less cards on mobile to prevent clutter
//     const visibleCards = isMobile ? 1 : 1; 
//     const opacity = Math.abs(offset) > visibleCards ? 0 : 1; 

//     return {
//       scale,
//       translateX: `${translateX}%`,
//       zIndex,
//       opacity,
//       boxShadow: isCenter 
//         ? "0 25px 50px -12px rgba(16, 185, 129, 0.15)" 
//         : "0 10px 25px -5px rgba(0, 0, 0, 0.05)",
//     };
//   };

  return (
    <section className="py-16 md:py-24 bg-white overflow-hidden font-sans relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 mb-8 md:mb-16">
        <div className="text-center max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-extrabold text-gray-900 mb-4 tracking-tight">
            Loved by Businesses
          </h2>
          <p className="text-base md:text-lg text-gray-600">
            See what our customers have to say about us.
          </p>
        </div>
      </div>

//       <div className="relative w-full max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-center min-h-[500px] px-2 md:px-12">
        
//         {/* Navigation Buttons for Desktop (Absolute sides) */}
//         <button
//           onClick={prevTestimonial}
//           className="hidden md:flex absolute left-4 md:left-8 z-30 w-12 h-12 md:w-14 md:h-14 items-center justify-center rounded-full bg-white text-emerald-600 border border-emerald-100 shadow-xl hover:bg-emerald-50 hover:scale-110 transition-all duration-300"
//           aria-label="Previous testimonial"
//         >
//           <FaChevronLeft className="w-5 h-5 ml-[-2px]" />
//         </button>

//         <button
//           onClick={nextTestimonial}
//           className="hidden md:flex absolute right-4 md:right-8 z-30 w-12 h-12 md:w-14 md:h-14 items-center justify-center rounded-full bg-white text-emerald-600 border border-emerald-100 shadow-xl hover:bg-emerald-50 hover:scale-110 transition-all duration-300"
//           aria-label="Next testimonial"
//         >
//           <FaChevronRight className="w-5 h-5 mr-[-2px]" />
//         </button>

//         {/* Carousel Cards */}
//         <div className="relative w-full max-w-[300px] sm:max-w-[360px] md:max-w-[420px] h-[440px] md:h-[480px] flex justify-center items-center mt-4 md:mt-0">
//           <AnimatePresence initial={false}>
//             {testimonials.map((testimonial, index) => {
//               const { scale, translateX, zIndex, opacity, boxShadow } = getCardStyle(index);
              
//               if (opacity === 0) return null;

//               return (
//                 <motion.div
//                   key={testimonial.id}
//                   className={`absolute top-0 w-full bg-white rounded-3xl p-6 md:p-10 flex flex-col items-center text-center cursor-pointer transition-colors duration-300 ${zIndex === 20 ? 'border-2 border-emerald-500' : 'border border-gray-100'}`}
//                   initial={false}
//                   animate={{
//                     scale,
//                     x: translateX,
//                     zIndex,
//                     opacity,
//                     boxShadow,
//                   }}
//                   transition={{
//                     type: "spring",
//                     stiffness: 250,
//                     damping: 25,
//                     mass: 1.2
//                   }}
//                   onClick={() => setCurrentIndex(index)}
//                   style={{ height: isMobile ? "400px" : "440px" }}
//                 >
//                   <div className="w-16 h-16 md:w-20 md:h-20 rounded-full border-[3px] md:border-4 border-emerald-100 overflow-hidden mb-3 md:mb-4 shadow-sm shrink-0">
//                     <img
//                       src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${testimonial.avatarSeed}&backgroundColor=e5e7eb`}
//                       alt={testimonial.author}
//                       className="w-full h-full object-cover"
//                       loading="lazy"
//                     />
//                   </div>
                  
//                   <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-1">{testimonial.author}</h3>
//                   <p className="text-xs md:text-sm font-medium text-emerald-600 mb-3 md:mb-4 bg-emerald-50 px-3 py-1 rounded-full">{testimonial.role}</p>
                  
//                   <div className="flex items-center justify-center gap-1 mb-3 md:mb-4 text-amber-400">
//                     {[1, 2, 3, 4, 5].map((star) => (
//                       <FaStar key={star} className="w-3 h-3 md:w-4 md:h-4" />
//                     ))}
//                     <span className="text-gray-700 font-semibold text-xs md:text-sm ml-1">{testimonial.rating.toFixed(1)}</span>
//                   </div>
                  
//                   <p className="text-gray-600 text-sm md:text-base leading-relaxed line-clamp-4 md:line-clamp-5">
//                     "{testimonial.content}"
//                   </p>
//                 </motion.div>
//               );
//             })}
//           </AnimatePresence>
//         </div>

//         {/* Navigation Buttons for Mobile (Below Cards) */}
//         <div className="flex md:hidden gap-6 mt-12 z-30">
//           <button
//             onClick={prevTestimonial}
//             className="w-12 h-12 flex items-center justify-center rounded-full bg-white text-emerald-600 border border-emerald-100 shadow-md active:bg-emerald-50 active:scale-95 transition-all"
//             aria-label="Previous testimonial"
//           >
//             <FaChevronLeft className="w-4 h-4 ml-[-2px]" />
//           </button>
//           <button
//             onClick={nextTestimonial}
//             className="w-12 h-12 flex items-center justify-center rounded-full bg-white text-emerald-600 border border-emerald-100 shadow-md active:bg-emerald-50 active:scale-95 transition-all"
//             aria-label="Next testimonial"
//           >
//             <FaChevronRight className="w-4 h-4 mr-[-2px]" />
//           </button>
//         </div>
        
      </div>
    </section>
  );
};

// export default TestimonialsSection;

