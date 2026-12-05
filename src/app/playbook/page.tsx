import Link from "next/link";
import { AlertTriangle, ExternalLink, PhoneCall, Shield } from "lucide-react";
import recentScamsRaw from "@/data/recent-scams.json";

interface RecentScamEntry {
  title: string;
  summary: string;
  source_name: string;
  source_date: string;
  source_url?: string;
}

const recentScams = (recentScamsRaw as RecentScamEntry[]).filter(
  (item) => item.source_name && item.source_date
);

const PLAYBOOK_CATEGORIES = [
  {
    id: "digital-arrest",
    title: "Digital Arrest / Fake Police, CBI, ED, TRAI",
    howItWorks:
      "Callers pretend to be police, CBI, Customs, or TRAI officers. They claim your Aadhaar or parcel is linked to a crime and force you to stay on a video call while demanding money for 'verification'.",
    warningSigns: [
      "Asks you to stay on Skype/WhatsApp video call and not disconnect.",
      "Tells you NOT to tell your family or bank manager.",
      "Demands money transfer to an 'RBI' or 'court verification' account.",
    ],
    illustrativeExample:
      "Illustrative example: 'This is Mumbai Crime Branch. A parcel with your Aadhaar and illegal items was caught. Stay on video call for digital arrest or pay Rs 50,000 clearance.'",
    before:
      "Remember: Indian police and courts NEVER do 'digital arrest' over video calls.",
    during: "Hang up immediately. Do not transfer money. Call a family member.",
    after:
      "If money was sent, call 1930 immediately and report at cybercrime.gov.in.",
  },
  {
    id: "bank-kyc",
    title: "Bank & KYC Scams",
    howItWorks:
      "Fake SMS or calls warn that your bank account, credit card, FASTag, or electricity will be blocked tonight unless you click a link, share an OTP, or install a screen-sharing app.",
    warningSigns: [
      "Threatens immediate account block within hours.",
      "Asks for OTP, ATM PIN, UPI PIN, CVV, or netbanking password.",
      "Asks you to install AnyDesk, TeamViewer, or QuickSupport.",
    ],
    illustrativeExample:
      "Illustrative example: 'Dear customer, your SBI YONO KYC expires today. Click this link and enter OTP to avoid account freeze.'",
    before: "Never click KYC links in SMS. Open your official bank app directly.",
    during: "Never read out OTPs or enter UPI PIN to 'receive' money.",
    after:
      "Call your bank's official helpline on the back of your card and dial 1930.",
  },
  {
    id: "courier-parcel",
    title: "Courier / Parcel & Customs Scams",
    howItWorks:
      "SMS or calls claim a courier (India Post, FedEx, DHL) is stuck due to wrong address or customs duty, asking for a small card payment (e.g. Rs 25) or large customs fee.",
    warningSigns: [
      "Shortened or non-official website link asking for card details.",
      "Claims a parcel you never ordered has illegal goods.",
      "Asks for customs fee to a personal UPI ID.",
    ],
    illustrativeExample:
      "Illustrative example: 'India Post: Address incomplete. Pay Rs 25 redelivery fee on this link within 24 hours.'",
    before: "Track parcels only on the official courier website you type yourself.",
    during: "Do not enter debit/credit card details for unexpected Rs 25 fees.",
    after:
      "Block your card if details were entered and report on cybercrime.gov.in.",
  },
  {
    id: "fake-jobs",
    title: "Fake Jobs & Prepaid Task Scams",
    howItWorks:
      "Scammers offer easy daily income for liking YouTube videos or rating hotels on Telegram/WhatsApp, or send fake offer letters asking for a 'refundable laptop/registration deposit'.",
    warningSigns: [
      "Promises Rs 3,000–Rs 8,000 per day for simple clicks.",
      "Asks you to deposit money first to unlock higher commissions.",
      "Charges registration, training, or laptop security fees.",
    ],
    illustrativeExample:
      "Illustrative example: 'Shortlisted for work-from-home role. Pay Rs 1,999 refundable deposit to this UPI ID to get your offer letter.'",
    before: "Genuine employers pay you; they never ask you to pay to get a job.",
    during:
      "Stop sending money immediately even if they show fake wallet profits.",
    after:
      "Save all Telegram/WhatsApp chats and UPI receipts, then call 1930.",
  },
  {
    id: "ai-voice-clone",
    title: "AI Voice-Clone Family Emergency",
    howItWorks:
      "Scammers use short voice clips from social media to mimic a child or relative's voice, calling from an unknown number claiming an accident or police arrest and begging for urgent UPI money.",
    warningSigns: [
      "Caller uses an unknown or foreign number claiming their phone broke.",
      "Extreme panic and pressure to send money within minutes.",
      "Tells you not to call their regular number.",
    ],
    illustrativeExample:
      "Illustrative example: 'Papa help, I had an accident and police are holding me. Send Rs 40,000 to my friend's UPI right now!'",
    before:
      "Agree on a simple family safe-word or verification habit with relatives.",
    during:
      "Hang up and call your family member directly on their real saved number.",
    after:
      "Report the caller number on Sanchar Saathi Chakshu and dial 1930.",
  },
  {
    id: "investment-trading",
    title: "Investment & VIP Trading Groups",
    howItWorks:
      "Victims are added to WhatsApp/Telegram groups promising guaranteed 200%–300% returns via special IPO or stock apps (often fake .apk files). Withdrawals are blocked unless you pay fake taxes.",
    warningSigns: [
      "Guaranteed high returns with zero risk.",
      "Asks you to install a trading app via WhatsApp link (.apk) instead of Play Store.",
      "Demands 15%–30% 'tax' or 'clearance fee' to withdraw profits.",
    ],
    illustrativeExample:
      "Illustrative example: 'Join our VIP institutional IPO group for guaranteed 300% monthly profit. Install our trading APK.'",
    before: "Verify brokers on SEBI's official website before investing.",
    during:
      "Never pay extra 'tax' to unlock withdrawals — that is a second trap.",
    after:
      "Preserve bank transfer UTR numbers and report at 1930 / cybercrime.gov.in.",
  },
  {
    id: "phishing-qr",
    title: "Phishing Links, Fake APKs & QR Codes",
    howItWorks:
      "Scammers send malicious Android .apk files (disguised as e-Challan, PM Kisan, or wedding invites) or ask you to scan a QR code to 'receive' a marketplace payment.",
    warningSigns: [
      "File ends in .apk sent over WhatsApp.",
      "Buyer asks you to scan a QR code or enter UPI PIN to receive money.",
      "Government scheme link does not end in .gov.in or .nic.in.",
    ],
    illustrativeExample:
      "Illustrative example: 'Traffic e-Challan pending. Install mParivahan.apk to view photo and pay fine.'",
    before:
      "Disable 'Install unknown apps' on Android. Never install APKs from WhatsApp.",
    during:
      "Delete the APK without opening it. Never scan a QR code to receive money.",
    after:
      "If installed, turn off mobile data/Wi-Fi, uninstall the app, and call 1930.",
  },
];

export default async function PlaybookPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <section
        id="on-call-now"
        className="rounded-2xl border border-rose-500/40 bg-rose-950/35 p-5 backdrop-blur-xl"
      >
        <div className="flex items-center gap-2.5 text-rose-300">
          <PhoneCall className="h-5 w-5 shrink-0" />
          <h1 className="text-lg font-bold text-white sm:text-xl">
            On a suspicious call right now? Do these 3 things:
          </h1>
        </div>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm font-medium text-slate-200">
          <li>
            HANG UP right now. Real police and banks will never punish you for
            hanging up.
          </li>
          <li>Do NOT share any OTP, PIN, or transfer any money.</li>
          <li>Call a family member or your bank&apos;s official number first.</li>
        </ol>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <Link
            href="/trusted"
            className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
          >
            Alert my trusted contact →
          </Link>
          <Link
            href="/analyse"
            className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
          >
            Check what they sent me
          </Link>
        </div>
      </section>

      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Scam Playbook
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Plain-language guides on the 7 most common scams and how to stay safe.
          {category ? ` Highlighted search: "${category}"` : ""}
        </p>
      </div>

      <div className="space-y-4">
        {PLAYBOOK_CATEGORIES.map((cat) => (
          <article
            key={cat.id}
            id={cat.id}
            className="glass-card space-y-3.5 rounded-2xl p-5"
          >
            <h3 className="flex items-center gap-2 text-base font-bold text-white sm:text-lg">
              <Shield className="h-4 w-4 text-purple-400" />
              {cat.title}
            </h3>

            <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
              {cat.howItWorks}
            </p>

            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-rose-300">
                Warning Signs
              </h4>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-xs text-slate-300 sm:text-sm">
                {cat.warningSigns.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-amber-500/30 bg-amber-950/25 p-3 text-xs italic text-amber-100">
              <span className="font-semibold not-italic text-amber-300">
                Illustrative Example:{" "}
              </span>
              {cat.illustrativeExample}
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div className="rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
                <p className="text-[11px] font-bold uppercase text-slate-400">
                  Before
                </p>
                <p className="mt-1 text-xs text-slate-200">{cat.before}</p>
              </div>
              <div className="rounded-xl bg-rose-950/30 p-3 ring-1 ring-rose-500/20">
                <p className="text-[11px] font-bold uppercase text-rose-300">
                  During
                </p>
                <p className="mt-1 text-xs text-slate-200">{cat.during}</p>
              </div>
              <div className="rounded-xl bg-emerald-950/30 p-3 ring-1 ring-emerald-500/20">
                <p className="text-[11px] font-bold uppercase text-emerald-300">
                  After
                </p>
                <p className="mt-1 text-xs text-slate-200">{cat.after}</p>
              </div>
            </div>
          </article>
        ))}
      </div>

      <section className="space-y-2.5 rounded-2xl border border-blue-500/30 bg-blue-950/25 p-5">
        <h2 className="text-base font-bold text-white">
          Official Reporting Channels (India)
        </h2>
        <ul className="space-y-1.5 text-xs text-slate-300 sm:text-sm">
          <li>
            <strong className="text-white">Cyber Crime Helpline:</strong> Call{" "}
            <span className="font-bold text-rose-400">1930</span> immediately if
            you lost money.
          </li>
          <li>
            <strong className="text-white">National Cyber Crime Portal:</strong>{" "}
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-blue-400 hover:underline"
            >
              cybercrime.gov.in <ExternalLink className="h-3 w-3" />
            </a>
          </li>
          <li>
            <strong className="text-white">
              Sanchar Saathi &ldquo;Chakshu&rdquo;:
            </strong>{" "}
            <a
              href="https://sancharsaathi.gov.in"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-blue-400 hover:underline"
            >
              sancharsaathi.gov.in <ExternalLink className="h-3 w-3" />
            </a>
          </li>
        </ul>
      </section>

      <section className="glass-card space-y-3 rounded-2xl p-5">
        <h2 className="text-base font-bold text-white">
          Recently Reported Scams
        </h2>
        {recentScams.length === 0 ? (
          <div className="flex items-start gap-2.5 rounded-xl bg-white/5 p-3.5 text-xs text-slate-400 ring-1 ring-white/10">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <p>
              No curated entries added yet. Verified advisories with source name
              and publication date can be added in{" "}
              <code>src/data/recent-scams.json</code>.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {recentScams.map((item, i) => (
              <div
                key={i}
                className="rounded-xl bg-white/5 p-3.5 ring-1 ring-white/10"
              >
                <h3 className="text-sm font-bold text-white">{item.title}</h3>
                <p className="mt-1 text-xs text-slate-300">{item.summary}</p>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  Source: {item.source_name} • Date: {item.source_date}
                  {item.source_url && (
                    <>
                      {" "}
                      •{" "}
                      <a
                        href={item.source_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-400 hover:underline"
                      >
                        Link
                      </a>
                    </>
                  )}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
