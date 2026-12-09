export interface TutorialCategory {
  id: string;
  title: string;
  description: string;
  estimatedTime: string;
  iconName: "rocket" | "sliders" | "stethoscope" | "trophy" | "shopping" | "graduation" | "briefcase" | "check";
}

export interface TutorialItem {
  id: string;
  categoryId: string;
  title: string;
  difficulty: "Beginner" | "Intermediate";
  estimatedTime: string;
  whatYouWillBuild: string;
  diagram: string[];
  sampleConversation: Array<{ sender: "Customer" | "Bot"; text: string }>;
  steps: string[];
  copyableVariables?: string[];
  commonMistakes: string[];
}

export const TUTORIAL_CATEGORIES: TutorialCategory[] = [
  {
    id: "getting-started",
    title: "Getting Started",
    description: "Understand how WhatsApp automation works in plain English.",
    estimatedTime: "5 min",
    iconName: "rocket"
  },
  {
    id: "builder-guide",
    title: "Understanding Automation",
    description: "Learn every button, condition, variable, and action in the builder.",
    estimatedTime: "10 min",
    iconName: "sliders"
  },
  {
    id: "clinic",
    title: "Clinic & Healthcare",
    description: "Build a complete doctor appointment & clinic enquiry bot.",
    estimatedTime: "15 min",
    iconName: "stethoscope"
  },
  {
    id: "turf",
    title: "Turf & Sports",
    description: "Automate pitch selection, slot booking, and 30-min reminders.",
    estimatedTime: "10 min",
    iconName: "trophy"
  },
  {
    id: "ecommerce",
    title: "E-Commerce & Retail",
    description: "Showcase products with images, collect quantities, and create orders.",
    estimatedTime: "12 min",
    iconName: "shopping"
  },
  {
    id: "education",
    title: "Education & Institutions",
    description: "Handle course enquiries, fee details, and counsellor handoff.",
    estimatedTime: "8 min",
    iconName: "graduation"
  },
  {
    id: "other",
    title: "Other Businesses",
    description: "Custom flows for photography, auto service, travel, salons & more.",
    estimatedTime: "10 min",
    iconName: "briefcase"
  },
  {
    id: "publishing",
    title: "Testing & Publishing",
    description: "Save drafts, publish safely, and roll back to earlier versions.",
    estimatedTime: "5 min",
    iconName: "check"
  }
];

export const TUTORIALS: TutorialItem[] = [
  {
    id: "getting-started-1",
    categoryId: "getting-started",
    title: "Getting Started with Fixvil",
    difficulty: "Beginner",
    estimatedTime: "5 min",
    whatYouWillBuild: "A simple welcome menu that greets customers and routes them to the right reply.",
    diagram: ["Customer sends 'Hi'", "Greeting Menu (Buttons)", "Customer taps an option", "Bot sends next step"],
    sampleConversation: [
      { sender: "Customer", text: "Hi" },
      { sender: "Bot", text: "Welcome to ABC Clinic. How can we help you?\n[Book an Appointment] [Doctor Details] [Clinic Timings]" }
    ],
    steps: [
      "Open Automation → Reply Messages in your dashboard.",
      "Click + Add Step (or edit the existing Greeting Menu step).",
      "Set Message Type to Reply Buttons (up to 3 buttons per message; if you add more, Fixvil automatically converts them to a WhatsApp List).",
      "Type your welcome message and add your button labels under Buttons / Options.",
      "Select the Next Step destination for each button, then click Save Draft and Publish Live."
    ],
    copyableVariables: ["{{customer.name}}", "{{customer.phone}}"],
    commonMistakes: [
      "Forgetting to click Publish Live after clicking Save Draft.",
      "Leaving a button's Next Step empty (customers will get the fallback message)."
    ]
  },
  {
    id: "builder-guide-1",
    categoryId: "builder-guide",
    title: "Understanding the Automation Builder & All 9 Actions",
    difficulty: "Beginner",
    estimatedTime: "10 min",
    whatYouWillBuild: "Confidence using variables, validation, AND/OR conditions, and backend actions.",
    diagram: ["Step Message", "Customer Input & Validation", "AND/OR Conditional Branch", "Backend Action"],
    sampleConversation: [
      { sender: "Bot", text: "Please enter your email address." },
      { sender: "Customer", text: "invalid-email" },
      { sender: "Bot", text: "Please enter a valid email address." }
    ],
    steps: [
      "Customer Input & Validation: Enter a variable name like customer.email, choose Email as the type, check Required, and set a Retry Message.",
      "Conditional Branches (AND/OR): Click + Add Branch, pick AND (all rules must match) or OR (any rule matches), choose an operator (Equals, Contains, Greater Than, etc.), and pick the Target Step.",
      "Backend Actions: Attach any of the 9 supported actions: save_variable, check_availability, create_booking, cancel_booking, add_to_order, calculate_total, create_order, handoff_human, or send_notification.",
      "Dynamic Collections: Use Message Type = Dynamic Collection List and enter your Collection Slug (e.g., turf_slots) to show live database items."
    ],
    copyableVariables: ["{{customer.name}}", "{{selection.item}}", "{{booking.ref}}", "{{order.total}}"],
    commonMistakes: [
      "Using spaces in variable names (use dots or underscores like customer.name or patient_name).",
      "Expecting create_booking to run without attaching it under Backend Actions on the confirmation step."
    ]
  },
  {
    id: "clinic-appointment",
    categoryId: "clinic",
    title: "ABC Care Clinic: Complete Appointment Booking",
    difficulty: "Beginner",
    estimatedTime: "15 min",
    whatYouWillBuild: "A full appointment booking flow from greeting to confirmation and staff handoff.",
    diagram: [
      "Greeting Menu",
      "Book an Appointment",
      "Select Department",
      "Select Doctor",
      "Collect Patient Name & Phone",
      "Select Date & Time",
      "Appointment Summary",
      "Confirm → create_booking"
    ],
    sampleConversation: [
      { sender: "Customer", text: "Hi" },
      { sender: "Bot", text: "Welcome to ABC Care Clinic! How can we assist you today?\n[Book an Appointment] [View Our Doctors] [Contact Reception]" },
      { sender: "Customer", text: "Book an Appointment" },
      { sender: "Bot", text: "Please enter your full name." },
      { sender: "Customer", text: "Amina K" },
      { sender: "Bot", text: "Your appointment request is confirmed! Ref: #BK-4821" }
    ],
    steps: [
      "Create Step 1 (Greeting Menu) with Reply Buttons: 'Book an Appointment', 'View Our Doctors', 'Contact Reception'.",
      "Create Step 2 (Select Department) with options like General Medicine, Dermatology, Pediatrics, Dental.",
      "Create Step 3 (Select Doctor) using a List Message or Dynamic Collection List of your doctors.",
      "Create Step 4 (Patient Name) with Customer Input & Validation: variable = customer.name, type = Text, Required = checked.",
      "Create Step 5 (Appointment Date & Time) to collect booking.date and booking.time.",
      "Create Step 6 (Appointment Summary) showing {{customer.name}}, {{booking.date}}, and {{booking.time}} with Confirm / Cancel buttons.",
      "Create Step 7 (Confirmed) and attach the create_booking action. Note: Collect only necessary booking details—avoid collecting sensitive medical records over WhatsApp."
    ],
    copyableVariables: ["{{customer.name}}", "{{booking.date}}", "{{booking.time}}", "{{booking.ref}}"],
    commonMistakes: [
      "Asking for sensitive medical history over WhatsApp instead of using handoff_human for reception.",
      "Forgetting to connect the Cancel button back to a cancellation or main menu step."
    ]
  },
  {
    id: "clinic-enquiry",
    categoryId: "clinic",
    title: "ABC Care Clinic: General Enquiry & Reception Handoff",
    difficulty: "Beginner",
    estimatedTime: "8 min",
    whatYouWillBuild: "An instant FAQ & enquiry menu for fees, timings, location, and receptionist handoff.",
    diagram: ["Greeting Menu", "Fees / Timings / Location / Reception", "handoff_human (if Reception)"],
    sampleConversation: [
      { sender: "Customer", text: "Clinic Timings" },
      { sender: "Bot", text: "Mon–Sat: 9:00 AM – 8:00 PM. Sunday: 10:00 AM – 2:00 PM." }
    ],
    steps: [
      "Add buttons or list options for Consultation Fees, Clinic Location, Opening Hours, and Talk to Reception.",
      "Create a Text Message step for each FAQ with your clinic's real address and timings.",
      "On the Talk to Reception step, attach the handoff_human action so the chat appears as Waiting in your Inbox."
    ],
    commonMistakes: ["Forgetting to attach handoff_human on the Reception step."]
  },
  {
    id: "turf-booking",
    categoryId: "turf",
    title: "Turf & Sports: Slot Booking & 30-Min Reminders",
    difficulty: "Beginner",
    estimatedTime: "10 min",
    whatYouWillBuild: "A turf booking flow using live Turf Slots, Confirm/Cancel buttons, and automatic booking.",
    diagram: ["Greeting Menu", "Dynamic Collection (turf_slots)", "Confirm or Cancel", "create_booking"],
    sampleConversation: [
      { sender: "Customer", text: "Hi" },
      { sender: "Bot", text: "Welcome to our Turf! Select an option:\n[Book a Match] [Pitch Pricing] [Arena Location]" },
      { sender: "Customer", text: "Book a Match" },
      { sender: "Bot", text: "Select your match slot:\n• MAIN PITCH (7v7) (07:00 PM - 08:00 PM) · ₹1500" }
    ],
    steps: [
      "Add your pitches and time slots under Automation → Turf Match Slots.",
      "In Reply Messages, create a Dynamic Collection List step with Collection Slug = turf_slots.",
      "Route it to a Confirm or Cancel step with Reply Buttons.",
      "On the Confirmed step, attach create_booking (which prevents double-booking and schedules the 30-minute reminder)."
    ],
    copyableVariables: ["{{selection.item}}", "{{booking.ref}}", "{{booking.pitch}}", "{{booking.time}}"],
    commonMistakes: ["Using a different Collection Slug instead of turf_slots."]
  },
  {
    id: "ecommerce-catalogue",
    categoryId: "ecommerce",
    title: "E-Commerce: Product Catalogue, Images & Orders",
    difficulty: "Beginner",
    estimatedTime: "12 min",
    whatYouWillBuild: "A Sweet Cake House product flow with quantity collection, total calculation, and order creation.",
    diagram: ["Greeting Menu", "Dynamic Collection (Products)", "Collect Quantity", "add_to_order + calculate_total", "create_order"],
    sampleConversation: [
      { sender: "Customer", text: "Hi" },
      { sender: "Bot", text: "Welcome to Sweet Cake House! What would you like to do?\n[View Cakes] [Delivery Info] [Contact Us]" }
    ],
    steps: [
      "Create your product collection via Dynamic Collections and add items with names, descriptions, prices, and image URLs.",
      "Add a Dynamic Collection List step in the Flow Builder pointing to your collection slug.",
      "Add a step to collect order.quantity (Number validation, Required).",
      "Attach add_to_order, calculate_total, and create_order actions, then display {{order.ref}} and {{order.total}}."
    ],
    copyableVariables: ["{{selection.item}}", "{{order.quantity}}", "{{order.total}}", "{{order.ref}}"],
    commonMistakes: ["Forgetting to set validation type to Number when collecting quantity."]
  },
  {
    id: "education-enquiry",
    categoryId: "education",
    title: "Education: Course Enquiry & Counsellor Handoff",
    difficulty: "Beginner",
    estimatedTime: "8 min",
    whatYouWillBuild: "A student/parent enquiry flow with email/phone validation and counsellor handoff.",
    diagram: ["Greeting (Student / Parent)", "Course Selection", "Collect Email & Phone", "handoff_human"],
    sampleConversation: [
      { sender: "Customer", text: "Hi" },
      { sender: "Bot", text: "Welcome! Are you a Student or Parent?\n[Student] [Parent] [Fee Details]" }
    ],
    steps: [
      "Create a Greeting step with Reply Buttons for Student, Parent, and Fee Details.",
      "Add steps to collect customer.email (Email validation) and customer.phone (Phone validation).",
      "Attach handoff_human on the final step so your admissions team can follow up."
    ],
    commonMistakes: ["Not enabling Email or Phone validation on contact collection steps."]
  },
  {
    id: "other-businesses",
    categoryId: "other",
    title: "Other Businesses: Photography, Auto, Travel, Salon & More",
    difficulty: "Beginner",
    estimatedTime: "10 min",
    whatYouWillBuild: "Custom workflows tailored to any service business without developer help.",
    diagram: ["Custom Greeting", "Service / Package Options", "Date & Customer Input", "create_booking or handoff_human"],
    sampleConversation: [
      { sender: "Customer", text: "Hi" },
      { sender: "Bot", text: "Welcome to Studio Lens! Choose a service:\n[Wedding Shoot] [Portrait] [Packages]" }
    ],
    steps: [
      "Photography Studio: Greeting → Service (Wedding/Portrait) → Package → Date → Customer Details → create_booking.",
      "Automobile Service Centre: Greeting → Vehicle Type → Service Category → Preferred Date → Contact Details → create_booking.",
      "Travel Agency: Greeting → Destination → Travel Dates → Travellers (Number) → Budget → handoff_human.",
      "Salon / Real Estate / Restaurant: Combine Reply Buttons, Dynamic Collections, Validation, and Actions in any order."
    ],
    commonMistakes: ["Thinking you are limited to the 4 preset categories—every business can build any flow."]
  },
  {
    id: "testing-publishing",
    categoryId: "publishing",
    title: "Testing, Publishing & Version Rollback",
    difficulty: "Beginner",
    estimatedTime: "5 min",
    whatYouWillBuild: "Safe workflow updates without breaking active customer conversations.",
    diagram: ["Edit Draft", "Save Draft", "Publish Live", "Version History / Rollback"],
    sampleConversation: [
      { sender: "Bot", text: "Published v2 live! Existing sessions continue safely." }
    ],
    steps: [
      "Always click Save Draft while editing so live customers are not affected mid-conversation.",
      "Click Publish Live when your flow is ready.",
      "If you ever need to undo a change, click Rollback next to a previous version under Version History."
    ],
    commonMistakes: ["Editing steps and leaving the page without clicking Save Draft or Publish Live."]
  }
];
