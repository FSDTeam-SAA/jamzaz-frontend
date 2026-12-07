"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

import { StartLink, useStartHref } from "@/components/public/StartLink";

/** Last call to action on the home page: start the free trial. */
export function CTASection() {
  const { loggedIn } = useStartHref();

  return (
    <section className="relative w-full overflow-hidden bg-linear-to-b from-slate-950 via-slate-900 to-slate-950 py-16 sm:py-24">
      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          viewport={{ once: true, amount: 0.2 }}
          className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/60 p-8 text-center shadow-[0_8px_32px_rgba(0,0,0,0.4)] backdrop-blur-xl sm:rounded-[2.5rem] sm:p-12 md:p-16"
        >
          <div className="pointer-events-none absolute bottom-0 left-0 size-96 -translate-x-1/4 translate-y-1/4 rounded-full bg-purple-600/10 blur-3xl" />
          <div className="pointer-events-none absolute top-0 right-0 size-96 translate-x-1/4 -translate-y-1/4 rounded-full bg-cyan-400/10 blur-3xl" />
          <div className="absolute top-0 right-1/4 left-1/4 h-px bg-linear-to-r from-transparent via-white/20 to-transparent" />

          <div className="relative z-10">
            <h2 className="mb-5 text-3xl leading-tight font-bold tracking-tight text-white sm:text-4xl md:text-5xl">
              Ready to find your next <span className="text-[#DF1EEE]">Winning</span>{" "}
              <span className="text-[#5B5DF9]">Product?</span>
            </h2>

            <p className="mx-auto mb-9 max-w-2xl text-base leading-relaxed text-gray-400 sm:text-lg">
              {loggedIn
                ? "Your Top 10 lists for Amazon, eBay and Walmart are waiting on your dashboard."
                : "Start your 3-day free trial and see the Top 10 products on Amazon, eBay and Walmart with TrendBurst."}
            </p>

            <StartLink className="group inline-flex items-center gap-3 rounded-2xl bg-cyan-400 px-8 py-4 text-lg font-semibold text-slate-900 shadow-[0_0_30px_rgba(6,182,212,0.3)] transition-all duration-300 hover:scale-[1.03] hover:bg-cyan-300 hover:shadow-[0_0_50px_rgba(6,182,212,0.5)] sm:px-10">
              {loggedIn ? "Open my dashboard" : "Start Your Journey"}
              <ArrowRight className="size-5 transition-transform duration-300 group-hover:translate-x-1" />
            </StartLink>
            {!loggedIn && <p className="mt-4 text-sm text-gray-500">Free for 3 days. No card needed to start.</p>}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default CTASection;
