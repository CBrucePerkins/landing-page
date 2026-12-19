"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { BETA_START } from "@/lib/beta";
import { track } from "@/lib/track";
import type { SignupSource } from "./WaitlistContext";

interface Props {
  isOpen: boolean;
  source: SignupSource;
  onClose: () => void;
}

// Ranges rather than an exact number: quick to answer, and enough to see who
// has the 10 or more students the beta is looking for. The values are what
// the sheet stores, in English whatever the page's language; the labels are
// in messages/<locale>.json under WaitlistModal.ranges.
const STUDENT_RANGES = [
  { value: "Fewer than 5", key: "under5" },
  { value: "5 to 9", key: "5to9" },
  { value: "10 to 19", key: "10to19" },
  { value: "20 to 39", key: "20to39" },
  { value: "40 or more", key: "40plus" },
];

export default function WaitlistModal({ isOpen, source, onClose }: Props) {
  const t = useTranslations("WaitlistModal");
  const locale = useLocale();
  const [email, setEmail] = useState("");
  const [students, setStudents] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const GOOGLE_SHEETS_ENDPOINT =
  "https://script.google.com/macros/s/AKfycbwn3eD0aBLxg2T1OJK4MC5ejZnsYTEwTdcaA7_tJUOcbSLuEWaeJNa1rBM55jAUTzs2/exec";

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);

  try {
    const res = await fetch(GOOGLE_SHEETS_ENDPOINT, {
      method: "POST",
      body: JSON.stringify({
        email,
        students,
        source: "landing-page",
        // Which page and button the sign-up started from. The sheet only
        // keeps it if its script has a column for it.
        from: `${source.page} ${source.button}`,
        // The page's language, so beta emails can be written in it.
        language: locale,
      }),
    });

    // The sheet's script answers 200 even when it refuses a sign-up, with
    // the reason in the body.
    const result = await res.json().catch(() => null);
    if (!res.ok || result?.status === "error") {
      throw new Error(result?.message || "Failed to submit");
    }

    track("beta-signup", { ...source, students, language: locale });
    setSubmitted(true);
    setEmail("");
    setStudents("");
  } catch (err) {
    console.error(err);
    alert(t("failed"));
  } finally {
    setLoading(false);
  }
};

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={{ scale: 0.95, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 20, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="
              w-[90%] max-w-lg
              rounded-2xl
              bg-white/80 backdrop-blur-xl
              border border-white/30
              shadow-2xl
              max-h-[calc(100dvh-2rem)] overflow-y-auto
              p-6 sm:p-8
              relative
            "
          >
            {/* Close */}
            <button
              type="button"
              onClick={onClose}
              aria-label={t("close")}
              className="absolute top-4 right-4 text-gray-600 hover:text-black text-xl"
            >
              ×
            </button>

            {!submitted ? (
              <>
                {/* Header */}
                <h2 className="text-2xl sm:text-3xl font-bold text-center bg-gradient-to-b from-black to-[#002499] bg-clip-text text-transparent">
                  {t("title")}
                </h2>

                {/* Copy */}
                <p className="mt-3 sm:mt-4 text-center text-gray-700 sm:text-lg">
                  {t.rich("intro", { start: BETA_START, b: (chunks) => <strong>{chunks}</strong> })}
                </p>

                <p className="mt-3 text-center text-gray-700">
                  {t("next")}
                </p>

                {/* Form */}
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <input
                    type="email"
                    required
                    placeholder={t("emailPlaceholder")}
                    aria-label={t("emailLabel")}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="
                      w-full
                      rounded-lg
                      border border-gray-300
                      px-4 py-3
                      text-lg
                      focus:outline-none focus:ring-2 focus:ring-[#002499]
                    "
                  />

                  <div>
                    <label htmlFor="beta-students" className="block mb-1.5 font-medium text-gray-700">
                      {t("students")}
                    </label>
                    <select
                      id="beta-students"
                      required
                      value={students}
                      onChange={(e) => setStudents(e.target.value)}
                      className={`
                        w-full
                        rounded-lg
                        border border-gray-300
                        bg-white
                        px-4 py-3
                        text-lg
                        focus:outline-none focus:ring-2 focus:ring-[#002499]
                        ${students ? "text-black" : "text-gray-500"}
                      `}
                    >
                      <option value="" disabled>{t("choose")}</option>
                      {STUDENT_RANGES.map((r) => (
                        <option key={r.value} value={r.value}>{t(`ranges.${r.key}`)}</option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="
                      w-full
                      rounded-lg
                      bg-[#002499]
                      text-white
                      py-3
                      text-lg
                      font-medium
                      hover:opacity-90
                      transition
                      disabled:opacity-50
                    "
                  >
                    {loading ? t("submitting") : t("submit")}
                  </button>

                  <p className="text-center text-sm text-gray-500">
                    {t.rich("privacy", {
                      link: (chunks) => (
                        // English only, and English addresses have no prefix.
                        <a href="/privacy" hrefLang={locale === "en" ? undefined : "en"} className="underline hover:text-gray-700">
                          {chunks}
                        </a>
                      ),
                    })}
                  </p>
                </form>
              </>
            ) : (
              /* Success */
              <div className="text-center py-10">
                <h3 className="text-2xl font-bold mb-3">
                  {t("doneTitle")}
                </h3>
                <p className="text-gray-700 text-lg">
                  {t("done", { start: BETA_START })}
                </p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}