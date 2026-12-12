"use client";

import { useState } from "react";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import { FaChevronDown } from "react-icons/fa";
import { BETA_START } from "@/lib/beta";

// Answers describe the app as it is today. Also used on /support.
const faqs = [
  {
    question: "What is MusiOS?",
    answer:
      "MusiOS is an app for music teachers that brings scheduling, practice tracking, messaging and payments into one place, on your phone and on the web. Your students sign in to the same app to see what to practice, open the files you share and pay you.",
  },
  {
    question: "When can I start using it?",
    answer:
      `Closed beta testing begins in ${BETA_START}. Sign up for the closed beta and we'll email you with the next steps before it starts.`,
  },
  {
    question: "How do I get my students into MusiOS?",
    answer:
      "Paste them in. Copy each student's name with an email or phone number, and their instrument if you like, straight from a spreadsheet, or use a CSV file. MusiOS checks every line, adds them all at once and emails each student an invitation to the app. For anyone without an email, you get their invite link to send by text, or a QR code to scan in person. After that, a checklist on your Home screen walks you through teaching hours, lesson times, practice and the rest.",
  },
  {
    question: "How much does it cost?",
    answer:
      "You can try MusiOS for free with up to 5 students, with no time limit and no card needed. When you're ready for more, a single Standard plan includes everything. We'll announce its price at launch.",
  },
  {
    question: "Is there a mobile app?",
    answer:
      "Yes. MusiOS works on iPhone, Android and in any web browser, for teachers and students alike. It arrives in the App Store and Google Play at launch.",
  },
  {
    question: "How do students pay me?",
    answer:
      "You connect your own Stripe account once. After that you send a payment request, your student pays by card from the app or an emailed link, and Stripe pays out to your bank. You can also mark a payment as paid when someone pays in cash or by bank transfer.",
  },
  {
    question: "Can students book lessons themselves?",
    answer:
      "They can ask, and you decide. Set the hours you teach, and students or their parents can ask for an extra lesson, a new weekly time or a make-up in any of your free times, at a length you allow. They only see free times, never anyone else's lessons, and nothing is booked until you approve. Make-ups follow your rules: how much notice a cancellation needs, how many per term, and that they're used within the term.",
  },
  {
    question: "Can students agree to my studio policy?",
    answer:
      "Yes, on the Standard plan. Write your policy in MusiOS, starting from a template that covers lessons, payment, cancellations and make-ups, and publish it. Students, or their parents, read and accept it before they carry on in the app, or from an emailed link without signing in. You see who has accepted which version and when, can export that record, and both of you get a copy by email. When you change something important, you can ask everyone to accept again.",
  },
  {
    question: "Can I text my students?",
    answer:
      "Yes. Messages go out in the app and by email, and in the phone app you can also text students from your own number. MusiOS opens your Messages app for one student after another with the text ready, so nobody sees anyone else's number.",
  },
  {
    question: "Is my students' data safe?",
    answer:
      "MusiOS is built by a Europe-based company with GDPR as the baseline. You stay in control of the student information you enter, as described in our Privacy Policy.",
  },
];

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  return (
    <MotionConfig reducedMotion="user">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-3">
        {faqs.map((faq, i) => {
          const isOpen = openIndex === i;
          const panelId = `faq-panel-${i}`;
          return (
            <div key={faq.question} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <h3>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                >
                  <span className="text-lg font-semibold text-ink">{faq.question}</span>
                  <FaChevronDown
                    aria-hidden
                    className={`shrink-0 text-slate-400 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={panelId}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <p className="px-6 pb-5 leading-relaxed text-slate-600">{faq.answer}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </MotionConfig>
  );
};

export default FAQ;
