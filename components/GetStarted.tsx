import { PhoneFrame } from "./Frames";
import Reveal from "./Reveal";
import Screen from "./Screen";
import SectionHeading from "./SectionHeading";

// Moving in, in the order a new teacher actually does it. Numbered because
// it is a sequence. Keep each step true to the app: invitations go by email,
// and students without one get a link or QR code from the teacher.
const STEPS = [
  {
    title: "Paste your student list",
    body: "Copy names with an email or phone number, and instruments if you like, straight from a spreadsheet. MusiOS checks every line before anything is added.",
  },
  {
    title: "Your students get an invitation",
    body: "Each one gets an email to join the app, and the sign-up page tells them it's you inviting them. For anyone without an email, send their invite link by text or show them a QR code.",
  },
  {
    title: "Follow the checklist",
    body: "Your Home screen shows the next step, from teaching hours and lesson times to practice and your studio policy, with a button to do it.",
  },
];

const SHOTS = [
  { caption: "Paste your list", name: "add-several", label: "Teacher · Add several students", alt: "Five students pasted from a spreadsheet into MusiOS, each checked and ready to add" },
  { caption: "See what's next", name: "setup-checklist", label: "Teacher · Home, setup checklist", alt: "The setup checklist on a new teacher's Home screen, with all seven steps" },
];

const GetStarted = () => (
  <section id="get-started" className="bg-white py-24 sm:py-28">
    <div className="mx-auto max-w-6xl px-5">
      <Reveal>
        <SectionHeading eyebrow="Getting started" title="Bring your studio over in minutes">
          No retyping your students one by one, and no guessing what to set up next.
        </SectionHeading>
      </Reveal>

      <div className="mt-16 grid items-center gap-12 md:grid-cols-2 md:gap-16">
        <Reveal>
          <ol className="space-y-8">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-5">
                <span
                  aria-hidden
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-lg font-bold text-white tabular-nums"
                >
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-xl font-bold text-ink">{s.title}</h3>
                  <p className="mt-2 text-lg text-slate-600 [text-wrap:pretty]">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal>
          <div className="flex flex-col items-center rounded-[2rem] bg-gradient-to-br from-brand-soft to-indigo-50 px-6 py-12">
            <div className="grid w-full max-w-[470px] justify-items-center gap-10 sm:grid-cols-2 sm:gap-5 md:grid-cols-1 md:gap-10 lg:grid-cols-2 lg:gap-4">
              {SHOTS.map(({ caption, ...shot }) => (
                <div key={caption}>
                  <PhoneFrame className="w-[230px] sm:w-[220px] md:w-[240px] lg:w-[190px] xl:w-[215px]">
                    <Screen {...shot} sizes="240px" />
                  </PhoneFrame>
                  <p className="mt-4 text-center text-sm font-semibold text-ink">{caption}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  </section>
);

export default GetStarted;
