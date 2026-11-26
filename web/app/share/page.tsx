"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy, Maximize2, Minimize2 } from "lucide-react";

import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";

/** Kept in step with scripts/make_share_qr.py, which encodes the same link into the SVG. */
const SHARE_URL = "https://imberedata.vercel.app";

/**
 * One task: put a phone-scannable QR on the projector. The code is a committed SVG (no runtime
 * dependency, works offline); the URL beside it stays readable and copyable as a fallback, and
 * full screen gives the code the whole display for the audience. Deliberately no motion on the
 * code or caption — a still target scans from the back of a room.
 */
export default function SharePage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [canFullscreen, setCanFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<number | null>(null);

  useEffect(() => {
    setCanFullscreen(
      Boolean(document.fullscreenEnabled) &&
        typeof stageRef.current?.requestFullscreen === "function",
    );
    const sync = () => setIsFullscreen(document.fullscreenElement === stageRef.current);
    document.addEventListener("fullscreenchange", sync);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      if (copyTimer.current != null) window.clearTimeout(copyTimer.current);
    };
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await stageRef.current?.requestFullscreen();
      }
    } catch {
      // Refused by the browser; the page still scans in normal view.
    }
  }, []);

  const copyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(SHARE_URL);
      setCopied(true);
      if (copyTimer.current != null) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked; the URL beside the code is selectable.
    }
  }, []);

  return (
    <div
      ref={stageRef}
      className={isFullscreen ? "flex min-h-screen flex-col bg-paper" : "bg-paper"}
    >
      <section className="relative isolate overflow-hidden bg-primary-deep text-white">
        <div className="shell flex flex-col items-center gap-4 py-7 text-center sm:py-9">
          <Logo tone="light" />
          <h1 className="display text-[32px] leading-[1.06] sm:text-[44px]">
            Scan to open IMBERE DATA
          </h1>
        </div>
      </section>

      <section className="shell flex flex-1 flex-col items-center justify-center py-8 sm:py-10">
        <div className="flex w-full max-w-[640px] flex-col items-center rounded-lg border border-line bg-surface px-6 py-7 text-center shadow-[0_1px_2px_rgba(13,35,67,0.05),0_10px_30px_-12px_rgba(13,35,67,0.12)] sm:px-10 sm:py-9">
          {/* Static committed SVG: plain <img> avoids the optimizer and keeps the page offline-safe. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/share-qr.svg"
            alt={`QR code that opens ${SHARE_URL}`}
            width={520}
            height={520}
            className="aspect-square h-auto w-full"
            style={{ maxWidth: "min(62vh, 520px)" }}
          />
          <p className="label mt-5">Scan with your phone camera</p>
          <a
            href={SHARE_URL}
            target="_blank"
            rel="noreferrer"
            className="tnum mt-3 max-w-full break-words text-[18.5px] font-semibold leading-tight tracking-[-0.02em] text-ink underline decoration-primary/30 underline-offset-[5px] transition-colors hover:text-primary-deep sm:text-[26px]"
          >
            {SHARE_URL}
          </a>
          <p className="mt-4 max-w-[46ch] text-[15.5px] leading-relaxed text-ink-soft">
            Where fragility sits, what a shock costs, which targeting reaches households most
            cheaply.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {canFullscreen ? (
              <Button size="lg" onClick={toggleFullscreen}>
                {isFullscreen ? (
                  <Minimize2 className="size-4" aria-hidden />
                ) : (
                  <Maximize2 className="size-4" aria-hidden />
                )}
                {isFullscreen ? "Exit full screen" : "Open full screen"}
              </Button>
            ) : null}
            <Button size="lg" variant="outline" onClick={copyLink}>
              {copied ? (
                <Check className="size-4" aria-hidden />
              ) : (
                <Copy className="size-4" aria-hidden />
              )}
              {copied ? "Link copied" : "Copy link"}
            </Button>
          </div>
          <span className="sr-only" role="status" aria-live="polite">
            {copied ? "Link copied to clipboard" : ""}
          </span>
        </div>
      </section>
    </div>
  );
}
