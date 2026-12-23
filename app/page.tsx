"use client";

import Link from "next/link";
import LoginForm from "@/components/LoginForm";
import { OfferDemo } from "@/components/OfferDemo";
import { Button } from "@/components/ui/button";

const questions = [
  { ask: "60% of what?", why: "Tuition only, or housing and meals too?" },
  { ask: "For how long?", why: "One year, or all four?" },
  { ask: "What is missing?", why: "Flights, insurance, books and visa fees." },
  { ask: "What if you get injured?", why: "Ask what happens to the money." },
];

const steps = [
  {
    title: "Upload the offer",
    text: "A PDF, a photo or a screenshot of the coach's message.",
  },
  {
    title: "Check the numbers",
    text: "AI finds the amounts and explains the offer in your language. You confirm each number.",
  },
  {
    title: "See the true cost",
    text: "Four years, in dollars and in your currency, against your family's budget.",
  },
];

const plans = [
  {
    name: "Free",
    price: "$0",
    items: [
      "1 offer read by AI each month",
      "College shortlist and live college search",
      "Type in more offers by hand",
    ],
  },
  {
    name: "Premium",
    price: "$15",
    items: [
      "30 offers read by AI each month",
      "Everything in Free",
      "Cancel any time",
    ],
  },
];

// White lines of a soccer pitch, drawn behind the first screen.
function PitchLines() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full stroke-white/10"
      fill="none"
      strokeWidth="3"
    >
      <path d="M600 -10V810M-10 40H1210M-10 760H1210" />
      <circle cx="600" cy="400" r="170" />
      <path d="M-10 170H210V630H-10M210 310a120 120 0 0 1 0 180M1210 170H990V630H1210M990 310a120 120 0 0 0 0 180" />
    </svg>
  );
}

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden bg-pitch-900 text-white">
        <PitchLines />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 lg:grid-cols-[1fr_1.05fr] lg:py-20">
          <div>
            <h1 className="display text-balance text-4xl sm:text-5xl xl:text-6xl">
              What will that soccer scholarship really cost?
            </h1>
            <p className="mt-5 max-w-md text-lg text-white/85">
              Offerside helps families outside the United States understand an American
              college offer before they say yes.
            </p>
            <Button
              asChild
              size="lg"
              className="mt-8 bg-yellowcard text-pitch-950 hover:bg-yellowcard/90"
            >
              <Link href="#sign-in">Check your offer</Link>
            </Button>
          </div>
          <OfferDemo />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
        <h2 className="display max-w-2xl text-balance text-3xl sm:text-4xl">
          &ldquo;I can get you 60%&rdquo; is not a price
        </h2>
        <dl className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {questions.map((q) => (
            <div key={q.ask} className="flex gap-4">
              {/* A yellow card: ask before you sign. */}
              <span
                aria-hidden
                className="mt-1 h-8 w-6 shrink-0 rotate-6 rounded bg-yellowcard"
              />
              <div>
                <dt className="text-xl font-bold">{q.ask}</dt>
                <dd className="mt-1 text-muted-foreground">{q.why}</dd>
              </div>
            </div>
          ))}
        </dl>
      </section>

      <section className="bg-pitch-50">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
          <h2 className="display text-3xl sm:text-4xl">Three steps to a real number</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.title}>
                <p className="display text-6xl text-pitch-300">{i + 1}</p>
                <p className="mt-3 text-xl font-bold">{step.title}</p>
                <p className="mt-1 text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="display text-3xl sm:text-4xl">One flat price</h2>
            <p className="mt-3 max-w-md text-muted-foreground">
              We never take a share of a scholarship. This is a class project in test mode,
              so nobody is charged.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {plans.map((plan) => (
                <div key={plan.name} className="rounded-2xl border bg-white p-6">
                  <p className="font-bold">{plan.name}</p>
                  <p className="mt-2">
                    <span className="display text-4xl">{plan.price}</span>{" "}
                    <span className="text-sm text-muted-foreground">a month</span>
                  </p>
                  <ul className="mt-5 space-y-2 text-sm">
                    {plan.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <div id="sign-in" className="scroll-mt-24 rounded-2xl border bg-white p-6 sm:p-8">
            <LoginForm />
          </div>
        </div>
      </section>
    </>
  );
}
