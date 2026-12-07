"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

import { StartLink, useStartHref } from "@/components/public/StartLink";

export interface FeaturesCtaSectionProps {
  title?: string;
  description?: string;
}

/** Call to action at the end of the features page. */
export function FeaturesCtaSection({
  title = "Ready to Get Started?",
  description = "Start your 3-day free trial. See the Top 10 products on Amazon, eBay and Walmart today.",
}: FeaturesCtaSectionProps) {
  const { loggedIn } = useStartHref();

  return (
    <section className="w-full px-4 pt-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        viewport={{ once: true, amount: 0.3 }}
        className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl border border-white/10 bg-[#030708] px-6 py-14 text-center sm:px-10 sm:py-16"
      >
        <div className="pointer-events-none absolute -top-32 right-1/4 size-80 rounded-full bg-purple-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/4 size-80 rounded-full bg-cyan-500/10 blur-3xl" />

        <div className="relative z-10 mx-auto max-w-3xl">
          <h2 className="mb-5 text-3xl font-bold text-white sm:text-4xl md:text-5xl">{title}</h2>
          <p className="mx-auto mb-9 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">{description}</p>

          <div className="flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:gap-4">
            <StartLink className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500 px-8 py-3 font-semibold text-white transition-colors duration-300 hover:bg-cyan-600">
              {loggedIn ? "Open my dashboard" : "Start Free Trial"}
              <ArrowRight className="size-5" />
            </StartLink>
            <Link
              href="/pricing"
              className="inline-flex items-center justify-center rounded-xl border-2 border-slate-600 px-8 py-3 font-semibold text-white transition-colors duration-300 hover:border-slate-400"
            >
              View Pricing
            </Link>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
