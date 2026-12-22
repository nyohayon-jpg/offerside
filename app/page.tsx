"use client";

import LoginForm from "@/components/LoginForm";
import { Card, CardContent } from "@/components/ui/card";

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
    text: "Four years, in dollars and in your currency, compared with your family's budget.",
  },
];

export default function Home() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-balance text-3xl font-bold sm:text-4xl">
          What will that soccer scholarship really cost your family?
        </h1>
        <p className="mt-3 text-muted-foreground">
          Offerside helps players outside the United States understand an American college
          offer before they say yes.
        </p>
      </div>
      <ol className="grid gap-4 sm:grid-cols-3">
        {steps.map((step, i) => (
          <li key={step.title} className="border-t-2 border-green-900 pt-3">
            <p className="font-semibold">
              {i + 1}. {step.title}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{step.text}</p>
          </li>
        ))}
      </ol>
      <Card>
        <CardContent className="p-6">
          <LoginForm />
        </CardContent>
      </Card>
    </div>
  );
}
