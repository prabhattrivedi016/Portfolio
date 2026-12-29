"use client";

import { useEffect } from "react";
import { startMotion } from "@/components/portfolio/motion";

/** Starts the movement of the design on the page. */
export function MotionEffects() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".pf");
    return root ? startMotion(root) : undefined;
  }, []);

  return null;
}
