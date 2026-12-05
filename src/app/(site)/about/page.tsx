import type { Metadata } from "next";
import { MAINTAINER } from "@/lib/site";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="wrap py-12">
      <p className="kicker">About</p>
      <h1 className="mt-3">A light line through the transcript</h1>
      <div className="prose">
        <p>
          Linelight Minutes is a desk for people who already have a transcript and want it filed by speaker. The
          name comes from the lilac line under each original sentence: the glossary wording, nothing more.
        </p>
        <p>
          The seeded Northwharf lighting review, and the people Leila Okonkwo, Marco Voss, and Hana Iqbal, are
          demonstration records so the desk is readable on first sign-in. They are not the maintainer of this
          software.
        </p>
        <h2>Maintainer</h2>
        <p>
          {MAINTAINER.name} keeps this project. Write to{" "}
          <a href={`mailto:${MAINTAINER.email}`}>{MAINTAINER.email}</a> or visit{" "}
          <a href={MAINTAINER.github}>{MAINTAINER.github}</a>.
        </p>
        <p>
          The product refuses one shortcut on purpose: it will not scan the paste for action lines or to-do lists.
          If a sentence matters, it matters because someone said it, and the section is named for that sentence.
        </p>
      </div>
    </div>
  );
}
