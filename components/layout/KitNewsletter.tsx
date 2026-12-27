"use client";

import Script from "next/script";
import { useEffect } from "react";

import "./KitNewsletter.css";

const formId = "e34fadb1bb";

export function KitNewsletter() {
  useEffect(() => {
    let previousFocus: HTMLElement | null = null;
    let modal: HTMLElement | null = null;

    function onKeyDown(event: KeyboardEvent) {
      if (!modal) return;
      if (event.key === "Escape") {
        modal.querySelector<HTMLButtonElement>("[data-formkit-close]")?.click();
        return;
      }
      if (event.key !== "Tab") return;
      const controls = Array.from(modal.querySelectorAll<HTMLElement>("a[href], input, button"))
        .filter((el) => !el.matches(":disabled") && el.getClientRects().length);
      const first = controls[0];
      const last = controls.at(-1);
      if (!first || !last) return;
      const boundary = event.shiftKey ? first : last;
      if (!modal.contains(document.activeElement) || document.activeElement === boundary) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    }

    // Kit appends the overlay directly to the body. Wait until it's visible,
    // including when the site menu was open as Kit's timer fired.
    const visibility = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        modal = entry.target as HTMLElement;
        if (!modal.contains(document.activeElement)) modal.querySelector("input")?.focus();
      } else if (modal) {
        modal = null;
        previousFocus?.focus({ preventScroll: true });
        previousFocus = null;
      }
    });

    function attach() {
      const form = document.querySelector(`form[data-uid="${formId}"]`);
      const dialog = form?.closest<HTMLElement>(".formkit-modal");
      if (!dialog) return;
      observer.disconnect();
      dialog.setAttribute("role", "dialog");
      dialog.setAttribute("aria-modal", "true");
      dialog.setAttribute("aria-label", "Newsletter signup");
      const logo = dialog.querySelector('.formkit-image[role="button"]');
      logo?.removeAttribute("role");
      logo?.removeAttribute("tabindex");
      logo?.querySelector("img:not([alt])")?.setAttribute("alt", "");
      visibility.observe(dialog);
    }

    function rememberFocus(event: FocusEvent) {
      if (event.target instanceof HTMLElement && !event.target.closest(".formkit-modal")) {
        previousFocus = event.target;
      }
    }

    const observer = new MutationObserver(attach);
    observer.observe(document.body, { childList: true });
    attach();
    document.addEventListener("focusin", rememberFocus);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      observer.disconnect();
      visibility.disconnect();
      document.removeEventListener("focusin", rememberFocus);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <Script
      async
      data-uid={formId}
      src={`https://kamiyon-studio.kit.com/${formId}/index.js`}
      strategy="afterInteractive"
    />
  );
}
