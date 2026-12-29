"use client";

import { createContext, useContext, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import GlassOverlay from "./glass-overlay";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children?: React.ReactNode;
}

const ModalCloseContext = createContext<(() => void) | null>(null);
const CAP_TOP_PADDING = "calc(0.5lh - 0.337em - 5.375px)";

export function ModalCloseButton({
  className = "",
  capAligned = true,
}: {
  className?: string;
  capAligned?: boolean;
}) {
  const onClose = useContext(ModalCloseContext);
  if (!onClose) return null;
  return (
    <button
      className={`shrink-0 text-primary hover:text-greyLight ${className}`}
      style={capAligned ? { paddingTop: CAP_TOP_PADDING } : undefined}
      onClick={onClose}
      aria-label="Close"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        className="block w-6 h-6"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.25}
          d="M6 18L18 6M6 6l12 12"
        />
      </svg>
    </button>
  );
}

let lockCount = 0;
let restoreBody: (() => void) | null = null;

function lockBodyScroll() {
  lockCount += 1;
  if (lockCount > 1) return;

  const { body } = document;
  const previousOverflow = body.style.overflow;
  const previousPaddingRight = body.style.paddingRight;
  const scrollbarWidth =
    window.innerWidth - document.documentElement.clientWidth;

  body.style.overflow = "hidden";
  if (scrollbarWidth > 0) {
    const current = parseFloat(getComputedStyle(body).paddingRight) || 0;
    body.style.paddingRight = `${current + scrollbarWidth}px`;
  }

  restoreBody = () => {
    body.style.overflow = previousOverflow;
    body.style.paddingRight = previousPaddingRight;
  };
}

function unlockBodyScroll() {
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount > 0) return;
  restoreBody?.();
  restoreBody = null;
}

const scrimFade = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.18, ease: "easeOut" } },
  exit: {
    opacity: 0,
    transition: { duration: 0.22, ease: "easeIn", delay: 0.15 },
  },
};

const contentFade = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { duration: 0.3, ease: "easeOut", delay: 0.15 },
  },
  exit: { opacity: 0, transition: { duration: 0.15, ease: "easeIn" } },
};

export default function Modal(props: ModalProps) {
  useEffect(() => {
    if (!props.isOpen) return;
    lockBodyScroll();
    return unlockBodyScroll;
  }, [props.isOpen]);

  return (
    <AnimatePresence>
      {props.isOpen && (
        <motion.div
          className="fixed inset-0 z-40 pointer-events-auto"
          onClick={props.onClose}
        >
          <motion.div className="absolute inset-0 bg-black/75" {...scrimFade} />
          <motion.div className="absolute inset-0" {...scrimFade}>
            <GlassOverlay />
          </motion.div>
          <motion.div
            className="relative flex h-full w-full flex-col overflow-y-auto px-5 pt-11 pb-6 md:pb-[26px] font-manrope"
            onClick={(e) => e.stopPropagation()}
            {...contentFade}
          >
            <ModalCloseContext.Provider value={props.onClose}>
              {/* Mobile: the X keeps its own row above the content, which the
                  pt-11 above leaves room for. */}
              <ModalCloseButton
                capAligned={false}
                className="absolute right-5 top-5 md:hidden"
              />
              {props.children}
            </ModalCloseContext.Provider>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
