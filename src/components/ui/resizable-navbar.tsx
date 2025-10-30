"use client";
import { cn } from "@/lib/utils";
import { IconMenu2, IconX } from "@tabler/icons-react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useMotionValueEvent,
} from "motion/react";

import React, { useRef, useState } from "react";


interface NavbarProps {
  children: React.ReactNode;
  className?: string;
}

interface NavBodyProps {
  children: React.ReactNode;
  className?: string;
  visible?: boolean;
}

interface NavItemsProps {
  items: {
    name: string;
    link: string;
  }[];
  className?: string;
  onItemClick?: () => void;
}

interface MobileNavProps {
  children: React.ReactNode;
  className?: string;
  visible?: boolean;
}

interface MobileNavHeaderProps {
  children: React.ReactNode;
  className?: string;
}

interface MobileNavMenuProps {
  children: React.ReactNode;
  className?: string;
  isOpen: boolean;
  onClose: () => void;
}

export const Navbar = ({ children, className }: NavbarProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const [visible, setVisible] = useState<boolean>(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    if (latest > 100) {
      setVisible(true);
    } else {
      setVisible(false);
    }
  });

  return (
    <motion.div
      ref={ref}
      // IMPORTANT: Change this to class of `fixed` if you want the navbar to be fixed
      className={cn("fixed inset-x-0 top-6 z-40 w-full", className)}
    >
      {React.Children.map(children, (child) =>
        React.isValidElement(child)
          ? React.cloneElement(
              child as React.ReactElement<{ visible?: boolean }>,
              { visible },
            )
          : child,
      )}
    </motion.div>
  );
};

export const NavBody = ({ children, className, visible }: NavBodyProps) => {
  return (
    <motion.div
      animate={{
        backdropFilter: visible ? "blur(16px)" : "blur(8px)",
        boxShadow: visible
          ? "0 0 24px rgba(255, 182, 92, 0.1), 0 1px 1px rgba(0, 0, 0, 0.05), 0 0 0 1px rgba(255, 182, 92, 0.2), 0 0 4px rgba(255, 182, 92, 0.08), 0 16px 68px rgba(42, 46, 53, 0.2), 0 1px 0 rgba(255, 182, 92, 0.1) inset"
          : "0 0 12px rgba(255, 182, 92, 0.05), 0 1px 1px rgba(0, 0, 0, 0.03), 0 0 0 1px rgba(255, 182, 92, 0.1)",
        width: visible ? "40%" : "100%",
        y: visible ? 20 : 0,
      }}
      transition={{
        type: "spring",
        stiffness: 200,
        damping: 50,
      }}
      style={{
        minWidth: "800px",
      }}
      className={cn(
        "relative z-[60] mx-auto hidden w-full max-w-7xl flex-row items-center justify-between self-start rounded-full bg-slate-900/20 px-4 py-2 lg:flex border border-amber-500/20",
        visible && "bg-slate-900/40 border-amber-500/30",
        className,
      )}
    >
      {children}
    </motion.div>
  );
};

export const NavItems = ({ items, className, onItemClick }: NavItemsProps) => {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <motion.div
      onMouseLeave={() => setHovered(null)}
      className={cn(
        "absolute inset-0 hidden flex-1 flex-row items-center justify-center space-x-2 text-sm font-medium text-stone-300 transition duration-200 hover:text-amber-400 lg:flex lg:space-x-2",
        className,
      )}
    >
      {items.map((item, idx) => (
        <a
          onMouseEnter={() => setHovered(idx)}
          onClick={onItemClick}
          className="relative px-4 py-2 text-stone-300 hover:text-amber-400 transition-colors duration-200"
          key={`link-${idx}`}
          href={item.link}
        >
          {hovered === idx && (
            <motion.div
              layoutId="hovered"
              className="absolute inset-0 h-full w-full rounded-full bg-amber-500/20 border border-amber-500/30"
            />
          )}
          <span className="relative z-20">{item.name}</span>
        </a>
      ))}
    </motion.div>
  );
};

export const MobileNav = ({ children, className, visible }: MobileNavProps) => {
  return (
    <motion.div
      animate={{
        backdropFilter: visible ? "blur(16px)" : "blur(8px)",
        boxShadow: visible
          ? "0 0 24px rgba(255, 182, 92, 0.1), 0 1px 1px rgba(0, 0, 0, 0.05), 0 0 0 1px rgba(255, 182, 92, 0.2), 0 0 4px rgba(255, 182, 92, 0.08), 0 16px 68px rgba(42, 46, 53, 0.2), 0 1px 0 rgba(255, 182, 92, 0.1) inset"
          : "0 0 12px rgba(255, 182, 92, 0.05), 0 1px 1px rgba(0, 0, 0, 0.03), 0 0 0 1px rgba(255, 182, 92, 0.1)",
        width: visible ? "90%" : "100%",
        paddingRight: visible ? "12px" : "0px",
        paddingLeft: visible ? "12px" : "0px",
        borderRadius: visible ? "4px" : "2rem",
        y: visible ? 20 : 0,
      }}
      transition={{
        type: "spring",
        stiffness: 200,
        damping: 50,
      }}
      className={cn(
        "relative z-50 mx-auto flex w-full max-w-[calc(100vw-2rem)] flex-col items-center justify-between bg-slate-900/20 px-0 py-2 lg:hidden border border-amber-500/20",
        visible && "bg-slate-900/40 border-amber-500/30",
        className,
      )}
    >
      {children}
    </motion.div>
  );
};

export const MobileNavHeader = ({
  children,
  className,
}: MobileNavHeaderProps) => {
  return (
    <div
      className={cn(
        "flex w-full flex-row items-center justify-between",
        className,
      )}
    >
      {children}
    </div>
  );
};

export const MobileNavMenu = ({
  children,
  className,
  isOpen,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  onClose,
}: MobileNavMenuProps) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className={cn(
            "absolute inset-x-0 top-16 z-50 flex w-full flex-col items-start justify-start gap-4 rounded-lg bg-slate-900/90 backdrop-blur-xl px-4 py-8 border border-amber-500/20 shadow-[0_0_24px_rgba(255,182,92,0.1),_0_1px_1px_rgba(0,_0,_0,_0.05),_0_0_0_1px_rgba(255,182,92,0.2),_0_0_4px_rgba(255,182,92,0.08),_0_16px_68px_rgba(42,46,53,0.2),_0_1px_0_rgba(255,182,92,0.1)_inset]",
            className,
          )}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export const MobileNavToggle = ({
  isOpen,
  onClick,
}: {
  isOpen: boolean;
  onClick: () => void;
}) => {
  return isOpen ? (
    <IconX className="text-amber-400 hover:text-amber-300 transition-colors cursor-pointer" onClick={onClick} />
  ) : (
    <IconMenu2 className="text-amber-400 hover:text-amber-300 transition-colors cursor-pointer" onClick={onClick} />
  );
};

export const NavbarLogo = () => {
  return (
    <a
      href="#"
      className="relative z-20 mr-4 flex items-center space-x-2 px-2 py-1 text-sm font-normal"
    >
      <div className="w-8 h-8 bg-gradient-to-r from-amber-500 to-orange-600 rounded-lg flex items-center justify-center">
        <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2L13.09 8.26L22 9L13.09 9.74L12 16L10.91 9.74L2 9L10.91 8.26L12 2Z" />
        </svg>
      </div>
      <span className="font-bold text-xl bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent text-white">InterviewAI</span>
    </a>
  );
};

export const NavbarButton = ({
  href,
  as: Tag = "a",
  children,
  className,
  variant = "primary",
  ...props
}: {
  href?: string;
  as?: React.ElementType;
  children: React.ReactNode;
  className?: string;
  variant?: "primary" | "secondary" | "dark" | "gradient";
} & (
  | React.ComponentPropsWithoutRef<"a">
  | React.ComponentPropsWithoutRef<"button">
)) => {
  const baseStyles =
    "px-4 py-2 rounded-lg text-sm font-semibold relative cursor-pointer hover:-translate-y-0.5 transition duration-200 inline-block text-center";

  const variantStyles = {
    primary:
      "bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white shadow-[0_0_24px_rgba(255,182,92,0.2),_0_1px_1px_rgba(0,_0,_0,_0.05),_0_0_0_1px_rgba(255,182,92,0.3),_0_0_4px_rgba(255,182,92,0.08),_0_16px_68px_rgba(42,46,53,0.1),_0_1px_0_rgba(255,182,92,0.2)_inset] hover:scale-105",
    secondary: "bg-transparent text-stone-300 hover:text-amber-400 shadow-none",
    dark: "bg-slate-800/50 backdrop-blur-sm text-stone-300 hover:text-amber-400 border border-amber-500/20 hover:border-amber-500/40 shadow-[0_0_24px_rgba(255,182,92,0.1),_0_1px_1px_rgba(0,_0,_0,_0.05),_0_0_0_1px_rgba(255,182,92,0.2),_0_0_4px_rgba(255,182,92,0.08),_0_16px_68px_rgba(42,46,53,0.1),_0_1px_0_rgba(255,182,92,0.1)_inset]",
    gradient:
      "bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white shadow-[0px_2px_0px_0px_rgba(255,255,255,0.3)_inset] hover:scale-105",
  };

  return (
    <Tag
      href={href || undefined}
      className={cn(baseStyles, variantStyles[variant], className)}
      {...props}
    >
      {children}
    </Tag>
  );
};