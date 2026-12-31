"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, LogIn, Menu, X } from "lucide-react";
import { BRAND } from "@/lib/brand";
import Wordmark from "@/components/Wordmark";
import { PERSONAL_LINES, BUSINESS_LINES } from "@/lib/coverage-data";

const NAV = [
  {
    label: "Business",
    href: "/business",
    children: BUSINESS_LINES.map((l) => ({ label: l.name, href: `/business/${l.slug}` })),
  },
  {
    label: "Personal",
    href: "/personal",
    children: PERSONAL_LINES.map((l) => ({ label: l.name, href: `/personal/${l.slug}` })),
  },
  {
    label: "Save",
    href: "/coverage-checkup",
    children: [
      { label: "Free Coverage Checkup", href: "/coverage-checkup" },
      { label: "Switch & Save", href: "/switch-and-save" },
      { label: "Request a Certificate", href: "/certificate" },
    ],
  },
  { label: "Resources", href: "/resources", children: [] },
  { label: "Claims", href: "/claims", children: [] },
  { label: "About", href: "/about", children: [] },
  { label: "Contact", href: "/contact", children: [] },
];

export default function Header() {
  const mobileMenu = useRef<HTMLDetailsElement>(null);
  const mobileMenuToggle = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const previousPathname = useRef(pathname);

  // The disclosure works before hydration. Preserve the interactive menu's
  // explicit expanded state and Escape focus behavior once scripts run.
  useEffect(() => {
    const menu = mobileMenu.current;
    const toggle = mobileMenuToggle.current;
    if (!menu || !toggle) return;

    const syncExpanded = () => toggle.setAttribute("aria-expanded", String(menu.open));
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !menu.open) return;
      if (menu.contains(document.activeElement)) toggle.focus();
      menu.open = false;
    };
    syncExpanded();
    menu.addEventListener("toggle", syncExpanded);
    window.addEventListener("keydown", onKey);
    return () => {
      menu.removeEventListener("toggle", syncExpanded);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    const menu = mobileMenu.current;
    if (!menu) return;
    menu.open = false;
    for (const section of menu.querySelectorAll<HTMLDetailsElement>("details[open]")) {
      section.open = false;
    }
  }, [pathname]);

  function closeMobileMenu() {
    if (mobileMenu.current) mobileMenu.current.open = false;
  }

  return (
    <header className="sticky top-0 z-50 border-b border-navy-100 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      {/* Top utility bar */}
      <div className="hidden bg-navy-950 text-navy-100 md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 text-xs sm:px-6 lg:px-8">
          <p>Independent agency · We shop available coverage options so you don&apos;t have to</p>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center" aria-label={`${BRAND.name} — home`}>
          <Wordmark variant="light" className="h-11 w-auto" />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {NAV.map((item) =>
            item.children.length > 0 ? (
              <div key={item.label} className="group relative">
                <Link
                  href={item.href}
                  className={`flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-navy-50 hover:text-navy-950 ${
                    pathname.startsWith(item.href) ? "text-gold-700" : "text-navy-700"
                  }`}
                >
                  {item.label}
                  <ChevronDown className="h-3.5 w-3.5 transition-transform group-hover:rotate-180" aria-hidden="true" />
                </Link>
                <div className="invisible absolute left-0 top-full pt-2 opacity-0 transition-all group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                  <div className="w-64 rounded-xl border border-navy-100 bg-white p-2 shadow-xl shadow-navy-950/10">
                    <Link
                      href={item.href}
                      className="block rounded-lg px-3 py-2 text-sm font-semibold text-navy-950 hover:bg-gold-50 hover:text-gold-800"
                    >
                      All {item.label} Insurance →
                    </Link>
                    <div className="my-1 border-t border-navy-100" />
                    {item.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        className="block rounded-lg px-3 py-2 text-sm text-navy-700 hover:bg-navy-50 hover:text-navy-950"
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <Link
                key={item.label}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-navy-50 hover:text-navy-950 ${
                  pathname === item.href ? "text-gold-700" : "text-navy-700"
                }`}
              >
                {item.label}
              </Link>
            )
          )}
          <Link
            href="/client-login"
            className="ml-3 flex items-center gap-1.5 rounded-full border border-navy-200 px-4 py-2 text-sm font-semibold text-navy-800 transition-colors hover:border-navy-300 hover:bg-navy-50"
          >
            <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
            Client Login
          </Link>
          <Link
            href="/quote"
            className="ml-2 rounded-full bg-accent-500 px-5 py-2.5 text-sm font-semibold text-navy-950 shadow-sm transition-all hover:bg-accent-400 hover:shadow-md"
          >
            Get a Quote
          </Link>
        </nav>

        {/* Mobile toggle */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href="/quote"
            className="rounded-full bg-accent-500 px-4 py-2.5 text-sm font-semibold text-navy-950 shadow-sm transition-colors hover:bg-accent-400"
          >
            Get a Quote
          </Link>
          <details ref={mobileMenu} className="group/mobile">
            <summary
              ref={mobileMenuToggle}
              className="cursor-pointer list-none rounded-lg p-2.5 text-navy-800 hover:bg-navy-50 [&::-webkit-details-marker]:hidden"
              aria-controls="mobile-menu"
            >
              <span className="sr-only group-open/mobile:hidden">Open menu</span>
              <span className="sr-only hidden group-open/mobile:block">Close menu</span>
              <Menu className="h-6 w-6 group-open/mobile:hidden" aria-hidden="true" />
              <X className="hidden h-6 w-6 group-open/mobile:block" aria-hidden="true" />
            </summary>
            <nav
              id="mobile-menu"
              className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-navy-100 bg-white px-4 pb-6 pt-2"
              aria-label="Mobile navigation"
            >
              {NAV.map((item) =>
                item.children.length > 0 ? (
                  <details key={item.label} name="mobile-menu-section" className="group/section border-b border-navy-50">
                    <summary className="flex cursor-pointer list-none items-center justify-between py-3 text-left text-base font-medium text-navy-900 [&::-webkit-details-marker]:hidden">
                      {item.label}
                      <ChevronDown className="h-4 w-4 transition-transform group-open/section:rotate-180" aria-hidden="true" />
                    </summary>
                    <div className="pb-3 pl-3">
                      <Link
                        href={item.href}
                        onClick={closeMobileMenu}
                        className="block py-2 text-sm font-semibold text-gold-700"
                      >
                        All {item.label} Insurance →
                      </Link>
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          onClick={closeMobileMenu}
                          className="block py-2.5 text-sm text-navy-700"
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  </details>
                ) : (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={closeMobileMenu}
                    className="block border-b border-navy-50 py-3 text-base font-medium text-navy-900"
                  >
                    {item.label}
                  </Link>
                )
              )}
              <Link
                href="/client-login"
                onClick={closeMobileMenu}
                className="mt-4 flex items-center justify-center gap-2 rounded-full border border-navy-200 py-3 text-base font-semibold text-navy-900 hover:bg-navy-50"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Client Login
              </Link>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
