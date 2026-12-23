"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { INTERIM_CONTACT_FORM_URL, PUBLIC_EMAIL } from "@/lib/contact/channels";

type FormStatus =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success" }
  | { kind: "error"; message: string };

type ApiEnvelope = {
  success: boolean;
  data: { sent: true } | null;
  error: string | null;
};

const fieldClass =
  "mt-1.5 w-full rounded-[var(--radius-button)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sakura";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState("");
  const [status, setStatus] = useState<FormStatus>({ kind: "idle" });

  const pending = useRef(false);
  const submission = useRef<{ body: string; id: string } | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    try {
      const fields = JSON.stringify({ name, email, message, company });
      if (submission.current?.body !== fields) {
        submission.current = { body: fields, id: crypto.randomUUID() };
      }
      setStatus({ kind: "submitting" });

      pending.current = true;
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(20_000),
        body: JSON.stringify({ name, email, message, company, submissionId: submission.current.id }),
      });

      const body = (await response.json()) as ApiEnvelope;

      if (!response.ok || !body.success) {
        setStatus({
          kind: "error",
          message: response.status >= 500
            ? "We couldn’t confirm delivery. Try again or use one of the links above."
            : body.error ?? "Something went wrong. Please try again or email us directly.",
        });
        return;
      }

      submission.current = null;
      setName("");
      setEmail("");
      setMessage("");
      setCompany("");
      setStatus({ kind: "success" });
    } catch {
      setStatus({
        kind: "error",
        message:
          "Something went wrong. Please try again or email us directly.",
      });
    } finally {
      pending.current = false;
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="relative max-w-[560px] space-y-5"
      method="post"
      aria-describedby="contact-form-status"
    >
      <div>
        <h2 className="font-display text-2xl font-bold text-[var(--text-primary)] md:text-3xl">
          Send a <span className="hand">message</span>
        </h2>
        <p className="mt-3 text-sm text-[var(--text-secondary)] md:text-base">
          Tell us who it’s for, what you’d like us to make and any deadlines you have. You can also{" "}
          <a className="underline underline-offset-4" href={`mailto:${PUBLIC_EMAIL}`}>email us</a>{" "}
          or use our{" "}
          <a className="underline underline-offset-4" href={INTERIM_CONTACT_FORM_URL}>Google Form</a>.
        </p>
      </div>

      <div>
        <label
          htmlFor="contact-name"
          className="block text-sm font-medium text-[var(--text-primary)]"
        >
          Name
        </label>
        <input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          maxLength={120}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={fieldClass}
          disabled={status.kind === "submitting"}
        />
      </div>

      <div>
        <label
          htmlFor="contact-email"
          className="block text-sm font-medium text-[var(--text-primary)]"
        >
          Email
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={fieldClass}
          disabled={status.kind === "submitting"}
        />
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="block text-sm font-medium text-[var(--text-primary)]"
        >
          Message
        </label>
        <p id="message-hint" className="text-sm text-[var(--text-muted)]">At least 10 characters.</p>
        <textarea
          id="contact-message"
          aria-describedby="message-hint"
          name="message"
          required
          minLength={10}
          maxLength={5000}
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={fieldClass}
          disabled={status.kind === "submitting"}
        />
      </div>

      {/* Honeypot — visually hidden from humans */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
      >
        <label htmlFor="contact-company">Company</label>
        <input
          id="contact-company"
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
        />
      </div>

      <p className="text-sm text-[var(--text-secondary)]">
        We use your name, email, and message to respond to your inquiry. <Link href="/privacy" className="underline">How your contact information is handled</Link>.
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" variant="primary" disabled={status.kind === "submitting"}>
          {status.kind === "submitting" ? "Sending…" : "Send message"}
        </Button>
      </div>

      <p
        id="contact-form-status"
        role="status"
        aria-live="polite"
        className="text-sm text-[var(--text-secondary)]"
      >
        {status.kind === "success"
          ? "Thanks, your message is on its way. We will reply soon."
          : null}
        {status.kind === "error" ? status.message : null}
      </p>
    </form>
  );
}
