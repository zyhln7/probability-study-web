import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export const EASE_OUT_EXPO = 'expo.out';
export const EASE_SMOOTH = 'power3.out';
export const EASE_SPRING = 'back.out(1.4)';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function refreshScrollTriggersSoon(delayMs = 180): number {
  return window.setTimeout(() => {
    ScrollTrigger.refresh();
  }, delayMs);
}

export { gsap, useGSAP, ScrollTrigger };
