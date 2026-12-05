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
    before: "Remember: Indian police and courts NEVER do 'digital arrest' over video calls.",
    during: "Hang up immediately. Do not transfer money. Call a family member.",
    after: "If money was sent, call 1930 immediately and report at cybercrime.gov.in.",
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
    after: "Call your bank's official helpline on the back of your card and dial 1930.",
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
    after: "Block your card if details were entered and report on cybercrime.gov.in.",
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
    during: "Stop sending money immediately even if they show fake wallet profits.",
    after: "Save all Telegram/WhatsApp chats and UPI receipts, then call 1930.",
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
    before: "Agree on a simple family safe-word or verification habit with relatives.",
    during: "Hang up and call your family member directly on their real saved number.",
    after: "Report the caller number on Sanchar Saathi Chakshu and dial 1930.",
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
    during: "Never pay extra 'tax' to unlock withdrawals — that is a second trap.",
    after: "Preserve bank transfer UTR numbers and report at 1930 / cybercrime.gov.in.",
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
    before: "Disable 'Install unknown apps' on Android. Never install APKs from WhatsApp.",
    during: "Delete the APK without opening it. Never scan a QR code to receive money.",
    after: "If installed, turn off mobile data/Wi-Fi, uninstall the app, and call 1930.",
  },
];

export default async function PlaybookPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;

  return (
    <div className="space-y-8">
      {/* Urgent On-Call Guidance */}
      <section
        id="on-call-now"
        className="rounded-2xl border-4 border-red-700 bg-red-50 p-6 shadow-sm"
      >
        <div className="flex items-center gap-3 text-red-800">
          <PhoneCall className="h-8 w-8 shrink-0" />
          <h1 className="text-2xl font-extrabold sm:text-3xl">
            On a suspicious call right now? Do these 3 things:
          </h1>
        </div>
        <ol className="mt-4 list-decimal space-y-2 pl-6 text-xl font-bold text-slate-950">
          <li>HANG UP right now. Real police and banks will never punish you for hanging up.</li>
          <li>Do NOT share any OTP, PIN, or transfer any money.</li>
          <li>Call a family member or your bank&apos;s official number first.</li>
        </ol>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/trusted"
            className="rounded-xl bg-red-700 px-5 py-3 text-base font-bold text-white hover:bg-red-800"
          >
            Alert my trusted contact →
          </Link>
          <Link
            href="/analyse"
            className="rounded-xl border-2 border-slate-900 bg-white px-5 py-3 text-base font-bold text-slate-950 hover:bg-slate-100"
          >
            Check what they sent me
          </Link>
        </div>
      </section>

      <div>
        <h2 className="text-3xl font-extrabold text-slate-950">
          Scam Playbook
        </h2>
        <p className="mt-1 text-lg text-slate-700">
          Plain-language guides on the 7 most common scams and how to stay safe.
          {category ? ` Highlighted search: "${category}"` : ""}
        </p>
      </div>

      {/* Category Cards */}
      <div className="space-y-6">
        {PLAYBOOK_CATEGORIES.map((cat) => (
          <article
            key={cat.id}
            id={cat.id}
            className="space-y-4 rounded-2xl border-2 border-slate-300 bg-white p-6"
          >
            <h3 className="flex items-center gap-2 text-2xl font-bold text-slate-950">
              <Shield className="h-6 w-6 text-purple-700" />
              {cat.title}
            </h3>

            <p className="text-lg text-slate-800">{cat.howItWorks}</p>

            <div>
              <h4 className="text-base font-bold uppercase text-red-800">
                Warning Signs
              </h4>
              <ul className="mt-1 list-disc space-y-1 pl-6 text-base text-slate-900">
                {cat.warningSigns.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-base italic text-slate-900">
              <span className="font-bold not-italic text-amber-900">
                Illustrative Example:{" "}
              </span>
              {cat.illustrativeExample}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-slate-100 p-3.5">
                <p className="text-sm font-extrabold uppercase text-slate-700">
                  Before
                </p>
                <p className="mt-1 text-base text-slate-900">{cat.before}</p>
              </div>
              <div className="rounded-xl bg-red-50 p-3.5">
                <p className="text-sm font-extrabold uppercase text-red-800">
                  During
                </p>
                <p className="mt-1 text-base text-slate-900">{cat.during}</p>
              </div>
              <div className="rounded-xl bg-emerald-50 p-3.5">
                <p className="text-sm font-extrabold uppercase text-emerald-900">
                  After
                </p>
                <p className="mt-1 text-base text-slate-900">{cat.after}</p>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Official Reporting Channels */}
      <section className="space-y-3 rounded-2xl border-2 border-blue-400 bg-blue-50 p-6">
        <h2 className="text-2xl font-bold text-slate-950">
          Official Reporting Channels (India)
        </h2>
        <ul className="space-y-2 text-lg text-slate-900">
          <li>
            <strong>Cyber Crime Helpline:</strong> Call{" "}
            <span className="font-extrabold text-red-700">1930</span>{" "}
            immediately if you lost money (golden hour).
          </li>
          <li>
            <strong>National Cyber Crime Portal:</strong>{" "}
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-bold text-blue-800 underline"
            >
              cybercrime.gov.in <ExternalLink className="h-4 w-4" />
            </a>
          </li>
          <li>
            <strong>Sanchar Saathi &ldquo;Chakshu&rdquo; (Report Suspected Fraud Calls/SMS):</strong>{" "}
            <a
              href="https://sancharsaathi.gov.in"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-bold text-blue-800 underline"
            >
              sancharsaathi.gov.in <ExternalLink className="h-4 w-4" />
            </a>
          </li>
        </ul>
      </section>

      {/* Recently Reported Scams (driven by editable JSON) */}
      <section className="space-y-3 rounded-2xl border-2 border-slate-300 bg-white p-6">
        <h2 className="text-2xl font-bold text-slate-950">
          Recently Reported Scams
        </h2>
        {recentScams.length === 0 ? (
          <div className="flex items-start gap-3 rounded-xl bg-slate-100 p-4 text-base text-slate-700">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-slate-600" />
            <p>
              No curated entries added yet. Verified advisories with source name
              and publication date can be added in{" "}
              <code>src/data/recent-scams.json</code>.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentScams.map((item, i) => (
              <div
                key={i}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <h3 className="text-lg font-bold text-slate-950">
                  {item.title}
                </h3>
                <p className="mt-1 text-base text-slate-800">{item.summary}</p>
                <p className="mt-2 text-sm font-semibold text-slate-600">
                  Source: {item.source_name} • Date: {item.source_date}
                  {item.source_url && (
                    <>
                      {" "}
                      •{" "}
                      <a
                        href={item.source_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-700 underline"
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
