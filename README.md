# 🚀 Modern SaaS Landing Page

This is a modern SaaS landing page built using Tailwind CSS, TypeScript, Next.js, and Framer Motion. The project is designed to be highly responsive and interactive, providing a sleek and professional look for SaaS applications.

## 🌐 Demo

Check out the live demo of the project [here](https://landing-page-rho-hazel.vercel.app/).

## ✨ Features

- **Responsive Design**: Optimized for mobile, tablet, and desktop views.
- **TypeScript**: Type-safe codebase for better development experience.
- **Next.js**: Server-side rendering for fast performance and SEO benefits.
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development.
- **Framer Motion**: Smooth and customizable animations and transitions.

## 📦 Installation

To get started with the project, follow these steps:

1. **Clone the repository:**

   ```sh
   git clone https://github.com/tanishkadeep/landing-page.git
   cd modern-saas-landing-page
   ```

2. **Install dependencies:**

   ```sh
   npm install
   ```

3. **Run the development server:**

   ```sh
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.



---

📬 If you have any questions or feedback, feel free to contact me at tanishkadeep09@gmail.com

---

## Languages

The site is in English (`musios.io/...`) plus Danish, German, Spanish, French and Brazilian Portuguese (`musios.io/da/...`, `/de/`, `/es/`, `/fr/`, `/pt/`), with [next-intl](https://next-intl.dev).

- Every word on the translated pages is in `messages/<locale>.json` (ICU messages: `{count, plural, …}`, `{x, select, …}`, `<b>…</b>` tags). Components read them with `useTranslations("Section")` or `getTranslations`. Run `npm run i18n:check` after changing them: it checks syntax and that every language has English's keys and placeholders.
- The languages and the English-only pages are listed in `i18n/routing.ts`. The blog and the legal pages (privacy, terms, dpa) are English only: under another language they 404, and the footer links to the English ones with a note that the English legal text applies.
- Visitors are never redirected by browser language. `components/LanguageSuggestion.tsx` shows a small bar in their language instead, and the footer links to every language.
- Each page sets `alternates` (hreflang) through `lib/seo.ts`, and `app/sitemap.ts` lists every language.
- Screenshots: `components/Screen.tsx` uses `public/assets/landing/<name>.<locale>.<ext>` when there is one (e.g. `hero-today.de.png`), else the English capture.
- The beta start (`lib/beta.ts`) is a date, shown as a month and year in each language.
- Waitlist sign-ups now send `language` with the email, for the sheet's script to keep if it has a column for it.
