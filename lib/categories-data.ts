export interface IAutomationRule {
  id: string;
  trigger: string;
  replyText: string;
  enabled: boolean;
}

export interface CategoryItem {
  slug: string;
  label: string;
  icon: string;
  desc: string;
  isCustom: boolean;
  defaultTemplate: {
    welcomeMessage: string;
    fallbackMessage: string;
    rules: IAutomationRule[];
  };
}

export const BUILT_IN_CATEGORIES: CategoryItem[] = [
  {
    slug: "turf",
    icon: "⚽",
    label: "Turf & Sports",
    desc: "Pitch slot bookings, sports arena scheduling & 30-min game reminders",
    isCustom: false,
    defaultTemplate: {
      welcomeMessage:
        "👋 Welcome to our Turf Arena!\n\n• Type *'book'* to reserve your match slot.\n• Type *'slots'* for available timings today.\n• Type *'pricing'* for turf rates.",
      fallbackMessage:
        "Thanks for messaging us! Our automated arena engine is here 24/7. Type *'book'* to lock in your game slot.",
      rules: [
        {
          id: "turf_r1",
          trigger: "book, booking, slot, pitch, match, play",
          replyText: "⚽ Turf Arena Booking:\nPitch 1 (7v7): ₹1200/hr\nPitch 2 (5v5): ₹1000/hr\nReply with your preferred time (e.g. *'06:00 PM'*) to lock in your slot!",
          enabled: true
        },
        {
          id: "turf_r2",
          trigger: "slots, timing, available, today",
          replyText: "⏰ Available Slots Today:\n• 04:00 PM - 05:00 PM (Open)\n• 06:00 PM - 07:00 PM (Open)\n• 08:00 PM - 09:00 PM (Open)\nReply with the slot time to reserve.",
          enabled: true
        },
        {
          id: "turf_r3",
          trigger: "pricing, rates, price, cost",
          replyText: "💵 Turf Rates:\n• 5v5 Pitch: ₹1000/hour\n• 7v7 Pitch: ₹1200/hour\nFloodlights & bibs included free of cost!",
          enabled: true
        },
        {
          id: "turf_r4",
          trigger: "cancel, reschedule",
          replyText: "🔄 Reschedule Policy: Free cancellation up to 2 hours before kickoff. Please message our manager or reply with your booking ref.",
          enabled: true
        }
      ]
    }
  },
  {
    slug: "clinic",
    icon: "🏥",
    label: "Clinic & Healthcare",
    desc: "Doctor appointments, patient scheduling & prescription enquiries",
    isCustom: false,
    defaultTemplate: {
      welcomeMessage:
        "👋 Welcome to our Clinic & Healthcare Center!\n\n• Type *'doctor'* for consultation appointments.\n• Type *'timing'* for clinic hours.\n• Type *'location'* for clinic address.",
      fallbackMessage:
        "Thanks for contacting the clinic. Our automated engine is here 24/7. Type *'doctor'* to book an appointment.",
      rules: [
        {
          id: "clinic_r1",
          trigger: "doctor, appointment, consult, book clinic",
          replyText: "🩺 Available Doctors Today:\n1. Dr. Sarah (General Physician) - 09:30 AM to 01:00 PM\n2. Dr. Ahmed (Pediatrician) - 02:00 PM to 06:00 PM\n3. Dr. Priya (Cardiologist) - 06:00 PM to 09:00 PM\nReply with doctor name to confirm.",
          enabled: true
        },
        {
          id: "clinic_r2",
          trigger: "timing, hours, opd, schedule",
          replyText: "⏰ Clinic Working Hours:\n• Mon - Sat: 08:30 AM - 09:30 PM\n• Sunday: 09:00 AM - 01:00 PM\nEmergency desk operates 24/7.",
          enabled: true
        },
        {
          id: "clinic_r3",
          trigger: "fees, fee, cost, consultation",
          replyText: "💳 Consultation Fees:\n• General Physician: ₹500\n• Pediatrician: ₹600\n• Cardiologist: ₹800",
          enabled: true
        },
        {
          id: "clinic_r4",
          trigger: "emergency, urgent, ambulance",
          replyText: "🚨 Emergency Helpline:\nPlease call our 24/7 Emergency Line directly: +91 98765 43210. Our ambulance and trauma unit are on standby.",
          enabled: true
        }
      ]
    }
  },
  {
    slug: "ecommerce",
    icon: "🛍️",
    label: "E-Commerce & Retail",
    desc: "Product catalogs, order tracking, cart recovery & customer support",
    isCustom: false,
    defaultTemplate: {
      welcomeMessage:
        "👋 Welcome to our Store!\n\nWe're here 24/7 to assist you.\n• Type *'catalog'* to browse collections.\n• Type *'order'* to track delivery.\n• Type *'support'* for customer care.",
      fallbackMessage:
        "Thanks for reaching out! Our automated assistant is here 24/7. Type *'menu'* to explore our catalog and services.",
      rules: [
        {
          id: "ecom_r1",
          trigger: "catalog, products, collection, shop, buy",
          replyText: "🛍️ Explore our latest collections:\n1. New Arrivals: https://example.com/new\n2. Best Sellers: https://example.com/bestsellers\n3. Offers & Clearance (Up to 40% OFF)\nReply with item name or code to order!",
          enabled: true
        },
        {
          id: "ecom_r2",
          trigger: "order, tracking, status, delivery, where is my order",
          replyText: "📦 Order Tracking:\nPlease reply with your Order ID (e.g. *'#ORD-1092'*) and our automated system will fetch live courier tracking details instantly.",
          enabled: true
        },
        {
          id: "ecom_r3",
          trigger: "return, refund, exchange, replacement",
          replyText: "🔄 Returns & Exchanges:\nWe offer easy 7-day hassle-free returns. Reply with your order number and photo of item to initiate an exchange.",
          enabled: true
        },
        {
          id: "ecom_r4",
          trigger: "payment, cod, pay, cash on delivery",
          replyText: "💳 Payment Options:\nWe accept UPI, Credit/Debit Cards, Net Banking, and Cash On Delivery (COD). Free shipping on prepaid orders over ₹499!",
          enabled: true
        }
      ]
    }
  },
  {
    slug: "institutions",
    icon: "🎓",
    label: "Institutions & Education",
    desc: "Admission inquiries, student schedules, fee reminders & campus updates",
    isCustom: false,
    defaultTemplate: {
      welcomeMessage:
        "👋 Welcome to our Academy & Institution!\n\n• Type *'admissions'* for course applications.\n• Type *'courses'* to view available programs.\n• Type *'timings'* for class schedules.",
      fallbackMessage:
        "Thanks for contacting our institution! Our automated desk is here 24/7. Type *'courses'* or *'admissions'* for details.",
      rules: [
        {
          id: "inst_r1",
          trigger: "admissions, apply, admission, entrance, enroll",
          replyText: "🎓 Admissions Open for 2026 Batch!\nCourses available:\n• Bachelor of Science & Commerce\n• Engineering & Technology\n• Professional Diploma & Certifications\nReply *'apply'* to receive the online admission form link.",
          enabled: true
        },
        {
          id: "inst_r2",
          trigger: "courses, programs, syllabus, branch",
          replyText: "📚 Academic Programs:\n1. Computer Science & AI\n2. Business Administration & Finance\n3. Digital Media & Design\nReply with the course name to get the full syllabus PDF.",
          enabled: true
        },
        {
          id: "inst_r3",
          trigger: "fees, fee structure, scholarship, payment",
          replyText: "💳 Fee Structure & Scholarships:\nMerit scholarships up to 50% available. Annual semester fee ranges from ₹35,000 to ₹75,000 depending on department.",
          enabled: true
        },
        {
          id: "inst_r4",
          trigger: "timings, batch, classes, exam, schedule",
          replyText: "⏰ Class Timings:\n• Morning Batch: 08:30 AM - 01:30 PM\n• Afternoon Batch: 02:00 PM - 06:00 PM\n• Weekend Executive Batch: Sat & Sun 09:00 AM - 04:00 PM",
          enabled: true
        }
      ]
    }
  },
  {
    slug: "other",
    icon: "✨",
    label: "Other Businesses",
    desc: "Custom 24/7 AI WhatsApp auto-replies, lead capture & general enquiries",
    isCustom: false,
    defaultTemplate: {
      welcomeMessage:
        "👋 Welcome to our automated WhatsApp portal!\n\nWe provide instant 24/7 assistance.\n• Type *'menu'* to view services.\n• Type *'hours'* for working timings.\n• Type *'help'* for inquiries.",
      fallbackMessage:
        "Thanks for reaching out! Our automated desk is here 24/7. Type *'menu'* to see how we can assist you.",
      rules: [
        {
          id: "other_r1",
          trigger: "services, menu, offerings, what do you do",
          replyText: "💼 Our Services:\nWe provide customized solutions tailored to your needs. Reply with your requirement or query, and we'll assist you immediately!",
          enabled: true
        },
        {
          id: "other_r2",
          trigger: "hours, timing, open, contact",
          replyText: "⏰ Working Hours:\n• Mon - Sat: 09:00 AM - 08:00 PM\nOur WhatsApp automated assistant is active 24/7.",
          enabled: true
        },
        {
          id: "other_r3",
          trigger: "quote, pricing, rates",
          replyText: "📋 Get a Quote:\nPlease share your requirements and our team will provide a tailored quote within minutes.",
          enabled: true
        }
      ]
    }
  }
];

