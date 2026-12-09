"use client";

import * as React from "react";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import Link from "next/link";
import { Plus } from "lucide-react";
import { motion } from "framer-motion";

import type { FaqContent } from "@/types/content.types";

interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

const faqData: FAQItem[] = [
  {
    id: "item-1",
    question: "What does TrendBurst do?",
    answer:
      "TrendBurst shows you the Top 10 best-selling and trending products on Amazon, eBay and Walmart. Each marketplace has its own page with easy 3D charts (pie, bar and line) and the Top 10 product cards. You can also compare the Top 1 product on every platform.",
  },
  {
    id: "item-2",
    question: "Which marketplaces are supported?",
    answer:
      "Three marketplaces: Amazon, eBay and Walmart.",
  },
  {
    id: "item-3",
    question: "How often is the data updated?",
    answer:
      "The data refreshes on its own every 48 hours.",
  },
  {
    id: "item-4",
    question: "Do you send me to Amazon, eBay or Walmart?",
    answer:
      "No. All product data and charts are shown right here on TrendBurst. You do not need to leave the site to see them.",
  },
  {
    id: "item-5",
    question: "How much does it cost?",
    answer:
      "Every new account gets a 3-day free trial with full access. After that you need a plan. Basic is £9.99 a month or £89 a year and shows the overall Top 10 on each marketplace. Basic + Add-on gives you everything in Basic, plus the Top 10 for each category, deeper charts and a profit calculator for bulk buys. The add-on price is coming soon.",
  },
  {
    id: "item-6",
    question: "Is there a free plan?",
    answer:
      "There is no free plan. You can try everything free for 3 days, then choose Basic or Basic + Add-on to keep using TrendBurst.",
  },
  {
    id: "item-7",
    question: "Are payments secure?",
    answer:
      "Yes. Payments are handled by Stripe, a trusted payment provider. TrendBurst is hosted on AWS (Amazon Web Services).",
  },
  {
    id: "item-8",
    question: "Who is TrendBurst for?",
    answer:
      "TrendBurst is made for UK dropshippers and beginners who want a quick, simple way to see what is selling well online.",
  },
];

// Accordion Components
const Accordion = AccordionPrimitive.Root;

const AccordionItem = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>
>(({ className, ...props }, ref) => (
  <AccordionPrimitive.Item ref={ref} {...props} />
));
AccordionItem.displayName = "AccordionItem";

const AccordionTrigger = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger>
>(({ className, children, ...props }, ref) => (
  <AccordionPrimitive.Header className="flex">
    <AccordionPrimitive.Trigger
      ref={ref}
      className="flex flex-1 items-center justify-between gap-4 py-4 px-4 sm:py-5 sm:px-6 text-left font-semibold text-base sm:text-lg text-white hover:no-underline transition-colors duration-300 group [&[data-state=open]]:text-cyan-300"
      {...props}
    >
      {children}
      <motion.div className="shrink-0">
        <Plus className="h-5 w-5 text-gray-400 transition-transform duration-300 group-hover:text-gray-300 group-data-[state=open]:rotate-45 group-data-[state=open]:text-cyan-300" />
      </motion.div>
    </AccordionPrimitive.Trigger>
  </AccordionPrimitive.Header>
));
AccordionTrigger.displayName = "AccordionTrigger";

const AccordionContent = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <AccordionPrimitive.Content ref={ref} className="overflow-hidden" {...props}>
    <motion.div
      initial={{ opacity: 0, height: 0, marginBottom: 0 }}
      animate={{ opacity: 1, height: "auto", marginBottom: 20 }}
      exit={{ opacity: 0, height: 0, marginBottom: 0 }}
      transition={{
        duration: 0.35,
        ease: [0.16, 1, 0.3, 1],
        opacity: { duration: 0.25 },
      }}
      className="px-4 pb-5 sm:px-6 text-gray-300 leading-relaxed"
    >
      {children}
    </motion.div>
  </AccordionPrimitive.Content>
));
AccordionContent.displayName = "AccordionContent";

// Main FAQ Section Component
const DEFAULT: FaqContent = {
  title: "Frequently Asked",
  highlight: "Questions",
  subtitle: "Simple answers about TrendBurst, our plans, the free trial and how the data works.",
  items: faqData.map(({ question, answer }) => ({ question, answer })),
};

export function FAQSection({ content }: { content?: FaqContent }) {
  const c = content ?? DEFAULT;
  const items = c.items.map((item, i) => ({ id: `item-${i + 1}`, ...item }));
  return (
    <section className="w-full py-16 sm:py-20 lg:py-28 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 relative overflow-hidden">
      {/* Decorative background glows */}
      <div className="absolute top-20 right-0 w-[min(500px,80vw)] h-[500px] bg-cyan-500/5 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[min(500px,80vw)] h-[500px] bg-purple-500/5 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true, margin: "-100px" }}
          className="text-center mb-16 lg:mb-20"
        >
          {/* FAQs Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 backdrop-blur-sm mb-6 hover:border-cyan-500/50 transition-colors"
          >
            <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-sm font-medium text-cyan-300 tracking-wide">
              FAQs
            </span>
          </motion.div>

          {/* Title */}
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-3xl sm:text-5xl lg:text-6xl font-bold mb-6 text-white"
          >
            {c.title}{" "}
            <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">{c.highlight}
            </span>
          </motion.h2>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-lg text-gray-400 max-w-2xl mx-auto leading-relaxed"
          >{c.subtitle}</motion.p>
        </motion.div>

        {/* Accordion Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="relative"
        >
          {/* Accordion Container with glassmorphism */}
          <div className="relative">
            <Accordion
              type="single"
              collapsible
              className="w-full space-y-4"
              defaultValue="item-1"
            >
              {items.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.6,
                    delay: index * 0.08,
                  }}
                  viewport={{ once: true }}
                >
                  <AccordionItem
                    value={item.id}
                    className="group relative border border-slate-700/50 bg-gradient-to-r from-slate-800/40 via-slate-800/20 to-slate-800/40 backdrop-blur-xl rounded-xl overflow-hidden transition-all duration-300 hover:border-slate-600/70 hover:bg-gradient-to-r hover:from-slate-800/60 hover:via-slate-800/40 hover:to-slate-800/60"
                  >
                    {/* Top border accent */}
                    <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500/0 to-transparent" />

                    {/* Question Trigger */}
                    <AccordionTrigger className="text-left group-data-[state=open]:text-cyan-300 transition-colors duration-300">
                      {item.question}
                    </AccordionTrigger>

                    {/* Answer Content */}
                    <AccordionContent className="px-6 pb-5 text-gray-300 leading-relaxed">
                      <span className="whitespace-pre-line">{item.answer}</span>
                    </AccordionContent>
                  </AccordionItem>
                </motion.div>
              ))}
            </Accordion>

            {/* Still stuck: send them to the contact page */}
            <div className="relative z-10 mt-10 flex flex-col items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center sm:flex-row sm:justify-between sm:text-left">
              <div>
                <p className="font-semibold text-white">Still have a question?</p>
                <p className="text-sm text-gray-400">Send us a message and we will get back to you.</p>
              </div>
              <Link href="/contact" className="shrink-0 rounded-xl bg-[#00EAFF] px-5 py-2.5 font-semibold text-black transition-opacity hover:opacity-90">
                Contact us
              </Link>
            </div>

            {/* Bottom shadow accent */}
            <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 w-3/4 h-40 bg-gradient-to-t from-cyan-500/10 to-transparent blur-3xl pointer-events-none rounded-full" />
          </div>
        </motion.div>
      </div>

    </section>
  );
}

export default FAQSection;
