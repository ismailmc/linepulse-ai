"use client";

/**
 * Native browser scroll pass-through wrapper (Lenis/GSAP scroll hijacking removed).
 */
export function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
