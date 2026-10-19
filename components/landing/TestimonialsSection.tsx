"use client";

import React, { useState, useEffect } from "react";
import { FaStar, FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";

const TestimonialsSection = () => {
  const testimonials = [
    {
      id: 1,
      content: "Fixvil WhatsApp automation transformed our clinic. Patients book Dr. Sarah and Dr. Ahmed directly via WhatsApp. Double-booking is 100% prevented!",
      author: "Dr. Ramesh K.",
      role: "Director, Sol Clinic",
      avatarSeed: "20",
      rating: 5.0
    },
    {
      id: 2,
      content: "Our turf pitch bookings skyrocketed. Players love getting the interactive slot buttons and the automated 30-minute reminder before kickoff!",
      author: "Farhan M.",
      role: "Manager, Champions Turf Arena",
      avatarSeed: "45",
      rating: 5.0
    },
    {
      id: 3,
      content: "The Starter plan at ₹899 gave us 2,000 contacts and 2,500 messages with the official Meta API. Instant replies and zero delay!",
      author: "Anas P.",
      role: "Founder, GreenLeaf Wellness",
      avatarSeed: "12",
      rating: 5.0
    },
    {
      id: 4,
      content: "Connecting our own WhatsApp Business number was effortless. Our customers see our business brand, never any third-party numbers.",
      author: "Priya N.",
      role: "Operations Head, HealthFirst",
      avatarSeed: "9",
      rating: 5.0
    }
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const nextTestimonial = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex === testimonials.length - 1 ? 0 : prevIndex + 1
    );
  };

  const prevTestimonial = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex === 0 ? testimonials.length - 1 : prevIndex - 1
    );
  };

  useEffect(() => {
    const interval = setInterval(() => {
      nextTestimonial();
    }, 4500);
    return () => clearInterval(interval);
  }, [currentIndex]);

  const getCardStyle = (index: number) => {
    const difference = index - currentIndex;
    let offset = difference;
    if (difference > testimonials.length / 2) {
      offset = difference - testimonials.length;
    } else if (difference < -testimonials.length / 2) {
      offset = difference + testimonials.length;
    }

    const isCenter = offset === 0;
    const translateMultiplier = isMobile ? 35 : 65;
    const scale = isCenter ? 1 : isMobile ? 0.9 : 0.85;
    const translateX = offset * translateMultiplier; 
    const zIndex = isCenter ? 20 : 10 - Math.abs(offset);
    const visibleCards = 1; 
    const opacity = Math.abs(offset) > visibleCards ? 0 : 1; 

    return {
      scale,
      translateX: `${translateX}%`,
      zIndex,
      opacity,
      boxShadow: isCenter 
        ? "0 25px 50px -12px rgba(16, 185, 129, 0.15)" 
        : "0 10px 25px -5px rgba(0, 0, 0, 0.05)",
    };
  };

  return (
    <section className="py-16 md:py-24 bg-white overflow-hidden font-sans relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 mb-8 md:mb-16">
        <div className="text-center max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-extrabold text-gray-900 mb-4 tracking-tight">
            Loved by Clinics &amp; Turfs
          </h2>
          <p className="text-base md:text-lg text-gray-600">
            Real feedback from businesses running on Fixvil&apos;s WhatsApp automation.
          </p>
        </div>
      </div>

      <div className="relative w-full max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-center min-h-[500px] px-2 md:px-12">
        <button
          onClick={prevTestimonial}
          className="hidden md:flex absolute left-4 md:left-8 z-30 w-12 h-12 md:w-14 md:h-14 items-center justify-center rounded-full bg-white text-emerald-600 border border-emerald-100 shadow-xl hover:bg-emerald-50 hover:scale-110 transition-all duration-300"
          aria-label="Previous testimonial"
        >
          <FaChevronLeft className="w-5 h-5 ml-[-2px]" />
        </button>

        <button
          onClick={nextTestimonial}
          className="hidden md:flex absolute right-4 md:right-8 z-30 w-12 h-12 md:w-14 md:h-14 items-center justify-center rounded-full bg-white text-emerald-600 border border-emerald-100 shadow-xl hover:bg-emerald-50 hover:scale-110 transition-all duration-300"
          aria-label="Next testimonial"
        >
          <FaChevronRight className="w-5 h-5 mr-[-2px]" />
        </button>

        <div className="relative w-full max-w-[300px] sm:max-w-[360px] md:max-w-[420px] h-[440px] md:h-[480px] flex justify-center items-center mt-4 md:mt-0">
          <AnimatePresence initial={false}>
            {testimonials.map((testimonial, index) => {
              const { scale, translateX, zIndex, opacity, boxShadow } = getCardStyle(index);
              
              if (opacity === 0) return null;

              return (
                <motion.div
                  key={testimonial.id}
                  className={`absolute top-0 w-full bg-white rounded-3xl p-6 md:p-10 flex flex-col items-center text-center cursor-pointer transition-colors duration-300 ${zIndex === 20 ? 'border-2 border-emerald-500' : 'border border-gray-100'}`}
                  initial={false}
                  animate={{
                    scale,
                    x: translateX,
                    zIndex,
                    opacity,
                    boxShadow,
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 250,
                    damping: 25,
                    mass: 1.2
                  }}
                  onClick={() => setCurrentIndex(index)}
                  style={{ height: isMobile ? "400px" : "440px" }}
                >
                  <div className="w-16 h-16 md:w-20 md:h-20 rounded-full border-[3px] md:border-4 border-emerald-100 overflow-hidden mb-3 md:mb-4 shadow-sm shrink-0">
                    <img
                      src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${testimonial.avatarSeed}&backgroundColor=e5e7eb`}
                      alt={testimonial.author}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  
                  <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-1">{testimonial.author}</h3>
                  <p className="text-xs md:text-sm font-medium text-emerald-600 mb-3 md:mb-4 bg-emerald-50 px-3 py-1 rounded-full">{testimonial.role}</p>
                  
                  <div className="flex items-center justify-center gap-1 mb-3 md:mb-4 text-amber-400">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <FaStar key={star} className="w-3 h-3 md:w-4 md:h-4" />
                    ))}
                    <span className="text-gray-700 font-semibold text-xs md:text-sm ml-1">{testimonial.rating.toFixed(1)}</span>
                  </div>
                  
                  <p className="text-gray-600 text-sm md:text-base leading-relaxed line-clamp-4 md:line-clamp-5">
                    &ldquo;{testimonial.content}&rdquo;
                  </p>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        <div className="flex md:hidden gap-6 mt-12 z-30">
          <button
            onClick={prevTestimonial}
            className="w-12 h-12 flex items-center justify-center rounded-full bg-white text-emerald-600 border border-emerald-100 shadow-md active:bg-emerald-50 active:scale-95 transition-all"
            aria-label="Previous testimonial"
          >
            <FaChevronLeft className="w-4 h-4 ml-[-2px]" />
          </button>
          <button
            onClick={nextTestimonial}
            className="w-12 h-12 flex items-center justify-center rounded-full bg-white text-emerald-600 border border-emerald-100 shadow-md active:bg-emerald-50 active:scale-95 transition-all"
            aria-label="Next testimonial"
          >
            <FaChevronRight className="w-4 h-4 mr-[-2px]" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
