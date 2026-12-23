// Public page: Google asks for a privacy policy before other people can sign in.
import { Page } from "@/components/Page";

export const metadata = { title: "Privacy at Offerside" };

const sections = [
  {
    title: "What we store",
    items: [
      "Your account: your email address, and your name and picture address if you sign in with Google.",
      "Your player profile: men's or women's team, position, soccer, study and English levels, yearly budget, currency and language.",
      "The offers you add: the file, the amounts, and the explanation the AI wrote.",
      "Your plan, and how many offers and chat questions the AI answered for you this month.",
      "We don't save your chat. It disappears when you reload the page.",
    ],
  },
  {
    title: "Who else receives it",
    items: [
      "Supabase keeps our accounts, database and files. Vercel hosts the website.",
      "OpenAI receives the offer file you upload, and your language, so that its AI can read the offer and explain it. If you type the numbers in yourself, the numbers stay with us until you use the chat.",
      "OpenAI also receives your chat questions, together with your offers' details and your player profile's budget, currency and language, so that it can answer.",
      "Stripe receives your email address if you choose Premium. Payments are in test mode, so no real money is taken. Never enter a real card.",
      "From Google we use only your name, email address and picture, to sign you in.",
      "Your browser asks Frankfurter for the exchange rates of the European Central Bank. Our server asks the US government's College Scorecard for the colleges you search. Neither receives your name or your offers.",
      "We don't sell your information and we show no ads.",
    ],
  },
  {
    title: "Who can see it",
    items: [
      "Other users can't see your profile, offers or files.",
      "The student team that runs Offerside can reach stored data when it maintains the app.",
    ],
  },
  {
    title: "How to delete it",
    items: [
      "To delete an offer and its file, open the offer and choose to delete it.",
      "To delete your whole account, write to the support email that Google shows when you select the app's name on its sign-in screen.",
    ],
  },
];

export default function Privacy() {
  return (
    <Page>
      <div className="max-w-prose space-y-6">
        <div>
          <h1 className="display text-3xl sm:text-4xl">Privacy</h1>
          <p className="mt-2 text-muted-foreground">
            Offerside is a class project that explains American college soccer offers. This
            page was last changed on December 23, 2026.
          </p>
        </div>
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="text-xl font-semibold">{section.title}</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
        <p>
          Before you upload an offer, you can cover names and addresses. The app only needs
          the amounts and the conditions.
        </p>
      </div>
    </Page>
  );
}
