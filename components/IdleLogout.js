"use client";
// On the website (not the Android app) a signed-in member is signed out after 5 minutes without activity.
import { useEffect } from "react";
import { getPB } from "@/lib/pb";
import { toast } from "@/lib/client";
import { inApp, idleExpired, lastActive, markActive, remembered } from "@/lib/idle";

export default function IdleLogout() {
  useEffect(() => {
    if (inApp()) return;
    const pb = getPB();
    let last = 0;
    const touch = () => {
      if (!pb.authStore.isValid) return;
      const now = Date.now();
      if (now - last < 15000) return; // write at most every 15 s
      last = now;
      markActive(now);
    };
    const check = () => {
      if (!pb.authStore.isValid || remembered()) return;
      if (!lastActive()) { markActive(); return; }
      if (idleExpired()) {
        pb.authStore.clear();
        markActive(0);
        toast("You were signed out after 5 minutes without activity.");
      }
    };
    check();
    touch();
    const onVis = () => { if (document.visibilityState === "visible") check(); };
    const events = ["pointerdown", "keydown", "scroll", "touchstart"];
    events.forEach((e) => window.addEventListener(e, touch, { passive: true }));
    document.addEventListener("visibilitychange", onVis);
    const unsub = pb.authStore.onChange(() => { last = 0; touch(); });
    const t = setInterval(check, 20000);
    return () => {
      events.forEach((e) => window.removeEventListener(e, touch));
      document.removeEventListener("visibilitychange", onVis);
      unsub();
      clearInterval(t);
    };
  }, []);
  return null;
}
