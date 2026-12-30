"use strict";
/* ============================================================
   Family Health Companion — standalone, localStorage based
   ============================================================ */

var STR = {
  hi: {
    appName:"परिवार स्वास्थ्य साथी",
    tagline:"पूरे परिवार की दवाई, टीके, रिपोर्ट और डॉक्टर — एक ही जगह, आपकी भाषा में।",
    speak:"आज का हाल सुनिए",
    stopSpeak:"रोकें",
    navHome:"आज", navMeds:"दवाई", navVax:"टीके", navAppts:"डॉक्टर", navReports:"रिपोर्ट", navFamily:"परिवार",
    dosesToday:"आज की दवाइयाँ", dosesDone:"ली गईं", dosesLeft:"बाकी हैं", missedToday:"छूट गईं",
    overdueVax:"देर से बाकी टीके", nextAppt:"अगला डॉक्टर अपॉइंटमेंट",
    noMembersTitle:"सबसे पहले परिवार के सदस्य जोड़ें",
    noMembersSub:"जिसके लिए दवाई, टीका या रिपोर्ट रखनी है — माँ, पापा, बच्चे, दादा-दादी — सबको एक-एक करके जोड़ें।",
    addMemberBtn:"सदस्य जोड़ें",
    noDosesToday:"आज कोई दवाई तय नहीं है।",
    noDosesHint:"दवाई वाले पेज से किसी सदस्य की दवाई और समय जोड़ें।",
    confirmDose:"दवाई ली ✓",
    confirmedAt:"ली गई", confirmedBy:"पुष्टि की", scheduled:"तय समय",
    missed:"छूट गई", upcomingDose:"आने वाली",
    dueToday:"आज देय", overdue:"देर हो गई",
    alerts:"ध्यान दें",
    upcomingAppts:"आने वाले अपॉइंटमेंट",
    noAppts:"कोई आने वाला अपॉइंटमेंट नहीं है।",
    viewAll:"सभी देखें",
    medsTitle:"दवाइयाँ और समय",
    medsSub:"हर दवाई का समय तय करें। समय पर \"दवाई ली\" दबाकर सबूत के साथ पुष्टि करें — कौन, कब, और चाहें तो दवाई की फोटो भी।",
    addMed:"नई दवाई जोड़ें",
    fMember:"किसके लिए", fMedName:"दवाई का नाम", fMedNamePh:"जैसे — Paracetamol 500",
    fDose:"खुराक", fDosePh:"जैसे — 1 गोली", fTimes:"दिन में समय", addTime:"और समय जोड़ें",
    fStart:"शुरू की तारीख", fEnd:"अंतिम तारीख (खाली छोड़ें = जारी)", fFreq:"कितने दिन",
    freqDaily:"रोज़", freqAlt:"एक दिन छोड़कर",
    fNotes:"नोट", fNotesPh:"जैसे — खाने के बाद",
    save:"सहेजें", cancel:"रद्द करें", del:"हटाएँ",
    noMeds:"अभी कोई दवाई नहीं जोड़ी गई। ऊपर से पहली दवाई जोड़ें।",
    proofHistory:"पिछले 30 दिन का सबूत",
    noProof:"पिछले 30 दिनों में कोई पुष्टि नहीं हुई।",
    perDay:"खुराक रोज़", timesWord:"समय",
    vaxTitle:"बच्चों के टीके (UIP)",
    vaxSub:"भारत सरकार के राष्ट्रीय टीकाकरण कार्यक्रम (UIP) की सूची। बच्चे की जन्म-तारीख से हर टीके की तारीख अपने आप निकलती है।",
    selectChild:"बच्चा चुनें",
    noChild:"टीके देखने के लिए पहले परिवार में बच्चे की जन्म-तारीख के साथ सदस्य जोड़ें।",
    vaxGiven:"लग गया", vaxDueSoon:"समय आ गया", vaxOverdue:"देर हो गई", vaxUpcoming:"आगे है",
    dueOn:"देय तारीख", givenOn:"लगा", markGiven:"लग गया — तारीख डालें",
    markBtn:"दर्ज करें", undo:"वापस लें",
    atAge:"उम्र", allDone:"इस बच्चे के सभी देय टीके लग चुके हैं। बहुत बढ़िया!",
    apptTitle:"डॉक्टर अपॉइंटमेंट",
    apptSub:"आने वाले अपॉइंटमेंट यहाँ दिखेंगे। बीते हुए अपने आप नीचे चले जाते हैं।",
    addAppt:"नया अपॉइंटमेंट",
    fDoctor:"डॉक्टर का नाम", fDoctorPh:"जैसे — डॉ. शर्मा", fPlace:"अस्पताल / क्लीनिक", fPlacePh:"जैसे — जिला अस्पताल",
    fDate:"तारीख", fTime:"समय", fReason:"कारण", fReasonPh:"जैसे — बुखार की जाँच",
    upcoming:"आने वाले", past:"बीते हुए", markDone:"हो गया", doneLbl:"हो गया",
    noApptYet:"अभी कोई अपॉइंटमेंट नहीं है।",
    repTitle:"रिपोर्ट और दस्तावेज़",
    repSub:"लैब रिपोर्ट, प्रिस्क्रिप्शन या एक्स-रे की फोटो/PDF यहाँ रखें और ऐप में ही खोलकर देखें।",
    addRep:"रिपोर्ट जोड़ें",
    fRepTitle:"रिपोर्ट का नाम", fRepTitlePh:"जैसे — खून की जाँच रिपोर्ट",
    fFile:"फोटो या PDF चुनें", view:"देखें", download:"डाउनलोड",
    noReports:"अभी कोई रिपोर्ट नहीं है।",
    fileTooBig:"फाइल बहुत बड़ी है (3.5 MB से ज़्यादा)। छोटी फोटो/PDF चुनें।",
    fileBadType:"Only JPG, PNG, WebP or GIF photos and PDF files can be added.",
    famTitle:"मेरा परिवार",
    famSub:"परिवार के सभी सदस्य — बच्चे से लेकर बुज़ुर्ग तक।",
    addMember:"नया सदस्य जोड़ें",
    fName:"नाम", fNamePh:"जैसे — रमेश कुमार", fRelation:"रिश्ता", fDob:"जन्म-तारीख", fGender:"लिंग",
    relSelf:"खुद", relSpouse:"पति / पत्नी", relFather:"पिता", relMother:"माता", relSon:"बेटा", relDaughter:"बेटी",
    relGrandfather:"दादा / नाना", relGrandmother:"दादी / नानी", relBrother:"भाई", relSister:"बहन", relOther:"अन्य",
    gMale:"पुरुष", gFemale:"महिला", gOther:"अन्य",
    ageY:"साल", ageM:"महीने", ageD:"दिन", ageNew:"नवजात",
    medsCount:"दवाइयाँ", vaxPending:"टीके बाकी", apptCount:"अपॉइंटमेंट",
    delMemberQ:"इस सदस्य को हटाएँ?",
    delMemberSub:"इस सदस्य की दवाइयाँ, टीके, अपॉइंटमेंट और रिपोर्ट भी हट जाएँगे।",
    delMedQ:"यह दवाई हटाएँ?", delMedSub:"इस दवाई का पुराना सबूत भी हट जाएगा।",
    delApptQ:"यह अपॉइंटमेंट हटाएँ?", delRepQ:"यह रिपोर्ट हटाएँ?",
    yesDel:"हाँ, हटाएँ", noKeep:"नहीं, रहने दें",
    backupTitle:"डेटा बैकअप",
    backupSub:"अतिथि के रूप में आपका सारा डेटा सिर्फ इसी फोन/ब्राउज़र में रहता है। सिंक करने के लिए Google से या ईमेल पर आए 6-अंकों के कोड से साइन इन करें — आपके अकाउंट के लिए फ़ोन नंबर ज़रूरी है। फोन बदलने या ब्राउज़र साफ़ करने से पहले बैकअप लें। Family Health आपका Google पासवर्ड कभी नहीं देखता।",
    backupWarn:"Warning: this backup file is not encrypted (plain export, no password). It contains your family's health data and photos in plain text. Anyone who gets this file can read everything in it. Keep it private and do not share it.",
    exportBtn:"बैकअप डाउनलोड करें (JSON)", importBtn:"बैकअप से वापस लाएँ",
    exportEncBtn:"पासवर्ड वाला बैकअप डाउनलोड करें",
    backupEncNote:"पासवर्ड वाला बैकअप सुरक्षित है — फाइल किसी को मिल भी जाए तो पासवर्ड के बिना कुछ नहीं पढ़ा जा सकता। पासवर्ड याद रखें, भूलने पर बैकअप वापस नहीं खुलेगा।",
    pwExportTitle:"बैकअप के लिए पासवर्ड रखें",
    pwImportTitle:"बैकअप का पासवर्ड डालें",
    pwLabel:"पासवर्ड", pwConfirmLabel:"पासवर्ड फिर से डालें",
    pwHint:"कम से कम 8 अक्षर। 12 या उससे ज़्यादा अक्षर, अक्षर + अंक + निशान मिलाकर सबसे सुरक्षित रहता है।",
    pwTooShort:"पासवर्ड कम से कम 8 अक्षर का होना चाहिए।",
    pwMismatch:"दोनों पासवर्ड एक जैसे नहीं हैं। फिर से डालें।",
    pwWeak:"यह पासवर्ड कमज़ोर है। लंबा पासवर्ड ज़्यादा सुरक्षित रहेगा। फिर भी इसी पासवर्ड से बैकअप बनाएँ?",
    pwWrong:"पासवर्ड गलत है, या फाइल खराब हो गई है। फिर से कोशिश करें।",
    pwDownload:"डाउनलोड करें", pwRestore:"वापस लाएँ",
    exportEncOk:"पासवर्ड वाला बैकअप डाउनलोड हो गया। पासवर्ड संभालकर रखें।",
    cryptoUnavailable:"इस ब्राउज़र में पासवर्ड वाला बैकअप नहीं बन सकता (सुरक्षित कनेक्शन चाहिए)।",
    exportOk:"बैकअप फाइल डाउनलोड हो गई।",
    importOk:"बैकअप वापस आ गया।", importBad:"यह फाइल सही बैकअप नहीं लगती।",
    saved:"सहेजा गया", deleted:"हटा दिया गया",
    dmTitle:"दवाई की पुष्टि",
    dmBy:"किसने पुष्टि की", dmPhoto:"दवाई की फोटो (चाहें तो)",
    dmConfirm:"पुष्टि करें",
    doseDoneToast:"दवाई दर्ज हो गई — सबूत सहेजा गया।",
    whoSelf:"खुद ने ली",
    micUnsupported:"इस ब्राउज़र में बोलकर लिखना नहीं चलता।",
    listening:"सुन रहे हैं… बोलिए",
    foot:"अतिथि के रूप में डेटा इसी डिवाइस के ब्राउज़र में रहता है। किसी भी डिवाइस पर सिंक और रिस्टोर करने के लिए Google से या ईमेल पर आए 6-अंकों के कोड से साइन इन करें — आपके अकाउंट के लिए फ़ोन नंबर ज़रूरी है। यह ऐप डॉक्टर की सलाह का विकल्प नहीं है। Family Health Companion v1.0.15.",
    todayWord:"आज", tomorrow:"कल",
    speakGreet:"नमस्ते। आज का हाल इस प्रकार है।",
    speakNoDose:"आज कोई दवाई तय नहीं है।",
    speakDose:"आज कुल {n} खुराक हैं, जिनमें से {d} ली जा चुकी हैं और {p} बाकी हैं।",
    speakMissed:"{m} खुराक छूट गई हैं, कृपया ध्यान दें।",
    speakVax:"{v} टीके देर से बाकी हैं।",
    speakAppt:"अगला अपॉइंटमेंट {doc} से {date} को {time} बजे है।",
    speakNoAppt:"कोई आने वाला अपॉइंटमेंट नहीं है।",
    speakEnd:"धन्यवाद। सबका ध्यान रखें।",
    doseOf:"की दवाई", forWord:"के लिए",
    photoAlt:"दवाई की फोटो",
    reportOf:"की रिपोर्ट",
    storageFull:"जगह भर गई है — पुरानी रिपोर्ट हटाकर फिर कोशिश करें।",
    confirmUndoVax:"इस टीके का दर्ज हटाएँ?",
    timeMorning:"सुबह", timeNight:"रात",
    groupToday:"आज", historyEmpty:"—"
  },
  en: {
    appName:"Family Health Companion",
    tagline:"Medicines, vaccines, reports and doctor visits for the whole family — in one place, in your language.",
    speak:"Hear today's summary",
    stopSpeak:"Stop",
    navHome:"Today", navMeds:"Medicines", navVax:"Vaccines", navAppts:"Doctor", navReports:"Reports", navFamily:"Family",
    dosesToday:"Today's medicines", dosesDone:"taken", dosesLeft:"left", missedToday:"missed",
    overdueVax:"Overdue vaccines", nextAppt:"Next doctor appointment",
    noMembersTitle:"First, add your family members",
    noMembersSub:"Add everyone whose medicines, vaccines or reports you want to track — mother, father, children, grandparents.",
    addMemberBtn:"Add a member",
    noDosesToday:"No medicines scheduled for today.",
    noDosesHint:"Add a medicine and its times from the Medicines page.",
    confirmDose:"Took it ✓",
    confirmedAt:"Taken", confirmedBy:"Confirmed by", scheduled:"Scheduled",
    missed:"Missed", upcomingDose:"Upcoming",
    dueToday:"Due today", overdue:"Overdue",
    alerts:"Needs attention",
    upcomingAppts:"Upcoming appointments",
    noAppts:"No upcoming appointments.",
    viewAll:"View all",
    medsTitle:"Medicines & schedule",
    medsSub:"Set each medicine's times. When taken, tap \"Took it\" to record proof — who confirmed, at what time, and optionally a photo of the medicine.",
    addMed:"Add a medicine",
    fMember:"For whom", fMedName:"Medicine name", fMedNamePh:"e.g. Paracetamol 500",
    fDose:"Dose", fDosePh:"e.g. 1 tablet", fTimes:"Times of day", addTime:"Add another time",
    fStart:"Start date", fEnd:"End date (blank = ongoing)", fFreq:"How often",
    freqDaily:"Every day", freqAlt:"Alternate days",
    fNotes:"Notes", fNotesPh:"e.g. After food",
    save:"Save", cancel:"Cancel", del:"Delete",
    noMeds:"No medicines added yet. Add the first one above.",
    proofHistory:"Proof — last 30 days",
    noProof:"No confirmations in the last 30 days.",
    perDay:"doses daily", timesWord:"times",
    vaxTitle:"Children's vaccines (UIP)",
    vaxSub:"India's national Universal Immunization Programme (UIP) schedule. Every due date is calculated from the child's date of birth.",
    selectChild:"Choose a child",
    noChild:"Add a family member with a date of birth to see their vaccine schedule.",
    vaxGiven:"Given", vaxDueSoon:"Due now", vaxOverdue:"Overdue", vaxUpcoming:"Upcoming",
    dueOn:"Due", givenOn:"Given on", markGiven:"Mark given — enter date",
    markBtn:"Save", undo:"Undo",
    atAge:"Age", allDone:"All due vaccines for this child are done. Well done!",
    apptTitle:"Doctor appointments",
    apptSub:"Upcoming appointments show here. Past ones move below automatically.",
    addAppt:"New appointment",
    fDoctor:"Doctor's name", fDoctorPh:"e.g. Dr. Sharma", fPlace:"Hospital / clinic", fPlacePh:"e.g. District Hospital",
    fDate:"Date", fTime:"Time", fReason:"Reason", fReasonPh:"e.g. Fever checkup",
    upcoming:"Upcoming", past:"Past", markDone:"Mark done", doneLbl:"Done",
    noApptYet:"No appointments yet.",
    repTitle:"Reports & documents",
    repSub:"Keep lab reports, prescriptions or X-ray photos/PDFs here and open them right inside the app.",
    addRep:"Add a report",
    fRepTitle:"Report name", fRepTitlePh:"e.g. Blood test report",
    fFile:"Choose a photo or PDF", view:"View", download:"Download",
    noReports:"No reports yet.",
    fileTooBig:"File is too large (over 3.5 MB). Please choose a smaller photo/PDF.",
    fileBadType:"Only JPG, PNG, WebP or GIF photos and PDF files can be added.",
    famTitle:"My family",
    famSub:"Everyone in the family — from children to elders.",
    addMember:"Add a member",
    fName:"Name", fNamePh:"e.g. Ramesh Kumar", fRelation:"Relation", fDob:"Date of birth", fGender:"Gender",
    relSelf:"Self", relSpouse:"Spouse", relFather:"Father", relMother:"Mother", relSon:"Son", relDaughter:"Daughter",
    relGrandfather:"Grandfather", relGrandmother:"Grandmother", relBrother:"Brother", relSister:"Sister", relOther:"Other",
    gMale:"Male", gFemale:"Female", gOther:"Other",
    ageY:"yrs", ageM:"months", ageD:"days", ageNew:"Newborn",
    medsCount:"medicines", vaxPending:"vaccines pending", apptCount:"appointments",
    delMemberQ:"Remove this member?",
    delMemberSub:"Their medicines, vaccines, appointments and reports will also be removed.",
    delMedQ:"Remove this medicine?", delMedSub:"Its past proof history will also be removed.",
    delApptQ:"Remove this appointment?", delRepQ:"Remove this report?",
    yesDel:"Yes, remove", noKeep:"No, keep it",
    backupTitle:"Data backup",
    backupSub:"Sign in with Google or an emailed 6-digit code to sync it to your account — a phone number is required for your account. Take a backup before changing phones or clearing the browser. Family Health never sees your Google password.",
    backupWarn:"Warning: this backup file is not encrypted (plain export, no password). It contains your family's health data and photos in plain text. Anyone who gets this file can read everything in it. Keep it private and do not share it.",
    exportBtn:"Download backup (JSON)", importBtn:"Restore from backup",
    exportEncBtn:"Download password-protected backup",
    backupEncNote:"A password-protected backup stays private even if someone gets the file — without the password nothing in it can be read. Remember the password: if you forget it, the backup cannot be opened again.",
    pwExportTitle:"Set a password for this backup",
    pwImportTitle:"Enter the backup password",
    pwLabel:"Password", pwConfirmLabel:"Enter the password again",
    pwHint:"At least 8 characters. 12 or more, mixing letters, numbers and symbols, is safest.",
    pwTooShort:"The password must be at least 8 characters long.",
    pwMismatch:"The two passwords do not match. Please enter them again.",
    pwWeak:"This password is weak. A longer password would be much safer. Create the backup with this password anyway?",
    pwWrong:"Wrong password, or the file is damaged. Please try again.",
    pwDownload:"Download", pwRestore:"Restore",
    exportEncOk:"Password-protected backup downloaded. Keep the password safe.",
    cryptoUnavailable:"Password-protected backups are not available in this browser (a secure connection is required).",
    exportOk:"Backup file downloaded.",
    importOk:"Backup restored.", importBad:"That file does not look like a valid backup.",
    saved:"Saved", deleted:"Removed",
    dmTitle:"Confirm medicine",
    dmBy:"Who is confirming", dmPhoto:"Photo of the medicine (optional)",
    dmConfirm:"Confirm",
    doseDoneToast:"Medicine recorded — proof saved.",
    whoSelf:"Took it themselves",
    micUnsupported:"Voice typing is not supported in this browser.",
    listening:"Listening… please speak",
    foot:"Sign in with Google or an emailed 6-digit code to sync and restore it on any device — a phone number is required for your account. This app does not replace a doctor's advice. Family Health Companion v1.0.15.",
    todayWord:"Today", tomorrow:"Tomorrow",
    speakGreet:"Namaste. Here is today's summary.",
    speakNoDose:"No medicines are scheduled for today.",
    speakDose:"There are {n} doses today, of which {d} are taken and {p} are left.",
    speakMissed:"{m} doses were missed, please take note.",
    speakVax:"{v} vaccines are overdue.",
    speakAppt:"The next appointment is with {doc} on {date} at {time}.",
    speakNoAppt:"There are no upcoming appointments.",
    speakEnd:"Thank you. Take care of everyone.",
    doseOf:"'s medicine", forWord:"for",
    photoAlt:"Medicine photo",
    reportOf:"'s report",
    storageFull:"Storage is full — delete an old report and try again.",
    confirmUndoVax:"Remove this vaccine record?",
    timeMorning:"", timeNight:"",
    groupToday:"Today", historyEmpty:"—"
  }
};

/* ---------- UIP schedule (Govt of India) ---------- */
/* due: {d: days} or {m: months} or {y: years} after birth */
var UIP = [
  {key:"bcg",   en:"BCG (TB)",                    hi:"BCG (टीबी)",                 due:{d:0},   ageLbl:{hi:"जन्म पर", en:"At birth"}},
  {key:"opv0",  en:"OPV 0 (Polio)",               hi:"OPV 0 (पोलियो)",            due:{d:0},   ageLbl:{hi:"जन्म पर", en:"At birth"}},
  {key:"hepb0", en:"Hepatitis B — birth dose",    hi:"हेपेटाइटिस B — जन्म खुराक", due:{d:0},   ageLbl:{hi:"जन्म पर", en:"At birth"}},
  {key:"opv1",  en:"OPV 1",                       hi:"OPV 1",                      due:{d:42},  ageLbl:{hi:"6 सप्ताह", en:"6 weeks"}},
  {key:"penta1",en:"Pentavalent 1",               hi:"पेंटावैलेंट 1",             due:{d:42},  ageLbl:{hi:"6 सप्ताह", en:"6 weeks"}},
  {key:"rota1", en:"Rotavirus 1",                 hi:"रोटावायरस 1",               due:{d:42},  ageLbl:{hi:"6 सप्ताह", en:"6 weeks"}},
  {key:"ipv1",  en:"IPV 1 (Polio injection)",     hi:"IPV 1 (पोलियो इंजेक्शन)",   due:{d:42},  ageLbl:{hi:"6 सप्ताह", en:"6 weeks"}},
  {key:"pcv1",  en:"PCV 1 (Pneumonia)",           hi:"PCV 1 (निमोनिया)",          due:{d:42},  ageLbl:{hi:"6 सप्ताह", en:"6 weeks"}},
  {key:"opv2",  en:"OPV 2",                       hi:"OPV 2",                      due:{d:70},  ageLbl:{hi:"10 सप्ताह", en:"10 weeks"}},
  {key:"penta2",en:"Pentavalent 2",               hi:"पेंटावैलेंट 2",             due:{d:70},  ageLbl:{hi:"10 सप्ताह", en:"10 weeks"}},
  {key:"rota2", en:"Rotavirus 2",                 hi:"रोटावायरस 2",               due:{d:70},  ageLbl:{hi:"10 सप्ताह", en:"10 weeks"}},
  {key:"opv3",  en:"OPV 3",                       hi:"OPV 3",                      due:{d:98},  ageLbl:{hi:"14 सप्ताह", en:"14 weeks"}},
  {key:"penta3",en:"Pentavalent 3",               hi:"पेंटावैलेंट 3",             due:{d:98},  ageLbl:{hi:"14 सप्ताह", en:"14 weeks"}},
  {key:"rota3", en:"Rotavirus 3",                 hi:"रोटावायरस 3",               due:{d:98},  ageLbl:{hi:"14 सप्ताह", en:"14 weeks"}},
  {key:"ipv2",  en:"IPV 2",                       hi:"IPV 2",                      due:{d:98},  ageLbl:{hi:"14 सप्ताह", en:"14 weeks"}},
  {key:"pcv2",  en:"PCV 2",                       hi:"PCV 2",                      due:{d:98},  ageLbl:{hi:"14 सप्ताह", en:"14 weeks"}},
  {key:"mr1",   en:"MR 1 (Measles–Rubella)",      hi:"MR 1 (खसरा–रूबेला)",        due:{m:9},   ageLbl:{hi:"9 महीने", en:"9 months"}},
  {key:"pcvb",  en:"PCV Booster",                 hi:"PCV बूस्टर",                due:{m:9},   ageLbl:{hi:"9 महीने", en:"9 months"}},
  {key:"je1",   en:"JE 1 (in endemic areas)",     hi:"JE 1 (प्रभावित क्षेत्रों में)", due:{m:9}, ageLbl:{hi:"9 महीने", en:"9 months"}},
  {key:"mr2",   en:"MR 2",                        hi:"MR 2",                       due:{m:16},  ageLbl:{hi:"16–24 महीने", en:"16–24 months"}},
  {key:"opvb",  en:"OPV Booster",                 hi:"OPV बूस्टर",                 due:{m:16},  ageLbl:{hi:"16–24 महीने", en:"16–24 months"}},
  {key:"dptb1", en:"DPT Booster 1",               hi:"DPT बूस्टर 1",              due:{m:16},  ageLbl:{hi:"16–24 महीने", en:"16–24 months"}},
  {key:"je2",   en:"JE 2 (in endemic areas)",     hi:"JE 2 (प्रभावित क्षेत्रों में)", due:{m:16}, ageLbl:{hi:"16–24 महीने", en:"16–24 months"}},
  {key:"dptb2", en:"DPT Booster 2",               hi:"DPT बूस्टर 2",              due:{y:5},   ageLbl:{hi:"5–6 साल", en:"5–6 years"}},
  {key:"td10",  en:"Td (Tetanus)",                hi:"Td (टेटनस)",                 due:{y:10},  ageLbl:{hi:"10 साल", en:"10 years"}},
  {key:"td16",  en:"Td (Tetanus)",                hi:"Td (टेटनस)",                 due:{y:16},  ageLbl:{hi:"16 साल", en:"16 years"}}
];

var REL_KEYS = ["relSelf","relSpouse","relFather","relMother","relSon","relDaughter","relGrandfather","relGrandmother","relBrother","relSister","relOther"];
var LS_KEY = "fhc_standalone_v1";

var SAFE_ID_RE = /^[A-Za-z0-9_-]{1,64}$/;
var MAX_DATA_URL_CHARS = 14 * 1024 * 1024;
var state = loadState();
var view = "home";
var vaxMemberId = null;
var doseCtx = null; /* {medId, date, time} for confirm modal */
var dmPhotoData = null;
var confirmCb = null;

function defaultState(){
  return { lang:"en", members:[], medicines:[], doseLog:[], vaccines:{}, appointments:[], reports:[], vitals:[] };
}
function loadState(){
  try{
    var raw = localStorage.getItem(LS_KEY);
    if(raw){ var clean = sanitizeBackup(JSON.parse(raw)); if(clean) return clean; }
  }catch(e){}
  return defaultState();
}
function save(){
  try{ localStorage.setItem(LS_KEY, JSON.stringify(state)); if(typeof syncReminders==="function") syncReminders(); return true; }
  catch(e){ toast(t("storageFull")); return false; }
}
function t(k){ return (STR[state.lang] && STR[state.lang][k]) || STR.en[k] || k; }
function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2,8); }
function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
/* ---------- backup / stored-data validation (security H4) ---------- */
/* A backup file (and anything already in localStorage, which other apps on
   this origin could have written) is untrusted input. sanitizeBackup()
   rebuilds the state field by field: only known fields survive, with
   checked types, lengths and enum values; record ids must match a safe
   format or are regenerated (references are remapped to match); photos and
   report files must be raster-image / PDF data URLs — never SVG (it can
   carry script), javascript: or any other scheme. Returns null when the
   input does not look like a backup at all. Legit backups exported by this
   app pass through unchanged in content. */
var SAFE_ID_RE = /^[A-Za-z0-9_-]{1,64}$/;
var MAX_DATA_URL_CHARS = 14 * 1024 * 1024; /* about a 10 MB file as base64 */
function safeDataUrl(value, allowPdf){
  if(typeof value !== "string" || value.length > MAX_DATA_URL_CHARS) return null;
  var m = /^data:(image\/(?:jpeg|png|webp|gif)|application\/pdf);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if(!m) return null;
  if(m[1] === "application/pdf" && !allowPdf) return null;
  return value;
}
function bkObj(v){ return (v && typeof v === "object" && !Array.isArray(v)) ? v : null; }
function bkStr(v, max){ return typeof v === "string" ? v.slice(0, max) : ""; }
function bkDate(v){ return (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v)) ? v : ""; }
function bkTime(v){ return (typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v)) ? v : ""; }
function bkIso(v){ return (typeof v === "string" && v.length <= 40 && !isNaN(Date.parse(v))) ? v : null; }
function bkNum(v){ return (typeof v === "number" && isFinite(v)) ? v : null; }
function bkEnum(v, allowed, fallback){ return allowed.indexOf(v) >= 0 ? v : fallback; }
/* Keep ids that are already safe and unique; regenerate the rest. Returns
   the id for each record plus an old-id -> new-id map for references. */
function bkIds(list){
  var ids = [], map = {}, used = {};
  list.forEach(function(rec){
    var old = rec.id;
    var id = (typeof old === "string" && SAFE_ID_RE.test(old) && !used[old]) ? old : uid();
    while(used[id]) id = uid();
    used[id] = 1;
    ids.push(id);
    if(typeof old === "string" && !(old in map)) map[old] = id;
  });
  return { ids:ids, map:map };
}
function bkRef(map, v){
  if(typeof v === "string" && map[v]) return map[v];
  if(typeof v === "string" && SAFE_ID_RE.test(v)) return v; /* orphan reference, harmless */
  return "";
}
function sanitizeBackup(s){
  if(!bkObj(s) || !Array.isArray(s.members)) return null;
  var caps = { members:1000, medicines:5000, doseLog:50000, appointments:10000, reports:5000, vitals:50000 };
  var cols = ["medicines", "doseLog", "appointments", "reports", "vitals"];
  for(var i = 0; i < cols.length; i++){
    if(s[cols[i]] !== undefined && !Array.isArray(s[cols[i]])) return null;
  }
  if(s.vaccines !== undefined && !bkObj(s.vaccines)) return null;
  var raw = { members:s.members };
  cols.forEach(function(c){ raw[c] = s[c] || []; });
  for(var k in caps){ if(raw[k].length > caps[k]) return null; }
  var lists = {};
  for(var c in raw){ lists[c] = raw[c].filter(function(r){ return bkObj(r); }); }
  var memberIds = bkIds(lists.members);
  var medIds = bkIds(lists.medicines);
  var doseIds = bkIds(lists.doseLog);
  var apptIds = bkIds(lists.appointments);
  var reportIds = bkIds(lists.reports);
  var vitalIds = bkIds(lists.vitals);
  var out = defaultState();
  out.lang = s.lang === "hi" ? "hi" : "en";
  out.members = lists.members.map(function(m, i){
    return { id:memberIds.ids[i], name:bkStr(m.name, 200),
      relation:bkEnum(m.relation, REL_KEYS, "relOther"), dob:bkDate(m.dob),
      gender:bkEnum(m.gender, ["male", "female", "other"], "other"),
      phone:bkStr(m.phone, 40),
      bloodGroup:bkEnum(m.bloodGroup, ["", "A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"], ""),
      allergies:bkStr(m.allergies, 1000), emergencyName:bkStr(m.emergencyName, 200),
      emergencyPhone:bkStr(m.emergencyPhone, 40), doctorName:bkStr(m.doctorName, 200),
      doctorPhone:bkStr(m.doctorPhone, 40) };
  });
  out.medicines = lists.medicines.map(function(m, i){
    var times = Array.isArray(m.times) ? m.times.map(bkTime).filter(Boolean).slice(0, 24) : [];
    var stock = bkNum(m.stock);
    return { id:medIds.ids[i], memberId:bkRef(memberIds.map, m.memberId),
      name:bkStr(m.name, 300), dose:bkStr(m.dose, 200),
      times:times.length ? times : ["08:00"],
      start:bkDate(m.start) || todayStr(), end:bkDate(m.end),
      freq:bkEnum(m.freq, ["daily", "alt"], "daily"), notes:bkStr(m.notes, 1000),
      stock:stock == null ? null : Math.max(0, Math.floor(stock)) };
  });
  out.doseLog = lists.doseLog.map(function(e, i){
    return { id:doseIds.ids[i], medId:bkRef(medIds.map, e.medId),
      memberId:bkRef(memberIds.map, e.memberId), date:bkDate(e.date), time:bkTime(e.time),
      confirmedAt:bkIso(e.confirmedAt) || "", byId:bkRef(memberIds.map, e.byId),
      byName:bkStr(e.byName, 200), photo:safeDataUrl(e.photo, false),
      capturedAt:bkIso(e.capturedAt),
      verifyStatus:bkEnum(e.verifyStatus, ["pending", "verified", "notclear"], null),
      verifiedBy:bkStr(e.verifiedBy, 200) };
  });
  out.appointments = lists.appointments.map(function(a, i){
    return { id:apptIds.ids[i], memberId:bkRef(memberIds.map, a.memberId),
      doctor:bkStr(a.doctor, 300), place:bkStr(a.place, 300), date:bkDate(a.date),
      time:bkTime(a.time), reason:bkStr(a.reason, 1000), done:a.done === true };
  });
  out.reports = lists.reports.map(function(r, i){
    var fileData = safeDataUrl(r.fileData, true);
    return { id:reportIds.ids[i], memberId:bkRef(memberIds.map, r.memberId),
      title:bkStr(r.title, 300), kind:bkEnum(r.kind, ["report", "prescription"], "report"),
      expiry:bkDate(r.expiry), date:bkDate(r.date), fileData:fileData,
      fileType:fileData ? fileData.slice(5, fileData.indexOf(";")) : "",
      fileName:bkStr(r.fileName, 200) };
  });
  out.vitals = lists.vitals.map(function(v, i){
    var type = bkEnum(v.type, ["bp", "sugar", "weight"], null);
    if(!type) return null;
    return { id:vitalIds.ids[i], memberId:bkRef(memberIds.map, v.memberId), type:type,
      date:bkDate(v.date), at:bkIso(v.at) || "", sys:bkNum(v.sys), dia:bkNum(v.dia),
      value:bkNum(v.value), ctx:bkEnum(v.ctx, ["fasting", "post", "random"], "random") };
  }).filter(Boolean);
  out.vaccines = {};
  if(bkObj(s.vaccines)){
    var vaxKeys = UIP.map(function(v){ return v.key; });
    Object.keys(s.vaccines).forEach(function(memberKey){
      var memberId = memberIds.map[memberKey];
      var rec = bkObj(s.vaccines[memberKey]);
      if(!memberId || !rec) return;
      var clean = {};
      Object.keys(rec).forEach(function(key){
        var d = bkDate(rec[key]);
        if(vaxKeys.indexOf(key) >= 0 && d) clean[key] = d;
      });
      out.vaccines[memberId] = clean;
    });
  }
  return out;
}


/* ---------- dates ---------- */
function pad(n){ return (n<10?"0":"")+n; }
function dstr(d){ return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()); }
function todayStr(){ return dstr(new Date()); }
function parseD(s){ var p=s.split("-"); return new Date(+p[0], +p[1]-1, +p[2]); }
function addDays(s, n){ var d=parseD(s); d.setDate(d.getDate()+n); return dstr(d); }
function dueDate(dob, due){
  var d = parseD(dob);
  if(due.d) d.setDate(d.getDate()+due.d);
  if(due.m) d.setMonth(d.getMonth()+due.m);
  if(due.y) d.setFullYear(d.getFullYear()+due.y);
  return dstr(d);
}
function locale(){ return state.lang==="hi" ? "hi-IN" : "en-IN"; }
function fmtDate(s){
  if(!s) return "";
  return parseD(s).toLocaleDateString(locale(), {day:"numeric", month:"short", year:"numeric"});
}
function fmtTime(tm){
  if(!tm) return "";
  var p = tm.split(":"); var d = new Date(); d.setHours(+p[0], +p[1]||0, 0, 0);
  return d.toLocaleTimeString(locale(), {hour:"numeric", minute:"2-digit"});
}
function fmtDateTime(iso){
  var d = new Date(iso);
  return d.toLocaleDateString(locale(), {day:"numeric", month:"short"}) + ", " +
         d.toLocaleTimeString(locale(), {hour:"numeric", minute:"2-digit"});
}
function ageStr(dob){
  if(!dob) return "";
  var b = parseD(dob), now = new Date(); now.setHours(0,0,0,0);
  var days = Math.round((now - b)/86400000);
  if(days < 0) return "";
  if(days === 0) return t("ageNew");
  if(days < 30) return days + " " + t("ageD");
  var months = (now.getFullYear()-b.getFullYear())*12 + (now.getMonth()-b.getMonth()) - (now.getDate() < b.getDate() ? 1 : 0);
  var years = Math.floor(months/12), rm = months % 12;
  if(years >= 1) return years + " " + t("ageY") + (rm ? " " + rm + " " + t("ageM") : "");
  return months + " " + t("ageM");
}
function ageYears(dob){
  if(!dob) return 999;
  var b = parseD(dob), now = new Date();
  var y = now.getFullYear()-b.getFullYear();
  if(now.getMonth() < b.getMonth() || (now.getMonth()===b.getMonth() && now.getDate() < b.getDate())) y--;
  return y;
}

/* ---------- lookups ---------- */
function memberById(id){ for(var i=0;i<state.members.length;i++) if(state.members[i].id===id) return state.members[i]; return null; }
function medById(id){ for(var i=0;i<state.medicines.length;i++) if(state.medicines[i].id===id) return state.medicines[i]; return null; }
function relLabel(key){ return t(key); }
function initials(name){ var p=String(name||"?").trim().split(/\s+/); return (p[0] ? p[0][0] : "?") + (p[1] ? p[1][0] : ""); }

/* ---------- doses ---------- */
function medActiveOn(med, date){
  if(date < med.start) return false;
  if(med.end && date > med.end) return false;
  if(med.freq === "alt"){
    var diff = Math.round((parseD(date) - parseD(med.start))/86400000);
    if(diff % 2 !== 0) return false;
  }
  return true;
}
function doseEntry(medId, date, time){
  for(var i=0;i<state.doseLog.length;i++){
    var e = state.doseLog[i];
    if(e.medId===medId && e.date===date && e.time===time) return e;
  }
  return null;
}
function dosesForDate(date){
  var out = [];
  state.medicines.forEach(function(med){
    if(!medActiveOn(med, date)) return;
    med.times.forEach(function(tm){
      out.push({ med:med, date:date, time:tm, entry:doseEntry(med.id, date, tm) });
    });
  });
  out.sort(function(a,b){ return a.time < b.time ? -1 : 1; });
  return out;
}
function doseStatus(d){
  if(d.entry) return "done";
  var now = new Date();
  var todayS = todayStr();
  if(d.date < todayS) return "missed";
  if(d.date === todayS){
    var p = d.time.split(":"); var dt = new Date(); dt.setHours(+p[0], +p[1]||0, 0, 0);
    if(now > dt) return "missed";
  }
  return "upcoming";
}

/* ---------- vaccines ---------- */
function vaxStatus(member, v){
  var given = (state.vaccines[member.id] || {})[v.key];
  if(given) return { st:"given", given:given };
  var due = dueDate(member.dob, v.due);
  var todayS = todayStr();
  if(due < todayS) return { st:"over", due:due };
  if(due <= addDays(todayS, 30)) return { st:"due", due:due };
  return { st:"up", due:due };
}
function overdueVaxCount(){
  var n = 0;
  state.members.forEach(function(m){
    if(!m.dob) return;
    UIP.forEach(function(v){ if(vaxStatus(m, v).st === "over") n++; });
  });
  return n;
}
function pendingVaxCount(memberId){
  var m = memberById(memberId); if(!m || !m.dob) return 0;
  var n = 0;
  UIP.forEach(function(v){ var s = vaxStatus(m, v); if(s.st==="over" || s.st==="due") n++; });
  return n;
}
function nextAppointment(){
  var now = new Date();
  var list = state.appointments.filter(function(a){ return !a.done; }).slice().sort(function(a,b){
    return (a.date+a.time) < (b.date+b.time) ? -1 : 1;
  });
  for(var i=0;i<list.length;i++){
    var a = list[i];
    var dt = parseD(a.date); var p=(a.time||"00:00").split(":"); dt.setHours(+p[0], +p[1]||0);
    if(dt >= now || a.date === todayStr()) return a;
  }
  return null;
}

/* ---------- icons ---------- */
function ic(path){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + path + '</svg>'; }
var ICONS = {
  home: ic('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-6h6v6"/>'),
  pill: ic('<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>'),
  syringe: ic('<path d="m18 2 4 4"/><path d="m17 7 3-3"/><path d="M19 9 8.7 19.3a2.4 2.4 0 0 1-3.4 0l-.6-.6a2.4 2.4 0 0 1 0-3.4L15 5"/><path d="m9 11 4 4"/><path d="m5 19-3 3"/><path d="m14 4 6 6"/>'),
  steth: ic('<path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6 6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/><path d="M8 15v1a6 6 0 0 0 6 6 6 6 0 0 0 6-6v-4"/><circle cx="20" cy="10" r="2"/>'),
  file: ic('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 13h6M9 17h6"/>'),
  users: ic('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
  mic: ic('<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>'),
  check: ic('<path d="M20 6 9 17l-5-5"/>'),
  trash: ic('<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'),
  plus: ic('<path d="M12 5v14M5 12h14"/>'),
  x: ic('<path d="M18 6 6 18M6 6l12 12"/>'),
  clock: ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  cal: ic('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
  download: ic('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>'),
  upload: ic('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>'),
  alert: ic('<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4M12 17h.01"/>'),
  camera: ic('<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>')
};

/* ---------- toast ---------- */
var toastTimer = null;
function toast(msg){
  var el = document.getElementById("toast");
  el.textContent = msg; el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){ el.classList.remove("show"); }, 2600);
}
