import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import {
  ArrowLeft,
  EyeOff,
  Lock,
  MapPinOff,
  ShieldCheck,
  Trash2,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How AgriScan AI protects your photos, removes GPS location data, and lets you delete your information anytime.",
};

const PRIVACY_ITEMS = [
  {
    icon: MapPinOff,
    title: "Location details (EXIF GPS) are removed",
    body: "Phones often save your exact GPS location inside photos. AgriScan AI strips camera location and device metadata both in your browser and again on our server before analyzing or saving any photo.",
  },
  {
    icon: EyeOff,
    title: "Your photos stay private",
    body: "When you sign in and save scans, your plant photos are stored in a private bucket visible only to your account. Nothing is shared publicly unless you tap Share Link yourself.",
  },
  {
    icon: Lock,
    title: "Keys and secrets stay off your phone",
    body: "All AI checks happen securely on our server. Secret API keys are never sent to the web browser, and we never log your photos or personal secrets.",
  },
  {
    icon: Trash2,
    title: "You can delete your data anytime",
    body: "From My Garden & History, you can remove individual scan photos or wipe all of your saved plants, scans, and chat messages with one confirmation.",
  },
];

export default async function PrivacyPage() {
  const t = await getTranslations("Privacy");
  const tCommon = await getTranslations("Common");

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 py-2 text-base font-bold text-[#14532d] hover:bg-[#dcfce7]"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          <span>{tCommon("backHome")}</span>
        </Link>
      </div>

      <section className="rounded-3xl border-2 border-[#b8d2b7] bg-white p-6 sm:p-8">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#dcfce7] px-3.5 py-1 text-sm font-bold text-[#14532d]">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          <span>{t("badge")}</span>
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0f2414]">
          {t("title")}
        </h1>
        <p className="mt-3 max-w-2xl text-lg text-[#2c4631]">{t("subtitle")}</p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {PRIVACY_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.title}
              className="rounded-3xl border-2 border-[#b8d2b7] bg-white p-6"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#dcfce7] text-[#14532d]">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-xl font-extrabold text-[#0f2414]">
                {item.title}
              </h2>
              <p className="mt-2 text-base text-[#2c4631]">{item.body}</p>
            </article>
          );
        })}
      </section>

      <section className="rounded-3xl border-2 border-[#b8d2b7] bg-white p-6 sm:p-8">
        <h2 className="text-xl font-extrabold text-[#0f2414]">
          What data we store and why
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-base text-[#2c4631]">
          <li>
            <strong>Guest scans (without an account):</strong> Your photo stays
            only on your device browser during your session. Only the plant check
            result is saved temporarily with a private browser token so your
            Share Link and feedback still work.
          </li>
          <li>
            <strong>Signed-in users:</strong> We store your email/name for sign
            in, your saved garden plants, your scan history (with EXIF-stripped
            photos), and your Expert chat questions so you can review them later.
          </li>
          <li>
            <strong>Plant Care &amp; Disease Library cache:</strong> General
            plant care guides and anonymized disease summaries (with zero user
            info or photos) are cached to keep repeat lookups fast.
          </li>
        </ul>
      </section>
    </div>
  );
}
