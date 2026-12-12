import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowUpRight,
  Mail,
  MapPin,
  Phone,
  Send,
  CheckCircle,
} from "lucide-react";
import { personal } from "../data/personal";
import { SectionTitle, Socials } from "./Shared";
type Turnstile = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
  reset: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}
const api = import.meta.env.VITE_CONTACT_API_URL;
const sitekey = import.meta.env.VITE_TURNSTILE_SITE_KEY;
export default function Contact() {
  const widget = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | undefined>(undefined);
  const busy = useRef(false);
  const [token, setToken] = useState("");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [error, setError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  useEffect(() => {
    if (!sitekey || !api) return;
    let cancelled = false;
    const render = () => {
      if (!cancelled && widget.current && window.turnstile)
        widgetId.current = window.turnstile.render(widget.current, {
          sitekey,
          action: "contact",
          theme: "auto",
          callback: (t: string) => setToken(t),
          "expired-callback": () => setToken(""),
          "error-callback": () => {
            setToken("");
            setError(
              "Verification could not load. Retry or email me directly.",
            );
          },
        });
    };
    let script = document.querySelector<HTMLScriptElement>(
      "script[data-turnstile]",
    );
    if (window.turnstile) render();
    else {
      if (!script) {
        script = document.createElement("script");
        script.src =
          "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.dataset.turnstile = "true";
        document.head.appendChild(script);
      }
      script.addEventListener("load", render);
    }
    return () => {
      cancelled = true;
      script?.removeEventListener("load", render);
      if (widgetId.current) window.turnstile?.remove(widgetId.current);
    };
  }, []);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy.current) return;
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<
      string,
      string
    >;
    const next: Record<string, string> = {};
    for (const [key, max] of [
      ["name", 100],
      ["email", 254],
      ["subject", 150],
      ["message", 5000],
    ] as const) {
      if (!data[key]?.trim()) next[key] = "This field is required.";
      else if (data[key].trim().length > max)
        next[key] = `Use ${max} characters or fewer.`;
    }
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim()))
      next.email = "Enter a valid email address.";
    setErrors(next);
    if (Object.keys(next).length) {
      form
        .querySelector<HTMLInputElement>(`[name="${Object.keys(next)[0]}"]`)
        ?.focus();
      return;
    }
    if (!token) {
      setError("Please complete verification.");
      return;
    }
    busy.current = true;
    setStatus("loading");
    setError("");
    try {
      const response = await fetch(api, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, token }),
        signal: AbortSignal.timeout(15000),
      });
      const result = (await response.json()) as { ok: boolean; error?: string };
      if (!response.ok || !result.ok)
        throw new Error(
          result.error ||
            "Your message could not be saved. Please retry or email me directly.",
        );
      setStatus("success");
      form.reset();
    } catch (err) {
      setStatus("error");
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect. Please email me directly.",
      );
    } finally {
      busy.current = false;
      setToken("");
      if (widgetId.current) window.turnstile?.reset(widgetId.current);
    }
  }
  return (
    <section id="contact" className="section container">
      <SectionTitle
        number="07"
        kicker="HAVE SOMETHING IN MIND?"
        title="Let's connect."
      />
      <div className="contact-layout">
        <div>
          <h3>
            Great things start with
            <br />
            <span className="gradient-text">a conversation.</span>
          </h3>
          <p>
            I'm interested in web development and IT-related career
            opportunities. Whether you have a project in mind or would like to
            discuss a professional opportunity, feel free to get in touch.
          </p>
          <div className="contact-info">
            <a href={`mailto:${personal.email}`}>
              <Mail />
              <span>
                <small>Email me</small>
                {personal.email}
              </span>
              <ArrowUpRight size={17} />
            </a>
            <a href="tel:+94743771254">
              <Phone />
              <span>
                <small>Give me a call</small>
                {personal.phone}
              </span>
            </a>
            <div>
              <MapPin />
              <span>
                <small>Based in</small>
                {personal.location}
              </span>
            </div>
          </div>
          <Socials />
        </div>
        <form className="contact-form panel" onSubmit={submit} noValidate>
          <h3>
            Send a message <Send size={19} />
          </h3>
          <div className="form-row">
            {(["name", "email"] as const).map((name) => (
              <div className="field" key={name}>
                <label htmlFor={name}>
                  {name === "name" ? "Full name" : "Email address"}
                </label>
                <input
                  id={name}
                  name={name}
                  type={name === "email" ? "email" : "text"}
                  autoComplete={name === "email" ? "email" : "name"}
                  maxLength={name === "email" ? 254 : 100}
                  required
                  placeholder={
                    name === "name" ? "Your name" : "you@example.com"
                  }
                  aria-invalid={!!errors[name]}
                  aria-describedby={errors[name] ? name + "-error" : undefined}
                />
                {errors[name] && (
                  <span className="field-error" id={name + "-error"}>
                    {errors[name]}
                  </span>
                )}
              </div>
            ))}
          </div>
          {(["subject", "message"] as const).map((name) => (
            <div className="field" key={name}>
              <label htmlFor={name}>
                {name === "subject" ? "Subject" : "Message"}
              </label>
              {name === "message" ? (
                <textarea
                  id={name}
                  name={name}
                  rows={5}
                  maxLength={5000}
                  required
                  placeholder="Tell me a little about your idea?"
                  aria-invalid={!!errors[name]}
                  aria-describedby={errors[name] ? name + "-error" : undefined}
                />
              ) : (
                <input
                  id={name}
                  name={name}
                  maxLength={150}
                  required
                  placeholder="What's it about?"
                  aria-invalid={!!errors[name]}
                  aria-describedby={errors[name] ? name + "-error" : undefined}
                />
              )}
              {errors[name] && (
                <span className="field-error" id={name + "-error"}>
                  {errors[name]}
                </span>
              )}
            </div>
          ))}
          <div className="honeypot" aria-hidden="true">
            <label>
              Leave this empty
              <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <div ref={widget} />
          {!api || !sitekey ? (
            <p className="form-note">
              The contact form is being connected. You can reach me directly by{" "}
              <a href={`mailto:${personal.email}`}>email</a>.
            </p>
          ) : null}
          <button
            className="button primary"
            disabled={!api || !sitekey || status === "loading" || !token}
            type="submit"
          >
            {status === "loading" ? "Sending…" : "Send Message"}
            <ArrowUpRight size={17} />
          </button>
          <div aria-live="polite">
            {status === "success" && (
              <p className="success">
                <CheckCircle size={18} />
                Your message has been saved. Thank you for getting in touch!
              </p>
            )}
            {error && (
              <p className="field-error" role="alert">
                {error}{" "}
                <a href={`mailto:${personal.email}`}>Email me directly</a>.
              </p>
            )}
          </div>
          <small className="form-note">
            Your message is used only to respond to your inquiry.
          </small>
        </form>
      </div>
    </section>
  );
}
