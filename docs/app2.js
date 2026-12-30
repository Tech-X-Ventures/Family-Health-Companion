/* ============================================================
   App layer: rendering, camera proof, verification, vitals,
   emergency card, monthly report, backup, reset
   ============================================================ */
var X = {
  en:{ phone:"Phone number (optional)", call:"Call", callRemind:"Call to remind", blood:"Blood group", allergies:"Allergies", allergiesPh:"e.g. Penicillin, dust — or None", emContact:"Emergency contact name", emPhone:"Emergency contact phone", doctorName:"Family doctor name", doctorPhone:"Doctor phone", emergencyCard:"Emergency Card", notSet:"Not added",
    stock:"Tablets/strips left (stock)", stockLeft:"{n} left", refillSoon:"Only ~{d} days of {med} left for {who} — please refill", refillTitle:"Refill alerts",
    navVitals:"Vitals", navMore:"Report & More", vitalsTitle:"Vitals Tracker", vitalsSub:"Blood pressure, sugar and weight — with normal-range stamps and a trend chart.",
    vType:"Reading type", vBP:"Blood Pressure", vSugar:"Sugar", vWeight:"Weight", vSys:"Systolic (upper)", vDia:"Diastolic (lower)", vSugarVal:"Sugar value (mg/dL)", vSugarCtx:"When", ctxFast:"Fasting", ctxPost:"After food", ctxRandom:"Random", vWeightVal:"Weight (kg)", vDate:"Date",
    stampNormal:"Normal", stampHigh:"High", stampLow:"Low", vHistory:"Recent readings", vNoData:"No readings yet for this member.", vChart:"Trend",
    proofView:"Family Proof View", pfTaken:"taken", pfLeft:"left", pfLastProof:"Last proof", pfNone:"No dose taken yet today", pfBy:"by",
    monthlyTitle:"Monthly Family Health Report", mTaken:"Doses taken", mMissed:"Doses missed", mPending:"Not marked yet", mAdherence:"Adherence", mUpcoming:"Upcoming appointments this month & later",
    capturedAt:"Photo taken", verifyLbl:"Family verification", vPending:"Pending", vVerified:"Verified", vNotClear:"Not clear", verifyBtn:"Verified ✓", notClearBtn:"Not clear", verifiedBy:"Verified by", verifyNote:"The app cannot check what is inside a photo. A family member looks at the photo and confirms it — that is the real proof.",
    camStart:"Take a photo now (live camera)", camSnap:"Capture photo", camRetake:"Retake", camNote:"Photo proof is live-camera only — gallery photos are not accepted, so an old photo cannot be reused.", camFail:"Camera could not open on this device. You can still confirm the dose without a photo.", camLive:"Camera is live — hold the medicine in view and capture.",
    photoOptional:"Photo proof (optional, live camera only)", undoDose:"Undo", settingsTitle:"Backup & Reset", resetTitle:"Reset all data", resetSub:"Deletes every member, medicine, proof, vaccine, report, vital and appointment stored in this browser. This cannot be undone. Take a backup first if you may need it.", resetBtn:"Reset all data", resetQ:"Reset everything?", resetSubQ:"All family health data in this browser will be permanently deleted.", resetDone:"All data has been cleared.",
    kind:"Type", kindReport:"Report", kindRx:"Prescription photo", fExpiry:"Medicine expiry date (on the strip)", expExpired:"Expired", expSoon:"Expiring soon", expAlert:"{med} for {who} expires on {date}", rxAlert:"A prescription saved on {date} has medicines expiring {edate}",
    selectMember:"Choose a member", allMembers:"All members", memberLbl:"Member", settingsBtn:"Settings",
    fileMissing:"This file is not available. It may have been removed because it was not a supported photo or PDF.",
    speakStock:"{n} medicines are running low and need a refill.", monthNames:"" },
  hi:{ phone:"फ़ोन नंबर (चाहें तो)", call:"कॉल करें", callRemind:"कॉल करके याद दिलाएँ", blood:"ब्लड ग्रुप", allergies:"एलर्जी", allergiesPh:"जैसे — पेनिसिलिन, धूल — या कोई नहीं", emContact:"आपातकालीन संपर्क का नाम", emPhone:"आपातकालीन संपर्क का फ़ोन", doctorName:"पारिवारिक डॉक्टर का नाम", doctorPhone:"डॉक्टर का फ़ोन", emergencyCard:"आपातकालीन कार्ड", notSet:"नहीं जोड़ा",
    stock:"बची हुई गोलियाँ/स्ट्रिप (स्टॉक)", stockLeft:"{n} बचीं", refillSoon:"{who} के लिए {med} की सिर्फ़ ~{d} दिन की दवा बची है — कृपया और लाएँ", refillTitle:"दवा ख़त्म होने की चेतावनी",
    navVitals:"BP/शुगर", navMore:"रिपोर्ट व अन्य", vitalsTitle:"BP, शुगर और वज़न", vitalsSub:"ब्लड प्रेशर, शुगर और वज़न — सामान्य सीमा के निशान और ट्रेंड चार्ट के साथ।",
    vType:"जाँच का प्रकार", vBP:"ब्लड प्रेशर", vSugar:"शुगर", vWeight:"वज़न", vSys:"ऊपर वाला (सिस्टोलिक)", vDia:"नीचे वाला (डायस्टोलिक)", vSugarVal:"शुगर मान (mg/dL)", vSugarCtx:"कब की", ctxFast:"खाली पेट", ctxPost:"खाने के बाद", ctxRandom:"कभी भी", vWeightVal:"वज़न (kg)", vDate:"तारीख",
    stampNormal:"सामान्य", stampHigh:"ज़्यादा", stampLow:"कम", vHistory:"हाल की जाँचें", vNoData:"इस सदस्य की अभी कोई जाँच नहीं है।", vChart:"ट्रेंड",
    proofView:"परिवार सबूत दृश्य", pfTaken:"लीं", pfLeft:"बाकी", pfLastProof:"आख़िरी सबूत", pfNone:"आज अभी कोई खुराक नहीं ली", pfBy:"द्वारा",
    monthlyTitle:"मासिक परिवार स्वास्थ्य रिपोर्ट", mTaken:"ली गई खुराक", mMissed:"छूटी खुराक", mPending:"अभी दर्ज नहीं", mAdherence:"नियमितता", mUpcoming:"इस महीने और आगे के अपॉइंटमेंट",
    capturedAt:"फ़ोटो लिया गया", verifyLbl:"परिवार सत्यापन", vPending:"बाकी है", vVerified:"सत्यापित", vNotClear:"साफ़ नहीं", verifyBtn:"सही है ✓", notClearBtn:"साफ़ नहीं", verifiedBy:"सत्यापन किया", verifyNote:"ऐप फ़ोटो के अंदर क्या है, यह नहीं जाँच सकता। परिवार का कोई सदस्य फ़ोटो देखकर पुष्टि करता है — यही असली सबूत है।",
    camStart:"अभी फ़ोटो लें (लाइव कैमरा)", camSnap:"फ़ोटो खींचें", camRetake:"दोबारा लें", camNote:"फ़ोटो सबूत सिर्फ़ लाइव कैमरे से — गैलरी की फ़ोटो नहीं चलेगी, ताकि पुरानी फ़ोटो दोबारा न चले।", camFail:"इस डिवाइस पर कैमरा नहीं खुल पाया। आप बिना फ़ोटो के भी खुराक की पुष्टि कर सकते हैं।", camLive:"कैमरा चालू है — दवा सामने रखकर फ़ोटो खींचें।",
    photoOptional:"फ़ोटो सबूत (चाहें तो, सिर्फ़ लाइव कैमरा)", undoDose:"वापस लें", settingsTitle:"बैकअप और रीसेट", resetTitle:"सारा डेटा मिटाएँ", resetSub:"इस ब्राउज़र में रखा हर सदस्य, दवा, सबूत, टीका, रिपोर्ट, जाँच और अपॉइंटमेंट मिट जाएगा। यह वापस नहीं होगा। ज़रूरत हो तो पहले बैकअप लें।", resetBtn:"सारा डेटा रीसेट करें", resetQ:"सब कुछ रीसेट करें?", resetSubQ:"इस ब्राउज़र का सारा परिवार स्वास्थ्य डेटा हमेशा के लिए मिट जाएगा।", resetDone:"सारा डेटा साफ़ हो गया।",
    kind:"प्रकार", kindReport:"रिपोर्ट", kindRx:"पर्ची की फ़ोटो", fExpiry:"दवा की एक्सपायरी तारीख (स्ट्रिप पर)", expExpired:"एक्सपायर हो गई", expSoon:"जल्दी एक्सपायर होगी", expAlert:"{who} की {med} {date} को एक्सपायर होगी", rxAlert:"{date} को रखी पर्ची की दवाएँ {edate} को एक्सपायर होंगी",
    selectMember:"सदस्य चुनें", allMembers:"सभी सदस्य", memberLbl:"सदस्य", settingsBtn:"सेटिंग्स",
    fileMissing:"This file is not available. It may have been removed because it was not a supported photo or PDF.",
    speakStock:"{n} दवाओं का स्टॉक कम है, और लाना होगा।", monthNames:"" }
};
function tx(k){ return (X[state.lang] && X[state.lang][k]) || X.en[k] || k; }
function fill(s, o){ return String(s).replace(/\{(\w+)\}/g, function(m, k){ return o[k] != null ? o[k] : m; }); }
function phoneIcon(){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>'; }
function callBtn(phone, label, cls){ if(!phone) return ""; return '<a class="call-btn '+(cls||"")+'" href="tel:'+esc(String(phone).replace(/[^+\d]/g,""))+'">'+phoneIcon()+esc(label||tx("call"))+'</a>'; }
function memberOptions(sel){ var h=""; state.members.forEach(function(m){ h += '<option value="'+esc(m.id)+'"'+(m.id===sel?" selected":"")+'>'+esc(m.name)+'</option>'; }); return h; }
function relOptions(sel){ var h=""; REL_KEYS.forEach(function(k){ h += '<option value="'+esc(k)+'"'+(k===sel?" selected":"")+'>'+esc(t(k))+'</option>'; }); return h; }
function micBtn(targetId){ return '<button type="button" class="mic-btn" data-mic="'+esc(targetId)+'" aria-label="Voice input">'+ICONS.mic+'</button>'; }

var TABS = [
  {id:"home", icon:"home", lbl:function(){ return t("navHome"); }},
  {id:"meds", icon:"pill", lbl:function(){ return t("navMeds"); }},
  {id:"vitals", icon:"clock", lbl:function(){ return tx("navVitals"); }},
  {id:"vax", icon:"syringe", lbl:function(){ return t("navVax"); }, badge:function(){ return overdueVaxCount(); }},
  {id:"appts", icon:"steth", lbl:function(){ return t("navAppts"); }},
  {id:"reports", icon:"file", lbl:function(){ return t("navReports"); }},
  {id:"family", icon:"users", lbl:function(){ return t("navFamily"); }},
  {id:"more", icon:"cal", lbl:function(){ return tx("navMore"); }}
];
function go(v){ view = v; render(); window.scrollTo({top:0}); }
function goFamily(){ go("family"); setTimeout(function(){ var f=document.getElementById("memberFormWrap"); if(f) f.scrollIntoView({behavior:"smooth"}); }, 60); }

function render(){
  document.documentElement.lang = state.lang === "hi" ? "hi" : "en";
  document.getElementById("appName").textContent = t("appName");
  document.getElementById("tagline").textContent = t("tagline");
  document.getElementById("speakBtnTxt").textContent = speaking ? t("stopSpeak") : t("speak");
  document.getElementById("langHi").classList.toggle("active", state.lang==="hi");
  document.getElementById("langEn").classList.toggle("active", state.lang==="en");
  document.getElementById("todayChip").textContent = new Date().toLocaleDateString(locale(), {weekday:"long", day:"numeric", month:"long", year:"numeric"});
  var tabsHtml = "";
  TABS.forEach(function(tb){
    var b = tb.badge ? tb.badge() : 0;
    tabsHtml += '<button type="button" class="tab'+(view===tb.id?" active":"")+'" data-act="go" data-a1="'+esc(tb.id)+'">'+ICONS[tb.icon]+'<span>'+esc(tb.lbl())+'</span>'+(b?'<span class="bdg">'+b+'</span>':"")+'</button>';
  });
  document.getElementById("tabsIn").innerHTML = tabsHtml;
  var main = document.getElementById("main");
  if(view==="home") main.innerHTML = viewHome();
  else if(view==="meds") main.innerHTML = viewMeds();
  else if(view==="vitals") main.innerHTML = viewVitals();
  else if(view==="vax") main.innerHTML = viewVax();
  else if(view==="appts") main.innerHTML = viewAppts();
  else if(view==="reports") main.innerHTML = viewReports();
  else if(view==="family") main.innerHTML = viewFamily();
  else main.innerHTML = viewMore();
  document.getElementById("footNote").textContent = t("foot");
  bindMics(main);
}

/* ---------- stock / refill ---------- */
function refillAlerts(){
  var out = [];
  state.medicines.forEach(function(med){
    if(med.stock == null || med.stock === "") return;
    var perDay = med.times.length || 1;
    var daysLeft = Math.floor(Number(med.stock) / perDay);
    if(daysLeft <= 2){
      var who = memberById(med.memberId);
      out.push({ med:med, days:daysLeft, who:who ? who.name : "" });
    }
  });
  return out;
}
function expiryAlerts(){
  var out = []; var todayS = todayStr(); var soon = addDays(todayS, 30);
  state.reports.forEach(function(r){
    if(r.kind === "prescription" && r.expiry){
      if(r.expiry < todayS) out.push({ r:r, st:"expired" });
      else if(r.expiry <= soon) out.push({ r:r, st:"soon" });
    }
  });
  return out;
}

/* ---------- HOME ---------- */
function doseCardHtml(d){
  var m = memberById(d.med.memberId);
  var photo = d.entry ? safeDataUrl(d.entry.photo, false) : null;
  var st = doseStatus(d);
  var h = '<div class="card dose-card"><div class="dose-time"><div class="t">'+esc(fmtTime(d.time))+'</div><div class="d">'+esc(t("scheduled"))+'</div></div><div class="dose-main">';
  h += '<div class="med-name">'+esc(d.med.name)+'</div>';
  h += '<div class="meta">'+esc(m ? m.name : "")+(d.med.dose ? " · "+esc(d.med.dose) : "")+(d.med.notes ? " · "+esc(d.med.notes) : "")+'</div>';
  if(st === "done" && d.entry){
    h += '<div class="proof-line">';
    if(photo) h += '<img src="'+esc(photo)+'" alt="'+esc(t("photoAlt"))+'" data-act="viewPhoto" data-a1="'+esc(d.entry.id)+'" />';
    h += '<span><b>'+esc(t("confirmedAt"))+':</b> '+esc(fmtDateTime(d.entry.confirmedAt))+'<br/><b>'+esc(t("confirmedBy"))+':</b> '+esc(d.entry.byName||"")+'</span>';
    if(photo) h += verifyBadge(d.entry);
    h += '<button type="button" class="btn ghost small" data-act="undoDose" data-a1="'+esc(d.entry.id)+'">'+esc(tx("undoDose"))+'</button>';
    h += '</div>';
  } else if(st === "missed"){
    h += '<div class="missed-line">'+esc(t("missed"))+'</div>';
    h += '<div class="card-actions"><button type="button" class="btn" data-act="openDoseModal" data-a1="'+esc(d.med.id)+'" data-a2="'+esc(d.date)+'" data-a3="'+esc(d.time)+'">'+esc(t("confirmDose"))+'</button>';
    if(m && m.phone) h += callBtn(m.phone, tx("callRemind"), "remind");
    h += '</div>';
  } else {
    h += '<div class="card-actions"><span class="badge up">'+esc(t("upcomingDose"))+'</span><button type="button" class="btn" data-act="openDoseModal" data-a1="'+esc(d.med.id)+'" data-a2="'+esc(d.date)+'" data-a3="'+esc(d.time)+'">'+esc(t("confirmDose"))+'</button></div>';
  }
  h += '</div></div>';
  return h;
}
function verifyBadge(e){
  if(!safeDataUrl(e.photo, false)) return "";
  var st = e.verifyStatus || "pending";
  var cls = st === "verified" ? "ok" : (st === "notclear" ? "over" : "due");
  var lbl = st === "verified" ? tx("vVerified") : (st === "notclear" ? tx("vNotClear") : tx("vPending"));
  var h = '<span class="badge '+cls+'">'+esc(tx("verifyLbl"))+': '+esc(lbl)+'</span>';
  if(e.verifiedBy) h += '<span style="font-size:13px">('+esc(tx("verifiedBy"))+': '+esc(e.verifiedBy)+')</span>';
  return h;
}
function viewHome(){
  var h = "";
  if(!state.members.length){
    h += '<div class="empty"><div class="big">'+esc(t("noMembersTitle"))+'</div><p>'+esc(t("noMembersSub"))+'</p><button type="button" class="btn" data-act="goFamily">'+esc(t("addMemberBtn"))+'</button></div>';
    return h;
  }
  var todayS = todayStr();
  var doses = dosesForDate(todayS);
  var done = 0, missed = 0;
  doses.forEach(function(d){ var s = doseStatus(d); if(s==="done") done++; else if(s==="missed") missed++; });
  var left = doses.length - done;
  var ov = overdueVaxCount();
  var na = nextAppointment();
  h += '<div class="stats">';
  h += '<div class="stat"><div class="num">'+doses.length+'</div><div class="lbl">'+esc(t("dosesToday"))+'</div></div>';
  h += '<div class="stat"><div class="num">'+done+'</div><div class="lbl">'+esc(t("dosesDone"))+'</div></div>';
  h += '<div class="stat"><div class="num">'+left+'</div><div class="lbl">'+esc(t("dosesLeft"))+'</div></div>';
  h += '<div class="stat'+(missed?' alert':'')+'"><div class="num">'+missed+'</div><div class="lbl">'+esc(t("missedToday"))+'</div></div>';
  h += '<div class="stat'+(ov?' alert':'')+'"><div class="num">'+ov+'</div><div class="lbl">'+esc(t("overdueVax"))+'</div></div>';
  h += '</div>';

  var refills = refillAlerts(); var exps = expiryAlerts();
  if(refills.length || exps.length || ov){
    h += '<section class="block"><h3>'+ICONS.alert+esc(t("alerts"))+'</h3><div class="grid">';
    refills.forEach(function(r){ h += '<div class="note-box" style="margin:0"><b>'+esc(tx("refillTitle"))+':</b> '+esc(fill(tx("refillSoon"), {d:r.days, med:r.med.name, who:r.who}))+'</div>'; });
    exps.forEach(function(e){ var who = memberById(e.r.memberId); h += '<div class="note-box" style="margin:0"><b>'+esc(e.st==="expired"?tx("expExpired"):tx("expSoon"))+':</b> '+esc(fill(tx("rxAlert"), {date:fmtDate(e.r.date), edate:fmtDate(e.r.expiry)}))+(who?' — '+esc(who.name):'')+'</div>'; });
    if(ov) h += '<div class="note-box" style="margin:0"><b>'+esc(t("overdueVax"))+':</b> '+ov+'</div>';
    h += '</div></section>';
  }

  /* Family Proof View */
  h += '<section class="block"><h3>'+ICONS.users+esc(tx("proofView"))+'</h3><div class="grid c2">';
  state.members.forEach(function(m){
    var md = doses.filter(function(d){ return d.med.memberId === m.id; });
    var dn = 0, ms = 0, last = null;
    md.forEach(function(d){ var s = doseStatus(d); if(s==="done"){ dn++; if(d.entry && (!last || d.entry.confirmedAt > last.confirmedAt)) last = d.entry; } else if(s==="missed") ms++; });
    h += '<div class="card pf-card"><div class="pf-head"><span class="avatar lg">'+esc(initials(m.name))+'</span><div><div class="ttl" style="font-weight:800;font-size:17px">'+esc(m.name)+'</div><div class="sub" style="color:var(--muted-solid);font-size:14px">'+esc(relLabel(m.relation))+(m.phone?' · '+esc(m.phone):'')+'</div></div></div>';
    h += '<div class="pf-nums"><span><b>'+dn+'/'+md.length+'</b> '+esc(tx("pfTaken"))+'</span><span><b>'+(md.length-dn)+'</b> '+esc(tx("pfLeft"))+'</span>'+(ms?'<span style="color:var(--danger)"><b>'+ms+'</b> '+esc(t("missed"))+'</span>':'')+'</div>';
    h += '<div style="margin-top:8px;font-size:14.5px">'+(last ? esc(tx("pfLastProof"))+': <b>'+esc(fmtDateTime(last.confirmedAt))+'</b> · '+esc(tx("pfBy"))+' '+esc(last.byName||"") : esc(tx("pfNone")))+'</div>';
    if(ms > 0 && m.phone) h += '<div class="card-actions">'+callBtn(m.phone, tx("callRemind"), "remind")+'</div>';
    else if(m.phone) h += '<div class="card-actions">'+callBtn(m.phone, tx("call"))+'</div>';
    h += '</div>';
  });
  h += '</div></section>';

  h += '<section class="block"><h3>'+ICONS.pill+esc(t("dosesToday"))+'</h3>';
  if(!doses.length) h += '<div class="empty"><div class="big">'+esc(t("noDosesToday"))+'</div><p>'+esc(t("noDosesHint"))+'</p></div>';
  else { h += '<div class="grid">'; doses.forEach(function(d){ h += doseCardHtml(d); }); h += '</div>'; }
  h += '</section>';

  h += '<section class="block"><h3>'+ICONS.steth+esc(t("upcomingAppts"))+'</h3>';
  if(na){ var am = memberById(na.memberId); h += '<div class="card row-card"><div class="grow"><div class="ttl">'+esc(na.doctor)+'</div><div class="sub">'+esc(am?am.name:"")+' · '+esc(fmtDate(na.date))+' · '+esc(fmtTime(na.time))+(na.place?' · '+esc(na.place):'')+'</div></div><button type="button" class="btn ghost small" data-act="go" data-a1="appts">'+esc(t("viewAll"))+'</button></div>'; }
  else h += '<div class="empty"><p>'+esc(t("noAppts"))+'</p></div>';
  h += '</section>';
  return h;
}
/* ---------- MEDICINES ---------- */
function timeRowHtml(val){
  return '<div class="time-row"><input type="time" class="med-time" value="'+esc(val||"08:00")+'" required /><button type="button" class="icon-btn" data-act="__removeParent" aria-label="Remove">'+ICONS.x+'</button></div>';
}
function addTimeRow(){
  var list = document.getElementById("medTimes");
  var div = document.createElement("div"); div.innerHTML = timeRowHtml("20:00");
  list.appendChild(div.firstChild);
}
function viewMeds(){
  var h = '<h2 class="vtitle">'+esc(t("medsTitle"))+'</h2><p class="vsub">'+esc(t("medsSub"))+'</p>';
  if(state.members.length){
    h += '<form class="addform" data-act="submitMed"><h3>'+esc(t("addMed"))+'</h3><div class="frow">';
    h += '<div class="field"><label>'+esc(t("fMember"))+'</label><select id="medMember" required>'+memberOptions()+'</select></div>';
    h += '<div class="field"><label>'+esc(t("fMedName"))+'</label><div class="inwrap"><input id="medName" required placeholder="'+esc(t("fMedNamePh"))+'" />'+micBtn("medName")+'</div></div>';
    h += '<div class="field"><label>'+esc(t("fDose"))+'</label><input id="medDose" placeholder="'+esc(t("fDosePh"))+'" /></div>';
    h += '<div class="field"><label>'+esc(tx("stock"))+'</label><input id="medStock" type="number" min="0" step="1" placeholder="30" /></div>';
    h += '<div class="field"><label>'+esc(t("fStart"))+'</label><input id="medStart" type="date" required value="'+todayStr()+'" /></div>';
    h += '<div class="field"><label>'+esc(t("fEnd"))+'</label><input id="medEnd" type="date" /></div>';
    h += '<div class="field"><label>'+esc(t("fFreq"))+'</label><select id="medFreq"><option value="daily">'+esc(t("freqDaily"))+'</option><option value="alt">'+esc(t("freqAlt"))+'</option></select></div>';
    h += '<div class="field"><label>'+esc(t("fNotes"))+'</label><input id="medNotes" placeholder="'+esc(t("fNotesPh"))+'" /></div>';
    h += '</div><div class="field" style="margin-top:12px"><label>'+esc(t("fTimes"))+'</label><div class="times-list" id="medTimes">'+timeRowHtml("08:00")+'</div><div style="margin-top:8px"><button type="button" class="btn ghost small" data-act="addTimeRow">'+ICONS.plus+esc(t("addTime"))+'</button></div></div>';
    h += '<div class="form-actions"><button type="submit" class="btn">'+esc(t("save"))+'</button></div></form>';
  }
  if(!state.medicines.length){
    h += '<div class="empty"><p>'+esc(t("noMeds"))+'</p></div>';
  } else {
    h += '<div class="grid">';
    state.medicines.forEach(function(med){
      var m = memberById(med.memberId);
      var low = med.stock != null && med.stock !== "" && Math.floor(Number(med.stock)/(med.times.length||1)) <= 2;
      h += '<div class="card row-card"><div class="grow"><div class="ttl">'+esc(med.name)+'</div><div class="sub">'+esc(m?m.name:"")+(med.dose?' · '+esc(med.dose):'')+' · '+esc(med.times.map(fmtTime).join(", "))+' · '+(med.freq==="alt"?esc(t("freqAlt")):esc(t("freqDaily")))+'</div>';
      h += '<div class="sub">'+esc(fmtDate(med.start))+(med.end?' → '+esc(fmtDate(med.end)):'')+(med.notes?' · '+esc(med.notes):'')+'</div>';
      if(med.stock != null && med.stock !== "") h += '<div style="margin-top:8px"><span class="stock-badge'+(low?" low":"")+'">'+esc(fill(tx("stockLeft"), {n:med.stock}))+(low?' · ~'+Math.floor(Number(med.stock)/(med.times.length||1))+'d':'')+'</span></div>';
      h += '<div class="card-actions"><button type="button" class="btn danger-ghost small" data-act="askDeleteMed" data-a1="'+esc(med.id)+'">'+ICONS.trash+esc(t("del"))+'</button></div>';
      h += '</div></div>';
    });
    h += '</div>';
  }
  /* Proof history — last 30 days */
  h += '<section class="block" style="margin-top:26px"><h3>'+ICONS.camera+esc(t("proofHistory"))+'</h3>';
  h += '<div class="note-box">'+esc(tx("verifyNote"))+'</div>';
  var since = addDays(todayStr(), -29);
  var entries = state.doseLog.filter(function(e){ return e.date >= since; }).slice().sort(function(a,b){ return (b.date+b.time) < (a.date+a.time) ? -1 : 1; });
  if(!entries.length) h += '<div class="empty"><p>'+esc(t("noProof"))+'</p></div>';
  else {
    var lastDate = "";
    entries.forEach(function(e){
      var med = medById(e.medId); var m = memberById(e.memberId);
      if(e.date !== lastDate){ lastDate = e.date; h += '<div class="hist-date">'+(e.date===todayStr()?esc(t("groupToday"))+" · ":"")+esc(fmtDate(e.date))+'</div>'; }
      h += '<div class="card dose-card" style="margin-bottom:10px"><div class="dose-time"><div class="t">'+esc(fmtTime(e.time))+'</div><div class="d">'+esc(t("scheduled"))+'</div></div><div class="dose-main">';
      h += '<div class="med-name">'+esc(med?med.name:"—")+'</div><div class="meta">'+esc(m?m.name:"")+'</div>';
      h += '<div class="proof-line">';
      var ePhoto = safeDataUrl(e.photo, false);
      if(ePhoto) h += '<img src="'+esc(ePhoto)+'" alt="'+esc(t("photoAlt"))+'" data-act="viewPhoto" data-a1="'+esc(e.id)+'" />';
      h += '<span><b>'+esc(t("confirmedAt"))+':</b> '+esc(fmtDateTime(e.confirmedAt))+'<br/><b>'+esc(t("confirmedBy"))+':</b> '+esc(e.byName||"")+(e.photo && e.capturedAt ? '<br/><b>'+esc(tx("capturedAt"))+':</b> '+esc(fmtDateTime(e.capturedAt)) : '')+'</span>';
      if(ePhoto) h += verifyBadge(e);
      h += '</div>';
      if(ePhoto && (e.verifyStatus||"pending") === "pending"){
        h += '<div class="verify-row"><select id="verBy-'+esc(e.id)+'">'+state.members.map(function(mm){ return '<option value="'+esc(mm.id)+'">'+esc(mm.name)+'</option>'; }).join("")+'</select>'
          + '<button type="button" class="btn small" data-act="verifyDose" data-a1="'+esc(e.id)+'" data-a2="verified">'+esc(tx("verifyBtn"))+'</button>'
          + '<button type="button" class="btn danger-ghost small" data-act="verifyDose" data-a1="'+esc(e.id)+'" data-a2="notclear">'+esc(tx("notClearBtn"))+'</button></div>';
      }
      h += '</div></div>';
    });
  }
  h += '</section>';
  return h;
}
function submitMed(ev){
  ev.preventDefault();
  var times = [];
  var inputs = document.querySelectorAll(".med-time");
  for(var i=0;i<inputs.length;i++) if(inputs[i].value) times.push(inputs[i].value);
  if(!times.length) times = ["08:00"];
  times.sort();
  var stockVal = document.getElementById("medStock").value;
  state.medicines.push({ id:uid(), memberId:document.getElementById("medMember").value, name:document.getElementById("medName").value.trim(),
    dose:document.getElementById("medDose").value.trim(), times:times, start:document.getElementById("medStart").value || todayStr(),
    end:document.getElementById("medEnd").value || "", freq:document.getElementById("medFreq").value,
    notes:document.getElementById("medNotes").value.trim(), stock: stockVal === "" ? null : Math.max(0, parseInt(stockVal,10)||0) });
  if(save()) toast(t("saved"));
  render();
  return false;
}
function askDeleteMed(id){
  openConfirm(t("delMedQ"), t("delMedSub"), function(){
    state.medicines = state.medicines.filter(function(x){ return x.id !== id; });
    state.doseLog = state.doseLog.filter(function(x){ return x.medId !== id; });
    save(); render(); toast(t("deleted"));
  });
}
function undoDose(entryId){
  var e = null; state.doseLog.forEach(function(x){ if(x.id===entryId) e = x; });
  if(e){
    var med = medById(e.medId);
    if(med && med.stock != null && med.stock !== "") med.stock = Number(med.stock) + 1;
    state.doseLog = state.doseLog.filter(function(x){ return x.id !== entryId; });
    save(); render();
  }
}
function verifyDose(entryId, status){
  var sel = document.getElementById("verBy-" + entryId);
  var by = sel ? memberById(sel.value) : null;
  state.doseLog.forEach(function(x){ if(x.id===entryId){ x.verifyStatus = status; x.verifiedBy = by ? by.name : ""; } });
  save(); render();
}
function viewPhoto(entryId){
  var e = null; state.doseLog.forEach(function(x){ if(x.id===entryId) e = x; });
  var photo = e ? safeDataUrl(e.photo, false) : null;
  if(!photo) return;
  var med = medById(e.medId);
  openViewer(med ? med.name : t("photoAlt"), esc(t("confirmedAt"))+": "+esc(fmtDateTime(e.confirmedAt))+(e.capturedAt ? " · "+esc(tx("capturedAt"))+": "+esc(fmtDateTime(e.capturedAt)) : ""), '<img class="full" src="'+esc(photo)+'" alt="'+esc(t("photoAlt"))+'" />');
}

/* ---------- DOSE MODAL + LIVE CAMERA ---------- */
var camStream = null;
function stopCam(){ if(camStream){ camStream.getTracks().forEach(function(tr){ tr.stop(); }); camStream = null; } }
function openDoseModal(medId, date, time){
  var med = medById(medId); if(!med) return;
  var m = memberById(med.memberId);
  doseCtx = { medId:medId, date:date, time:time };
  dmPhotoData = null;
  document.getElementById("dmTitle").textContent = t("dmTitle");
  document.getElementById("dmSub").textContent = med.name + (med.dose ? " · " + med.dose : "") + " — " + (m ? m.name : "") + " · " + fmtTime(time);
  document.getElementById("dmByLbl").textContent = t("dmBy");
  var sel = document.getElementById("dmBy");
  var opts = '<option value="">'+esc(t("whoSelf"))+" — "+esc(m ? m.name : "")+'</option>';
  state.members.forEach(function(mm){ if(mm.id !== med.memberId) opts += '<option value="'+esc(mm.id)+'">'+esc(mm.name)+'</option>'; });
  sel.innerHTML = opts;
  document.getElementById("dmPhotoLbl").textContent = tx("photoOptional");
  document.getElementById("dmCamStart").textContent = tx("camStart");
  document.getElementById("dmCamSnap").textContent = tx("camSnap");
  document.getElementById("dmCamRetake").textContent = tx("camRetake");
  document.getElementById("dmCamMsg").textContent = tx("camNote");
  document.getElementById("dmConfirm").textContent = t("dmConfirm");
  document.getElementById("dmCancel").textContent = t("cancel");
  resetCamUI();
  document.getElementById("doseModalBack").classList.add("open");
}
function resetCamUI(){
  stopCam();
  var v = document.getElementById("dmVideo"), img = document.getElementById("dmPreviewImg");
  v.style.display = "none"; img.style.display = "none";
  document.getElementById("dmCamStart").style.display = "";
  document.getElementById("dmCamSnap").style.display = "none";
  document.getElementById("dmCamRetake").style.display = "none";
}
function closeDoseModal(){ stopCam(); document.getElementById("doseModalBack").classList.remove("open"); doseCtx = null; dmPhotoData = null; }
document.getElementById("dmCamStart").addEventListener("click", function(){
  var msg = document.getElementById("dmCamMsg");
  if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){ msg.textContent = tx("camFail"); return; }
  navigator.mediaDevices.getUserMedia({ video:{ facingMode:"environment" }, audio:false }).then(function(stream){
    camStream = stream;
    var v = document.getElementById("dmVideo");
    v.srcObject = stream; v.style.display = "block";
    document.getElementById("dmPreviewImg").style.display = "none";
    document.getElementById("dmCamStart").style.display = "none";
    document.getElementById("dmCamSnap").style.display = "";
    document.getElementById("dmCamRetake").style.display = "none";
    msg.textContent = tx("camLive");
    var p = v.play(); if(p && p.catch) p.catch(function(){});
  }).catch(function(){ msg.textContent = tx("camFail"); });
});
document.getElementById("dmCamSnap").addEventListener("click", function(){
  var v = document.getElementById("dmVideo");
  if(!camStream || !v.videoWidth) return;
  var c = document.getElementById("dmCanvas");
  var scale = Math.min(1, 900 / v.videoWidth);
  c.width = Math.round(v.videoWidth * scale); c.height = Math.round(v.videoHeight * scale);
  c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);
  var data = c.toDataURL("image/jpeg", 0.72);
  dmPhotoData = { photo:data, capturedAt:new Date().toISOString() };
  var img = document.getElementById("dmPreviewImg");
  img.src = data; img.style.display = "block";
  v.style.display = "none";
  stopCam();
  document.getElementById("dmCamSnap").style.display = "none";
  document.getElementById("dmCamRetake").style.display = "";
  document.getElementById("dmCamMsg").textContent = tx("capturedAt") + ": " + fmtDateTime(dmPhotoData.capturedAt);
});
document.getElementById("dmCamRetake").addEventListener("click", function(){
  dmPhotoData = null;
  document.getElementById("dmPreviewImg").style.display = "none";
  document.getElementById("dmCamRetake").style.display = "none";
  document.getElementById("dmCamStart").style.display = "";
  document.getElementById("dmCamMsg").textContent = tx("camNote");
});
document.getElementById("dmCancel").addEventListener("click", closeDoseModal);
document.getElementById("doseModalBack").addEventListener("click", function(e){ if(e.target === this) closeDoseModal(); });
document.getElementById("dmConfirm").addEventListener("click", function(){
  if(!doseCtx) return;
  var med = medById(doseCtx.medId); if(!med) return;
  var sel = document.getElementById("dmBy");
  var byName, byId;
  if(sel.value){ var bm = memberById(sel.value); byName = bm ? bm.name : ""; byId = sel.value; }
  else { var owner = memberById(med.memberId); byName = owner ? owner.name : ""; byId = med.memberId; }
  var entry = { id:uid(), medId:med.id, memberId:med.memberId, date:doseCtx.date, time:doseCtx.time,
    confirmedAt:new Date().toISOString(), byId:byId, byName:byName,
    photo: dmPhotoData ? dmPhotoData.photo : null, capturedAt: dmPhotoData ? dmPhotoData.capturedAt : null,
    verifyStatus: dmPhotoData ? "pending" : null, verifiedBy:"" };
  state.doseLog = state.doseLog.filter(function(x){ return !(x.medId===entry.medId && x.date===entry.date && x.time===entry.time); });
  state.doseLog.push(entry);
  if(med.stock != null && med.stock !== "") med.stock = Math.max(0, Number(med.stock) - 1);
  var ok = save();
  closeDoseModal();
  render();
  if(ok) toast(t("doseDoneToast"));
});
/* ---------- VITALS ---------- */
var vitalMemberId = null, vitalType = "bp";
function vitalStamp(v){
  if(v.type === "bp"){
    if(v.sys >= 140 || v.dia >= 90) return { lbl:tx("stampHigh"), cls:"over" };
    if(v.sys < 90 || v.dia < 60) return { lbl:tx("stampLow"), cls:"due" };
    return { lbl:tx("stampNormal"), cls:"ok" };
  }
  if(v.type === "sugar"){
    if(v.ctx === "fasting"){ if(v.value > 125) return { lbl:tx("stampHigh"), cls:"over" }; if(v.value < 70) return { lbl:tx("stampLow"), cls:"due" }; return { lbl:tx("stampNormal"), cls:"ok" }; }
    if(v.ctx === "post"){ if(v.value >= 200) return { lbl:tx("stampHigh"), cls:"over" }; if(v.value >= 140) return { lbl:tx("stampHigh"), cls:"due" }; if(v.value < 70) return { lbl:tx("stampLow"), cls:"due" }; return { lbl:tx("stampNormal"), cls:"ok" }; }
    if(v.value > 200) return { lbl:tx("stampHigh"), cls:"over" };
    if(v.value < 70) return { lbl:tx("stampLow"), cls:"due" };
    return { lbl:tx("stampNormal"), cls:"ok" };
  }
  return null;
}
function vitalText(v){
  if(v.type === "bp") return v.sys + "/" + v.dia + " mmHg";
  if(v.type === "sugar") return v.value + " mg/dL · " + (v.ctx === "fasting" ? tx("ctxFast") : v.ctx === "post" ? tx("ctxPost") : tx("ctxRandom"));
  return v.value + " kg";
}
function vitalChartHtml(list, type){
  var pts = list.slice(0, 12).reverse();
  if(pts.length < 2) return "";
  function series(get){
    var vals = pts.map(get);
    var min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
    if(max === min){ max += 1; min -= 1; }
    var padV = (max - min) * 0.15; max += padV; min -= padV;
    return pts.map(function(p, i){
      var x = 30 + (i * (340 / (pts.length - 1)));
      var y = 110 - ((get(p) - min) / (max - min)) * 90;
      return x.toFixed(1) + "," + y.toFixed(1);
    }).join(" ");
  }
  var lines = "";
  if(type === "bp"){
    lines += '<polyline points="'+series(function(p){ return p.sys; })+'" fill="none" stroke="#bf3524" stroke-width="2.5" />';
    lines += '<polyline points="'+series(function(p){ return p.dia; })+'" fill="none" stroke="#0b7a55" stroke-width="2.5" />';
  } else {
    lines += '<polyline points="'+series(function(p){ return p.value; })+'" fill="none" stroke="#0b7a55" stroke-width="2.5" />';
  }
  var labels = pts.map(function(p, i){ var x = 30 + (i * (340 / (pts.length - 1))); return '<text x="'+x.toFixed(0)+'" y="128" font-size="9" text-anchor="middle" fill="#577065">'+esc(p.date.slice(5))+'</text>'; }).join("");
  return '<div class="chart-wrap"><div style="font-weight:800;font-size:14.5px;margin-bottom:6px">'+esc(tx("vChart"))+'</div><svg viewBox="0 0 400 135">'+lines+labels+'</svg></div>';
}
function viewVitals(){
  var h = '<h2 class="vtitle">'+esc(tx("vitalsTitle"))+'</h2><p class="vsub">'+esc(tx("vitalsSub"))+'</p>';
  if(!state.members.length){ h += '<div class="empty"><div class="big">'+esc(t("noMembersTitle"))+'</div><p>'+esc(t("noMembersSub"))+'</p><button type="button" class="btn" data-act="goFamily">'+esc(t("addMemberBtn"))+'</button></div>'; return h; }
  if(!vitalMemberId || !memberById(vitalMemberId)) vitalMemberId = state.members[0].id;
  h += '<div class="field" style="margin-bottom:14px;max-width:420px"><label>'+esc(tx("selectMember"))+'</label><select data-act="__setVitalMember">'+memberOptions(vitalMemberId)+'</select></div>';
  h += '<form class="addform" data-act="submitVital"><div class="frow">';
  h += '<div class="field"><label>'+esc(tx("vType"))+'</label><select id="vTypeSel" data-act="__setVitalType"><option value="bp"'+(vitalType==="bp"?" selected":"")+'>'+esc(tx("vBP"))+'</option><option value="sugar"'+(vitalType==="sugar"?" selected":"")+'>'+esc(tx("vSugar"))+'</option><option value="weight"'+(vitalType==="weight"?" selected":"")+'>'+esc(tx("vWeight"))+'</option></select></div>';
  h += '<div class="field"><label>'+esc(tx("vDate"))+'</label><input id="vDateIn" type="date" required value="'+todayStr()+'" /></div>';
  if(vitalType === "bp"){
    h += '<div class="field"><label>'+esc(tx("vSys"))+'</label><input id="vSysIn" type="number" min="40" max="300" required placeholder="120" /></div>';
    h += '<div class="field"><label>'+esc(tx("vDia"))+'</label><input id="vDiaIn" type="number" min="20" max="200" required placeholder="80" /></div>';
  } else if(vitalType === "sugar"){
    h += '<div class="field"><label>'+esc(tx("vSugarVal"))+'</label><input id="vSugarIn" type="number" min="20" max="600" required placeholder="110" /></div>';
    h += '<div class="field"><label>'+esc(tx("vSugarCtx"))+'</label><select id="vCtxSel"><option value="fasting">'+esc(tx("ctxFast"))+'</option><option value="post">'+esc(tx("ctxPost"))+'</option><option value="random">'+esc(tx("ctxRandom"))+'</option></select></div>';
  } else {
    h += '<div class="field"><label>'+esc(tx("vWeightVal"))+'</label><input id="vWeightIn" type="number" min="1" max="400" step="0.1" required placeholder="65" /></div>';
  }
  h += '</div><div class="form-actions"><button type="submit" class="btn">'+esc(t("save"))+'</button></div></form>';
  var list = (state.vitals || []).filter(function(v){ return v.memberId === vitalMemberId && v.type === vitalType; }).slice().sort(function(a,b){ return (b.date + (b.at||"")) < (a.date + (a.at||"")) ? -1 : 1; });
  h += '<section class="block"><h3>'+ICONS.clock+esc(tx("vHistory"))+'</h3>';
  if(!list.length) h += '<div class="empty"><p>'+esc(tx("vNoData"))+'</p></div>';
  else {
    h += vitalChartHtml(list, vitalType);
    h += '<div class="grid" style="margin-top:12px">';
    list.slice(0, 20).forEach(function(v){
      var st = vitalStamp(v);
      h += '<div class="card row-card"><div class="grow"><div class="ttl">'+esc(vitalText(v))+'</div><div class="sub">'+esc(fmtDate(v.date))+'</div></div>'+(st?'<span class="badge '+st.cls+'">'+esc(st.lbl)+'</span>':'')+'<button type="button" class="btn danger-ghost small" data-act="deleteVital" data-a1="'+esc(v.id)+'">'+ICONS.trash+'</button></div>';
    });
    h += '</div>';
  }
  h += '</section>';
  return h;
}
function submitVital(ev){
  ev.preventDefault();
  var v = { id:uid(), memberId:vitalMemberId, type:vitalType, date:document.getElementById("vDateIn").value || todayStr(), at:new Date().toISOString() };
  if(vitalType === "bp"){ v.sys = parseInt(document.getElementById("vSysIn").value, 10); v.dia = parseInt(document.getElementById("vDiaIn").value, 10); if(!(v.sys > 0 && v.dia > 0)) return false; }
  else if(vitalType === "sugar"){ v.value = parseInt(document.getElementById("vSugarIn").value, 10); v.ctx = document.getElementById("vCtxSel").value; if(!(v.value > 0)) return false; }
  else { v.value = parseFloat(document.getElementById("vWeightIn").value); if(!(v.value > 0)) return false; }
  if(!state.vitals) state.vitals = [];
  state.vitals.push(v);
  if(save()) toast(t("saved"));
  render();
  return false;
}
function deleteVital(id){ state.vitals = (state.vitals || []).filter(function(x){ return x.id !== id; }); save(); render(); toast(t("deleted")); }

/* ---------- VACCINES ---------- */
function viewVax(){
  var h = '<h2 class="vtitle">'+esc(t("vaxTitle"))+'</h2><p class="vsub">'+esc(t("vaxSub"))+'</p>';
  var kids = state.members.filter(function(m){ return m.dob; });
  if(!kids.length){ h += '<div class="empty"><p>'+esc(t("noChild"))+'</p></div>'; return h; }
  if(!vaxMemberId || !memberById(vaxMemberId)) vaxMemberId = kids[0].id;
  var child = memberById(vaxMemberId);
  h += '<div class="field" style="margin-bottom:14px"><label>'+esc(t("selectChild"))+'</label><select class="member-select" data-act="__setVaxMember">'+kids.map(function(m){ return '<option value="'+esc(m.id)+'"'+(m.id===vaxMemberId?" selected":"")+'>'+esc(m.name)+' ('+esc(ageStr(m.dob))+')</option>'; }).join("")+'</select></div>';
  var allGiven = true;
  h += '<div class="card">';
  UIP.forEach(function(v){
    var s = vaxStatus(child, v);
    var badge = s.st === "given" ? '<span class="badge ok">'+esc(t("vaxGiven"))+'</span>' : s.st === "over" ? '<span class="badge over">'+esc(t("vaxOverdue"))+'</span>' : s.st === "due" ? '<span class="badge due">'+esc(t("vaxDueSoon"))+'</span>' : '<span class="badge up">'+esc(t("vaxUpcoming"))+'</span>';
    if(s.st === "over" || s.st === "due") allGiven = false;
    h += '<div class="vax-row"><div class="grow"><div style="font-weight:800">'+esc(state.lang === "hi" ? v.hi : v.en)+' '+badge+'</div>';
    h += '<div class="sub" style="color:var(--muted-solid);font-size:14px">'+esc(t("atAge"))+': '+esc(state.lang === "hi" ? v.ageLbl.hi : v.ageLbl.en)+' · '+esc(t("dueOn"))+': '+esc(fmtDate(s.due || dueDate(child.dob, v.due)))+'</div>';
    if(s.st === "given"){
      h += '<div style="font-size:14.5px">'+esc(t("givenOn"))+': '+esc(fmtDate(s.given))+' <button type="button" class="btn ghost small" data-act="undoVax" data-a1="'+esc(v.key)+'">'+esc(t("undo"))+'</button></div>';
    } else {
      h += '<form class="mark-form" data-act="markVax" data-a1="\'+esc(v.key)+\'"><input type="date" id="vaxDate-'+esc(v.key)+'" value="'+todayStr()+'" max="'+todayStr()+'" required /><button type="submit" class="btn small">'+esc(t("markBtn"))+'</button><span style="font-size:13.5px;color:var(--muted-solid)">'+esc(t("markGiven"))+'</span></form>';
    }
    h += '</div></div>';
  });
  h += '</div>';
  if(allGiven) h += '<div class="note-box" style="margin-top:14px">'+esc(t("allDone"))+'</div>';
  return h;
}
function markVax(ev, key){
  ev.preventDefault();
  var d = document.getElementById("vaxDate-" + key).value;
  if(!d) return false;
  if(!state.vaccines[vaxMemberId]) state.vaccines[vaxMemberId] = {};
  state.vaccines[vaxMemberId][key] = d;
  if(save()) toast(t("saved"));
  render();
  return false;
}
function undoVax(key){
  openConfirm(t("confirmUndoVax"), "", function(){
    if(state.vaccines[vaxMemberId]) delete state.vaccines[vaxMemberId][key];
    save(); render();
  });
}

/* ---------- APPOINTMENTS ---------- */
function apptCardHtml(a){
  var m = memberById(a.memberId);
  var h = '<div class="card row-card"><div class="grow"><div class="ttl">'+esc(a.doctor)+'</div><div class="sub">'+esc(m ? m.name : "")+' · '+esc(fmtDate(a.date))+' · '+esc(fmtTime(a.time))+(a.place ? ' · '+esc(a.place) : '')+(a.reason ? ' · '+esc(a.reason) : '')+'</div>';
  h += '<div class="card-actions">';
  if(a.done) h += '<span class="badge ok">'+esc(t("doneLbl"))+'</span>';
  else h += '<button type="button" class="btn soft small" data-act="toggleApptDone" data-a1="'+esc(a.id)+'">'+esc(t("markDone"))+'</button>';
  h += '<button type="button" class="btn danger-ghost small" data-act="askDeleteAppt" data-a1="'+esc(a.id)+'">'+ICONS.trash+esc(t("del"))+'</button>';
  h += '</div></div></div>';
  return h;
}
function viewAppts(){
  var h = '<h2 class="vtitle">'+esc(t("apptTitle"))+'</h2><p class="vsub">'+esc(t("apptSub"))+'</p>';
  if(state.members.length){
    h += '<form class="addform" data-act="submitAppt"><h3>'+esc(t("addAppt"))+'</h3><div class="frow">';
    h += '<div class="field"><label>'+esc(t("fMember"))+'</label><select id="apMember" required>'+memberOptions()+'</select></div>';
    h += '<div class="field"><label>'+esc(t("fDoctor"))+'</label><div class="inwrap"><input id="apDoctor" required placeholder="'+esc(t("fDoctorPh"))+'" />'+micBtn("apDoctor")+'</div></div>';
    h += '<div class="field"><label>'+esc(t("fPlace"))+'</label><input id="apPlace" placeholder="'+esc(t("fPlacePh"))+'" /></div>';
    h += '<div class="field"><label>'+esc(t("fDate"))+'</label><input id="apDate" type="date" required value="'+todayStr()+'" /></div>';
    h += '<div class="field"><label>'+esc(t("fTime"))+'</label><input id="apTime" type="time" required value="10:00" /></div>';
    h += '<div class="field"><label>'+esc(t("fReason"))+'</label><input id="apReason" placeholder="'+esc(t("fReasonPh"))+'" /></div>';
    h += '</div><div class="form-actions"><button type="submit" class="btn">'+esc(t("save"))+'</button></div></form>';
  }
  var todayS = todayStr();
  var up = state.appointments.filter(function(a){ return !a.done && a.date >= todayS; }).sort(function(a,b){ return (a.date + a.time) < (b.date + b.time) ? -1 : 1; });
  var past = state.appointments.filter(function(a){ return a.done || a.date < todayS; }).sort(function(a,b){ return (a.date + a.time) > (b.date + b.time) ? -1 : 1; });
  if(!state.appointments.length) h += '<div class="empty"><p>'+esc(t("noApptYet"))+'</p></div>';
  if(up.length){ h += '<section class="block"><h3>'+ICONS.cal+esc(t("upcoming"))+'</h3><div class="grid">'; up.forEach(function(a){ h += apptCardHtml(a); }); h += '</div></section>'; }
  if(past.length){ h += '<section class="block"><h3>'+ICONS.clock+esc(t("past"))+'</h3><div class="grid">'; past.forEach(function(a){ h += apptCardHtml(a); }); h += '</div></section>'; }
  return h;
}
function submitAppt(ev){
  ev.preventDefault();
  state.appointments.push({ id:uid(), memberId:document.getElementById("apMember").value, doctor:document.getElementById("apDoctor").value.trim(),
    place:document.getElementById("apPlace").value.trim(), date:document.getElementById("apDate").value || todayStr(),
    time:document.getElementById("apTime").value || "10:00", reason:document.getElementById("apReason").value.trim(), done:false });
  if(save()) toast(t("saved"));
  render();
  return false;
}
function toggleApptDone(id){ state.appointments.forEach(function(a){ if(a.id === id) a.done = true; }); save(); render(); }
function askDeleteAppt(id){ openConfirm(t("delApptQ"), "", function(){ state.appointments = state.appointments.filter(function(x){ return x.id !== id; }); save(); render(); toast(t("deleted")); }); }

/* ---------- REPORTS ---------- */
var pendingReportFile = null;
function onReportFile(input){
  pendingReportFile = null;
  var f = input.files && input.files[0];
  if(!f) return;
  /* Raster images and PDFs only — SVG can carry script (security M1/H4). */
  if(["image/jpeg", "image/png", "image/webp", "image/gif", "application/pdf"].indexOf(f.type) < 0){ toast(t("fileBadType")); input.value = ""; return; }
  if(f.size > 3.5 * 1024 * 1024){ toast(t("fileTooBig")); input.value = ""; return; }
  var rd = new FileReader();
  rd.onload = function(){ pendingReportFile = { data:rd.result, type:f.type, name:f.name }; };
  rd.readAsDataURL(f);
}
function viewReports(){
  var h = '<h2 class="vtitle">'+esc(t("repTitle"))+'</h2><p class="vsub">'+esc(t("repSub"))+'</p>';
  if(state.members.length){
    h += '<form class="addform" data-act="submitReport"><h3>'+esc(t("addRep"))+'</h3><div class="frow">';
    h += '<div class="field"><label>'+esc(t("fMember"))+'</label><select id="repMember" required>'+memberOptions()+'</select></div>';
    h += '<div class="field"><label>'+esc(t("fRepTitle"))+'</label><div class="inwrap"><input id="repTitleIn" required placeholder="'+esc(t("fRepTitlePh"))+'" />'+micBtn("repTitleIn")+'</div></div>';
    h += '<div class="field"><label>'+esc(tx("kind"))+'</label><select id="repKind"><option value="report">'+esc(tx("kindReport"))+'</option><option value="prescription">'+esc(tx("kindRx"))+'</option></select></div>';
    h += '<div class="field"><label>'+esc(tx("fExpiry"))+'</label><input id="repExpiry" type="date" /></div>';
    h += '<div class="field"><label>'+esc(t("fDate"))+'</label><input id="repDate" type="date" value="'+todayStr()+'" /></div>';
    h += '<div class="field"><label>'+esc(t("fFile"))+'</label><input id="repFile" type="file" accept="image/jpeg,image/png,image/webp,image/gif,application/pdf" data-act="onReportFile" data-this="1" /></div>';
    h += '</div><div class="form-actions"><button type="submit" class="btn">'+esc(t("save"))+'</button></div></form>';
  }
  if(!state.reports.length){ h += '<div class="empty"><p>'+esc(t("noReports"))+'</p></div>'; return h; }
  var todayS = todayStr(), soon = addDays(todayS, 30);
  h += '<div class="grid">';
  state.reports.slice().sort(function(a,b){ return a.date < b.date ? 1 : -1; }).forEach(function(r){
    var m = memberById(r.memberId);
    var fileData = safeDataUrl(r.fileData, true);
    var isImg = fileData && fileData.indexOf("data:image/") === 0;
    h += '<div class="card row-card">';
    if(isImg) h += '<img class="thumb" src="'+esc(fileData)+'" alt="" />';
    else if(fileData) h += '<div class="pdf-thumb">'+ICONS.file+'<span>PDF</span></div>';
    else h += '<div class="pdf-thumb">'+ICONS.file+'</div>';
    h += '<div class="grow"><div class="ttl">'+esc(r.title)+'</div><div class="sub">'+esc(m ? m.name : "")+' · '+esc(fmtDate(r.date))+' · '+(r.kind === "prescription" ? esc(tx("kindRx")) : esc(tx("kindReport")))+'</div>';
    if(r.kind === "prescription" && r.expiry){
      var eb = r.expiry < todayS ? '<span class="badge over">'+esc(tx("expExpired"))+'</span>' : r.expiry <= soon ? '<span class="badge due">'+esc(tx("expSoon"))+'</span>' : '<span class="badge up">'+esc(fmtDate(r.expiry))+'</span>';
      h += '<div style="margin-top:6px">'+eb+' <span style="font-size:13.5px">'+esc(tx("fExpiry"))+': '+esc(fmtDate(r.expiry))+'</span></div>';
    }
    h += '<div class="card-actions"><button type="button" class="btn soft small" data-act="viewReport" data-a1="'+esc(r.id)+'">'+esc(t("view"))+'</button>'+(fileData ? '<a class="btn ghost small" href="'+esc(fileData)+'" download="'+esc(r.fileName || "report")+'">'+esc(t("download"))+'</a>' : '')+'<button type="button" class="btn danger-ghost small" data-act="askDeleteReport" data-a1="'+esc(r.id)+'">'+ICONS.trash+esc(t("del"))+'</button></div>';
    h += '</div></div>';
  });
  h += '</div>';
  return h;
}
function submitReport(ev){
  ev.preventDefault();
  if(!pendingReportFile){ toast(t("fFile")); return false; }
  var pf = pendingReportFile; pendingReportFile = null;
  state.reports.push({ id:uid(), memberId:document.getElementById("repMember").value, title:document.getElementById("repTitleIn").value.trim(),
    kind:document.getElementById("repKind").value, expiry:document.getElementById("repExpiry").value || "",
    date:document.getElementById("repDate").value || todayStr(), fileData:pf.data, fileType:pf.type, fileName:pf.name });
  if(save()) toast(t("saved"));
  render();
  return false;
}
function viewReport(id){
  var r = null; state.reports.forEach(function(x){ if(x.id === id) r = x; });
  if(!r) return;
  var m = memberById(r.memberId);
  var fileData = safeDataUrl(r.fileData, true);
  var body = !fileData
    ? '<p>'+esc(tx("fileMissing"))+'</p>'
    : (fileData.indexOf("data:image/") === 0)
      ? '<img class="full" src="'+esc(fileData)+'" alt="'+esc(r.title)+'" />'
      : '<iframe src="'+esc(fileData)+'" title="'+esc(r.title)+'"></iframe>';
  openViewer(r.title, esc(m ? m.name : "") + " · " + esc(fmtDate(r.date)), body);
}
function askDeleteReport(id){ openConfirm(t("delRepQ"), "", function(){ state.reports = state.reports.filter(function(x){ return x.id !== id; }); save(); render(); toast(t("deleted")); }); }

/* ---------- FAMILY + EMERGENCY CARD ---------- */
function viewFamily(){
  var h = '<h2 class="vtitle">'+esc(t("famTitle"))+'</h2><p class="vsub">'+esc(t("famSub"))+'</p>';
  var bloods = ["", "A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
  h += '<form class="addform" id="memberFormWrap" data-act="submitMember"><h3>'+esc(t("addMember"))+'</h3><div class="frow">';
  h += '<div class="field"><label>'+esc(t("fName"))+'</label><div class="inwrap"><input id="fmName" required placeholder="'+esc(t("fNamePh"))+'" />'+micBtn("fmName")+'</div></div>';
  h += '<div class="field"><label>'+esc(t("fRelation"))+'</label><select id="fmRel">'+relOptions("relSelf")+'</select></div>';
  h += '<div class="field"><label>'+esc(t("fDob"))+'</label><input id="fmDob" type="date" /></div>';
  h += '<div class="field"><label>'+esc(t("fGender"))+'</label><select id="fmGender"><option value="male">'+esc(t("gMale"))+'</option><option value="female">'+esc(t("gFemale"))+'</option><option value="other">'+esc(t("gOther"))+'</option></select></div>';
  h += '<div class="field"><label>'+esc(tx("phone"))+'</label><input id="fmPhone" type="tel" placeholder="+91…" /></div>';
  h += '<div class="field"><label>'+esc(tx("blood"))+'</label><select id="fmBlood">'+bloods.map(function(b){ return '<option value="'+esc(b)+'">'+esc(b || "—")+'</option>'; }).join("")+'</select></div>';
  h += '<div class="field"><label>'+esc(tx("allergies"))+'</label><input id="fmAllergies" placeholder="'+esc(tx("allergiesPh"))+'" /></div>';
  h += '<div class="field"><label>'+esc(tx("emContact"))+'</label><input id="fmEmName" /></div>';
  h += '<div class="field"><label>'+esc(tx("emPhone"))+'</label><input id="fmEmPhone" type="tel" /></div>';
  h += '<div class="field"><label>'+esc(tx("doctorName"))+'</label><input id="fmDocName" /></div>';
  h += '<div class="field"><label>'+esc(tx("doctorPhone"))+'</label><input id="fmDocPhone" type="tel" /></div>';
  h += '</div><div class="form-actions"><button type="submit" class="btn">'+esc(t("save"))+'</button></div></form>';
  if(!state.members.length){ h += '<div class="empty"><div class="big">'+esc(t("noMembersTitle"))+'</div><p>'+esc(t("noMembersSub"))+'</p></div>'; return h; }
  h += '<div class="grid c2">';
  state.members.forEach(function(m){
    var mc = state.medicines.filter(function(x){ return x.memberId === m.id; }).length;
    var ac = state.appointments.filter(function(x){ return x.memberId === m.id && !x.done; }).length;
    h += '<div class="card"><div class="pf-head" style="display:flex;gap:12px;align-items:center"><span class="avatar lg">'+esc(initials(m.name))+'</span><div><div style="font-weight:800;font-size:18px">'+esc(m.name)+'</div><div style="color:var(--muted-solid);font-size:14px">'+esc(relLabel(m.relation))+(m.dob ? ' · '+esc(ageStr(m.dob)) : '')+'</div></div></div>';
    h += '<div class="pf-nums" style="display:flex;gap:14px;margin-top:10px;font-size:14.5px;flex-wrap:wrap"><span><b>'+mc+'</b> '+esc(t("medsCount"))+'</span><span><b>'+pendingVaxCount(m.id)+'</b> '+esc(t("vaxPending"))+'</span><span><b>'+ac+'</b> '+esc(t("apptCount"))+'</span></div>';
    if(m.phone) h += '<div class="card-actions">'+callBtn(m.phone, tx("call") + " · " + m.phone)+'</div>';
    h += '<div class="em-card"><h4>'+esc(tx("emergencyCard"))+'</h4>';
    h += '<div class="em-row"><span class="k">'+esc(tx("blood"))+'</span><span class="v">'+esc(m.bloodGroup || tx("notSet"))+'</span></div>';
    h += '<div class="em-row"><span class="k">'+esc(tx("allergies"))+'</span><span class="v">'+esc(m.allergies || tx("notSet"))+'</span></div>';
    h += '<div class="em-row"><span class="k">'+esc(tx("emContact"))+'</span><span class="v">'+esc(m.emergencyName || tx("notSet"))+'</span>'+(m.emergencyPhone ? callBtn(m.emergencyPhone, tx("call")) : '')+'</div>';
    h += '<div class="em-row"><span class="k">'+esc(tx("doctorName"))+'</span><span class="v">'+esc(m.doctorName || tx("notSet"))+'</span>'+(m.doctorPhone ? callBtn(m.doctorPhone, tx("call")) : '')+'</div>';
    h += '</div>';
    h += '<div class="card-actions"><button type="button" class="btn danger-ghost small" data-act="askDeleteMember" data-a1="'+esc(m.id)+'">'+ICONS.trash+esc(t("del"))+'</button></div>';
    h += '</div>';
  });
  h += '</div>';
  return h;
}
function submitMember(ev){
  ev.preventDefault();
  state.members.push({ id:uid(), name:document.getElementById("fmName").value.trim(), relation:document.getElementById("fmRel").value,
    dob:document.getElementById("fmDob").value || "", gender:document.getElementById("fmGender").value,
    phone:document.getElementById("fmPhone").value.trim(), bloodGroup:document.getElementById("fmBlood").value,
    allergies:document.getElementById("fmAllergies").value.trim(), emergencyName:document.getElementById("fmEmName").value.trim(),
    emergencyPhone:document.getElementById("fmEmPhone").value.trim(), doctorName:document.getElementById("fmDocName").value.trim(),
    doctorPhone:document.getElementById("fmDocPhone").value.trim() });
  if(save()) toast(t("saved"));
  render();
  return false;
}
function askDeleteMember(id){
  openConfirm(t("delMemberQ"), t("delMemberSub"), function(){
    state.members = state.members.filter(function(x){ return x.id !== id; });
    var medIds = {}; state.medicines.forEach(function(x){ if(x.memberId === id) medIds[x.id] = 1; });
    state.medicines = state.medicines.filter(function(x){ return x.memberId !== id; });
    state.doseLog = state.doseLog.filter(function(x){ return x.memberId !== id && !medIds[x.medId]; });
    state.appointments = state.appointments.filter(function(x){ return x.memberId !== id; });
    state.reports = state.reports.filter(function(x){ return x.memberId !== id; });
    state.vitals = (state.vitals || []).filter(function(x){ return x.memberId !== id; });
    delete state.vaccines[id];
    save(); render(); toast(t("deleted"));
  });
}

/* ---------- MORE: MONTHLY REPORT + BACKUP + RESET ---------- */
function viewMore(){
  var h = '<h2 class="vtitle">'+esc(tx("monthlyTitle"))+'</h2>';
  var now = new Date();
  var monthStart = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-01";
  var todayS = todayStr();
  var total = 0, taken = 0, missed = 0, pending = 0;
  var perMember = {};
  state.members.forEach(function(m){ perMember[m.id] = { name:m.name, total:0, taken:0, missed:0 }; });
  var d = monthStart;
  while(d <= todayS){
    dosesForDate(d).forEach(function(dd){
      var s = doseStatus(dd);
      total++;
      if(perMember[dd.med.memberId]){ perMember[dd.med.memberId].total++; }
      if(s === "done"){ taken++; if(perMember[dd.med.memberId]) perMember[dd.med.memberId].taken++; }
      else if(s === "missed"){ missed++; if(perMember[dd.med.memberId]) perMember[dd.med.memberId].missed++; }
      else pending++;
    });
    d = addDays(d, 1);
  }
  var monthName = now.toLocaleDateString(locale(), { month:"long", year:"numeric" });
  h += '<p class="vsub">'+esc(monthName)+'</p>';
  h += '<div class="stats"><div class="stat"><div class="num">'+taken+'</div><div class="lbl">'+esc(tx("mTaken"))+'</div></div>'
    + '<div class="stat'+(missed?' alert':'')+'"><div class="num">'+missed+'</div><div class="lbl">'+esc(tx("mMissed"))+'</div></div>'
    + '<div class="stat"><div class="num">'+pending+'</div><div class="lbl">'+esc(tx("mPending"))+'</div></div>'
    + '<div class="stat"><div class="num">'+(total ? Math.round(taken / total * 100) : 100)+'%</div><div class="lbl">'+esc(tx("mAdherence"))+'</div></div></div>';
  h += '<div class="card" style="margin-bottom:20px"><table class="mini"><tr><th>'+esc(tx("memberLbl"))+'</th><th>'+esc(tx("mTaken"))+'</th><th>'+esc(tx("mMissed"))+'</th><th>'+esc(tx("mAdherence"))+'</th></tr>';
  state.members.forEach(function(m){
    var p = perMember[m.id];
    h += '<tr><td><b>'+esc(p.name)+'</b></td><td>'+p.taken+' / '+p.total+'</td><td>'+p.missed+'</td><td>'+(p.total ? Math.round(p.taken / p.total * 100) : 100)+'%</td></tr>';
  });
  h += '</table></div>';
  h += '<section class="block"><h3>'+ICONS.steth+esc(tx("mUpcoming"))+'</h3>';
  var ups = state.appointments.filter(function(a){ return !a.done && a.date >= todayS; }).sort(function(a,b){ return (a.date + a.time) < (b.date + b.time) ? -1 : 1; });
  if(!ups.length) h += '<div class="empty"><p>'+esc(t("noAppts"))+'</p></div>';
  else { h += '<div class="grid">'; ups.forEach(function(a){ h += apptCardHtml(a); }); h += '</div>'; }
  h += '</section>';
  h += reminderSectionHtml();
  h += '<section class="block"><h3>'+ICONS.download+esc(t("backupTitle"))+'</h3><div class="card"><p style="margin-top:0">'+esc(t("backupSub"))+'</p><p class="note-box">'+esc(t("backupEncNote"))+'</p><p class="note-box">'+esc(t("backupWarn"))+'</p><div class="form-actions" style="margin-top:0"><button type="button" class="btn" data-act="exportEncryptedBackup">'+ICONS.download+esc(t("exportEncBtn"))+'</button><button type="button" class="btn ghost" data-act="exportBackup">'+ICONS.download+esc(t("exportBtn"))+'</button><button type="button" class="btn ghost" data-act="__clickImport">'+ICONS.upload+esc(t("importBtn"))+'</button></div></div></section>';
  h += '<section class="block"><h3>'+ICONS.alert+esc(tx("settingsTitle"))+'</h3><div class="danger-zone"><div style="font-weight:800;font-size:17px;color:var(--danger)">'+esc(tx("resetTitle"))+'</div><p style="margin:6px 0 14px">'+esc(tx("resetSub"))+'</p><button type="button" class="btn" style="background:var(--danger)" data-act="askReset">'+esc(tx("resetBtn"))+'</button></div></section>';
  return h;
}
/* ---------- password-encrypted backup (security round 3) ---------- */
/* ENC-BACKUP-BEGIN: pure crypto helpers, no DOM — tests extract this block
   and run it in Node (globalThis.crypto) for the round-trip checks.
   Envelope (versioned JSON):
     { format:"family-health-companion-backup", version:1, encrypted:true,
       kdf:{ name:"PBKDF2", hash:"SHA-256", iterations:600000, salt:"<b64>" },
       cipher:{ name:"AES-GCM", iv:"<b64>" }, data:"<b64 ciphertext>" }
   AES-256-GCM key from PBKDF2-HMAC-SHA-256 (600,000 iterations),
   random 16-byte salt and 12-byte IV per file. The format+version string
   is bound as AES-GCM additional data, so header tampering fails too. */
var ENC_BACKUP_FORMAT = "family-health-companion-backup";
var ENC_BACKUP_VERSION = 1;
var ENC_BACKUP_ITERATIONS = 600000;
function encB64(bytes){
  var bin = "";
  for(var i = 0; i < bytes.length; i += 0x8000){
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}
function decB64(str){
  if(typeof str !== "string" || str.length > 96 * 1024 * 1024) throw new Error("bad-base64");
  var bin = atob(str);
  var bytes = new Uint8Array(bin.length);
  for(var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}
function isEncryptedBackup(obj){
  return !!(obj && typeof obj === "object" && !Array.isArray(obj) &&
    obj.format === ENC_BACKUP_FORMAT && obj.encrypted === true);
}
/* Returns "short" (must block), "weak" (warn) or "ok". */
function backupPasswordStrength(pw){
  if(typeof pw !== "string" || pw.length < 8) return "short";
  var classes = (/[a-z]/.test(pw) ? 1 : 0) + (/[A-Z]/.test(pw) ? 1 : 0) +
    (/[0-9]/.test(pw) ? 1 : 0) + (/[^A-Za-z0-9]/.test(pw) ? 1 : 0);
  if(pw.length < 12 || classes < 3) return "weak";
  return "ok";
}
function encBackupKey(password, salt, iterations){
  return crypto.subtle.importKey("raw", new TextEncoder().encode(password),
    "PBKDF2", false, ["deriveKey"]).then(function(base){
    return crypto.subtle.deriveKey(
      { name:"PBKDF2", hash:"SHA-256", salt:salt, iterations:iterations },
      base, { name:"AES-GCM", length:256 }, false, ["encrypt", "decrypt"]);
  });
}
function encBackupAad(){
  return new TextEncoder().encode(ENC_BACKUP_FORMAT + ":v" + ENC_BACKUP_VERSION);
}
function encryptBackupText(plainText, password){
  var salt = crypto.getRandomValues(new Uint8Array(16));
  var iv = crypto.getRandomValues(new Uint8Array(12));
  return encBackupKey(password, salt, ENC_BACKUP_ITERATIONS).then(function(key){
    return crypto.subtle.encrypt(
      { name:"AES-GCM", iv:iv, additionalData:encBackupAad() },
      key, new TextEncoder().encode(plainText));
  }).then(function(cipherBuf){
    return {
      format: ENC_BACKUP_FORMAT, version: ENC_BACKUP_VERSION, encrypted: true,
      kdf: { name:"PBKDF2", hash:"SHA-256", iterations:ENC_BACKUP_ITERATIONS, salt:encB64(salt) },
      cipher: { name:"AES-GCM", iv:encB64(iv) },
      data: encB64(new Uint8Array(cipherBuf))
    };
  });
}
/* Rejects on wrong password / tampered file (AES-GCM tag check) and on a
   malformed or unsupported envelope. Never returns partial plaintext. */
function decryptBackupEnvelope(env, password){
  if(!isEncryptedBackup(env)) return Promise.reject(new Error("not-encrypted-backup"));
  if(env.version !== ENC_BACKUP_VERSION) return Promise.reject(new Error("unsupported-version"));
  var kdf = env.kdf || {}, cipher = env.cipher || {};
  /* Bound iterations so a hostile file cannot hang the tab for minutes;
     our own exports use 310,000. */
  if(kdf.name !== "PBKDF2" || kdf.hash !== "SHA-256" ||
     typeof kdf.iterations !== "number" || kdf.iterations < 10000 || kdf.iterations > 2000000 ||
     cipher.name !== "AES-GCM"){
    return Promise.reject(new Error("unsupported-envelope"));
  }
  var salt, iv, data;
  try { salt = decB64(kdf.salt); iv = decB64(cipher.iv); data = decB64(env.data); }
  catch(e){ return Promise.reject(new Error("bad-envelope-encoding")); }
  if(salt.length < 8 || salt.length > 64 || iv.length < 8 || iv.length > 32){
    return Promise.reject(new Error("bad-envelope-encoding"));
  }
  return encBackupKey(password, salt, kdf.iterations).then(function(key){
    return crypto.subtle.decrypt(
      { name:"AES-GCM", iv:iv, additionalData:encBackupAad() }, key, data);
  }).then(function(plainBuf){
    return new TextDecoder().decode(plainBuf);
  });
}
/* ENC-BACKUP-END */

function downloadBackupFile(text, okMsg){
  var blob = new Blob([text], { type:"application/json" });
  var a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "family-health-backup-" + todayStr() + ".json";
  document.body.appendChild(a); a.click();
  setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 400);
  toast(okMsg);
}
/* Plain (unencrypted) export — kept for compatibility, warning first. */
function exportBackup(){
  if(!window.confirm(t("backupWarn") + "\n\nDownload the backup file now?")) return;
  downloadBackupFile(JSON.stringify(state, null, 2), t("exportOk"));
}
function cryptoAvailable(){
  return !!(window.crypto && crypto.subtle && crypto.getRandomValues);
}
/* Password modal shared by encrypted export (password + confirm) and
   encrypted import (password only). bpMode: "export" | "import". */
var bpMode = null, bpEnvelope = null;
function openBackupPw(mode, envelope){
  if(!cryptoAvailable()){ toast(t("cryptoUnavailable")); return; }
  bpMode = mode; bpEnvelope = envelope || null;
  document.getElementById("bpTitle").textContent = t(mode === "export" ? "pwExportTitle" : "pwImportTitle");
  document.getElementById("bpSub").textContent = mode === "export" ? t("pwHint") : "";
  document.getElementById("bpPwLabel").textContent = t("pwLabel");
  document.getElementById("bpPw2Label").textContent = t("pwConfirmLabel");
  document.getElementById("bpConfirmField").style.display = mode === "export" ? "" : "none";
  document.getElementById("bpYes").textContent = t(mode === "export" ? "pwDownload" : "pwRestore");
  document.getElementById("bpNo").textContent = t("cancel");
  document.getElementById("bpPw").value = "";
  document.getElementById("bpPw2").value = "";
  document.getElementById("bpMsg").textContent = "";
  document.getElementById("backupPwBack").classList.add("open");
  document.getElementById("bpPw").focus();
}
function closeBackupPw(){
  document.getElementById("backupPwBack").classList.remove("open");
  document.getElementById("bpPw").value = "";
  document.getElementById("bpPw2").value = "";
  bpMode = null; bpEnvelope = null;
}
function exportEncryptedBackup(){ openBackupPw("export"); }
document.getElementById("bpNo").addEventListener("click", closeBackupPw);
document.getElementById("backupPwBack").addEventListener("click", function(e){ if(e.target === this) closeBackupPw(); });
document.getElementById("bpYes").addEventListener("click", function(){
  var pw = document.getElementById("bpPw").value;
  var msg = document.getElementById("bpMsg");
  msg.textContent = "";
  if(bpMode === "export"){
    if(backupPasswordStrength(pw) === "short"){ msg.textContent = t("pwTooShort"); return; }
    if(pw !== document.getElementById("bpPw2").value){ msg.textContent = t("pwMismatch"); return; }
    if(backupPasswordStrength(pw) === "weak" && !window.confirm(t("pwWeak"))) return;
    encryptBackupText(JSON.stringify(state, null, 2), pw).then(function(env){
      closeBackupPw();
      downloadBackupFile(JSON.stringify(env, null, 2), t("exportEncOk"));
    }).catch(function(){ msg.textContent = t("cryptoUnavailable"); });
  } else if(bpMode === "import" && bpEnvelope){
    var env = bpEnvelope;
    decryptBackupEnvelope(env, pw).then(function(plainText){
      /* Decrypted content is still untrusted: H4 sanitizer runs as usual. */
      var clean = sanitizeBackup(JSON.parse(plainText));
      if(!clean) throw new Error("bad");
      state = clean;
      save(); render(); closeBackupPw(); toast(t("importOk"));
    }).catch(function(e){
      /* Wrong password / damaged file: clear error, keep modal open to retry.
         A decrypted-but-invalid backup is reported as a bad file instead. */
      msg.textContent = (e && e.message === "bad") ? t("importBad") : t("pwWrong");
    });
  }
});
document.getElementById("importFile").addEventListener("change", function(){
  var f = this.files && this.files[0];
  this.value = "";
  if(!f) return;
  if(f.size > 64 * 1024 * 1024){ toast(t("importBad")); return; }
  var rd = new FileReader();
  rd.onload = function(){
    try {
      var parsed = JSON.parse(rd.result);
      if(isEncryptedBackup(parsed)){ openBackupPw("import", parsed); return; }
      /* Old plain backups keep importing exactly as before. */
      var clean = sanitizeBackup(parsed);
      if(!clean) throw new Error("bad");
      state = clean;
      save(); render(); toast(t("importOk"));
    } catch(e){ toast(t("importBad")); }
  };
  rd.readAsText(f);
});
function askReset(){
  openConfirm(tx("resetQ"), tx("resetSubQ"), function(){
    try { localStorage.removeItem(LS_KEY); } catch(e){}
    state = defaultState();
    view = "home"; vaxMemberId = null; vitalMemberId = null;
    save(); render(); toast(tx("resetDone"));
  });
}

/* ---------- VIEWER + CONFIRM MODALS ---------- */
function openViewer(title, sub, bodyHtml){
  document.getElementById("vmTitle").textContent = title;
  document.getElementById("vmSub").innerHTML = sub || "";
  document.getElementById("vmBody").innerHTML = bodyHtml;
  document.getElementById("vmClose").textContent = t("cancel");
  document.getElementById("viewModalBack").classList.add("open");
}
document.getElementById("vmClose").addEventListener("click", function(){ document.getElementById("viewModalBack").classList.remove("open"); });
document.getElementById("viewModalBack").addEventListener("click", function(e){ if(e.target === this) this.classList.remove("open"); });
function openConfirm(title, sub, cb){
  document.getElementById("cfTitle").textContent = title;
  document.getElementById("cfSub").textContent = sub || "";
  document.getElementById("cfYes").textContent = t("yesDel");
  document.getElementById("cfNo").textContent = t("noKeep");
  if(title === tx("resetQ")) document.getElementById("cfYes").textContent = tx("resetBtn");
  confirmCb = cb;
  document.getElementById("confirmBack").classList.add("open");
}
document.getElementById("cfYes").addEventListener("click", function(){
  document.getElementById("confirmBack").classList.remove("open");
  if(confirmCb){ var cb = confirmCb; confirmCb = null; cb(); }
});
document.getElementById("cfNo").addEventListener("click", function(){ document.getElementById("confirmBack").classList.remove("open"); confirmCb = null; });
document.getElementById("confirmBack").addEventListener("click", function(e){ if(e.target === this){ this.classList.remove("open"); confirmCb = null; } });

/* ---------- VOICE: SPEAK + MIC ---------- */
var speaking = false;
function buildSummaryText(){
  var todayS = todayStr();
  var doses = dosesForDate(todayS);
  var done = 0, missed = 0;
  doses.forEach(function(d){ var s = doseStatus(d); if(s === "done") done++; else if(s === "missed") missed++; });
  var parts = [t("speakGreet")];
  if(!doses.length) parts.push(t("speakNoDose"));
  else parts.push(fill(t("speakDose"), { n:doses.length, d:done, p:doses.length - done }));
  if(missed) parts.push(fill(t("speakMissed"), { m:missed }));
  var ov = overdueVaxCount();
  if(ov) parts.push(fill(t("speakVax"), { v:ov }));
  var rf = refillAlerts();
  if(rf.length) parts.push(fill(tx("speakStock"), { n:rf.length }));
  var na = nextAppointment();
  if(na) parts.push(fill(t("speakAppt"), { doc:na.doctor, date:fmtDate(na.date), time:fmtTime(na.time) }));
  else parts.push(t("speakNoAppt"));
  parts.push(t("speakEnd"));
  return parts.join(" ");
}
document.getElementById("speakBtn").addEventListener("click", function(){
  if(!("speechSynthesis" in window)){ toast(tx("camFail")); return; }
  if(speaking){ window.speechSynthesis.cancel(); speaking = false; render(); return; }
  var u = new SpeechSynthesisUtterance(buildSummaryText());
  u.lang = state.lang === "hi" ? "hi-IN" : "en-IN";
  u.onend = function(){ speaking = false; var b = document.getElementById("speakBtnTxt"); if(b) b.textContent = t("speak"); };
  u.onerror = u.onend;
  speaking = true;
  document.getElementById("speakBtnTxt").textContent = t("stopSpeak");
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
});
function bindMics(root){
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var btns = root.querySelectorAll("[data-mic]");
  for(var i = 0; i < btns.length; i++){
    (function(btn){
      if(!SR){ btn.style.display = "none"; return; }
      btn.addEventListener("click", function(){
        var target = document.getElementById(btn.getAttribute("data-mic"));
        if(!target) return;
        var rec = new SR();
        rec.lang = state.lang === "hi" ? "hi-IN" : "en-IN";
        rec.interimResults = false;
        btn.classList.add("listening");
        toast(t("listening"));
        rec.onresult = function(e){ target.value = e.results[0][0].transcript; };
        rec.onend = function(){ btn.classList.remove("listening"); };
        rec.onerror = function(){ btn.classList.remove("listening"); };
        try { rec.start(); } catch(e){ btn.classList.remove("listening"); }
      });
    })(btns[i]);
  }
}


/* ---------- medicine reminders (Android app bridge) ---------- */
var REM_KEY = "fhc_reminders_on";
var remSyncTimer = null;
function reminderBridge(){ return window.AndroidReminders || null; }
function remindersOn(){ try{ return localStorage.getItem(REM_KEY) === "1"; }catch(e){ return false; } }
function buildReminders(){
  var out = [], now = Date.now();
  state.medicines.forEach(function(med){
    var member = memberById(med.memberId);
    med.times.forEach(function(tm){
      var p = tm.split(":");
      for(var add = 0; add < 8; add++){
        var dateS = addDays(todayStr(), add);
        if(!medActiveOn(med, dateS)) continue;
        var dt = parseD(dateS); dt.setHours(+p[0], +p[1] || 0, 0, 0);
        if(dt.getTime() <= now) continue;
        var body = med.name + (med.dose ? " " + med.dose : "") + (member ? " for " + member.name : "");
        out.push({ id: med.id + "-" + tm, title: "Medicine time", body: body,
          trigger: dt.getTime(), repeatDays: med.freq === "alt" ? 2 : 1,
          end: med.end ? parseD(med.end).getTime() + 86399000 : 0 });
        break;
      }
    });
  });
  return out.slice(0, 100);
}
function syncReminders(){
  if(!remindersOn() || !reminderBridge()) return;
  clearTimeout(remSyncTimer);
  remSyncTimer = setTimeout(function(){
    try{ reminderBridge().setReminders(JSON.stringify(buildReminders())); }catch(e){}
  }, 300);
}
function enableReminders(){
  try{ localStorage.setItem(REM_KEY, "1"); }catch(e){}
  syncReminders();
  toast("Medicine reminders are on.");
  render();
}
window.__reminderPermissionResult = function(granted){
  if(granted){ enableReminders(); }
  else {
    try{ localStorage.removeItem(REM_KEY); }catch(e){}
    toast("Notification permission was not given, so reminders stay off.");
    render();
  }
};
function setRemindersToggle(el){
  if(el.checked){
    var bridge = reminderBridge();
    if(!bridge){
      el.checked = false;
      toast("Reminders work in the Android app.");
      return;
    }
    if(bridge.hasPermission()){ enableReminders(); }
    else { el.checked = false; bridge.requestPermission(); }
  } else {
    try{ localStorage.removeItem(REM_KEY); }catch(e){}
    if(reminderBridge()){ try{ reminderBridge().cancelAll(); }catch(e){} }
    toast("Medicine reminders are off.");
    render();
  }
}
function reminderSectionHtml(){
  var bridge = reminderBridge(), on = remindersOn() && !!bridge;
  var note = !bridge ? "Reminders work in the Android app."
    : on ? "On. You will get a notification at each medicine time, even when the app is closed."
    : "Get a notification at each medicine time, even when the app is closed.";
  var h = '<section class="block"><h3>' + ICONS.clock + 'Medicine reminders</h3><div class="card">';
  h += '<label style="display:flex;align-items:center;gap:12px;cursor:pointer;font-weight:700;font-size:16px">';
  h += '<input type="checkbox" id="remToggle" style="width:22px;height:22px;accent-color:var(--brand)"'
     + (on ? " checked" : "") + ' data-act="setRemindersToggle" data-this="1" />Medicine reminders</label>';
  h += '<p style="margin:10px 0 0;color:var(--muted-solid)">' + esc(note) + '</p>';
  h += '</div></section>';
  return h;
}

/* ---------- LANGUAGE + INIT ---------- */
document.getElementById("langHi").addEventListener("click", function(){ if(state.lang !== "hi"){ state.lang = "hi"; save(); render(); } });
document.getElementById("langEn").addEventListener("click", function(){ if(state.lang !== "en"){ state.lang = "en"; save(); render(); } });
render();
syncReminders();

/* CSP: generated markup uses data-act attributes instead of inline
   on* handlers, so script-src can stay 'self' with no 'unsafe-inline'.
   One delegated listener per event type dispatches to the same global
   functions the inline handlers used to call, with the same arguments
   (carried in data-a1..data-a3, already HTML-escaped by esc()). */
(function(){
  function argsOf(el){ var a=[]; for(var i=1;i<=3;i++){ var v=el.getAttribute('data-a'+i); if(v===null) break; a.push(v); } return a; }
  function dispatch(el, ev){
    var act = el.getAttribute('data-act'); if(!act) return;
    if(act === '__removeParent'){ el.parentNode.remove(); return; }
    if(act === '__setVitalMember'){ vitalMemberId = el.value; render(); return; }
    if(act === '__setVitalType'){ vitalType = el.value; render(); return; }
    if(act === '__setVaxMember'){ vaxMemberId = el.value; render(); return; }
    if(act === '__clickImport'){ document.getElementById('importFile').click(); return; }
    var fn = window[act]; if(typeof fn !== 'function') return;
    if(ev.type === 'submit'){ if(fn.apply(el, [ev].concat(argsOf(el))) === false) ev.preventDefault(); return; }
    if(el.getAttribute('data-this')){ fn.call(el, el); return; }
    fn.apply(el, argsOf(el));
  }
  ['click','change','submit'].forEach(function(type){
    document.addEventListener(type, function(ev){
      var el = ev.target.closest ? ev.target.closest('[data-act]') : null;
      if(el) dispatch(el, ev);
    });
  });
})();
