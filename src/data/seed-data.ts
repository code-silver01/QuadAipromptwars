import type { IdentifierType } from "@/types/bolsafe";

export interface SeedScamScript {
  id: string;
  category: string;
  script_text: string;
  source_name: string;
  source_url: string;
  source_date: string;
}

export interface SeedOfficialClaim {
  id: string;
  org: string;
  claim_pattern: string;
  fact_statement: string;
  source_name: string;
  source_url: string;
  source_date: string;
}

export interface SeedReport {
  id: string;
  identifier_type: IdentifierType;
  raw_identifier: string;
  identifier_masked: string;
  scam_category: string;
  script_excerpt: string;
  source: "seed";
  source_name: string;
  source_url: string;
  source_date: string;
}

export const SEED_SCAM_SCRIPTS: SeedScamScript[] = [
  {
    id: "sc-01",
    category: "Digital Arrest / Fake Police-CBI",
    script_text:
      "This is Mumbai Crime Branch / CBI. A parcel with your Aadhaar and illegal drugs was seized. Stay on Skype/WhatsApp video call for digital arrest verification and do not tell anyone.",
    source_name: "National Cyber Crime Reporting Portal",
    source_url: "https://cybercrime.gov.in",
    source_date: "2024-11-01",
  },
  {
    id: "sc-02",
    category: "Digital Arrest / Fake Police-CBI",
    script_text:
      "Your bank account is linked to money laundering. Transfer your balance to this RBI verification account to prove your innocence, it will be refunded after clearance.",
    source_name: "Press Information Bureau (PIB)",
    source_url: "https://pib.gov.in",
    source_date: "2024-10-18",
  },
  {
    id: "sc-03",
    category: "Digital Arrest / Fake Police-CBI",
    script_text:
      "TRAI is disconnecting your mobile number in 2 hours due to illegal advertisements. Press 9 to speak to our Delhi Police cyber officer immediately.",
    source_name: "Sanchar Saathi (DoT)",
    source_url: "https://sancharsaathi.gov.in",
    source_date: "2024-09-20",
  },
  {
    id: "sc-04",
    category: "Digital Arrest / Fake Police-CBI",
    script_text:
      "Non-bailable arrest warrant has been issued by Enforcement Directorate. Do not disconnect the call or leave your room until statement is recorded on video.",
    source_name: "National Cyber Crime Reporting Portal",
    source_url: "https://cybercrime.gov.in",
    source_date: "2024-11-12",
  },
  {
    id: "sc-05",
    category: "Digital Arrest / Fake Police-CBI",
    script_text:
      "Narcotics Control Bureau found 5 passports and MDMA in a FedEx parcel booked with your PAN card. Pay court security deposit now to avoid immediate arrest.",
    source_name: "Press Information Bureau (PIB)",
    source_url: "https://pib.gov.in",
    source_date: "2024-08-15",
  },
  {
    id: "sc-06",
    category: "Bank & KYC",
    script_text:
      "Dear customer, your SBI YONO account will be blocked today. Update your PAN and KYC immediately by clicking this link and entering your netbanking password and OTP.",
    source_name: "Reserve Bank of India (RBI Kehta Hai)",
    source_url: "https://rbi.org.in",
    source_date: "2024-07-10",
  },
  {
    id: "sc-07",
    category: "Bank & KYC",
    script_text:
      "Your HDFC credit card reward points worth Rs 9,850 are expiring tonight. Redeem now via this link and share the 6-digit OTP to credit cash to your card.",
    source_name: "Reserve Bank of India (RBI Kehta Hai)",
    source_url: "https://rbi.org.in",
    source_date: "2024-08-05",
  },
  {
    id: "sc-08",
    category: "Bank & KYC",
    script_text:
      "I am calling from your bank KYC department. Download AnyDesk or QuickSupport app and share the 9-digit code so we can complete your video KYC.",
    source_name: "Reserve Bank of India (RBI Kehta Hai)",
    source_url: "https://rbi.org.in",
    source_date: "2024-06-22",
  },
  {
    id: "sc-09",
    category: "Bank & KYC",
    script_text:
      "Your electricity connection will be disconnected tonight at 9:30 PM because previous bill did not update. Call this personal mobile number immediately.",
    source_name: "National Cyber Crime Reporting Portal",
    source_url: "https://cybercrime.gov.in",
    source_date: "2024-09-02",
  },
  {
    id: "sc-10",
    category: "Bank & KYC",
    script_text:
      "Enter your UPI PIN to receive your Rs 5,000 cashback refund. Do not worry, entering PIN is only to verify your receiving account.",
    source_name: "Reserve Bank of India (RBI Kehta Hai)",
    source_url: "https://rbi.org.in",
    source_date: "2024-05-19",
  },
  {
    id: "sc-11",
    category: "Courier / Parcel",
    script_text:
      "India Post: Your parcel could not be delivered due to incomplete address. Update your address within 24 hours on this link and pay Rs 25 redelivery fee.",
    source_name: "Press Information Bureau (PIB)",
    source_url: "https://pib.gov.in",
    source_date: "2024-10-03",
  },
  {
    id: "sc-12",
    category: "Courier / Parcel",
    script_text:
      "Customs department has held your international courier parcel. Pay customs clearance charge via UPI to release the package today.",
    source_name: "National Cyber Crime Reporting Portal",
    source_url: "https://cybercrime.gov.in",
    source_date: "2024-09-14",
  },
  {
    id: "sc-13",
    category: "Courier / Parcel",
    script_text:
      "Your DHL/BlueDart shipment is returned to warehouse. Click the shortened link and enter debit card details for address re-confirmation.",
    source_name: "National Cyber Crime Reporting Portal",
    source_url: "https://cybercrime.gov.in",
    source_date: "2024-08-29",
  },
  {
    id: "sc-14",
    category: "Fake Jobs",
    script_text:
      "Work from home part-time job: Earn Rs 3,000 to Rs 8,000 daily by liking YouTube videos and rating hotels. Message our HR on Telegram to start.",
    source_name: "National Cyber Crime Reporting Portal",
    source_url: "https://cybercrime.gov.in",
    source_date: "2024-10-25",
  },
  {
    id: "sc-15",
    category: "Fake Jobs",
    script_text:
      "Congratulations, you are shortlisted for Tata/Infosys work-from-home role. Pay Rs 1,999 refundable laptop security deposit and registration fee to confirm offer letter.",
    source_name: "National Cyber Crime Reporting Portal",
    source_url: "https://cybercrime.gov.in",
    source_date: "2024-09-11",
  },
  {
    id: "sc-16",
    category: "Fake Jobs",
    script_text:
      "Prepaid merchant task: Deposit Rs 5,000 in our task portal to unlock Rs 6,500 commission. Complete 3 tasks to withdraw your full wallet balance.",
    source_name: "National Cyber Crime Reporting Portal",
    source_url: "https://cybercrime.gov.in",
    source_date: "2024-11-04",
  },
  {
    id: "sc-17",
    category: "Fake Jobs",
    script_text:
      "Government railway/airport recruitment direct joining without exam. Pay processing fee of Rs 3,500 to this UPI ID for medical verification.",
    source_name: "Press Information Bureau (PIB)",
    source_url: "https://pib.gov.in",
    source_date: "2024-07-28",
  },
  {
    id: "sc-18",
    category: "AI Voice-Clone Family Emergency",
    script_text:
      "Papa/Mom please help me, I met with an accident and police are holding me. My phone is broken, I am calling from a friend's number. Send Rs 40,000 on UPI urgently.",
    source_name: "National Cyber Crime Reporting Portal",
    source_url: "https://cybercrime.gov.in",
    source_date: "2024-10-30",
  },
  {
    id: "sc-19",
    category: "AI Voice-Clone Family Emergency",
    script_text:
      "This is Inspector Sharma, your son has been detained in a police raid with friends. Send Rs 50,000 immediately to settle the case before FIR is filed, do not call anyone.",
    source_name: "National Cyber Crime Reporting Portal",
    source_url: "https://cybercrime.gov.in",
    source_date: "2024-11-08",
  },
  {
    id: "sc-20",
    category: "AI Voice-Clone Family Emergency",
    script_text:
      "Hi, I am stuck at the hospital/airport and my UPI is blocked. Can you transfer Rs 25,000 to this nurse/agent UPI right now? I will pay you back tonight.",
    source_name: "National Cyber Crime Reporting Portal",
    source_url: "https://cybercrime.gov.in",
    source_date: "2024-09-19",
  },
  {
    id: "sc-21",
    category: "Investment / Trading",
    script_text:
      "Join our VIP institutional stock market WhatsApp group for 300% guaranteed monthly returns on IPO allotments and block trades. Install our special trading APK.",
    source_name: "Reserve Bank of India (RBI Kehta Hai)",
    source_url: "https://rbi.org.in",
    source_date: "2024-10-12",
  },
  {
    id: "sc-22",
    category: "Investment / Trading",
    script_text:
      "Your trading wallet shows Rs 18 lakh profit. To withdraw your money, you must first pay 15% tax and platform clearance fee into our bank account.",
    source_name: "National Cyber Crime Reporting Portal",
    source_url: "https://cybercrime.gov.in",
    source_date: "2024-11-02",
  },
  {
    id: "sc-23",
    category: "Investment / Trading",
    script_text:
      "Guaranteed crypto arbitrage bot managed by SEBI-registered analyst. Minimum deposit Rs 10,000, daily profit withdrawal directly to UPI.",
    source_name: "National Cyber Crime Reporting Portal",
    source_url: "https://cybercrime.gov.in",
    source_date: "2024-08-21",
  },
  {
    id: "sc-24",
    category: "Phishing / Malicious Links / QR",
    script_text:
      "Scan this QR code to receive your OLX/Facebook Marketplace payment of Rs 15,000 from army officer buyer.",
    source_name: "National Cyber Crime Reporting Portal",
    source_url: "https://cybercrime.gov.in",
    source_date: "2024-06-15",
  },
  {
    id: "sc-25",
    category: "Phishing / Malicious Links / QR",
    script_text:
      "Traffic e-Challan pending Rs 2,000. Download this mParivahan.apk file on WhatsApp to view violation photo and pay fine before license suspension.",
    source_name: "Press Information Bureau (PIB)",
    source_url: "https://pib.gov.in",
    source_date: "2024-10-09",
  },
  {
    id: "sc-26",
    category: "Phishing / Malicious Links / QR",
    script_text:
      "PM Kisan / Ladli Behna yojana Rs 6,000 subsidy approved. Download government scheme APK from WhatsApp and enter Aadhaar and bank account details.",
    source_name: "Press Information Bureau (PIB)",
    source_url: "https://pib.gov.in",
    source_date: "2024-09-28",
  },
  {
    id: "sc-27",
    category: "Phishing / Malicious Links / QR",
    script_text:
      "Your Aadhaar biometrics are locked. Update Aadhaar online at this third-party website and share the UIDAI OTP sent to your phone.",
    source_name: "Press Information Bureau (PIB)",
    source_url: "https://pib.gov.in",
    source_date: "2024-07-17",
  },
  {
    id: "sc-28",
    category: "Bank & KYC",
    script_text:
      "Your FASTag is blacklisted due to incomplete KYC. Click this link to upload RC and pay Rs 500 reactivation charge.",
    source_name: "National Cyber Crime Reporting Portal",
    source_url: "https://cybercrime.gov.in",
    source_date: "2024-08-08",
  },
  {
    id: "sc-29",
    category: "Bank & KYC",
    script_text:
      "Income Tax Department: You have an unclaimed tax refund of Rs 14,280. Click here and enter your debit card CVV and ATM PIN to claim.",
    source_name: "Press Information Bureau (PIB)",
    source_url: "https://pib.gov.in",
    source_date: "2024-08-01",
  },
  {
    id: "sc-30",
    category: "Bank & KYC",
    script_text:
      "Instant personal loan approved in 5 minutes with zero documents. Install our loan app and grant contacts and gallery permissions.",
    source_name: "Reserve Bank of India (RBI Kehta Hai)",
    source_url: "https://rbi.org.in",
    source_date: "2024-06-30",
  },
  {
    id: "sc-31",
    category: "Digital Arrest / Fake Police-CBI",
    script_text:
      "We are calling from Telecom Department DoT. Someone opened a SIM card on your Aadhaar in Mumbai for extortion. Stay on call while we connect you to Cyber Police.",
    source_name: "Sanchar Saathi (DoT)",
    source_url: "https://sancharsaathi.gov.in",
    source_date: "2024-10-14",
  },
  {
    id: "sc-32",
    category: "Digital Arrest / Fake Police-CBI",
    script_text:
      "Do not inform your family or bank manager because this is a confidential Supreme Court investigation. Keep your camera on until RBI verification completes.",
    source_name: "National Cyber Crime Reporting Portal",
    source_url: "https://cybercrime.gov.in",
    source_date: "2024-11-10",
  },
  {
    id: "sc-33",
    category: "Bank & KYC",
    script_text:
      "I accidentally sent Rs 10,000 to your UPI number. Please check this SMS and send Rs 10,000 back immediately to my second UPI ID.",
    source_name: "National Cyber Crime Reporting Portal",
    source_url: "https://cybercrime.gov.in",
    source_date: "2024-07-04",
  },
  {
    id: "sc-34",
    category: "Phishing / Malicious Links / QR",
    script_text:
      "Wedding invitation card attached as WeddingCard.apk. Please install the app to view venue location and photos.",
    source_name: "National Cyber Crime Reporting Portal",
    source_url: "https://cybercrime.gov.in",
    source_date: "2024-11-05",
  },
  {
    id: "sc-35",
    category: "Fake Jobs",
    script_text:
      "Data entry typing project: Earn Rs 25,000 per week. Sign agreement and pay Rs 5,000 penalty if accuracy is below 95%.",
    source_name: "National Cyber Crime Reporting Portal",
    source_url: "https://cybercrime.gov.in",
    source_date: "2024-06-11",
  },
  {
    id: "sc-36",
    category: "Investment / Trading",
    script_text:
      "Double your money in 15 days through our automated forex/gold trading desk. Send USDT or IMPS to our agent account.",
    source_name: "Reserve Bank of India (RBI Kehta Hai)",
    source_url: "https://rbi.org.in",
    source_date: "2024-07-22",
  },
  {
    id: "sc-37",
    category: "Courier / Parcel",
    script_text:
      "Your international parcel contains suspicious items. Pay Rs 12,000 customs inspection fee to avoid police FIR at your address.",
    source_name: "National Cyber Crime Reporting Portal",
    source_url: "https://cybercrime.gov.in",
    source_date: "2024-09-07",
  },
  {
    id: "sc-38",
    category: "Bank & KYC",
    script_text:
      "Your EPFO / PF claim is stuck. Share your UAN password and OTP with our helpline agent on WhatsApp to release funds today.",
    source_name: "Press Information Bureau (PIB)",
    source_url: "https://pib.gov.in",
    source_date: "2024-08-19",
  },
  {
    id: "sc-39",
    category: "Phishing / Malicious Links / QR",
    script_text:
      "Your WhatsApp account is being logged in on another device. Read out the 6-digit verification code or dial *401* followed by this number for call forwarding.",
    source_name: "Sanchar Saathi (DoT)",
    source_url: "https://sancharsaathi.gov.in",
    source_date: "2024-09-25",
  },
  {
    id: "sc-40",
    category: "Bank & KYC",
    script_text:
      "Your credit card annual fee of Rs 4,999 is about to be deducted. Click this link and enter card number and OTP to cancel the charge.",
    source_name: "Reserve Bank of India (RBI Kehta Hai)",
    source_url: "https://rbi.org.in",
    source_date: "2024-10-01",
  },
];

export const SEED_OFFICIAL_CLAIMS: SeedOfficialClaim[] = [
  {
    id: "oc-01",
    org: "Police / CBI / ED / NCB",
    claim_pattern: "digital arrest|video call|skype|stay on call|do not disconnect|warrant",
    fact_statement:
      "Indian police, CBI, ED, and courts NEVER conduct 'digital arrest' or interrogate citizens over WhatsApp/Skype video calls.",
    source_name: "Press Information Bureau (PIB)",
    source_url: "https://pib.gov.in",
    source_date: "2024-10-27",
  },
  {
    id: "oc-02",
    org: "Police / CBI / RBI",
    claim_pattern: "transfer|verification account|security deposit|rbi account|safe account|clearance fee",
    fact_statement:
      "No police agency, court, or RBI ever asks citizens to transfer money to a 'verification' or 'RBI-monitored' account to prove innocence.",
    source_name: "National Cyber Crime Reporting Portal",
    source_url: "https://cybercrime.gov.in",
    source_date: "2024-11-01",
  },
  {
    id: "oc-03",
    org: "Banks (SBI, HDFC, ICICI, Axis, RBI)",
    claim_pattern: "otp|pin|cvv|password|mpin|upi pin",
    fact_statement:
      "Banks and RBI NEVER ask for your OTP, ATM PIN, UPI PIN, CVV, or netbanking password over phone, SMS, or WhatsApp.",
    source_name: "Reserve Bank of India (RBI Kehta Hai)",
    source_url: "https://rbi.org.in",
    source_date: "2024-07-10",
  },
  {
    id: "oc-04",
    org: "UPI / Payment Apps",
    claim_pattern: "receive money|cashback|refund|scan qr|enter pin to receive",
    fact_statement:
      "You NEVER need to enter your UPI PIN or scan a QR code to RECEIVE money. Entering a UPI PIN only deducts money.",
    source_name: "Reserve Bank of India (RBI Kehta Hai)",
    source_url: "https://rbi.org.in",
    source_date: "2024-05-19",
  },
  {
    id: "oc-05",
    org: "Department of Telecommunications (DoT / TRAI)",
    claim_pattern: "trai|sim|disconnect|mobile number blocked|press 9",
    fact_statement:
      "DoT/TRAI does NOT make automated calls threatening mobile disconnection or asking you to press 9 to speak to police.",
    source_name: "Sanchar Saathi (DoT)",
    source_url: "https://sancharsaathi.gov.in",
    source_date: "2024-09-20",
  },
  {
    id: "oc-06",
    org: "Banks / Customer Care",
    claim_pattern: "anydesk|teamviewer|quicksupport|rustdesk|screen share|remote",
    fact_statement:
      "Legitimate banks and customer care NEVER ask you to install remote screen-sharing apps like AnyDesk, TeamViewer, or QuickSupport.",
    source_name: "Reserve Bank of India (RBI Kehta Hai)",
    source_url: "https://rbi.org.in",
    source_date: "2024-06-22",
  },
  {
    id: "oc-07",
    org: "India Post / Courier",
    claim_pattern: "india post|parcel|incomplete address|redelivery|customs",
    fact_statement:
      "India Post does NOT send SMS links demanding Rs 25 or card details to update delivery addresses.",
    source_name: "Press Information Bureau (PIB)",
    source_url: "https://pib.gov.in",
    source_date: "2024-10-03",
  },
  {
    id: "oc-08",
    org: "Government / Traffic Police (Parivahan)",
    claim_pattern: "challan|parivahan|.apk|install app|weddingcard",
    fact_statement:
      "Official government departments NEVER send .apk files over WhatsApp to pay traffic challans or view documents.",
    source_name: "Press Information Bureau (PIB)",
    source_url: "https://pib.gov.in",
    source_date: "2024-10-09",
  },
  {
    id: "oc-09",
    org: "Electricity Boards",
    claim_pattern: "electricity|power|disconnect tonight|9:30 pm|bill not updated",
    fact_statement:
      "Electricity utilities do NOT threaten same-night disconnection via personal mobile numbers or WhatsApp messages.",
    source_name: "National Cyber Crime Reporting Portal",
    source_url: "https://cybercrime.gov.in",
    source_date: "2024-09-02",
  },
  {
    id: "oc-10",
    org: "Income Tax Department",
    claim_pattern: "tax refund|income tax|unclaimed refund",
    fact_statement:
      "Income Tax refunds are credited directly to pre-validated bank accounts; the department never asks for card/CVV details via SMS links.",
    source_name: "Press Information Bureau (PIB)",
    source_url: "https://pib.gov.in",
    source_date: "2024-08-01",
  },
  {
    id: "oc-11",
    org: "Government Agencies / Police",
    claim_pattern: "upi|personal id|fine|penalty",
    fact_statement:
      "No government authority or police department collects fines or penalties via UPI transfers to a personal UPI ID.",
    source_name: "National Cyber Crime Reporting Portal",
    source_url: "https://cybercrime.gov.in",
    source_date: "2024-11-01",
  },
  {
    id: "oc-12",
    org: "Employers / Recruitment Agencies",
    claim_pattern: "registration fee|laptop deposit|prepaid task|telegram|like youtube",
    fact_statement:
      "Genuine employers NEVER ask job seekers to pay security deposits, registration fees, or prepaid task money to earn a salary.",
    source_name: "National Cyber Crime Reporting Portal",
    source_url: "https://cybercrime.gov.in",
    source_date: "2024-10-25",
  },
  {
    id: "oc-13",
    org: "SEBI / Stock Exchanges",
    claim_pattern: "guaranteed return|300%|vip whatsapp|ipo allotment|trading apk",
    fact_statement:
      "No legitimate investment platform guarantees fixed high returns or operates VIP stock allotments via unknown WhatsApp groups and APK downloads.",
    source_name: "Reserve Bank of India (RBI Kehta Hai)",
    source_url: "https://rbi.org.in",
    source_date: "2024-10-12",
  },
  {
    id: "oc-14",
    org: "UIDAI / Aadhaar",
    claim_pattern: "aadhaar|biometrics locked|uidai otp",
    fact_statement:
      "Aadhaar updates are only done on official uidai.gov.in portals or Aadhaar Seva Kendras, never via third-party WhatsApp links.",
    source_name: "Press Information Bureau (PIB)",
    source_url: "https://pib.gov.in",
    source_date: "2024-07-17",
  },
  {
    id: "oc-15",
    org: "Telecom Operators",
    claim_pattern: "*401*|call forwarding",
    fact_statement:
      "Dialing codes like *401* followed by an unknown number activates call forwarding, letting scammers intercept your OTP calls.",
    source_name: "Sanchar Saathi (DoT)",
    source_url: "https://sancharsaathi.gov.in",
    source_date: "2024-09-25",
  },
];

export const SEED_REPORTS: SeedReport[] = [
  { id: "rep-01", identifier_type: "phone", raw_identifier: "+919800001001", identifier_masked: "98******01", scam_category: "Digital Arrest / Fake Police-CBI", script_excerpt: "Claimed to be Mumbai Crime Branch regarding seized FedEx parcel.", source: "seed", source_name: "Demo data (cybercrime.gov.in)", source_url: "https://cybercrime.gov.in", source_date: "2024-11-01" },
  { id: "rep-02", identifier_type: "phone", raw_identifier: "+919800001002", identifier_masked: "98******02", scam_category: "Digital Arrest / Fake Police-CBI", script_excerpt: "Threatened TRAI SIM disconnection in 2 hours; pressed 9 for fake cyber police.", source: "seed", source_name: "Demo data (sancharsaathi.gov.in)", source_url: "https://sancharsaathi.gov.in", source_date: "2024-10-20" },
  { id: "rep-03", identifier_type: "phone", raw_identifier: "+447700900103", identifier_masked: "44******03", scam_category: "Digital Arrest / Fake Police-CBI", script_excerpt: "Foreign number claiming to be CBI officer demanding video call.", source: "seed", source_name: "Demo data (cybercrime.gov.in)", source_url: "https://cybercrime.gov.in", source_date: "2024-11-05" },
  { id: "rep-04", identifier_type: "phone", raw_identifier: "+919800001004", identifier_masked: "98******04", scam_category: "Bank & KYC", script_excerpt: "Asked to install AnyDesk for SBI KYC update.", source: "seed", source_name: "Demo data (rbi.org.in)", source_url: "https://rbi.org.in", source_date: "2024-09-12" },
  { id: "rep-05", identifier_type: "phone", raw_identifier: "+919800001005", identifier_masked: "98******05", scam_category: "Bank & KYC", script_excerpt: "Electricity disconnection threat tonight at 9:30 PM.", source: "seed", source_name: "Demo data (cybercrime.gov.in)", source_url: "https://cybercrime.gov.in", source_date: "2024-09-02" },
  { id: "rep-06", identifier_type: "phone", raw_identifier: "+919800001006", identifier_masked: "98******06", scam_category: "AI Voice-Clone Family Emergency", script_excerpt: "Cloned relative voice asking for urgent accident hospital UPI transfer.", source: "seed", source_name: "Demo data (cybercrime.gov.in)", source_url: "https://cybercrime.gov.in", source_date: "2024-10-30" },
  { id: "rep-07", identifier_type: "phone", raw_identifier: "+919800001007", identifier_masked: "98******07", scam_category: "Fake Jobs", script_excerpt: "WhatsApp recruiter offering Rs 5,000/day for YouTube likes.", source: "seed", source_name: "Demo data (cybercrime.gov.in)", source_url: "https://cybercrime.gov.in", source_date: "2024-10-25" },
  { id: "rep-08", identifier_type: "phone", raw_identifier: "+919800001008", identifier_masked: "98******08", scam_category: "Courier / Parcel", script_excerpt: "Fake customs officer demanding Rs 12,000 parcel clearance.", source: "seed", source_name: "Demo data (cybercrime.gov.in)", source_url: "https://cybercrime.gov.in", source_date: "2024-09-14" },
  { id: "rep-09", identifier_type: "upi", raw_identifier: "cbiverify.demo@okaxis", identifier_masked: "cb***@okaxis", scam_category: "Digital Arrest / Fake Police-CBI", script_excerpt: "Demanded 'RBI verification deposit' to personal UPI handle.", source: "seed", source_name: "Demo data (cybercrime.gov.in)", source_url: "https://cybercrime.gov.in", source_date: "2024-11-01" },
  { id: "rep-10", identifier_type: "upi", raw_identifier: "customsfine.demo@ybl", identifier_masked: "cu***@ybl", scam_category: "Courier / Parcel", script_excerpt: "Requested customs release fee via personal UPI.", source: "seed", source_name: "Demo data (cybercrime.gov.in)", source_url: "https://cybercrime.gov.in", source_date: "2024-10-15" },
  { id: "rep-11", identifier_type: "upi", raw_identifier: "jobportal.demo@oksbi", identifier_masked: "jo***@oksbi", scam_category: "Fake Jobs", script_excerpt: "Collected Rs 1,999 refundable laptop security deposit.", source: "seed", source_name: "Demo data (cybercrime.gov.in)", source_url: "https://cybercrime.gov.in", source_date: "2024-09-11" },
  { id: "rep-12", identifier_type: "upi", raw_identifier: "viptrade.demo@okicici", identifier_masked: "vi***@okicici", scam_category: "Investment / Trading", script_excerpt: "Prepaid VIP stock group deposit UPI.", source: "seed", source_name: "Demo data (rbi.org.in)", source_url: "https://rbi.org.in", source_date: "2024-10-12" },
  { id: "rep-13", identifier_type: "upi", raw_identifier: "kycrefund.demo@paytm", identifier_masked: "ky***@paytm", scam_category: "Bank & KYC", script_excerpt: "Sent collect request disguised as Rs 5,000 cashback.", source: "seed", source_name: "Demo data (rbi.org.in)", source_url: "https://rbi.org.in", source_date: "2024-08-05" },
  { id: "rep-14", identifier_type: "upi", raw_identifier: "emergencyhelp.demo@ibl", identifier_masked: "em***@ibl", scam_category: "AI Voice-Clone Family Emergency", script_excerpt: "Used in AI voice-clone police station emergency call.", source: "seed", source_name: "Demo data (cybercrime.gov.in)", source_url: "https://cybercrime.gov.in", source_date: "2024-11-08" },
  { id: "rep-15", identifier_type: "url", raw_identifier: "https://sbi-kyc-update-alert.example.com", identifier_masked: "sbi-kyc-update-alert.example.com", scam_category: "Bank & KYC", script_excerpt: "Lookalike SBI KYC phishing domain.", source: "seed", source_name: "Demo data (rbi.org.in)", source_url: "https://rbi.org.in", source_date: "2024-07-10" },
  { id: "rep-16", identifier_type: "url", raw_identifier: "https://indiapost-track-fee.example.com", identifier_masked: "indiapost-track-fee.example.com", scam_category: "Courier / Parcel", script_excerpt: "Fake India Post Rs 25 redelivery fee phishing page.", source: "seed", source_name: "Demo data (pib.gov.in)", source_url: "https://pib.gov.in", source_date: "2024-10-03" },
  { id: "rep-17", identifier_type: "url", raw_identifier: "https://hdfc-rewards-claim.example.com", identifier_masked: "hdfc-rewards-claim.example.com", scam_category: "Bank & KYC", script_excerpt: "Fake credit card reward points redemption site.", source: "seed", source_name: "Demo data (rbi.org.in)", source_url: "https://rbi.org.in", source_date: "2024-08-05" },
  { id: "rep-18", identifier_type: "url", raw_identifier: "https://parivahan-echallan-apk.example.com", identifier_masked: "parivahan-echallan-apk.example.com", scam_category: "Phishing / Malicious Links / QR", script_excerpt: "Distributes malicious mParivahan APK over WhatsApp.", source: "seed", source_name: "Demo data (pib.gov.in)", source_url: "https://pib.gov.in", source_date: "2024-10-09" },
  { id: "rep-19", identifier_type: "url", raw_identifier: "https://pmkisan-subsidy-apply.example.com", identifier_masked: "pmkisan-subsidy-apply.example.com", scam_category: "Phishing / Malicious Links / QR", script_excerpt: "Non-.gov.in site harvesting Aadhaar and bank details.", source: "seed", source_name: "Demo data (pib.gov.in)", source_url: "https://pib.gov.in", source_date: "2024-09-28" },
  { id: "rep-20", identifier_type: "url", raw_identifier: "https://vip-ipo-allotment.example.com", identifier_masked: "vip-ipo-allotment.example.com", scam_category: "Investment / Trading", script_excerpt: "Fake institutional trading portal blocking withdrawals.", source: "seed", source_name: "Demo data (cybercrime.gov.in)", source_url: "https://cybercrime.gov.in", source_date: "2024-11-02" },
  { id: "rep-21", identifier_type: "org", raw_identifier: "Mumbai Crime Branch Digital Arrest Desk", identifier_masked: "Mumbai Crime Branch Digital Arrest Desk", scam_category: "Digital Arrest / Fake Police-CBI", script_excerpt: "Impersonated police unit conducting Skype interrogations.", source: "seed", source_name: "Demo data (cybercrime.gov.in)", source_url: "https://cybercrime.gov.in", source_date: "2024-11-01" },
  { id: "rep-22", identifier_type: "org", raw_identifier: "TRAI Disconnection Helpline", identifier_masked: "TRAI Disconnection Helpline", scam_category: "Digital Arrest / Fake Police-CBI", script_excerpt: "Fake automated telecom disconnection warning.", source: "seed", source_name: "Demo data (sancharsaathi.gov.in)", source_url: "https://sancharsaathi.gov.in", source_date: "2024-09-20" },
  { id: "rep-23", identifier_type: "phone", raw_identifier: "+919800001023", identifier_masked: "98******23", scam_category: "Phishing / Malicious Links / QR", script_excerpt: "Asked victim to dial *401* to forward OTP calls.", source: "seed", source_name: "Demo data (sancharsaathi.gov.in)", source_url: "https://sancharsaathi.gov.in", source_date: "2024-09-25" },
  { id: "rep-24", identifier_type: "phone", raw_identifier: "+919800001024", identifier_masked: "98******24", scam_category: "Fake Jobs", script_excerpt: "Telegram prepaid task scam demanding Rs 5,000 recharge.", source: "seed", source_name: "Demo data (cybercrime.gov.in)", source_url: "https://cybercrime.gov.in", source_date: "2024-11-04" },
  { id: "rep-25", identifier_type: "upi", raw_identifier: "fastagkyc.demo@okaxis", identifier_masked: "fa***@okaxis", scam_category: "Bank & KYC", script_excerpt: "Demanded Rs 500 FASTag unblocking fee.", source: "seed", source_name: "Demo data (cybercrime.gov.in)", source_url: "https://cybercrime.gov.in", source_date: "2024-08-08" },
  { id: "rep-26", identifier_type: "upi", raw_identifier: "taxclaim.demo@ybl", identifier_masked: "ta***@ybl", scam_category: "Bank & KYC", script_excerpt: "Fake Income Tax refund verification UPI.", source: "seed", source_name: "Demo data (pib.gov.in)", source_url: "https://pib.gov.in", source_date: "2024-08-01" },
  { id: "rep-27", identifier_type: "url", raw_identifier: "https://uidai-biometric-unlock.example.com", identifier_masked: "uidai-biometric-unlock.example.com", scam_category: "Phishing / Malicious Links / QR", script_excerpt: "Fake Aadhaar portal outside gov.in.", source: "seed", source_name: "Demo data (pib.gov.in)", source_url: "https://pib.gov.in", source_date: "2024-07-17" },
  { id: "rep-28", identifier_type: "url", raw_identifier: "https://icici-kyc-verify.example.com", identifier_masked: "icici-kyc-verify.example.com", scam_category: "Bank & KYC", script_excerpt: "Fake bank KYC link harvesting netbanking credentials.", source: "seed", source_name: "Demo data (rbi.org.in)", source_url: "https://rbi.org.in", source_date: "2024-06-22" },
  { id: "rep-29", identifier_type: "phone", raw_identifier: "+919800001029", identifier_masked: "98******29", scam_category: "Investment / Trading", script_excerpt: "Promised 300% monthly returns in WhatsApp VIP stock group.", source: "seed", source_name: "Demo data (rbi.org.in)", source_url: "https://rbi.org.in", source_date: "2024-10-12" },
  { id: "rep-30", identifier_type: "org", raw_identifier: "RBI Safe Account Clearance Cell", identifier_masked: "RBI Safe Account Clearance Cell", scam_category: "Digital Arrest / Fake Police-CBI", script_excerpt: "Fabricated RBI unit asking victims to park savings in mule accounts.", source: "seed", source_name: "Demo data (rbi.org.in)", source_url: "https://rbi.org.in", source_date: "2024-10-18" },
];
