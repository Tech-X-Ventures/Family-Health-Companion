// Bilingual UI copy (Hindi first, English second) and the built-in UIP
// vaccination reference schedule. The schedule is reference data from India's
// Universal Immunisation Programme — it becomes a child's own record only
// when a parent marks a vaccine as given.

export type Lang = "hi" | "en";

const STRINGS = {
  today: { hi: "आज", en: "Today" },
  family: { hi: "परिवार", en: "Family" },
  vaccines: { hi: "टीके", en: "Vaccines" },
  doctor: { hi: "डॉक्टर", en: "Doctor" },
  reports: { hi: "रिपोर्ट", en: "Reports" },
  proof: { hi: "सबूत", en: "Proof" },
  todaysMedicines: { hi: "आज की दवाइयाँ", en: "Today's medicines" },
  listenSummary: { hi: "आज का हाल सुनिए", en: "Hear today's summary" },
  stopListening: { hi: "रोकिए", en: "Stop" },
  noMembersYet: {
    hi: "सबसे पहले अपने परिवार के सदस्य जोड़िए — माँ, पिताजी, बच्चे, दादा-दादी। फिर हर किसी की दवा, टीके और रिपोर्ट यहीं संभलेंगे।",
    en: "Start by adding your family members — mother, father, children, grandparents. Then everyone's medicines, vaccines and reports stay in one place.",
  },
  addMember: { hi: "सदस्य जोड़िए", en: "Add member" },
  addFirstMember: { hi: "पहला सदस्य जोड़िए", en: "Add the first member" },
  name: { hi: "नाम", en: "Name" },
  namePlaceholder: { hi: "जैसे: राम कुमार", en: "e.g. Ram Kumar" },
  relation: { hi: "रिश्ता", en: "Relation" },
  relationPlaceholder: { hi: "जैसे: पिताजी, माँ, बेटा, दादी", en: "e.g. Father, Mother, Son, Dadi" },
  birthDate: { hi: "जन्म तारीख़", en: "Date of birth" },
  optional: { hi: "(चाहें तो)", en: "(optional)" },
  notes: { hi: "नोट", en: "Note" },
  save: { hi: "सहेजिए", en: "Save" },
  cancel: { hi: "रद्द करें", en: "Cancel" },
  edit: { hi: "बदलिए", en: "Edit" },
  remove: { hi: "हटाइए", en: "Delete" },
  addMedicine: { hi: "दवा जोड़िए", en: "Add medicine" },
  medicineName: { hi: "दवा का नाम", en: "Medicine name" },
  medicinePlaceholder: { hi: "जैसे: Metformin 500", en: "e.g. Metformin 500" },
  doseAmount: { hi: "खुराक", en: "Dose" },
  dosePlaceholder: { hi: "जैसे: 1 गोली, 2 चम्मच", en: "e.g. 1 tablet, 2 spoons" },
  doseTimes: { hi: "दवा के समय", en: "Dose times" },
  addTime: { hi: "समय जोड़िए", en: "Add time" },
  courseStart: { hi: "कोर्स शुरू", en: "Course starts" },
  courseEnd: { hi: "कोर्स खत्म", en: "Course ends" },
  forWhom: { hi: "किसके लिए", en: "For whom" },
  taken: { hi: "दवा ली", en: "Taken" },
  missed: { hi: "छूट गई", en: "Missed" },
  markTaken: { hi: "ली — निशान लगाइए", en: "Mark taken" },
  markMissed: { hi: "छूट गई", en: "Missed" },
  undo: { hi: "निशान हटाइए", en: "Undo mark" },
  confirmedBy: { hi: "पुष्टि की", en: "Confirmed by" },
  whoConfirmed: { hi: "किसने पुष्टि की?", en: "Who confirmed?" },
  self: { hi: "खुद", en: "Self" },
  photoProof: { hi: "अभी कैमरे से फ़ोटो लीजिए", en: "Take a photo now with the camera" },
  photoAttached: { hi: "फ़ोटो जुड़ा है", en: "Photo attached" },
  viewPhoto: { hi: "फ़ोटो देखिए", en: "View photo" },
  photoLiveOnly: {
    hi: "सबूत की फ़ोटो सिर्फ़ अभी, इसी समय कैमरे से ली जा सकती है — गैलरी से फ़ोटो चुनने का कोई विकल्प ही नहीं है।",
    en: "A proof photo can only be taken right now with the camera — there is no option to pick one from the gallery.",
  },
  takePhotoNow: { hi: "फ़ोटो खींचिए", en: "Take photo" },
  retakePhoto: { hi: "दोबारा फ़ोटो लीजिए", en: "Retake photo" },
  removePhoto: { hi: "फ़ोटो हटाइए", en: "Remove photo" },
  cameraError: {
    hi: "कैमरा नहीं खुल पाया। कैमरे की अनुमति दीजिए — सबूत की फ़ोटो सिर्फ़ कैमरे से ही ली जा सकती है, गैलरी से नहीं। दवा बिना फ़ोटो के भी \"ली\" mark हो सकती है।",
    en: "Could not open the camera. Please allow camera access — a proof photo can only be taken with the camera, never picked from the gallery. The dose can still be marked taken without a photo.",
  },
  photoTakenAt: { hi: "फ़ोटो लिया गया", en: "Photo taken" },
  photoHonestNote: {
    hi: "साफ़ बात: ऐप फ़ोटो के अंदर क्या है, यह खुद नहीं जाँच सकता। फ़ोटो सही है या नहीं — यह परिवार का कोई दूसरा सदस्य देखकर बताएगा।",
    en: "Plainly put: the app cannot judge what is inside a photo. Whether it is right is decided by another family member who looks at it — not by the app.",
  },
  verifyPending: { hi: "जाँच बाकी है", en: "Check pending" },
  verifyVerified: { hi: "जाँच हो गई — सही है", en: "Verified — looks right" },
  verifyUnclear: { hi: "फ़ोटो साफ़ नहीं — दोबारा लो", en: "Not clear — take again" },
  verifyBtn: { hi: "सही है", en: "Looks right" },
  unclearBtn: { hi: "साफ़ नहीं — दोबारा लो", en: "Not clear — retake" },
  verifiedByLabel: { hi: "जाँच की", en: "Checked by" },
  whoVerifies: { hi: "कौन जाँच कर रहा है?", en: "Who is checking?" },
  photoPendingCount: { hi: "फ़ोटो जाँच बाकी", en: "photo checks pending" },
  photoVerifiedWord: { hi: "फ़ोटो जाँच हो गई", en: "photo verified" },
  photoUnclearWord: { hi: "फ़ोटो साफ़ नहीं", en: "photo not clear" },
  dueNow: { hi: "समय हो गया", en: "Due now" },
  upcoming: { hi: "आगे है", en: "Coming up" },
  allDoneToday: { hi: "आज की सारी दवाइयाँ हो गईं। बहुत बढ़िया!", en: "All of today's medicines are done. Well done!" },
  noMedicinesToday: {
    hi: "आज के लिए कोई दवा नहीं रखी है। दवा जोड़ने के लिए नीचे बटन दबाइए।",
    en: "No medicines set for today. Tap below to add one.",
  },
  yearsOld: { hi: "साल", en: "yrs" },
  monthsOld: { hi: "महीने", en: "months" },
  daysOld: { hi: "दिन", en: "days" },
  babyNew: { hi: "नवजात", en: "Newborn" },
  memberMedicines: { hi: "दवाइयाँ", en: "Medicines" },
  noMedicines: { hi: "अभी कोई दवा नहीं है।", en: "No medicines yet." },
  timesPerDay: { hi: "रोज़ के समय", en: "Daily times" },
  deleteMemberWarn: {
    hi: "इस सदस्य की सारी दवाइयाँ, सबूत, टीके, BP-शुगर एंट्री, अपॉइंटमेंट और रिपोर्ट भी हट जाएँगे।",
    en: "This member's medicines, proofs, vaccines, vitals, appointments and reports will also be removed.",
  },
  deleteMedicineWarn: {
    hi: "इस दवा का सारा सबूत-इतिहास भी हट जाएगा।",
    en: "This medicine's proof history will also be removed.",
  },
  areYouSure: { hi: "पक्का हटाना है?", en: "Delete for sure?" },
  vaccineTitle: { hi: "टीकाकरण — सरकारी कार्यक्रम (UIP)", en: "Vaccination — Govt. programme (UIP)" },
  vaccineIntro: {
    hi: "यह भारत के राष्ट्रीय टीकाकरण कार्यक्रम की सूची है। जो टीका लग चुका है, उस पर तारीख़ के साथ निशान लगाइए।",
    en: "This is India's Universal Immunisation Programme list. Mark each vaccine with the date it was given.",
  },
  pickChild: { hi: "बच्चा चुनिए", en: "Choose the child" },
  givenOn: { hi: "लगा", en: "Given" },
  markGiven: { hi: "लग गया — तारीख़ डालिए", en: "Given — set date" },
  notGiven: { hi: "अभी नहीं लगा", en: "Not given yet" },
  dueBy: { hi: "समय", en: "Due" },
  overdue: { hi: "समय निकल गया", en: "Overdue" },
  addOwnVaccine: { hi: "अपना टीका जोड़िए", en: "Add your own vaccine" },
  vaccineName: { hi: "टीके का नाम", en: "Vaccine name" },
  vaccineNamePlaceholder: { hi: "जैसे: Flu टीका", en: "e.g. Flu vaccine" },
  givenDate: { hi: "लगने की तारीख़", en: "Date given" },
  noBirthDate: {
    hi: "टीकों का समय जानने के लिए बच्चे की जन्म तारीख़ परिवार वाले हिस्से में डालिए।",
    en: "Add the child's date of birth in the Family section to see vaccine due times.",
  },
  appointments: { hi: "डॉक्टर अपॉइंटमेंट", en: "Doctor appointments" },
  addAppointment: { hi: "अपॉइंटमेंट जोड़िए", en: "Add appointment" },
  doctorName: { hi: "डॉक्टर का नाम", en: "Doctor's name" },
  doctorPlaceholder: { hi: "जैसे: Dr. Sharma", en: "e.g. Dr. Sharma" },
  place: { hi: "जगह / अस्पताल", en: "Place / hospital" },
  date: { hi: "तारीख़", en: "Date" },
  time: { hi: "समय", en: "Time" },
  reason: { hi: "किसलिए", en: "Reason" },
  reasonPlaceholder: { hi: "जैसे: BP जाँच", en: "e.g. BP check" },
  done: { hi: "हो गया", en: "Done" },
  noAppointments: { hi: "कोई अपॉइंटमेंट नहीं है।", en: "No appointments yet." },
  pastAppointments: { hi: "पिछले अपॉइंटमेंट", en: "Past appointments" },
  reportsTitle: { hi: "रिपोर्ट और कागज़ात", en: "Reports & papers" },
  addReport: { hi: "रिपोर्ट जोड़िए", en: "Add report" },
  reportTitle: { hi: "रिपोर्ट का नाम", en: "Report name" },
  reportPlaceholder: { hi: "जैसे: खून की जाँच, X-Ray छाती", en: "e.g. Blood test, Chest X-Ray" },
  reportDate: { hi: "रिपोर्ट की तारीख़", en: "Report date" },
  reportKind: { hi: "किस्म", en: "Type" },
  attachFile: { hi: "फ़ाइल / फ़ोटो जोड़िए (PDF या फ़ोटो)", en: "Attach file / photo (PDF or image)" },
  viewReport: { hi: "देखिए", en: "View" },
  noReports: { hi: "अभी कोई रिपोर्ट नहीं रखी है।", en: "No reports saved yet." },
  kindLab: { hi: "जाँच रिपोर्ट", en: "Lab report" },
  kindPrescription: { hi: "पर्ची (Prescription)", en: "Prescription" },
  kindScan: { hi: "स्कैन / X-Ray", en: "Scan / X-Ray" },
  kindDischarge: { hi: "डिस्चार्ज पेपर", en: "Discharge paper" },
  kindOther: { hi: "अन्य", en: "Other" },
  proofHistory: { hi: "सबूत — पिछले 30 दिन", en: "Proof — last 30 days" },
  noProofYet: {
    hi: "अभी कोई सबूत नहीं है। आज की दवा पर 'ली' का निशान लगते ही वह यहाँ समय के साथ दिखेगा।",
    en: "No proof yet. When today's medicine is marked taken, it will appear here with its time.",
  },
  atTime: { hi: "बजे", en: "at" },
  scheduled: { hi: "तय समय", en: "Scheduled" },
  speak: { hi: "बोलकर बताइए", en: "Speak" },
  listening: { hi: "सुन रहे हैं… बोलिए", en: "Listening… speak now" },
  loading: { hi: "लोड हो रहा है…", en: "Loading…" },
  loadError: {
    hi: "जानकारी नहीं आ पाई। फिर से कोशिश कीजिए।",
    en: "Couldn't load. Please try again.",
  },
  retry: { hi: "फिर कोशिश", en: "Retry" },
  saveError: { hi: "सहेजा नहीं गया। फिर कोशिश कीजिए।", en: "Couldn't save. Please try again." },
  nameRequired: { hi: "नाम लिखना ज़रूरी है।", en: "Please write the name." },
  timeRequired: { hi: "कम से कम एक समय चुनिए।", en: "Pick at least one time." },
  close: { hi: "बंद करें", en: "Close" },
  todayWord: { hi: "आज", en: "today" },
  // Alerts (refill + expiry)
  alertsTitle: { hi: "ध्यान दीजिए", en: "Needs attention" },
  stockLeft: { hi: "दवा बची है", en: "doses left" },
  daysOfMedicine: { hi: "दिन की दवा बची है", en: "days of medicine left" },
  medicineFinished: { hi: "दवा खत्म हो गई है — नई लाइए", en: "Medicine finished — please refill" },
  refillNow: { hi: "दवा ला दी — गिनती डालिए", en: "Refilled — set the count" },
  stockCountLabel: { hi: "कितनी खुराक बची हैं?", en: "How many doses are left?" },
  stockHint: {
    hi: "घर में बची खुराकों की गिनती डालिए। हर 'ली' निशान पर एक घटेगी।",
    en: "Enter the doses left at home. Each 'taken' mark uses one up.",
  },
  stopTrackingStock: { hi: "गिनती बंद करें", en: "Stop counting" },
  expiryDate: { hi: "एक्सपायरी तारीख़", en: "Expiry date" },
  expiredOn: { hi: "एक्सपायर हो गई", en: "Expired" },
  expiresOn: { hi: "एक्सपायर होगी", en: "Expires" },
  // Family proof view
  familyProofTitle: { hi: "परिवार का सबूत — आज किसने दवा ली?", en: "Family proof — who took medicine today?" },
  noDoseToday: { hi: "आज कोई दवा नहीं", en: "No medicine today" },
  allTaken: { hi: "सारी दवाइयाँ लीं", en: "All taken" },
  someLeft: { hi: "बाकी हैं", en: "still left" },
  dosesMissedWord: { hi: "छूटी", en: "missed" },
  lastProof: { hi: "आखिरी सबूत", en: "Last proof" },
  // Emergency card
  emergencyCard: { hi: "आपातकाल कार्ड (Emergency Card)", en: "Emergency Card" },
  bloodGroup: { hi: "ब्लड ग्रुप", en: "Blood group" },
  allergies: { hi: "एलर्जी", en: "Allergies" },
  allergiesPlaceholder: { hi: "जैसे: पेनिसिलिन से एलर्जी", en: "e.g. Allergic to penicillin" },
  emergencyContact: { hi: "आपातकाल में कॉल करें", en: "Emergency contact" },
  contactName: { hi: "नाम", en: "Name" },
  phoneNumber: { hi: "फ़ोन नंबर", en: "Phone number" },
  ownPhone: { hi: "सदस्य का अपना फ़ोन नंबर", en: "Member's own phone number" },
  callToRemind: { hi: "याद दिलाने के लिए कॉल कीजिए", en: "Call to remind" },
  familyDoctor: { hi: "परिवार के डॉक्टर", en: "Family doctor" },
  callNow: { hi: "कॉल कीजिए", en: "Call" },
  emergencyEmpty: {
    hi: "ब्लड ग्रुप, एलर्जी और आपातकाल नंबर डालिए — मुसीबत के समय यही कार्ड काम आएगा।",
    en: "Add blood group, allergies and emergency numbers — this card helps in an emergency.",
  },
  fillEmergency: { hi: "कार्ड भरिए", en: "Fill the card" },
  // Vitals
  vitalsTitle: { hi: "BP · शुगर · वज़न", en: "BP · Sugar · Weight" },
  addReading: { hi: "नई एंट्री", en: "Add reading" },
  bpLabel: { hi: "BP (ब्लड प्रेशर)", en: "BP (blood pressure)" },
  sugarLabel: { hi: "शुगर", en: "Sugar" },
  weightLabel: { hi: "वज़न", en: "Weight" },
  systolic: { hi: "ऊपर वाला (Systolic)", en: "Top number (systolic)" },
  diastolic: { hi: "नीचे वाला (Diastolic)", en: "Bottom number (diastolic)" },
  sugarUnit: { hi: "शुगर (mg/dL)", en: "Sugar (mg/dL)" },
  weightUnit: { hi: "वज़न (किलो)", en: "Weight (kg)" },
  fasting: { hi: "खाली पेट", en: "Fasting (empty stomach)" },
  afterFood: { hi: "खाने के बाद", en: "After food" },
  rangeNormal: { hi: "सामान्य सीमा में", en: "In normal range" },
  rangeHigh: { hi: "सामान्य से ज़्यादा", en: "Above normal" },
  rangeLow: { hi: "सामान्य से कम", en: "Below normal" },
  normalRangeNote: {
    hi: "सामान्य सीमा: BP 120/80 से कम · शुगर खाली पेट 70–99, खाने के बाद 140 से कम",
    en: "Usual ranges: BP below 120/80 · Sugar fasting 70–99, after food below 140",
  },
  noVitalsYet: {
    hi: "अभी कोई एंट्री नहीं है। BP, शुगर या वज़न नापकर यहाँ लिखिए — ग्राफ़ अपने आप बनेगा।",
    en: "No readings yet. Measure BP, sugar or weight and write it here — the chart builds itself.",
  },
  latest: { hi: "ताज़ा", en: "Latest" },
  // Monthly report
  monthlyReport: { hi: "महीने की रिपोर्ट", en: "Monthly report" },
  viewMonthlyReport: { hi: "इस महीने की पूरी रिपोर्ट देखिए", en: "See this month's full report" },
  monthSummary: { hi: "इस महीने का हाल", en: "This month so far" },
  takenCount: { hi: "ली गईं", en: "Taken" },
  missedCount: { hi: "छूट गईं", en: "Missed" },
  notMarkedCount: { hi: "निशान नहीं लगा", en: "Not marked" },
  totalDoses: { hi: "कुल दवाइयाँ", en: "Total doses" },
  upcomingAppointments: { hi: "आने वाले अपॉइंटमेंट", en: "Upcoming appointments" },
  noUpcoming: { hi: "कोई अपॉइंटमेंट नहीं आ रहा।", en: "No appointments coming up." },
  backToToday: { hi: "आज पर वापस", en: "Back to today" },
  monthNote: {
    hi: "यह हिसाब आपकी रखी दवाइयों और लगे निशानों से बना है। जिस खुराक पर निशान नहीं लगा, वह 'निशान नहीं लगा' में गिनी गई है।",
    en: "This is counted from your medicines and the marks made. A dose with no mark is counted under 'Not marked'.",
  },
  // Prescription photos
  prescriptionPhotos: { hi: "पर्ची की फ़ोटो", en: "Prescription photos" },
  // Settings / reset
  settingsTitle: { hi: "सेटिंग", en: "Settings" },
  resetAllData: { hi: "सारा डेटा मिटाइए", en: "Reset all data" },
  resetWarn: {
    hi: "परिवार के सारे सदस्य, दवाइयाँ, सबूत, BP-शुगर एंट्री, टीके, अपॉइंटमेंट और रिपोर्ट — सब कुछ मिट जाएगा।",
    en: "Every family member, medicine, proof, vitals entry, vaccine, appointment and report will be deleted.",
  },
  resetConfirmQ: {
    hi: "पक्का मिटाना है? यह सारा परिवार डेटा मिटा देगा और वापस नहीं होगा।",
    en: "Are you sure? This will delete all family data and cannot be undone.",
  },
  deleteEverything: { hi: "हाँ, सब मिटाइए", en: "Yes, delete everything" },
} as const;

export type StringKey = keyof typeof STRINGS;

export function t(lang: Lang, key: StringKey): string {
  return STRINGS[key][lang];
}

// ---- Dates ---------------------------------------------------------------

export function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setDate(d.getDate() + days);
  return toDateStr(d);
}

export function formatDate(dateStr: string, lang: Lang): string {
  const d = new Date(`${dateStr}T00:00:00`);
  return d.toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatTime(iso: string, lang: Lang): string {
  return new Date(iso).toLocaleTimeString(lang === "hi" ? "hi-IN" : "en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatClock(hhmm: string, lang: Lang): string {
  const [h = 0, m = 0] = hhmm.split(":").map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toLocaleTimeString(lang === "hi" ? "hi-IN" : "en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Age label for a birth date, e.g. "3 साल", "8 महीने", "12 days". */
export function ageLabel(birthDate: string, lang: Lang, todayStr: string): string {
  const birth = new Date(`${birthDate}T00:00:00`);
  const today = new Date(`${todayStr}T00:00:00`);
  const days = Math.floor((today.getTime() - birth.getTime()) / 86_400_000);
  if (days < 0) return "";
  if (days < 30) return days === 0 ? t(lang, "babyNew") : `${days} ${t(lang, "daysOld")}`;
  const months = Math.floor(days / 30.44);
  if (months < 24) return `${months} ${t(lang, "monthsOld")}`;
  const years = Math.floor(months / 12);
  return `${years} ${t(lang, "yearsOld")}`;
}

export function ageInYears(birthDate: string, todayStr: string): number {
  const birth = new Date(`${birthDate}T00:00:00`);
  const today = new Date(`${todayStr}T00:00:00`);
  let years = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) years -= 1;
  return years;
}

// ---- UIP vaccination reference schedule -----------------------------------
// Source: Universal Immunisation Programme, Ministry of Health & Family
// Welfare, Govt. of India. `dueDays`/`dueMonths` give the age at which the
// dose falls due, counted from the child's birth date.

export interface UipVaccine {
  key: string;
  nameHi: string;
  nameEn: string;
  dueLabelHi: string;
  dueLabelEn: string;
  /** Age in days at which it falls due; null = no fixed window (e.g. 16 yrs uses months). */
  dueDays: number | null;
  dueMonths: number | null;
}

export const UIP_SCHEDULE: UipVaccine[] = [
  { key: "bcg", nameHi: "BCG (टीबी का टीका)", nameEn: "BCG (TB vaccine)", dueLabelHi: "जन्म पर", dueLabelEn: "At birth", dueDays: 0, dueMonths: null },
  { key: "opv0", nameHi: "पोलियो OPV-0", nameEn: "Polio OPV-0", dueLabelHi: "जन्म पर", dueLabelEn: "At birth", dueDays: 0, dueMonths: null },
  { key: "hepb0", nameHi: "हेपेटाइटिस B — जन्म खुराक", nameEn: "Hepatitis B — birth dose", dueLabelHi: "जन्म पर (24 घंटे में)", dueLabelEn: "At birth (within 24 hrs)", dueDays: 0, dueMonths: null },
  { key: "penta1", nameHi: "पेंटावैलेंट-1 (DPT + Hep B + Hib)", nameEn: "Pentavalent-1 (DPT + Hep B + Hib)", dueLabelHi: "6 हफ़्ते", dueLabelEn: "6 weeks", dueDays: 42, dueMonths: null },
  { key: "opv1", nameHi: "पोलियो OPV-1", nameEn: "Polio OPV-1", dueLabelHi: "6 हफ़्ते", dueLabelEn: "6 weeks", dueDays: 42, dueMonths: null },
  { key: "rota1", nameHi: "रोटावायरस-1", nameEn: "Rotavirus-1", dueLabelHi: "6 हफ़्ते", dueLabelEn: "6 weeks", dueDays: 42, dueMonths: null },
  { key: "pcv1", nameHi: "PCV-1 (निमोनिया)", nameEn: "PCV-1 (pneumonia)", dueLabelHi: "6 हफ़्ते", dueLabelEn: "6 weeks", dueDays: 42, dueMonths: null },
  { key: "penta2", nameHi: "पेंटावैलेंट-2", nameEn: "Pentavalent-2", dueLabelHi: "10 हफ़्ते", dueLabelEn: "10 weeks", dueDays: 70, dueMonths: null },
  { key: "opv2", nameHi: "पोलियो OPV-2", nameEn: "Polio OPV-2", dueLabelHi: "10 हफ़्ते", dueLabelEn: "10 weeks", dueDays: 70, dueMonths: null },
  { key: "rota2", nameHi: "रोटावायरस-2", nameEn: "Rotavirus-2", dueLabelHi: "10 हफ़्ते", dueLabelEn: "10 weeks", dueDays: 70, dueMonths: null },
  { key: "penta3", nameHi: "पेंटावैलेंट-3", nameEn: "Pentavalent-3", dueLabelHi: "14 हफ़्ते", dueLabelEn: "14 weeks", dueDays: 98, dueMonths: null },
  { key: "opv3", nameHi: "पोलियो OPV-3", nameEn: "Polio OPV-3", dueLabelHi: "14 हफ़्ते", dueLabelEn: "14 weeks", dueDays: 98, dueMonths: null },
  { key: "rota3", nameHi: "रोटावायरस-3", nameEn: "Rotavirus-3", dueLabelHi: "14 हफ़्ते", dueLabelEn: "14 weeks", dueDays: 98, dueMonths: null },
  { key: "pcv2", nameHi: "PCV-2 (निमोनिया)", nameEn: "PCV-2 (pneumonia)", dueLabelHi: "14 हफ़्ते", dueLabelEn: "14 weeks", dueDays: 98, dueMonths: null },
  { key: "mr1", nameHi: "MR-1 (खसरा-रूबेला)", nameEn: "MR-1 (measles-rubella)", dueLabelHi: "9 महीने", dueLabelEn: "9 months", dueDays: null, dueMonths: 9 },
  { key: "pcvb", nameHi: "PCV बूस्टर (निमोनिया)", nameEn: "PCV booster (pneumonia)", dueLabelHi: "9 महीने", dueLabelEn: "9 months", dueDays: null, dueMonths: 9 },
  { key: "je1", nameHi: "JE-1 (दिमागी बुखार, प्रभावित ज़िलों में)", nameEn: "JE-1 (in endemic districts)", dueLabelHi: "9 महीने", dueLabelEn: "9 months", dueDays: null, dueMonths: 9 },
  { key: "mr2", nameHi: "MR-2 (खसरा-रूबेला)", nameEn: "MR-2 (measles-rubella)", dueLabelHi: "16–24 महीने", dueLabelEn: "16–24 months", dueDays: null, dueMonths: 16 },
  { key: "dptb1", nameHi: "DPT बूस्टर-1", nameEn: "DPT booster-1", dueLabelHi: "16–24 महीने", dueLabelEn: "16–24 months", dueDays: null, dueMonths: 16 },
  { key: "opvb", nameHi: "पोलियो OPV बूस्टर", nameEn: "Polio OPV booster", dueLabelHi: "16–24 महीने", dueLabelEn: "16–24 months", dueDays: null, dueMonths: 16 },
  { key: "je2", nameHi: "JE-2 (दिमागी बुखार, प्रभावित ज़िलों में)", nameEn: "JE-2 (in endemic districts)", dueLabelHi: "16–24 महीने", dueLabelEn: "16–24 months", dueDays: null, dueMonths: 16 },
  { key: "dptb2", nameHi: "DPT बूस्टर-2", nameEn: "DPT booster-2", dueLabelHi: "5–6 साल", dueLabelEn: "5–6 years", dueDays: null, dueMonths: 60 },
  { key: "td10", nameHi: "Td (टिटनेस-डिप्थीरिया) — 10 साल", nameEn: "Td (tetanus-diphtheria) — 10 yrs", dueLabelHi: "10 साल", dueLabelEn: "10 years", dueDays: null, dueMonths: 120 },
  { key: "td16", nameHi: "Td (टिटनेस-डिप्थीरिया) — 16 साल", nameEn: "Td (tetanus-diphtheria) — 16 yrs", dueLabelHi: "16 साल", dueLabelEn: "16 years", dueDays: null, dueMonths: 192 },
];

/** The date a UIP dose falls due for a child born on `birthDate`. */
export function uipDueDate(v: UipVaccine, birthDate: string): string {
  if (v.dueDays != null) return addDays(birthDate, v.dueDays);
  const d = new Date(`${birthDate}T00:00:00`);
  d.setMonth(d.getMonth() + (v.dueMonths ?? 0));
  return toDateStr(d);
}
