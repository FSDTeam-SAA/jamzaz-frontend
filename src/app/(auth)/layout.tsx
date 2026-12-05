/**
 * Auth Layout
 * Optimized with an animated Framer Motion gradient border
 */

"use client";

import { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import bgImage from "../../../public/assets/authBGImage.jpg";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen w-full relative flex items-center justify-center p-4 bg-black">
      {/* 1. Optimized Next.js Background Image */}
      <div className="absolute inset-0 z-0 select-none pointer-events-none">
        <Image
          src={bgImage}
          alt="Authentication background"
          quality={100}
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 z-10 bg-black/20 backdrop-blur-[2px]" />
      </div>

      {/* Way back to the website */}
      <Link
        href="/"
        className="absolute top-4 left-4 z-30 flex items-center gap-2 rounded-full border border-white/15 bg-black/50 px-4 py-2 text-sm font-medium text-white backdrop-blur-md transition-colors hover:border-[#00EAFF] hover:text-[#00EAFF] sm:top-6 sm:left-6"
      >
        <ArrowLeft className="size-4" /> Home
      </Link>

      {/* 2. Login/Register Card Container with Running Border */}
      <div className="w-full max-w-lg relative z-20 py-16">
        <Link href="/" aria-label="TrendBurst home" className="mx-auto mb-6 block w-fit">
          <Image src="/assets/svg_logo.svg" alt="TrendBurst" width={180} height={64} priority className="h-auto w-36 sm:w-44" />
        </Link>
        <div className="relative p-[1.5px] rounded-[32px] overflow-hidden group">
          {/* ✅ ANIMATED BORDER: Rotating Gradient */}
          <motion.div
            animate={{
              rotate: [0, 360],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute inset-[-100%] z-0"
            style={{
              background:
                "conic-gradient(from 0deg, rgba(0, 234, 255, 1), rgba(175, 40, 249, 1), rgba(223, 17, 238, 1), rgba(38, 155, 249, 1), rgba(0, 234, 255, 1))",
            }}
          />

          {/* 3. Inner-card Content (Acts as the Mask) */}
          <div className="relative z-10 backdrop-blur-xl bg-[#121212]/90 p-6 sm:p-10 md:p-12 rounded-[31px] shadow-2xl">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
