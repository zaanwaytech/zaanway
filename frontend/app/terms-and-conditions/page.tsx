"use client";

import React, { useState, useEffect } from "react";
import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";
import Link from "next/link";
import { Poppins, Playfair_Display } from "next/font/google";

const poppins = Poppins({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["latin"],
});

const elegant = Playfair_Display({
  weight: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

const termsSections = [
  { id: "introduction", title: "1. Terms of Service / Terms & Conditions" },
  { id: "definitions", title: "2. Definitions" },
  { id: "eligibility", title: "3. Eligibility" },
  { id: "account", title: "4. Account Registration and Security" },
  { id: "services", title: "5. Fixvil Services" },
  { id: "third-party-api", title: "6. Third-Party Platform and API Integrations" },
  { id: "whatsapp", title: "7. WhatsApp / Meta Compliance" },
  { id: "instagram", title: "8. Instagram / Meta Services" },
  { id: "telegram", title: "9. Telegram / Email / Other Integrations" },
  { id: "acceptable-use", title: "10. Acceptable Use Policy" },
  { id: "user-content", title: "11. User Content and Customer Data" },
  { id: "data-privacy", title: "12. Data Protection and Privacy" },
  { id: "personal-data-resp", title: "13. User Responsibility for Personal Data" },
  { id: "automation-resp", title: "14. Automation Responsibility" },
  { id: "availability", title: "15. Service Availability" },
  { id: "message-delivery", title: "16. Message Delivery Disclaimer" },
  { id: "subscriptions", title: "17. Subscriptions" },
  { id: "pricing", title: "18. Pricing, Taxes and Charges" },
  { id: "payments", title: "19. Razorpay Payments" },
  { id: "refund-policy", title: "20. Refund and Cancellation Policy" },
  { id: "promotions", title: "21. Free Trials / Promotions" },
  { id: "suspension", title: "22. Account Suspension" },
  { id: "termination", title: "23. Termination" },
  { id: "intellectual-property", title: "24. Intellectual Property" },
  { id: "feedback", title: "25. Feedback" },
  { id: "confidentiality", title: "26. Confidentiality" },
  { id: "security", title: "27. Security" },
  { id: "warranties", title: "28. Warranties / Disclaimers" },
  { id: "business-results", title: "29. Business Results Disclaimer" },
  { id: "liability", title: "30. Limitation of Liability" },
  { id: "indemnification", title: "31. Indemnification" },
  { id: "third-party-services", title: "32. Third-Party Services" },
  { id: "force-majeure", title: "33. Force Majeure" },
  { id: "modification-services", title: "34. Modifications to Services" },
  { id: "modification-terms", title: "35. Modifications to Terms" },
  { id: "governing-law", title: "36. Governing Law" },
  { id: "dispute-resolution", title: "37. Dispute Resolution" },
  { id: "consumer-rights", title: "38. Consumer Rights" },
  { id: "grievance", title: "39. Grievance Redressal" },
  { id: "notices", title: "40. Notices" },
  { id: "assignment", title: "41. Assignment" },
  { id: "severability", title: "42. Severability" },
  { id: "waiver", title: "43. Waiver" },
  { id: "entire-agreement", title: "44. Entire Agreement" },
  { id: "no-partnership", title: "45. No Partnership / Agency" },
  { id: "export", title: "46. Export / Sanctions / Lawful Use" },
  { id: "compliance", title: "47. Compliance with Laws" },
  { id: "children", title: "48. Children / Minors" },
  { id: "contact", title: "49. Contact Information" },
];

export default function TermsAndConditions() {
  const [activeSection, setActiveSection] = useState("");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: "-100px 0px -60% 0px" }
    );

    termsSections.forEach(({ id }) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div className={`min-h-screen bg-[#f4f7f6] text-gray-800 ${poppins.className} selection:bg-[#00a884] selection:text-white flex flex-col`}>
      <style>{`
        .terms-content h1, .terms-content h2, .terms-content h3, .terms-content h4 {
          font-family: ${elegant.style.fontFamily} !important;
          color: #1a202c;
        }
        .terms-content p, .terms-content li, .terms-content a, .terms-content td, .terms-content th, .terms-content span, .terms-content div {
          font-family: ${poppins.style.fontFamily} !important;
        }
        .terms-content h2 {
          font-size: 1.5rem;
          font-weight: 700;
          margin-top: 3rem;
          margin-bottom: 1.25rem;
          padding-bottom: 0.75rem;
          border-bottom: 1px solid #e5e7eb;
          scroll-margin-top: 8rem;
        }
        @media (min-width: 768px) {
          .terms-content h2 { font-size: 1.75rem; }
        }
        .terms-content h3 {
          font-size: 1.125rem;
          font-weight: 600;
          margin-top: 2rem;
          margin-bottom: 0.75rem;
        }
        @media (min-width: 768px) {
          .terms-content h3 { font-size: 1.25rem; }
        }
        .terms-content p {
          margin-bottom: 1.25rem;
          line-height: 1.8;
          color: #4b5563;
        }
        .terms-content ul {
          list-style-type: disc;
          padding-left: 1.5rem;
          margin-bottom: 2rem;
          color: #4b5563;
        }
        .terms-content li { margin-bottom: 0.75rem; }
        .terms-content a {
          color: #00a884;
          text-decoration: underline;
          font-weight: 600;
          transition: color 0.2s;
        }
        .terms-content a:hover { color: #008069; }
      `}</style>
      
      <Navbar />

      <main className="flex-grow pt-32 pb-24">
        {/* HERO SECTION */}
        <div className="w-full border-b border-gray-200 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
            <h1 className={`text-4xl md:text-5xl lg:text-6xl font-semibold text-[#1a202c] mb-6 tracking-tight ${elegant.className}`}>
              Terms & Conditions
            </h1>
            <p className="text-lg md:text-xl text-gray-500 max-w-3xl leading-relaxed mb-8 font-medium">
              These terms govern your access to and use of Fixvil's website, software, dashboards, automation services, integrations and related services.
            </p>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-8 text-sm font-semibold text-gray-500">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#00a884]"></span>
                Effective Date: [DATE]
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-gray-400"></span>
                Last Updated: [DATE]
              </div>
            </div>
          </div>
        </div>

        {/* TWO COLUMN LAYOUT */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 md:mt-16 flex flex-col lg:flex-row gap-12 lg:gap-20 relative items-start">
          
          {/* LEFT: STICKY TOC */}
          <aside className="w-full lg:w-1/4 lg:sticky lg:top-24 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {/* Mobile Collapsible TOC */}
            <details className="lg:hidden group mb-8 border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
              <summary className="text-gray-900 font-semibold cursor-pointer flex items-center justify-between p-4 outline-none hover:bg-gray-50 transition-colors list-none">
                <span className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
                  Table of Contents
                </span>
                <svg className="w-5 h-5 text-gray-400 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <nav className="flex flex-col border-t border-gray-200 max-h-80 overflow-y-auto bg-white">
                {termsSections.map((s) => (
                  <a key={s.id} href={`#${s.id}`} className={`text-base font-semibold text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors py-3 px-4 border-l-2 border-transparent hover:border-gray-300 ${elegant.className}`}>
                    {s.title}
                  </a>
                ))}
              </nav>
            </details>

            {/* Desktop TOC */}
            <nav className="hidden lg:flex flex-col">
              <h3 className={`text-gray-900 font-extrabold text-base uppercase tracking-wider mb-6 ${elegant.className}`}>On this page</h3>
              <div className="flex flex-col border-l border-gray-200">
                {termsSections.map((s) => (
                  <a 
                    key={s.id} 
                    href={`#${s.id}`} 
                    className={`text-base py-2.5 pl-4 border-l-2 transition-colors -ml-[1px] ${elegant.className} ${
                      activeSection === s.id 
                        ? "text-[#00a884] border-[#00a884] font-extrabold" 
                        : "text-gray-500 border-transparent hover:text-gray-900 hover:border-gray-300 font-semibold"
                    }`}
                  >
                    {s.title}
                  </a>
                ))}
              </div>

              <div className="mt-12 p-6 bg-white border border-gray-200 rounded-2xl shadow-sm">
                <h4 className="text-gray-900 font-bold mb-2">Legal Support</h4>
                <p className="text-sm text-gray-500 mb-4">Have questions about these terms or your account?</p>
                <a href="mailto:[SUPPORT EMAIL]" className="inline-flex w-full items-center justify-center bg-[#00a884] hover:bg-[#008069] text-white px-4 py-2.5 rounded-lg font-semibold transition-colors text-sm shadow-sm">
                  Contact Support
                </a>
              </div>
            </nav>
          </aside>

          {/* RIGHT: CONTENT */}
          <div className="w-full lg:w-3/4 max-w-4xl">
            <div className="terms-content max-w-none bg-white p-6 md:p-10 rounded-2xl shadow-sm border border-gray-100">
              
              <h2 className={elegant.className} id="introduction">1. Terms of Service / Terms & Conditions</h2>
              <p>Welcome to Fixvil! These Terms of Service / Terms & Conditions ("Terms") constitute a legally binding electronic contract between you and <strong>[LEGAL ENTITY NAME]</strong>, having its registered office at <strong>[REGISTERED OFFICE ADDRESS]</strong> (doing business as "Fixvil", "Company", "we", "us", or "our").</p>
              <p>By visiting our website at <a href="https://fixvil.com">https://fixvil.com</a>, creating an account, clicking acceptance (e.g., clicking "I Agree" or a similar button), subscribing to a plan, making a payment, accessing our dashboard, connecting a third-party account, or otherwise using our business automation and communication management services (collectively, the "Services"), you agree to be bound by these Terms.</p>

              <h2 className={elegant.className} id="definitions">2. Definitions</h2>
              <ul>
                <li><strong>"Account"</strong> means the unique user or business profile created to access the Platform.</li>
                <li><strong>"Applicable Law"</strong> means all laws, statutes, regulations, and rules applicable to the provision and use of the Services in the relevant jurisdictions.</li>
                <li><strong>"Automation"</strong> means any automated workflow, logic, triggered action, or bot configured on the Platform.</li>
                <li><strong>"Authorized User"</strong> means an individual employee, contractor, or agent authorized by a Customer to use the Account on its behalf.</li>
                <li><strong>"Customer" / "User" / "Business" / "You"</strong> means the individual, company, or organization that registers for an Account or uses the Services.</li>
                <li><strong>"Customer Content" / "Business Data"</strong> means any data, content, information, or configurations submitted, uploaded, or transmitted by the Customer or its Authorized Users through the Services.</li>
                <li><strong>"Dashboard" / "Platform"</strong> means the web-based software interface provided by Fixvil to configure and manage the Services.</li>
                <li><strong>"Subscription Plan"</strong> means the specific pricing and feature tier purchased by the Customer.</li>
                <li><strong>"Subscription Term" / "Billing Cycle"</strong> means the duration for which a Subscription Plan is active and paid.</li>
                <li><strong>"Third-Party Services" / "Third-Party Platform"</strong> means products, platforms, or APIs not owned by Fixvil (e.g., Meta, WhatsApp, Instagram, Telegram) that are integrated with the Services.</li>
              </ul>

              <h2 className={elegant.className} id="eligibility">3. Eligibility</h2>
              <p>To use our Services, you must be at least 18 years of age or the applicable age of majority in your jurisdiction. By registering, you represent that you have the legal capacity and authority to enter into this agreement. If you are accepting these Terms on behalf of a company, organization, or other legal entity, you represent that you have the authority to bind such entity to these Terms. You agree to provide accurate, current, and complete information and maintain such information. You may not use the Services where prohibited by Applicable Law. Fixvil reserves the right to require additional verification where reasonably necessary.</p>

              <h2 className={elegant.className} id="account">4. Account Registration and Security</h2>
              <p>You must provide accurate and complete registration information. You are solely responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your Account. You must not share your Account credentials, except where expressly permitted by the applicable Subscription Plan (e.g., multi-seat accounts). You must immediately notify Fixvil of any suspected unauthorized access. Fixvil may implement authentication and security controls, and reserves the right to suspend access if Account security is reasonably believed to be compromised. You must not attempt to access another user's Account without authorization.</p>

              <h2 className={elegant.className} id="services">5. Fixvil Services</h2>
              <p>Fixvil provides a B2B SaaS platform for business automation and communication management. Our Services include dashboard functionality, workflow and messaging automation, integrations, and related tools to manage business communications. We do not promise features that are not currently provided on the Platform. Fixvil may, in its sole discretion, introduce new features, modify or improve existing features, discontinue obsolete features, update software, change technical architecture, or introduce security improvements to the Services over time.</p>

              <h2 className={elegant.className} id="third-party-api">6. Third-Party Platform and API Integrations</h2>
              <p>Fixvil integrates with Third-Party Platforms through official APIs, SDKs, webhooks, or other authorized mechanisms. Examples include Meta, WhatsApp, Instagram, Telegram, email service providers, payment providers, and cloud infrastructure providers. <strong>Fixvil does NOT own or control these Third-Party Platforms.</strong></p>
              <p>You must comply with all applicable terms, policies, documentation, and acceptable use requirements of these Third-Party Platforms. You acknowledge that Third-Party Platforms may independently change their APIs, pricing, limits, policies, or eligibility requirements, restrict messaging, suspend accounts, revoke access tokens, introduce downtime, discontinue APIs, or change technical requirements.</p>
              <p>Fixvil cannot guarantee the continued availability of any third-party API. Fixvil is an independent entity and should not be represented as Meta, WhatsApp, Instagram, Telegram, Google, Microsoft, Razorpay, or any other third party unless a formal relationship is expressly stated by Fixvil. Third-party names, logos, and trademarks remain the property of their respective owners. We do not falsely claim partnership, authorization, certification, or endorsement.</p>

              <h2 className={elegant.className} id="whatsapp">7. WhatsApp / Meta Compliance</h2>
              <p>Users connecting to the WhatsApp Business Platform or Meta services must strictly comply with applicable Meta and WhatsApp business terms, messaging policies, commerce policies, developer/API documentation, template requirements, consent requirements, quality guidelines, and opt-out requirements, as well as Applicable Law.</p>
              <p>You are solely responsible for obtaining necessary permissions and consents from your customers and contacts prior to sending communications where required. You must not use the WhatsApp integration for spam, unsolicited bulk messaging, deceptive messages, phishing, scams, impersonation, illegal or abusive content, policy-violating automation, unauthorized collection of personal information, attempts to bypass Meta restrictions or rate limits, or manipulation of platform safeguards.</p>
              <p>Meta may independently restrict or suspend your WhatsApp/Meta account. Fixvil cannot guarantee that Meta will approve or maintain your account, phone number, message templates, WhatsApp Business Account (WABA), messaging access, or API access.</p>

              <h2 className={elegant.className} id="instagram">8. Instagram / Meta Services</h2>
              <p>When using Instagram/Meta API integrations, you are responsible for maintaining eligible accounts, securing required permissions, and strictly following Meta policies. You must not abuse automation, use Fixvil to circumvent Meta restrictions, or violate Applicable Law. Meta may independently modify or restrict its services at any time.</p>

              <h2 className={elegant.className} id="telegram">9. Telegram / Email / Other Integrations</h2>
              <p>When integrating Telegram, email service providers, or other third-party services, you must comply with their respective policies and Applicable Law. For email specifically, you must adhere to anti-spam requirements, ensure lawful communication with recipient consent where required, provide clear unsubscribe/opt-out mechanisms, maintain proper sender identification, avoid deceptive content, and prevent abuse.</p>

              <h2 className={elegant.className} id="acceptable-use">10. Acceptable Use Policy</h2>
              <p>You must NOT use Fixvil to:</p>
              <ul>
                <li>Violate Applicable Law, commit fraud, or facilitate scams.</li>
                <li>Impersonate people or businesses, or send phishing communications.</li>
                <li>Distribute malware, ransomware, or conduct cyberattacks.</li>
                <li>Distribute illegal, harmful, malicious, or abusive content.</li>
                <li>Harass, threaten, or harm individuals.</li>
                <li>Send spam or perform unauthorized bulk messaging.</li>
                <li>Manipulate Third-Party Platforms or evade API restrictions.</li>
                <li>Bypass security controls, reverse engineer, decompile, or disassemble the Platform.</li>
                <li>Scrape Fixvil without authorization, overload systems, or interfere with infrastructure.</li>
                <li>Probe vulnerabilities without authorization or attempt unauthorized access.</li>
                <li>Use stolen credentials or violate privacy/intellectual property rights.</li>
                <li>Collect personal data unlawfully or use Fixvil for illegal financial activity or deceptive advertising.</li>
                <li>Violate any terms or policies of integrated Third-Party Platforms.</li>
              </ul>
              <p>Fixvil reserves the right to suspend or terminate accounts for serious violations of this Acceptable Use Policy.</p>

              <h2 className={elegant.className} id="user-content">11. User Content and Customer Data</h2>
              <p>"Customer Content" includes any data, text, files, configurations, or content submitted, transmitted, uploaded, or processed by you through Fixvil. You retain ownership of your Customer Content to the extent you hold rights to it. You are entirely responsible for the legality, accuracy, and appropriate rights/permissions regarding your Customer Content. You grant Fixvil a limited, non-exclusive right to use, process, and transmit the Customer Content solely to the extent necessary to provide the Services. Fixvil does not acquire ownership of your data merely by processing it through the Platform.</p>

              <h2 className={elegant.className} id="data-privacy">12. Data Protection and Privacy</h2>
              <p>Your use of Fixvil is also subject to our Privacy Policy. Please review our <Link href="/privacy-policy">Privacy Policy</Link> for details on how we collect and process data. To the extent applicable, we seek to operate consistently with relevant data protection and privacy laws, which may include the Digital Personal Data Protection Act, 2023 (and the DPDP Rules 2025), the Information Technology Act, 2000, and other privacy laws depending on your location and circumstances.</p>

              <h2 className={elegant.className} id="personal-data-resp">13. User Responsibility for Personal Data</h2>
              <p>If you upload, import, or process the personal data of your customers, employees, leads, or contacts through Fixvil, <strong>you act as the Data Fiduciary/Controller</strong>. You are solely responsible for ensuring you possess the appropriate legal basis, notice, consent/permissions (where required), and authority to process that data. Fixvil acts as a Data Processor/Service Provider in this context. Fixvil is not responsible for your unlawful collection or misuse of third-party personal data.</p>

              <h2 className={elegant.className} id="automation-resp">14. Automation Responsibility</h2>
              <p>Fixvil's automation executes configurations created or authorized by you. You are solely responsible for all automation rules, triggers, recipients, message content, timing, campaign configurations, contact lists, API credentials, connected accounts, permissions, and business logic. Subject to Applicable Law, Fixvil is not responsible for unintended consequences caused by your incorrect configuration, unlawful instructions, incorrect recipient lists, or the behavior of Third-Party Platforms.</p>

              <h2 className={elegant.className} id="availability">15. Service Availability</h2>
              <p>Fixvil aims to provide reliable service but does NOT guarantee uninterrupted availability, error-free operation, zero downtime, continuous third-party API availability, uninterrupted messaging delivery, or the successful delivery of every message. Service availability may be impacted by planned maintenance, security incidents, network problems, infrastructure failures, third-party outages, API changes, regulatory requirements, force majeure, or other events outside Fixvil's reasonable control.</p>

              <h2 className={elegant.className} id="message-delivery">16. Message Delivery Disclaimer</h2>
              <p>Fixvil cannot guarantee the delivery of every message, exact delivery time, recipient response, engagement, conversion, account approval, campaign performance, lead generation, or sales results. Delivery depends heavily on third-party networks, internet connectivity, API limitations, and recipient-side conditions.</p>

              <h2 className={elegant.className} id="subscriptions">17. Subscriptions</h2>
              <p>Fixvil operates on subscription-based plans. Access depends on successful payment and applicable plan status. Billing frequency and Subscription limits (e.g., usage, integrations, messages, seats, automations) are determined by your selected Subscription Plan. Subscriptions may automatically renew where automatic renewal is enabled. Prices may change prospectively, subject to Applicable Law and appropriate notice.</p>

              <h2 className={elegant.className} id="pricing">18. Pricing, Taxes and Charges</h2>
              <p>Prices displayed on the website are subject to applicable tax treatment. Applicable GST/taxes may be added where required by law. Pricing may change at any time. Fixvil reserves the right to correct pricing errors caused by obvious technical issues. Users are responsible for all applicable taxes unless otherwise required by law. (<strong>GSTIN, if applicable: [GSTIN]</strong>)</p>

              <h2 className={elegant.className} id="payments">19. Razorpay Payments</h2>
              <p>Payment processing for the Services may be provided through Razorpay or other authorized gateways. Fixvil does not store full credit card credentials unless technically and legally required by our specific payment architecture. Payments are subject to Razorpay terms, banking/payment network rules, fraud controls, and transaction limits. You must provide accurate payment information. Fixvil is not responsible for payment failures or chargebacks caused by external banking networks.</p>

              <h2 className={elegant.className} id="refund-policy">20. Refund and Cancellation Policy</h2>
              <p>Fixvil operates on a <strong>NO-REFUND</strong> basis. Subscription fees are generally non-refundable once a subscription has been purchased or activated, except where a refund is expressly required by Applicable Law or where Fixvil expressly agrees otherwise in writing. Cancellation of your subscription generally stops future renewals and prevents further billing, but it does not automatically entitle you to a refund for the current paid billing period. Nothing in this policy restricts mandatory consumer rights. For more details, please review our separate Refund/Cancellation Policy (if applicable).</p>

              <h2 className={elegant.className} id="promotions">21. Free Trials / Promotions</h2>
              <p>If Fixvil offers free trials or promotions, they are subject to eligibility, specific duration limits, and one-account restrictions. Fixvil reserves the right to modify, restrict, or end promotions to prevent abuse and enforce promotional pricing rules.</p>

              <h2 className={elegant.className} id="suspension">22. Account Suspension</h2>
              <p>Fixvil may suspend or restrict your access to the Services where reasonably necessary due to a violation of these Terms, illegal activity, fraud, abuse, security risks, payment problems, third-party API violations, platform policy violations, excessive abusive usage, attempts to circumvent limits, risk to Fixvil or other users, or regulatory/legal requirements. Where legally permitted and practical, Fixvil may provide notice; however, immediate suspension may occur for serious security or legal violations.</p>

              <h2 className={elegant.className} id="termination">23. Termination</h2>
              <p>This agreement may be terminated by either party upon the expiry/non-renewal of a subscription, by mutual agreement, or in accordance with these Terms. Upon termination, access to the Services ends and your Account may become inaccessible. Outstanding payment obligations and clauses intended to survive termination (including Intellectual Property, Confidentiality, Indemnification, Disclaimers, Limitation of Liability, and Governing Law) shall survive.</p>

              <h2 className={elegant.className} id="intellectual-property">24. Intellectual Property</h2>
              <p>Fixvil owns or possesses appropriate rights to the website, software, dashboard, interface, source code, designs, trademarks, logos, branding, documentation, proprietary workflows, and platform architecture. You receive a limited, non-exclusive, non-transferable, revocable right to use the Service during your paid Subscription Term. You must not copy, resell, sublicense, reproduce, modify, reverse engineer, decompile, disassemble, create derivative works from, scrape, or commercially exploit Fixvil's Intellectual Property, except where expressly permitted by law or written authorization.</p>

              <h2 className={elegant.className} id="feedback">25. Feedback</h2>
              <p>You may provide feedback, suggestions, or ideas about the Services. Fixvil may use non-confidential feedback to improve its services without restriction and without creating ownership rights or compensation obligations for the user, subject to Applicable Law.</p>

              <h2 className={elegant.className} id="confidentiality">26. Confidentiality</h2>
              <p>Both parties agree to protect confidential business information, credentials, technical information, and non-public product information. This obligation excludes publicly available information, independently developed information, information lawfully received from another source, or information required to be disclosed by law.</p>

              <h2 className={elegant.className} id="security">27. Security</h2>
              <p>Fixvil implements reasonable technical and organizational measures designed to protect the Services and information processed through them. However, no digital system is completely impenetrable. You also share the responsibility of securing your own API keys, passwords, and devices.</p>

              <h2 className={elegant.className} id="warranties">28. Warranties / Disclaimers</h2>
              <p>To the maximum extent permitted by Applicable Law, the Services are provided on an "as available" and "as is" basis, subject to mandatory statutory rights. Fixvil disclaims all implied warranties. We do not promise perfect reliability, uninterrupted service, guaranteed message delivery, or guaranteed third-party API availability.</p>

              <h2 className={elegant.className} id="business-results">29. Business Results Disclaimer</h2>
              <p>Fixvil does NOT guarantee sales, revenue, leads, conversions, customer engagement, response rates, marketing results, or business growth. The Platform is a technology tool; results depend entirely on your implementation, content, business model, target audience, and third-party platform conditions.</p>

              <h2 className={elegant.className} id="liability">30. Limitation of Liability</h2>
              <p>Subject to Applicable Law, Fixvil limits its liability for indirect, incidental, consequential, special, exemplary, or punitive damages (including lost profits, lost revenue, lost business, lost opportunities, loss of goodwill, loss of data, or business interruption). Fixvil's total aggregate liability arising out of or related to these Terms shall not exceed the amount paid by you for the Services during the preceding <strong>[LIABILITY CAP TO BE REVIEWED BY COUNSEL]</strong>, to the extent legally permitted.</p>

              <h2 className={elegant.className} id="indemnification">31. Indemnification</h2>
              <p>You agree to indemnify and hold harmless Fixvil from claims, damages, or expenses arising from your unlawful use of the Services, violation of these Terms, violation of third-party platform policies, your Customer Content, your handling of customer data, infringement caused by your content, fraud, misuse, or unauthorized communications. We will provide prompt notice of claims and reasonable cooperation.</p>

              <h2 className={elegant.className} id="third-party-services">32. Third-Party Services</h2>
              <p>Fixvil is not responsible for Third-Party Service outages, pricing, policy changes, account suspensions, API restrictions, data practices, or performance, unless required by Applicable Law or expressly agreed in writing. Their own terms govern their services.</p>

              <h2 className={elegant.className} id="force-majeure">33. Force Majeure</h2>
              <p>Fixvil shall not be liable for any delay or failure to perform resulting from events outside its reasonable control, including natural disasters, war, terrorism, civil unrest, government action, internet or telecom failures, cloud/API provider outages, infrastructure failures, widespread cyber incidents, labor disruptions, or power failures.</p>

              <h2 className={elegant.className} id="modification-services">34. Modifications to Services</h2>
              <p>Fixvil may modify functionality, UI, APIs, integrations, plans, technical architecture, and documentation. Material adverse changes to paid services will be handled reasonably and subject to Applicable Law.</p>

              <h2 className={elegant.className} id="modification-terms">35. Modifications to Terms</h2>
              <p>Fixvil may update these Terms. Material changes may be communicated appropriately. Your continued use of the Services after the effective date constitutes acceptance, where legally permitted.</p>

              <h2 className={elegant.className} id="governing-law">36. Governing Law</h2>
              <p>These Terms shall be governed by and construed in accordance with the laws of <strong>[STATE/COUNTRY TO BE CONFIRMED BY FIXVIL LEGAL COUNSEL]</strong>, without regard to its conflict of law principles. If Indian law is selected, these terms are structured around the applicable laws of India.</p>

              <h2 className={elegant.className} id="dispute-resolution">37. Dispute Resolution</h2>
              <p>Any disputes shall first be attempted to be resolved via good-faith negotiation and our formal grievance process. Where appropriate and agreed, mediation or arbitration may be utilized. Otherwise, disputes shall be subject to the exclusive jurisdiction of the appropriate courts/tribunals in <strong>[JURISDICTION]</strong>. This does not conflict with mandatory consumer rights.</p>

              <h2 className={elegant.className} id="consumer-rights">38. Consumer Rights</h2>
              <p>Nothing in these Terms is intended to exclude, restrict, or waive any rights or remedies that cannot legally be excluded under Applicable Law, including mandatory statutory or consumer protection rights.</p>

              <h2 className={elegant.className} id="grievance">39. Grievance Redressal</h2>
              <p>Users can submit complaints relating to accounts, billing, service, privacy, abuse, security, or legal issues to our Grievance Officer.</p>
              <ul className="list-none pl-0">
                <li><strong>Grievance Officer:</strong> [GRIEVANCE OFFICER NAME]</li>
                <li><strong>Email:</strong> [GRIEVANCE EMAIL]</li>
                <li><strong>Address:</strong> [REGISTERED OFFICE ADDRESS]</li>
              </ul>

              <h2 className={elegant.className} id="notices">40. Notices</h2>
              <p>Formal notices may be sent via email, dashboard notification, website notice, or registered/courier communication where legally appropriate. Official Fixvil contact details will be displayed on the website.</p>

              <h2 className={elegant.className} id="assignment">41. Assignment</h2>
              <p>You may not assign this agreement without Fixvil's prior written consent. Fixvil may assign the agreement as part of a merger, acquisition, restructuring, sale of assets, or corporate reorganization, subject to Applicable Law.</p>

              <h2 className={elegant.className} id="severability">42. Severability</h2>
              <p>If any provision of these Terms is found to be invalid or unenforceable, the remaining provisions will continue in full force and effect. The invalid provision will be interpreted/reformed to the minimum extent legally permitted.</p>

              <h2 className={elegant.className} id="waiver">43. Waiver</h2>
              <p>The failure to enforce any provision does not constitute a waiver of future enforcement of that or any other provision.</p>

              <h2 className={elegant.className} id="entire-agreement">44. Entire Agreement</h2>
              <p>These Terms, the Privacy Policy, applicable service-specific terms, order/subscription details, and other expressly incorporated policies form the entire agreement between you and Fixvil. Where documents conflict, mandatory Applicable Law takes precedence, followed by signed enterprise agreements (if any), service-specific terms, these Terms, and then incorporated policies.</p>

              <h2 className={elegant.className} id="no-partnership">45. No Partnership / Agency</h2>
              <p>Using Fixvil does not create a partnership, joint venture, employment, agency, franchise, or fiduciary relationship between Fixvil and you.</p>

              <h2 className={elegant.className} id="export">46. Export / Sanctions / Lawful Use</h2>
              <p>You must comply with all applicable export control laws, sanctions, anti-bribery laws, anti-corruption laws, and financial crime laws relevant to your jurisdiction and use of the Services.</p>

              <h2 className={elegant.className} id="compliance">47. Compliance with Laws</h2>
              <p>You are solely responsible for using Fixvil in accordance with laws applicable to your business and jurisdiction, including privacy, marketing communications, telecommunications, consumer protection, advertising, intellectual property, anti-spam, data protection, and cybersecurity laws.</p>

              <h2 className={elegant.className} id="children">48. Children / Minors</h2>
              <p>The Service is intended strictly for business and professional use. It should not be used by individuals who are legally incapable of entering into a binding agreement.</p>

              <h2 className={elegant.className} id="contact">49. Contact Information</h2>
              <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
                <p className="mb-2 text-gray-900 font-bold">Fixvil</p>
                <ul className="list-none pl-0 space-y-2 text-sm text-gray-600">
                  <li><strong>Website:</strong> <a href="https://fixvil.com" className="text-[#00a884] hover:underline">https://fixvil.com</a></li>
                  <li><strong>Support:</strong> <a href="mailto:[SUPPORT EMAIL]" className="text-[#00a884] hover:underline">[SUPPORT EMAIL]</a></li>
                  <li><strong>Legal:</strong> <a href="mailto:[LEGAL EMAIL]" className="text-[#00a884] hover:underline">[LEGAL EMAIL]</a></li>
                  <li><strong>Grievance:</strong> <a href="mailto:[GRIEVANCE EMAIL]" className="text-[#00a884] hover:underline">[GRIEVANCE EMAIL]</a></li>
                  <li><strong>Registered Office:</strong> [REGISTERED OFFICE ADDRESS]</li>
                </ul>
              </div>

              {/* Policy Links */}
              <div className="mt-16 pt-8 border-t border-gray-200 flex flex-wrap gap-4 sm:gap-6 text-sm font-semibold">
                <Link href="/terms-and-conditions" className="text-gray-600 hover:text-[#00a884]">Terms & Conditions</Link>
                <Link href="/privacy-policy" className="text-gray-600 hover:text-[#00a884]">Privacy Policy</Link>
                <Link href="/contact" className="text-gray-600 hover:text-[#00a884]">Refund/Cancellation Policy</Link>
                <Link href="/contact" className="text-gray-600 hover:text-[#00a884]">Contact / Support</Link>
              </div>

            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
