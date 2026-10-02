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

const policySections = [
  { id: "about", title: "1. About Fixvil" },
  { id: "scope", title: "2. Scope of this Privacy Policy" },
  { id: "definitions", title: "3. Definitions" },
  { id: "information-we-collect", title: "4. Information We Collect" },
  { id: "how-we-collect", title: "5. How We Collect Information" },
  { id: "how-we-use", title: "6. How We Use Personal Data" },
  { id: "legal-bases", title: "7. Legal Bases / Lawful Grounds" },
  { id: "business-customer-data", title: "8. Business Customer Data Model" },
  { id: "integrations", title: "9. Communication Integrations" },
  { id: "payments", title: "10. Payment Processing and Razorpay" },
  { id: "sharing", title: "11. Data Sharing and Disclosure" },
  { id: "subprocessors", title: "12. Subprocessors" },
  { id: "international-transfers", title: "13. International Data Transfers" },
  { id: "security", title: "14. Data Security" },
  { id: "breach", title: "15. Data Breach Response" },
  { id: "retention", title: "16. Data Retention and Deletion" },
  { id: "user-rights", title: "17. User Privacy Rights" },
  { id: "india-dpdp", title: "18. India / DPDP Rights" },
  { id: "gdpr", title: "19. GDPR Rights Where Applicable" },
  { id: "ccpa", title: "20. California Privacy Rights" },
  { id: "cookies", title: "21. Cookies and Tracking" },
  { id: "marketing", title: "22. Marketing Communications" },
  { id: "children", title: "23. Children's Privacy" },
  { id: "ai", title: "24. Automated Processing / AI Features" },
  { id: "user-content", title: "25. User-Generated Content" },
  { id: "changes", title: "26. Changes to this Privacy Policy" },
  { id: "contact", title: "27. Contact Us & Grievances" },
];

export default function PrivacyPolicy() {
  const [activeSection, setActiveSection] = useState("");

  // Update active section based on scroll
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

    policySections.forEach(({ id }) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div className={`min-h-screen bg-[#f4f7f6] text-gray-800 ${poppins.className} selection:bg-[#00a884] selection:text-white flex flex-col`}>
      <style>{`
        .policy-content h1, .policy-content h2, .policy-content h3, .policy-content h4 {
          font-family: ${elegant.style.fontFamily} !important;
          color: #1a202c;
        }
        .policy-content p, .policy-content li, .policy-content a, .policy-content td, .policy-content th, .policy-content span, .policy-content div {
          font-family: ${poppins.style.fontFamily} !important;
        }
        .policy-content h2 {
          font-size: 1.5rem;
          font-weight: 700;
          margin-top: 3rem;
          margin-bottom: 1.25rem;
          padding-bottom: 0.75rem;
          border-bottom: 1px solid #e5e7eb;
          scroll-margin-top: 8rem;
        }
        @media (min-width: 768px) {
          .policy-content h2 { font-size: 1.75rem; }
        }
        .policy-content h3 {
          font-size: 1.125rem;
          font-weight: 600;
          margin-top: 2rem;
          margin-bottom: 0.75rem;
        }
        @media (min-width: 768px) {
          .policy-content h3 { font-size: 1.25rem; }
        }
        .policy-content p {
          margin-bottom: 1.25rem;
          line-height: 1.8;
          color: #4b5563;
        }
        .policy-content ul {
          list-style-type: disc;
          padding-left: 1.5rem;
          margin-bottom: 2rem;
          color: #4b5563;
        }
        .policy-content li { margin-bottom: 0.75rem; }
        .policy-content a {
          color: #00a884;
          text-decoration: underline;
          font-weight: 600;
          transition: color 0.2s;
        }
        .policy-content a:hover { color: #008069; }
        .policy-content table {
          width: 100%;
          border-collapse: collapse;
          margin: 2.5rem 0;
        }
        .policy-content th {
          border-bottom: 2px solid #e5e7eb;
          padding: 1rem;
          text-align: left;
          font-weight: 700;
          color: #111827;
          background-color: #f9fafb;
        }
        .policy-content td {
          border-bottom: 1px solid #f3f4f6;
          padding: 1rem;
          color: #4b5563;
        }
      `}</style>
      <Navbar />

      <main className="flex-grow pt-32 pb-24">
        {/* HERO SECTION */}
        <div className="w-full border-b border-gray-200 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
            <h1 className={`text-4xl md:text-5xl lg:text-6xl font-semibold text-[#1a202c] mb-6 tracking-tight ${elegant.className}`}>
              Privacy Policy
            </h1>
            <p className="text-lg md:text-xl text-gray-500 max-w-3xl leading-relaxed mb-8 font-medium">
              Learn how Fixvil collects, uses, protects, and processes your personal data across our business automation services. Transparency and security are our top priorities.
            </p>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-8 text-sm font-semibold text-gray-500">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#00a884]"></span>
                Effective Date: [EFFECTIVE DATE]
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-gray-400"></span>
                Last Updated: [LAST UPDATED DATE]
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
              <nav className="flex flex-col border-t border-gray-200 max-h-80 overflow-y-auto">
                {policySections.map((s) => (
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
                {policySections.map((s) => (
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
                <h4 className="text-gray-900 font-bold mb-2">Privacy Request</h4>
                <p className="text-sm text-gray-500 mb-4">Need to access, correct, or delete your data?</p>
                <a href="mailto:[PRIVACY EMAIL]" className="inline-flex w-full items-center justify-center bg-[#00a884] hover:bg-[#008069] text-white px-4 py-2.5 rounded-lg font-semibold transition-colors text-sm shadow-sm">
                  Contact Privacy Team
                </a>
              </div>
            </nav>
          </aside>

          {/* RIGHT: CONTENT */}
          <div className="w-full lg:w-3/4 max-w-4xl">
            <div className="policy-content max-w-none">
              
              <p className="text-lg leading-relaxed mb-12 text-gray-600">
                This Privacy Policy describes how <strong>[LEGAL ENTITY NAME]</strong> (doing business as "Fixvil", "we", "us", or "our") collects, uses, protects, and processes Personal Data when you use our website at <a href="https://fixvil.com">https://fixvil.com</a>, our subscription-based business automation SaaS platform, our APIs, and our related services (collectively, the "Services").
              </p>
              
              <h2 className={elegant.className} id="about">1. About Fixvil</h2>
              <p>Fixvil is a subscription-based business automation SaaS platform that allows businesses to automate and manage communication workflows across channels such as WhatsApp, Instagram, Telegram, and Email. We seek to comply with applicable data protection and privacy laws based on the jurisdictions in which we operate and provide our Services.</p>

              <h2 className={elegant.className} id="scope">2. Scope of this Privacy Policy</h2>
              <p>This Privacy Policy applies to the Personal Data we process as a Data Fiduciary/Controller (such as information about our own Business Customers). It also explains our role as a Data Processor/Service Provider when processing Customer Data on behalf of our Business Customers. This Policy does not apply to the independent privacy practices of third-party platforms (like Meta or Telegram) or to how our Business Customers handle their own End Customers' data.</p>

              <h2 className={elegant.className} id="definitions">3. Definitions</h2>
              <p>In this Privacy Policy, the following terms have specific meanings:</p>
              <ul>
                <li><strong>"Business Customer"</strong> means the business or entity that subscribes to and uses Fixvil Services.</li>
                <li><strong>"End Customer"</strong> means the individual or entity whose information is processed by a Business Customer through the Services.</li>
                <li><strong>"Personal Data" / "Personal Information"</strong> means any information relating to an identified or identifiable natural person.</li>
                <li><strong>"Customer Data"</strong> means all data, including Personal Data, submitted, stored, or processed by a Business Customer via the Services.</li>
                <li><strong>"Controller" / "Data Fiduciary"</strong> means the entity that determines the purposes and means of processing Personal Data.</li>
                <li><strong>"Processor" / "Service Provider"</strong> means the entity that processes Personal Data on behalf of the Controller.</li>
              </ul>

              <h2 className={elegant.className} id="information-we-collect">4. Information We Collect</h2>
              <p>We collect information in the following categories depending on how you use our Services:</p>
              
              <h3 className={elegant.className}>4.1 Account & Registration Information</h3>
              <p>Name, email address, phone number, and password/authentication credentials.</p>

              <h3 className={elegant.className}>4.2 Business Information</h3>
              <p>Company name, business category, website, billing information, and subscription details.</p>

              <h3 className={elegant.className}>4.3 Communication & Automation Data</h3>
              <p>Workflows, automation rules, triggers, message templates, tags, conversation metadata, timestamps, and integration configurations.</p>

              <h3 className={elegant.className}>4.4 Social/Messaging Integration Data</h3>
              <p>Fixvil only accesses information made available through the relevant API, OAuth permission, integration, or authorization provided by the Business Customer for supported channels (e.g., WhatsApp, Instagram, Telegram, Email).</p>

              <h3 className={elegant.className}>4.5 Payment Information</h3>
              <p>Subscription plan, payment status, transaction IDs, and billing details. Payment processing is handled by our Payment Service Provider. We do not store full card numbers, CVV, UPI PINs, or bank passwords.</p>

              <h3 className={elegant.className}>4.6 Technical & Usage Data</h3>
              <p>IP address, browser type, device information, operating system, timestamps, log data, and security events.</p>

              <h2 className={elegant.className} id="how-we-collect">5. How We Collect Information</h2>
              <p>We collect information directly from you when you register, automatically when you use our Services (via cookies and technical logs), and from third-party integrations when you explicitly connect them to your Fixvil account.</p>

              <h2 className={elegant.className} id="how-we-use">6. How We Use Personal Data</h2>
              <p>We use your information for specific, limited purposes:</p>
              <ul>
                <li>To provide, secure, and maintain the SaaS Services.</li>
                <li>To execute your configured automation workflows and integrations.</li>
                <li>To manage billing, subscriptions, and payment reconciliation.</li>
                <li>To provide customer support and service notifications.</li>
                <li>To prevent fraud, abuse, and ensure service reliability.</li>
                <li>To comply with legal obligations and enforce our Terms of Service.</li>
              </ul>

              <h2 className={elegant.className} id="legal-bases">7. Legal Bases / Lawful Grounds for Processing</h2>
              <p>Where applicable (such as under the DPDP Act or GDPR), our lawful bases for processing Personal Data include:</p>
              <ul>
                <li><strong>Performance of a Contract:</strong> To provide our SaaS Services and fulfill our Terms of Service.</li>
                <li><strong>Consent:</strong> Where you have provided clear consent (which can be withdrawn).</li>
                <li><strong>Legitimate Interests / Certain Legitimate Uses:</strong> For security, fraud prevention, and service improvement, where such interests are not overridden by your rights.</li>
                <li><strong>Legal Obligation:</strong> To comply with applicable accounting, tax, or regulatory requirements.</li>
              </ul>

              <h2 className={elegant.className} id="business-customer-data">8. Business Customer / End-Customer Data Model</h2>
              <p>Fixvil is a B2B SaaS platform. A Business Customer may upload or process personal data belonging to its own End Customers. In this relationship:</p>
              <ul>
                <li>The Business Customer determines why and how that Customer Data is collected and used (acting as Controller/Data Fiduciary).</li>
                <li>Fixvil processes such data solely to provide the Services (acting as Processor/Service Provider) according to the applicable agreement.</li>
                <li>The Business Customer remains responsible for having appropriate notices, permissions, and lawful grounds for the data it submits to Fixvil.</li>
              </ul>

              <h2 className={elegant.className} id="integrations">9. Communication Platform Integrations</h2>
              <h3 className={elegant.className}>9.1 WhatsApp and Meta Platforms</h3>
              <p>If you connect WhatsApp or Instagram to Fixvil, we receive data through APIs based on the permissions you grant. Meta may independently process information under its own terms. Fixvil is not responsible for Meta's independent privacy practices.</p>

              <h3 className={elegant.className}>9.2 Telegram and Email</h3>
              <p>Integrations with Telegram or Email providers involve accessing sender/recipient metadata and message content strictly as required to execute your configured automations. These providers have their own independent privacy policies.</p>

              <h2 className={elegant.className} id="payments">10. Payment Processing and Razorpay</h2>
              <p>Fixvil uses Razorpay as a third-party payment service provider. Payment transactions may be processed through Razorpay. Fixvil may receive transaction/payment status and billing information returned by Razorpay. Payment credentials are handled according to Razorpay's systems and terms. For more details, review the <a href="https://razorpay.com/privacy-policy/" target="_blank" rel="noopener noreferrer">Razorpay Privacy Policy</a>.</p>

              <h2 className={elegant.className} id="sharing">11. Data Sharing and Disclosure</h2>
              <div className="overflow-x-auto my-8">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="font-bold text-gray-900">Recipient Category</th>
                      <th className="font-bold text-gray-900">Purpose</th>
                      <th className="font-bold text-gray-900">Data Categories</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-600">
                    <tr className="hover:bg-gray-50 transition-colors">
                      <td className="font-bold text-gray-800">Cloud Infrastructure</td>
                      <td>Hosting and database management</td>
                      <td>Account, Technical, Customer Data</td>
                    </tr>
                    <tr className="hover:bg-gray-50 transition-colors">
                      <td className="font-bold text-gray-800">Communication APIs</td>
                      <td>Delivering automated messages</td>
                      <td>Communication Data, Integration Config</td>
                    </tr>
                    <tr className="hover:bg-gray-50 transition-colors">
                      <td className="font-bold text-gray-800">Razorpay</td>
                      <td>Payment processing</td>
                      <td>Billing, Transaction Info</td>
                    </tr>
                    <tr className="hover:bg-gray-50 transition-colors">
                      <td className="font-bold text-gray-800">Law Enforcement</td>
                      <td>Legal compliance (where legally required)</td>
                      <td>As legally compelled</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <h2 className={elegant.className} id="subprocessors">12. Subprocessors</h2>
              <p>Fixvil uses third-party service providers (subprocessors) to help deliver the Services. A list of authorized subprocessors may be provided upon request or maintained at a dedicated <Link href="/subprocessors">/subprocessors</Link> page.</p>

              <h2 className={elegant.className} id="international-transfers">13. International Data Transfers</h2>
              <p>Data may be processed in countries other than your country depending on our infrastructure. For GDPR-covered transfers, we will use appropriate lawful transfer mechanisms where required, such as Standard Contractual Clauses or adequacy decisions.</p>

              <h2 className={elegant.className} id="security">14. Data Security</h2>
              <p>We implement reasonable and appropriate technical and organisational measures designed to protect Personal Data, which may include encryption in transit, authentication controls, and access logging. However, we cannot guarantee absolute security.</p>

              <h2 className={elegant.className} id="breach">15. Data Breach / Security Incident Response</h2>
              <p>Fixvil maintains procedures intended to identify, investigate, contain, and respond to security incidents. Where legally required, we will notify affected users and relevant authorities within legally required timeframes.</p>

              <h2 className={elegant.className} id="retention">16. Data Retention and Deletion</h2>
              <p>We retain data only for as long as reasonably necessary for providing Services, fulfilling contractual obligations, resolving disputes, and complying with legal obligations. Upon account closure, data may be deleted or anonymized subject to a retention period of [RETENTION PERIOD], backup cycles, and legal requirements.</p>

              <h2 className={elegant.className} id="user-rights">17. User Privacy Rights</h2>
              <p>Depending on your jurisdiction, you may have rights to access, correct, delete, restrict processing of, or export your Personal Data. You may also have the right to withdraw consent or lodge a complaint. To exercise these rights, contact our Privacy Team.</p>

              <h2 className={elegant.className} id="india-dpdp">18. India / DPDP Rights</h2>
              <p>For users in India, rights and obligations are subject to the Digital Personal Data Protection Act, 2023, and applicable rules as they come into force. Data Principals have rights regarding access, correction, erasure, and grievance redressal concerning the Data Fiduciary.</p>

              <h2 className={elegant.className} id="gdpr">19. GDPR Rights Where Applicable</h2>
              <p>If Fixvil processes Personal Data of individuals in the EU/EEA/UK and the GDPR applies, you may exercise rights including access, rectification, erasure, restriction, portability, and objection.</p>

              <h2 className={elegant.className} id="ccpa">20. California Privacy Rights Where Applicable</h2>
              <p>If the California Consumer Privacy Act (CCPA) applies, California residents have the right to know, delete, correct, and opt out of the sale/sharing of Personal Information. Fixvil does not sell Personal Information as a business model.</p>

              <h2 className={elegant.className} id="cookies">21. Cookies and Tracking Technologies</h2>
              <p>We use essential cookies for authentication and security, and preferences cookies to improve functionality. You can control cookies through your browser settings, though disabling essential cookies may affect Service functionality.</p>

              <h2 className={elegant.className} id="marketing">22. Marketing Communications</h2>
              <p>We send transactional communications (e.g., billing, security alerts) which cannot be opted out of. You may unsubscribe from optional marketing communications at any time.</p>

              <h2 className={elegant.className} id="children">23. Children's Privacy</h2>
              <p>Our SaaS Services are intended for businesses and are not directed to children under the age of [MINIMUM AGE]. We do not knowingly collect Personal Data from children.</p>

              <h2 className={elegant.className} id="ai">24. Automated Processing / AI Features</h2>
              <p>Where AI features are enabled for automation, prompt data and workflow instructions are processed to generate outputs. Fixvil does not use your Customer Data to train proprietary foundation models unless explicitly permitted by your agreement.</p>

              <h2 className={elegant.className} id="user-content">25. User-Generated Content</h2>
              <p>Users retain applicable rights in their messages, contacts, files, and automation workflows, subject to the agreements necessary for Fixvil to operate the service.</p>

              <h2 className={elegant.className} id="changes">26. Changes to this Privacy Policy</h2>
              <p>We may update this Privacy Policy periodically. The "Last Updated" date indicates the latest revision. Material changes may receive additional notice where appropriate. We encourage you to review this policy regularly.</p>

              <h2 className={elegant.className} id="contact">27. Contact Us & Grievances</h2>
              <p>If you have a privacy request, grievance, or question, please contact us:</p>
              
              <div className="bg-white p-8 rounded-2xl border border-gray-200 mt-8 shadow-sm">
                <div className="grid gap-8 md:grid-cols-2 text-sm">
                  <div>
                    <h4 className="text-gray-900 font-bold text-base mb-4 flex items-center gap-2">
                      <svg className="w-5 h-5 text-[#00a884]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                      Privacy Team
                    </h4>
                    <address className="not-italic space-y-1 text-gray-600">
                      <p className="font-bold text-gray-800">[LEGAL ENTITY NAME]</p>
                      <p>[REGISTERED OFFICE ADDRESS]</p>
                      <p>[COUNTRY/JURISDICTION]</p>
                    </address>
                  </div>
                  <div className="space-y-4">
                    <h4 className="text-gray-900 font-bold text-base mb-4 flex items-center gap-2">
                      <svg className="w-5 h-5 text-[#00a884]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                      Contact Information
                    </h4>
                    <div className="space-y-3">
                      <div>
                        <span className="block text-gray-500 text-xs uppercase tracking-wider font-semibold mb-1">Privacy Email</span>
                        <a href="mailto:[PRIVACY EMAIL]" className="text-[#00a884] font-medium hover:text-[#008069] transition-colors">[PRIVACY EMAIL]</a>
                      </div>
                      <div>
                        <span className="block text-gray-500 text-xs uppercase tracking-wider font-semibold mb-1">Grievance Officer</span>
                        <a href="mailto:[GRIEVANCE OFFICER EMAIL]" className="text-[#00a884] font-medium hover:text-[#008069] transition-colors">[GRIEVANCE OFFICER EMAIL]</a>
                      </div>
                      <div>
                        <span className="block text-gray-500 text-xs uppercase tracking-wider font-semibold mb-1">DPO (if applicable)</span>
                        <a href="mailto:[DATA PROTECTION OFFICER EMAIL]" className="text-[#00a884] font-medium hover:text-[#008069] transition-colors">[DATA PROTECTION OFFICER EMAIL]</a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
        
        {/* LEGAL CENTER FOOTER */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24">
          <div className="border-t border-gray-200 pt-16 pb-8">
            <h3 className="text-gray-900 font-bold text-lg mb-8 text-center">Fixvil Legal Center</h3>
            <div className="flex flex-wrap justify-center gap-3 md:gap-4 text-sm font-semibold">
              <Link href="/privacy-policy" className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-900 rounded-full transition-colors border border-transparent hover:border-gray-300">Privacy Policy</Link>
              <Link href="/terms-and-conditions" className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-900 rounded-full transition-colors border border-transparent hover:border-gray-300">Terms of Service</Link>
              <Link href="/cookie-policy" className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-900 rounded-full transition-colors border border-transparent hover:border-gray-300">Cookie Policy</Link>
              <Link href="/refund-policy" className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-900 rounded-full transition-colors border border-transparent hover:border-gray-300">Refund Policy</Link>
              <Link href="/data-processing-addendum" className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-900 rounded-full transition-colors border border-transparent hover:border-gray-300">Data Processing Addendum</Link>
              <Link href="/subprocessors" className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-900 rounded-full transition-colors border border-transparent hover:border-gray-300">Subprocessors</Link>
            </div>
            <p className="text-center text-gray-500 text-xs mt-12 max-w-2xl mx-auto leading-relaxed">
              This Privacy Policy requires review by qualified legal counsel before being relied upon as the company's final legal policy. Fixvil does not claim legal certification without verified evidence.
            </p>
          </div>
        </div>

      </main>

      <Footer />
    </div>
  );
}
