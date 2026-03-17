"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

type ConceptSection = {
  heading: string;
  points: string[];
};

interface ConceptModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle: string;
  sections: ConceptSection[];
  accentClass?: string;
}

export function ConceptModal({
  isOpen,
  onClose,
  title,
  subtitle,
  sections,
  accentClass = "bg-primary",
}: ConceptModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-x-0 bottom-0 top-24 z-70 flex items-start lg:items-center justify-center p-4 bg-black/50"
        >
          <motion.div
            initial={{ scale: 0.95, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 20 }}
            className="w-full max-w-3xl max-h-[88vh] border-brutal bg-background shadow-brutal-xl overflow-hidden flex flex-col"
          >
            <header className={`flex items-center justify-between px-6 py-3 border-b-brutal ${accentClass}`}>
              <div>
                <h2 className="text-xl font-black uppercase tracking-wider">{title}</h2>
                <p className="text-xs font-bold mt-0.5">{subtitle}</p>
              </div>
              <button
                onClick={onClose}
                className="p-2 border-brutal bg-secondary text-white hover:bg-red-500 shadow-brutal-sm active:shadow-none active:translate-x-0.5 active:translate-y-0.5 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </header>

            <div className="p-6 overflow-y-auto space-y-4">
              {sections.map((section) => (
                <section key={section.heading} className="border-brutal bg-white p-4 shadow-brutal-sm">
                  <h3 className="text-sm font-black uppercase tracking-wide mb-3">
                    {section.heading}
                  </h3>
                  <ul className="space-y-2">
                    {section.points.map((point) => (
                      <li key={point} className="text-sm font-medium leading-relaxed text-text-secondary">
                        • {point}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
