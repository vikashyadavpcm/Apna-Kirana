"use client";

import React, { useState } from "react";
import { ArrowLeft, ChevronRight } from "lucide-react";

const LAST_UPDATED = "December 21, 2026";

export default function AboutLegalView({ onBack }) {
  const [section, setSection] = useState("about"); // "about" | "privacy" | "terms"

  const headerTitle =
    section === "privacy"
      ? "Privacy Policy"
      : section === "terms"
      ? "Terms & Conditions"
      : "About Us";

  const handleBack = () => {
    if (section === "about") onBack();
    else setSection("about");
  };

  return (
    <div className="min-h-screen bg-white text-[#0F172A] flex flex-col">
      {/* Sticky Header */}
      <header className="sticky top-0 z-40 h-14 bg-white border-b border-[#E6EEEA] px-3 flex items-center gap-3">
        <button
          type="button"
          onClick={handleBack}
          className="w-10 h-10 rounded-full bg-white border border-[#E6EEEA] flex items-center justify-center shadow-xs hover:bg-[#F5FAF7]"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5 text-[#0F172A]" />
        </button>
        <h1 className="text-[17px] font-black text-[#0F172A]">{headerTitle}</h1>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-5 py-6 space-y-5">
        {section === "about" && (
          <>
            <div className="flex items-baseline gap-3">
              <h2 className="text-[28px] font-black tracking-tight text-[#0F172A]">
                About Us
              </h2>
              <span className="text-[15px] font-semibold text-[#64748B]">v1.0.0</span>
            </div>

            <div className="space-y-4 text-[14.5px] leading-relaxed text-[#475569] font-medium">
              <p>
                Zavik Grocery Wala is Alwar&apos;s fast and reliable online grocery
                platform. Our app is designed to make everyday shopping simple and
                stress-free. You can order fresh fruits and vegetables, dairy and
                bread, atta, rice and dal, oil, ghee and spices, snacks and
                namkeen, drinks and juices, sweets and chocolates, personal care,
                household cleaners, baby care, pet essentials, stationery, and more
                right to your doorstep.
              </p>

              <p>
                Imagine getting your morning milk, kitchen essentials, or sudden
                guest snacks delivered in minutes ? without stepping out into
                traffic or waiting in long queues.
              </p>

              <p>
                Our goal is to help families in Alwar save valuable time with
                dependable service, transparent pricing, and quality daily-use
                products so you can focus on what matters most to you.
              </p>

              <p className="text-[13.5px] text-[#64748B]">
                Zavik Grocery Wala is an independent local grocery delivery
                service operating in Alwar, Rajasthan, India. We are not
                affiliated with, endorsed by, or connected to Blinkit or any
                third-party quick-commerce brand.
              </p>
            </div>
          </>
        )}

        {section === "privacy" && (
          <div className="space-y-5 text-[14px] leading-relaxed text-[#475569]">
            <div>
              <h2 className="text-[22px] font-black text-[#0F172A]">Privacy Policy</h2>
              <p className="text-[12px] font-semibold text-[#64748B] mt-1">
                Last updated: {LAST_UPDATED}
              </p>
            </div>

            <p>
              Zavik Grocery Wala (&quot;Zavik&quot;, &quot;we&quot;, &quot;our&quot;,
              &quot;us&quot;) respects your privacy and is committed to protecting
              the personal information you share when using our website or app.
            </p>

            <section className="space-y-1.5">
              <h3 className="text-[15px] font-black text-[#0F172A]">
                1. Information We Collect
              </h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>Contact details such as your name, mobile number, and optional birthday.</li>
                <li>Delivery information including saved addresses, landmarks, and optional GPS coordinates (Google Maps pin) only when you grant location permission.</li>
                <li>Order history, cart items, delivery notes, and payment preferences.</li>
                <li>Optional profile photo uploaded from your gallery or camera.</li>
              </ul>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-[15px] font-black text-[#0F172A]">
                2. How We Use Your Information
              </h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>To process, pack, and accurately deliver your orders to the right location.</li>
                <li>To contact you via phone or WhatsApp regarding order confirmation or delivery coordination.</li>
                <li>To restore your saved profile, photo, and addresses when you sign back in.</li>
                <li>To improve app reliability, speed, and product availability in Alwar.</li>
              </ul>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-[15px] font-black text-[#0F172A]">
                3. Location Permission
              </h3>
              <p>
                Device location is used strictly to identify your delivery area
                and attach a delivery pin to orders you place. You can turn off
                GPS permission at any time in your phone settings and enter a
                manual delivery address instead.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-[15px] font-black text-[#0F172A]">
                4. Data Storage & Sharing
              </h3>
              <p>
                We do not sell or rent your personal information to third parties.
                Your profile and order details are stored securely using trusted
                cloud infrastructure (Supabase) and local browser storage for
                faster loading. Information is shared only as needed to complete
                your delivery or comply with applicable Indian law.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-[15px] font-black text-[#0F172A]">
                5. Your Choices & Deletion Requests
              </h3>
              <p>
                You may update your profile details, remove saved addresses, or
                remove your profile photo directly inside the app. Logging out
                clears the active session on your device while keeping your
                account available for future logins. To request permanent account
                or data deletion, contact our support team.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-[15px] font-black text-[#0F172A]">
                6. Security & Children&apos;s Privacy
              </h3>
              <p>
                We apply reasonable technical safeguards to protect stored data,
                though no online service can guarantee absolute security. Our
                platform is intended for individuals capable of entering into a
                valid contract under Indian law.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-[15px] font-black text-[#0F172A]">
                7. Updates & Contact
              </h3>
              <p>
                We may update this Privacy Policy periodically as our services
                grow. Changes take effect once published in the app. For privacy
                questions or support, please reach out via the &quot;Need help?&quot;
                option in your Profile.
              </p>
            </section>
          </div>
        )}

        {section === "terms" && (
          <div className="space-y-5 text-[14px] leading-relaxed text-[#475569]">
            <div>
              <h2 className="text-[22px] font-black text-[#0F172A]">
                Terms & Conditions
              </h2>
              <p className="text-[12px] font-semibold text-[#64748B] mt-1">
                Last updated: {LAST_UPDATED}
              </p>
            </div>

            <p>
              By accessing or placing an order through Zavik Grocery Wala, you
              agree to these Terms & Conditions. If you do not agree, please do
              not use the platform.
            </p>

            <section className="space-y-1.5">
              <h3 className="text-[15px] font-black text-[#0F172A]">
                1. Eligibility & Account Use
              </h3>
              <p>
                You must provide accurate contact and delivery information when
                placing an order. You are responsible for keeping your device
                and mobile number secure and for orders placed using your
                account.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-[15px] font-black text-[#0F172A]">
                2. Service Area & Availability
              </h3>
              <p>
                Zavik currently delivers across selected areas of Alwar,
                Rajasthan. Product stock, unit sizes, and images are updated
                regularly; occasional variations in packaging may occur from
                manufacturers.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-[15px] font-black text-[#0F172A]">
                3. Pricing & Payments
              </h3>
              <p>
                All prices are listed in Indian Rupees (INR) and may change
                without prior notice before an order is confirmed. Applicable
                handling fees, delivery charges (free delivery thresholds may
                apply), optional tips, or donations are shown clearly at
                checkout.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-[15px] font-black text-[#0F172A]">
                4. Delivery Estimates
              </h3>
              <p>
                Estimated delivery times (such as 10 minutes) are best-effort
                targets and are not guaranteed. Traffic, weather, store load, or
                remote addresses may occasionally affect actual delivery time.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-[15px] font-black text-[#0F172A]">
                5. Cancellations, Returns & Refunds
              </h3>
              <p>
                Once an order is packed or dispatched, cancellation may not be
                possible or may attract a fee. If an item arrives damaged,
                expired, or missing, please report it promptly through the
                &quot;Need help?&quot; option so our team can arrange a
                replacement or refund as appropriate.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-[15px] font-black text-[#0F172A]">
                6. Acceptable Use
              </h3>
              <p>
                You agree not to misuse the app, submit fraudulent orders, abuse
                delivery staff, or attempt to disrupt our website or systems.
                We reserve the right to refuse service for repeated misuse or
                unverified orders.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-[15px] font-black text-[#0F172A]">
                7. Intellectual Property
              </h3>
              <p>
                The Zavik Grocery Wala name, logo, design, and original content
                belong to Zavik Grocery Wala. Brand names and product images
                shown belong to their respective owners and are used solely to
                identify items offered for sale.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-[15px] font-black text-[#0F172A]">
                8. Limitation of Liability & Governing Law
              </h3>
              <p>
                To the extent permitted by law, Zavik&apos;s liability for any
                order-related claim is limited to the value of the affected
                order. These Terms are governed by the laws of India, and any
                disputes shall be subject to the jurisdiction of the competent
                courts in Alwar, Rajasthan.
              </p>
            </section>
          </div>
        )}
      </main>

      {/* Bottom Legal Links (exact match to Blinkit About Us screenshot) */}
      {section === "about" && (
        <div className="max-w-2xl w-full mx-auto border-t border-[#E6EEEA] divide-y divide-[#E6EEEA] mt-auto">
          <button
            type="button"
            onClick={() => {
              setSection("privacy");
              if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-[#F5FAF7] transition"
          >
            <span className="text-[15px] font-semibold text-[#0F172A]">Privacy Policy</span>
            <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
          </button>

          <button
            type="button"
            onClick={() => {
              setSection("terms");
              if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-[#F5FAF7] transition"
          >
            <span className="text-[15px] font-semibold text-[#0F172A]">Terms & Conditions</span>
            <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
          </button>
        </div>
      )}
    </div>
  );
}
