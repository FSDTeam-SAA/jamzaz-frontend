"use client";

import { FormEvent, ReactNode, useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";

import { useSendContactMessage } from "@/hooks/useContact";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/api";
import type { ContactInput } from "@/services/contact.service";
import Image from "next/image";
import { motion } from "framer-motion";

// Path from your provided code
import contactImage from "../../../../public/assets/pablic_assetes/contact/contact.png";

const EMPTY: ContactInput = { firstName: "", lastName: "", email: "", phone: "", message: "" };

function inputClass(error?: string) {
  return `w-full rounded-xl border bg-[#1A1A1A] px-5 py-3.5 text-white placeholder:text-gray-500 transition-all focus:outline-none ${
    error ? "border-red-500/60 focus:border-red-400" : "border-white/10 focus:border-[#00D1FF]/60"
  }`;
}

function Field({ id, label, optional, error, children }: { id: string; label: string; optional?: boolean; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-gray-300">
        {label} {optional ? <span className="text-gray-500">(optional)</span> : <span className="text-[#00E5FF]">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-sm text-red-400">{error}</p>}
    </div>
  );
}

function validate(form: ContactInput) {
  const errors: Record<string, string> = {};
  if (!form.firstName.trim()) errors.firstName = "First name is required";
  if (!form.lastName.trim()) errors.lastName = "Last name is required";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = "Enter a valid email address";
  if (form.message.trim().length < 10) errors.message = "Please write at least 10 characters";
  return errors;
}

export default function ContactSection() {
  const send = useSendContactMessage();
  const [form, setForm] = useState<ContactInput>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<string | null>(null);

  const set = (key: keyof ContactInput) => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (errors[key]) setErrors(({ [key]: _removed, ...rest }) => rest);
  };

  function submit(event: FormEvent) {
    event.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    send.mutate(form, {
      onSuccess: (res) => {
        setSent(res.message);
        setForm(EMPTY);
      },
      onError: (error) => setErrors({ form: getApiErrorMessage(error), ...(getApiFieldErrors(error) ?? {}) }),
    });
  }

  return (
    <section className="w-full py-16 sm:py-24 relative overflow-hidden px-4 sm:px-6">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16">
        {/* Form Container */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="w-full lg:w-1/2 bg-black border border-white/10 rounded-[32px] sm:rounded-[40px] p-6 sm:p-8 md:p-12 shadow-2xl relative z-10 transform-gpu"
        >
          <div className="mb-10">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Let&apos;s Connect
            </h2>
            <p className="text-gray-400">
              Have a question or need more details? Our team is here to help.
            </p>
          </div>

          {sent ? (
            <div className="space-y-4 rounded-2xl border border-[#05DF72]/40 bg-[#05DF72]/10 p-6 text-center" role="status">
              <CheckCircle2 className="mx-auto size-10 text-[#05DF72]" />
              <p className="text-lg font-semibold text-white">Message sent</p>
              <p className="text-gray-300">{sent}</p>
              <button
                type="button"
                onClick={() => setSent(null)}
                className="rounded-xl border border-white/20 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/5"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form className="space-y-5" onSubmit={submit} noValidate>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Field id="firstName" label="First name" error={errors.firstName}>
                  <input id="firstName" autoComplete="given-name" value={form.firstName} onChange={set("firstName")} className={inputClass(errors.firstName)} />
                </Field>
                <Field id="lastName" label="Last name" error={errors.lastName}>
                  <input id="lastName" autoComplete="family-name" value={form.lastName} onChange={set("lastName")} className={inputClass(errors.lastName)} />
                </Field>
              </div>
              <Field id="email" label="Email" error={errors.email}>
                <input id="email" type="email" autoComplete="email" value={form.email} onChange={set("email")} className={inputClass(errors.email)} />
              </Field>
              <Field id="phone" label="Phone number" optional error={errors.phone}>
                <input id="phone" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} className={inputClass(errors.phone)} />
              </Field>
              <Field id="message" label="Your message" error={errors.message}>
                <textarea id="message" rows={5} maxLength={2000} value={form.message} onChange={set("message")} className={`${inputClass(errors.message)} resize-y`} />
                <p className="mt-1 text-right text-xs text-gray-500">{form.message.length}/2000</p>
              </Field>

              {errors.form && <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{errors.form}</p>}

              <button
                type="submit"
                disabled={send.isPending}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#00E5FF] py-4 font-bold text-black shadow-[0_0_20px_rgba(0,229,255,0.3)] transition-all hover:bg-[#00B8CC] disabled:opacity-60"
              >
                {send.isPending ? <Loader2 className="size-5 animate-spin" /> : <Send className="size-5" />}
                {send.isPending ? "Sending…" : "Send message"}
              </button>
            </form>
          )}
        </motion.div>

        {/* 3D Illustration Container with Permanent Blur Logic */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="w-full lg:w-1/2 relative flex justify-center items-center"
        >
          {/* ✅ PERMANENT 3D Vibe Glow (Removed heavy CSS blur filter) */}
          <div className="absolute ">
            <div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full"
              style={{
                // We use the gradient alone to create the "blur" look. This is 100% stable.
                background:
                  "radial-gradient(circle, rgba(0, 234, 255, 0.35) 0%, rgba(0, 234, 255, 0.1) 40%, transparent 75%)",
                willChange: "transform",
                backfaceVisibility: "hidden",
              }}
            ></div>
          </div>

          {/* Floating Next.js Image */}
          <motion.div
            animate={{ y: [0, -15, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="relative w-full aspect-square max-w-[550px] z-10 "
          >
            <Image
              src={contactImage}
              alt="Contact Illustration"
              fill
              className="object-contain"
              priority
            />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
