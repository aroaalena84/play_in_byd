// import React, { useEffect, useRef } from "react";
// import { createPortal } from "react-dom";

// type ModalProps = {
//   isOpen: boolean;
//   onClose: () => void;
//   children: React.ReactNode;
//   size?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | "6xl" | "full";
//   labelledById?: string;
// };

// const sizeClass: Record<NonNullable<ModalProps["size"]>, string> = {
//   sm: "max-w-sm",
//   md: "max-w-md",
//   lg: "max-w-lg",
//   xl: "max-w-xl",
//   "2xl": "max-w-2xl",
//   "3xl": "max-w-3xl",
//   "4xl": "max-w-4xl",
//   "5xl": "max-w-5xl",
//   "6xl": "max-w-6xl",
//   full: "max-w-full",
// };

// export default function Modal({
//   isOpen,
//   onClose,
//   children,
//   size = "6xl",
//   labelledById,
// }: ModalProps) {
//   const panelRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     if (!isOpen) return;
//     const prevOverflow = document.documentElement.style.overflow;
//     document.documentElement.style.overflow = "hidden"; // scroll lock
//     const handleKey = (e: KeyboardEvent) => {
//       if (e.key === "Escape") onClose();
//     };
//     window.addEventListener("keydown", handleKey);

//     const previouslyFocused = document.activeElement as HTMLElement | null;
//     panelRef.current?.focus();

//     return () => {
//       document.documentElement.style.overflow = prevOverflow;
//       window.removeEventListener("keydown", handleKey);
//       previouslyFocused?.focus?.();
//     };
//   }, [isOpen, onClose]);

//   if (!isOpen) return null;

//   return createPortal(
//     <div
//       className="fixed inset-0 z-[100] flex items-center justify-center"
//       aria-hidden={!isOpen}
//       onMouseDown={(e) => {
//         console.log("mouse click!")
//         if (e.target === e.currentTarget) onClose(); // close on backdrop click
//       }}
//     >
//       <div className="absolute inset-0 bg-black/50" />
//       <div
//         ref={panelRef}
//         tabIndex={-1}
//         role="dialog"
//         aria-modal="true"
//         aria-labelledby={labelledById}
//         className={`relative mx-4 w-full ${sizeClass[size]} outline-none`}
//       >
//         {children}
//       </div>
//     </div>,
//     document.body
//   );
// }


import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

type ModalProps = {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | "6xl" | "full";
  labelledById?: string;
};

const sizeClass: Record<NonNullable<ModalProps["size"]>, string> = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
  "2xl": "max-w-2xl",
  "3xl": "max-w-3xl",
  "4xl": "max-w-4xl",
  "5xl": "max-w-5xl",
  "6xl": "max-w-6xl",
  full: "max-w-full",
};

export default function Modal({
  isOpen,
  onClose,
  children,
  size = "6xl",
  labelledById,
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);

    const previouslyFocused = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();

    return () => {
      document.documentElement.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
      previouslyFocused?.focus?.();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center"
      aria-hidden={!isOpen}
    >
      {/* Backdrop - separate element that handles clicks */}
      <div
        ref={backdropRef}
        className="absolute inset-0 bg-black/50"
        onClick={onClose} // Directly call onClose when backdrop is clicked
      />
      
      {/* Modal content - positioned above backdrop */}
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledById}
        className={`relative mx-4 w-full ${sizeClass[size]} outline-none`}
        onClick={(e) => e.stopPropagation()} // Prevent clicks from reaching backdrop
      >
        {children}
      </div>
    </div>,
    document.body
  );
}