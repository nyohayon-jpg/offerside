import Link from "next/link";

const Footer = () => (
  <footer className="border-t pb-24 pt-6 text-center text-xs text-muted-foreground">
    <div className="mx-auto max-w-5xl space-y-1 px-4">
      <p>
        Offerside gives information, not legal, visa or financial advice. Always
        confirm the details with the college.
      </p>
      <p>
        A class project based on{" "}
        <a href="https://github.com/pixegami/task-app" className="underline">
          Task App by Pixegami
        </a>{" "}
        (CC BY-NC 4.0). Payments are in test mode.
      </p>
      <p>
        <Link href="/privacy" className="underline">
          Privacy
        </Link>
      </p>
    </div>
  </footer>
);

export default Footer;
