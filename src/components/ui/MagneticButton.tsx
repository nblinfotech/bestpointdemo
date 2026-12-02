"use client";

import { useRef, type ReactNode, type AnchorHTMLAttributes } from "react";
import Link from "next/link";
import { useFinePointer, useReducedMotion } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/cn";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  children: ReactNode;
  strength?: number;
  external?: boolean;
};

/** A link that leans toward the pointer. Inert on touch and reduced motion. */
export function MagneticLink({ href, children, className, strength = 0.28, external, ...rest }: Props) {
  const ref = useRef<HTMLAnchorElement>(null);
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const active = fine && !reduced;

  const onMove = (e: React.PointerEvent) => {
    if (!active || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) * strength;
    const y = (e.clientY - (r.top + r.height / 2)) * strength;
    ref.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = "";
  };

  const shared = {
    ref,
    className: cn("btn", className),
    onPointerMove: onMove,
    onPointerLeave: onLeave,
    ...rest,
  };

  if (external || href.startsWith("http") || href.startsWith("tel:")) {
    return (
      <a href={href} {...shared} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} {...shared}>
      {children}
    </Link>
  );
}
