import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function CoachQuestions({ questions }: { questions: string[] }) {
  const [message, setMessage] = useState("");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(questions.map((q) => `- ${q}`).join("\n"));
      setMessage("Copied. Paste them into your email.");
    } catch {
      setMessage("Your browser didn't allow copying. Select the text instead.");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Questions for the coach</CardTitle>
        <p className="text-sm text-muted-foreground">
          In English, so you can send them. We never contact the coach.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {questions.map((question) => (
            <li key={question}>{question}</li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm" onClick={copy}>
            Copy questions
          </Button>
          <span role="status" className="text-sm text-muted-foreground">
            {message}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
