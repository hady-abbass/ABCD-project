// triage-engine.js: Hybrid Smart Emergency Severity Index (ESI 1-5) Decision Engine
// Combines deterministic physiological red flags, Shock Index, qSOFA/SIRS sepsis screening,
// weighted multi-factor risk scoring, and bilingual (AR/EN) Explainable AI (XAI) rationale.

const ESI_META = {
  1: {
    level: 1,
    slaMinutes: 0,
    shortAr: "ESI-1 · إنعاش فوري",
    shortEn: "ESI-1 · Resuscitation",
    descAr: "تدخل منقذ للحياة فوراً (0 دقيقة)",
    descEn: "Immediate life-saving intervention (0 min)",
    colorClass: "esi-1"
  },
  2: {
    level: 2,
    slaMinutes: 10,
    shortAr: "ESI-2 · حالة حرجة",
    shortEn: "ESI-2 · Emergent",
    descAr: "خطورة عالية أو ألم شديد (≤ 10 دقائق)",
    descEn: "High-risk / severe distress (≤ 10 min)",
    colorClass: "esi-2"
  },
  3: {
    level: 3,
    slaMinutes: 30,
    shortAr: "ESI-3 · عاجلة",
    shortEn: "ESI-3 · Urgent",
    descAr: "علامات مستقرة وتحتاج ≥ 2 فحوصات/موارد (≤ 30 دقيقة)",
    descEn: "Stable vitals, requires ≥ 2 ED resources (≤ 30 min)",
    colorClass: "esi-3"
  },
  4: {
    level: 4,
    slaMinutes: 60,
    shortAr: "ESI-4 · أقل استعجالاً",
    shortEn: "ESI-4 · Less Urgent",
    descAr: "مستقرة وتحتاج مورد تشخيصي واحد فقط (≤ 60 دقيقة)",
    descEn: "Stable, requires 1 simple resource (≤ 60 min)",
    colorClass: "esi-4"
  },
  5: {
    level: 5,
    slaMinutes: 120,
    shortAr: "ESI-5 · غير عاجلة",
    shortEn: "ESI-5 · Non-Urgent",
    descAr: "فحص سريري فقط بدون فحوصات إضافية (≤ 120 دقيقة)",
    descEn: "Exam only, 0 resources needed (≤ 120 min)",
    colorClass: "esi-5"
  }
};

const TRIAGE_COMPLAINT_TAGS = [
  { id: "chest_pain", ar: "ألم في الصدر", en: "Chest Pain" },
  { id: "sob", ar: "ضيق في التنفس", en: "Shortness of Breath" },
  { id: "ams", ar: "تغير في الوعي / تشوش", en: "Altered Mental Status" },
  { id: "neuro", ar: "ضعف عصبي / جلطة", en: "Neurological Deficit" },
  { id: "seizure", ar: "تشنجات", en: "Seizure" },
  { id: "trauma", ar: "نزيف حاد / إصابة بالغة", en: "Severe Trauma / Bleeding" },
  { id: "abdominal", ar: "ألم حاد بالبطن", en: "Abdominal Pain" },
  { id: "fever", ar: "ارتفاع بالحرارة", en: "Fever" },
  { id: "syncope", ar: "إغماء / دوخة شديدة", en: "Syncope / Dizziness" },
  { id: "vomiting", ar: "قيء مستمر", en: "Nausea / Vomiting" },
  { id: "extremity", ar: "إصابة طرف / التواء", en: "Extremity Injury" },
  { id: "laceration", ar: "جرح سطحي / خياطة", en: "Laceration" },
  { id: "urinary", ar: "أعراض بولية", en: "Urinary Symptoms" },
  { id: "refill", ar: "تجديد روشتة علاج", en: "Medication Refill" }
];

const TRIAGE_CONDITIONS = [
  { id: "cardiac", ar: "تاريخ أمراض قلب", en: "Cardiac History" },
  { id: "htn", ar: "ضغط دم مرتفع", en: "Hypertension" },
  { id: "dm", ar: "السكري", en: "Diabetes" },
  { id: "copd", ar: "ربو / سدة رئوية", en: "Asthma / COPD" },
  { id: "immuno", ar: "نقص مناعة", en: "Immunocompromised" },
  { id: "ckd", ar: "قصور كلوي", en: "Chronic Kidney Disease" },
  { id: "anticoag", ar: "أدوية سيولة", en: "Anticoagulant Use" }
];

function checkLiveVitalWarnings(v, lang) {
  const ar = lang === "ar";
  const isPeds = Number(v.age) < 14;
  const warnings = { hr: null, bp: null, rr: null, spo2: null, temp: null, shockIndex: 0 };

  const hr = Number(v.heartRate);
  const sbp = Number(v.systolicBp);
  const rr = Number(v.respiratoryRate);
  const spo2 = Number(v.spo2);
  const temp = Number(v.temperature);

  if (isPeds) {
    if (hr < 60 || hr > 175) warnings.hr = ar ? "نبض حرج" : "CRITICAL HR";
    else if (hr > 145) warnings.hr = ar ? "تسارع نبض" : "TACHYCARDIA";
  } else {
    if (hr < 45 || hr > 130) warnings.hr = ar ? "نبض حرج" : "CRITICAL HR";
    else if (hr < 55 || hr > 100) warnings.hr = ar ? "نبض غير طبيعي" : "ABNORMAL HR";
  }

  if (sbp < 90 || sbp >= 200) warnings.bp = sbp < 90 ? (ar ? "هبوط حاد" : "HYPOTENSION") : (ar ? "ارتفاع حرج" : "HTN CRISIS");
  else if (sbp < 100 || sbp >= 160) warnings.bp = ar ? "ضغط غير مستقر" : "ABNORMAL BP";

  if (isPeds) {
    if (rr < 12 || rr > 45) warnings.rr = ar ? "ضيق تنفس حاد" : "RESP DISTRESS";
    else if (rr > 32) warnings.rr = ar ? "تنفس سريع" : "TACHYPNEA";
  } else {
    if (rr < 10 || rr > 28) warnings.rr = ar ? "تنفس حرج" : "CRITICAL RR";
    else if (rr > 20) warnings.rr = ar ? "تنفس سريع" : "TACHYPNEA";
  }

  if (spo2 < 90) warnings.spo2 = ar ? "نقص أكسجين حاد" : "SEVERE HYPOXIA";
  else if (spo2 < 94) warnings.spo2 = ar ? "نقص أكسجين" : "HYPOXEMIA";

  if (temp < 35.0 || temp >= 39.5) warnings.temp = ar ? "حرارة حرجة" : "CRITICAL TEMP";
  else if (temp >= 38.0) warnings.temp = ar ? "حمى" : "FEBRILE";

  warnings.shockIndex = sbp > 0 ? Number((hr / sbp).toFixed(2)) : 0;
  return warnings;
}

function evaluateSmartTriage(input) {
  const age = Number(input.age) || 30;
  const isPeds = age < 14;
  const hr = Number(input.heartRate) || 80;
  const sbp = Number(input.systolicBp) || 120;
  const dbp = Number(input.diastolicBp) || 80;
  const rr = Number(input.respiratoryRate) || 16;
  const spo2 = Number(input.spo2) || 98;
  const temp = Number(input.temperature) || 37.0;
  const pain = Number(input.painScale) || 0;
  const avpu = input.avpu || "Alert";
  const tags = Array.isArray(input.complaintTags) ? input.complaintTags : [];
  const conds = Array.isArray(input.chronicConditions) ? input.chronicConditions : [];
  const text = `${input.chiefComplaint || ""} ${input.clinicalNotes || ""} ${tags.join(" ")}`.toLowerCase();

  const shockIndex = sbp > 0 ? Number((hr / sbp).toFixed(2)) : 2.0;

  const reasonsAr = [];
  const reasonsEn = [];
  const ordersAr = new Set();
  const ordersEn = new Set();

  let riskScore = 10;
  let esi1 = false;
  let esi2 = false;

  // --- STEP 1: ESI-1 IMMEDIATE RESUSCITATION RED FLAGS ---
  if (avpu === "Unresponsive") {
    esi1 = true;
    riskScore += 55;
    reasonsAr.push("حرج: المريض غير مستجيب نهائياً (AVPU = U) — يتطلب تأمين مجرى الهواء وإنعاش فوري.");
    reasonsEn.push("CRITICAL: Patient is Unresponsive (AVPU = U) — immediate airway/resuscitation required.");
    ordersAr.add("نقل فوري لغرفة الإنعاش وتجهيز أدوات مجرى الهواء");
    ordersEn.add("Immediate Resuscitation Bay Placement & Airway Tray at Bedside");
  }

  if (spo2 < 88) {
    esi1 = true;
    riskScore += 45;
    reasonsAr.push(`حرج: نقص حاد في تشبع الأكسجين (SpO2 ${spo2}% أقل من 88%) يتطلب دعماً تنفسياً عاجلاً.`);
    reasonsEn.push(`CRITICAL: Severe hypoxemia (SpO2 ${spo2}% < 88%) requiring emergent ventilatory/O2 support.`);
    ordersAr.add("أكسجين عالي التدفق (Non-Rebreather Mask) ومراقبة مستمرة");
    ordersEn.add("High-Flow O2 / Non-Rebreather Mask & Continuous Monitoring");
  }

  if (!isPeds && sbp < 75) {
    esi1 = true;
    riskScore += 50;
    reasonsAr.push(`حرج: هبوط حاد في ضغط الدم (${sbp}/${dbp} mmHg) يشير إلى صدمة دورانية غير معوضة.`);
    reasonsEn.push(`CRITICAL: Profound hypotension (BP ${sbp}/${dbp} mmHg) indicating decompensated shock.`);
    ordersAr.add("تركيب كانيولتين واسعتين (2x Large-Bore IV) ومحاليل إنعاش عاجلة");
    ordersEn.add("2x Large-Bore IVs & STAT Resuscitation Fluid Bolus");
  }

  if (!isPeds && shockIndex >= 1.4) {
    esi1 = true;
    riskScore += 40;
    reasonsAr.push(`حرج: ارتفاع مؤشر الصدمة (Shock Index = ${shockIndex} ≥ 1.4) ينذر بانهيار الدورة الدموية.`);
    reasonsEn.push(`CRITICAL: Severely elevated Shock Index (${shockIndex} ≥ 1.4) signaling hemodynamic collapse risk.`);
    ordersAr.add("مراقبة ضغط مستمرة وسونار طوارئ سريع (Bedside POCUS)");
    ordersEn.add("Continuous Hemodynamic Monitoring & Bedside POCUS");
  }

  if (!isPeds && (rr < 8 || rr > 36)) {
    esi1 = true;
    riskScore += 45;
    reasonsAr.push(`حرج: معدل تنفس خطير (${rr} نفس/دقيقة) ينذر بتوقف التنفس.`);
    reasonsEn.push(`CRITICAL: Extreme respiratory rate (${rr} breaths/min) signaling impending respiratory arrest.`);
    ordersAr.add("تحليل غازات الدم الشرياني (STAT ABG) واستدعاء الرعاية التنفسية");
    ordersEn.add("STAT Arterial Blood Gas (ABG) & Respiratory Therapy Consult");
  }

  if (text.includes("cardiac arrest") || text.includes("توقف القلب") || text.includes("anaphylaxis") || text.includes("صدمة تحسسية")) {
    esi1 = true;
    riskScore += 50;
    reasonsAr.push("حرج: اشتباه توقف قلب أو صدمة تحسسية حادة تهدد الحياة فوراً.");
    reasonsEn.push("CRITICAL: Suspected cardiac arrest or anaphylactic shock.");
  }

  // --- STEP 2: ESI-2 HIGH-RISK & VITAL INSTABILITY ---
  if (avpu === "Voice" || avpu === "Pain") {
    esi2 = true;
    riskScore += 30;
    reasonsAr.push(`تغير حاد في درجة الوعي (AVPU = ${avpu}) — يجب استبعاد سبب عصبي أو استقلابي فوراً.`);
    reasonsEn.push(`Altered level of consciousness (AVPU = ${avpu}) — urgent neurological/metabolic workup needed.`);
    ordersAr.add("قياس سكر عشوائي فوري (Bedside Glucose) ومتابعة عصبية كل 15 دقيقة");
    ordersEn.add("STAT Point-of-Care Glucose & Neuro Checks q15m");
  }

  if (spo2 >= 88 && spo2 <= 91) {
    esi2 = true;
    riskScore += 28;
    reasonsAr.push(`نقص ملحوظ في الأكسجين (SpO2 ${spo2}%) يحتاج أكسجين تكميلي وتقييم رئوي عاجل.`);
    reasonsEn.push(`Significant hypoxemia (SpO2 ${spo2}%) requiring supplemental O2 and urgent pulmonary exam.`);
    ordersAr.add("أكسجين للحفاظ على SpO2 ≥ 94% وأشعة صدر (Chest X-Ray)");
    ordersEn.add("Titrate O2 to Target SpO2 ≥ 94% & Portable Chest X-Ray");
  }

  if (!isPeds) {
    if (hr > 130 || hr < 45) {
      esi2 = true;
      riskScore += 28;
      reasonsAr.push(`اضطراب حاد في معدل النبض (${hr} نبضة/دقيقة) يستدعي رسم قلب فوري.`);
      reasonsEn.push(`Markedly abnormal heart rate (${hr} bpm) requiring immediate ECG and telemetry.`);
      ordersAr.add("رسم قلب 12 وصلة فوري (STAT 12-Lead ECG) ومونيتور قلب");
      ordersEn.add("STAT 12-Lead ECG & Continuous Cardiac Telemetry");
    } else if (hr > 105) {
      riskScore += 12;
      reasonsAr.push(`تسارع في ضربات القلب (${hr} نبضة/دقيقة).`);
      reasonsEn.push(`Tachycardia noted (${hr} bpm).`);
    }

    if (sbp >= 75 && sbp < 90) {
      esi2 = true;
      riskScore += 32;
      reasonsAr.push(`انخفاض ضغط الدم الانقباضي (${sbp} mmHg) ينذر ببداية صدمة أو تسمم دموي.`);
      reasonsEn.push(`Hypotension (SBP ${sbp} mmHg < 90 mmHg) concerning for early shock or sepsis.`);
      ordersAr.add("تركيب كانيولا وريدية وبدء محاليل وريدية مع تقييم الاستجابة");
      ordersEn.add("Large-Bore IV Access & Isotonic Crystalloid Assessment");
    } else if (sbp >= 200) {
      esi2 = true;
      riskScore += 25;
      reasonsAr.push(`ارتفاع حاد جداً في الضغط (${sbp}/${dbp} mmHg) — استبعاد مضاعفات الأعضاء الحيوية.`);
      reasonsEn.push(`Hypertensive crisis (BP ${sbp}/${dbp} mmHg) — evaluate for end-organ injury.`);
    }

    if (rr > 28 && rr <= 36) {
      esi2 = true;
      riskScore += 24;
      reasonsAr.push(`زيادة واضحة في معدل التنفس (${rr} نفس/دقيقة) تدل على مجهود تنفسي مرتفع.`);
      reasonsEn.push(`Severe tachypnea (${rr} breaths/min) indicating increased work of breathing.`);
    }
  } else {
    if (hr > 165 || rr > 42) {
      esi2 = true;
      riskScore += 28;
      reasonsAr.push(`عدم استقرار العلامات الحيوية للطفل (نبض ${hr}، تنفس ${rr}/دقيقة).`);
      reasonsEn.push(`Pediatric vital sign instability (HR ${hr} bpm, RR ${rr}/min).`);
    }
  }

  // Sepsis screening
  const feverOrHypo = temp >= 38.5 || temp < 36.0;
  const sirsTachy = hr > 105 || rr > 22;
  if (feverOrHypo && sirsTachy && (sbp <= 100 || avpu !== "Alert")) {
    esi2 = true;
    riskScore += 32;
    reasonsAr.push(`إنذار تسمم دموي (Sepsis Alert): حرارة ${temp.toFixed(1)}°C مع هبوط ضغط أو تغير بالوعي.`);
    reasonsEn.push(`SEPSIS ALERT: Temp ${temp.toFixed(1)}°C combined with hemodynamic/mental status abnormality.`);
    ordersAr.add("بروتوكول تسمم الدم: مزارع دم، تحليل Lactate، ومضاد حيوي وريدي عاجل");
    ordersEn.add("Sepsis Bundle: Blood Cultures x2, STAT Serum Lactate & Broad-Spectrum IV Antibiotics");
  } else if (temp >= 39.5) {
    riskScore += 16;
    reasonsAr.push(`ارتفاع شديد في الحرارة (${temp.toFixed(1)}°C) يتطلب خافض حرارة وفحص مصدر العدوى.`);
    reasonsEn.push(`High fever (${temp.toFixed(1)}°C) requiring antipyretics and infectious workup.`);
    if (isPeds || conds.includes("immuno")) {
      esi2 = true;
      reasonsAr.push("تصعيد الحالة إلى ESI-2 لارتفاع الحرارة الشديد في طفل أو مريض نقص مناعة.");
      reasonsEn.push("Escalated to ESI-2 due to hyperpyrexia in pediatric or immunocompromised patient.");
    }
  }

  // High-risk Chest Pain
  const hasChest = tags.includes("chest_pain") || text.includes("chest pain") || text.includes("صدر");
  const hasCardiacRisk = age >= 45 || conds.some((c) => ["cardiac", "htn", "dm"].includes(c));
  if (hasChest && hasCardiacRisk) {
    esi2 = true;
    riskScore += 30;
    reasonsAr.push(`ألم صدر عالي الخطورة مع عوامل خطورة قلبية (السن ${age} سنة أو أمراض مزمنة).`);
    reasonsEn.push(`High-risk chest pain with cardiovascular risk factors (Age ${age} / chronic history).`);
    ordersAr.add("رسم قلب خلال 10 دقائق + إنزيمات قلب (Troponin) + أشعة صدر");
    ordersEn.add("STAT 12-Lead ECG (<10 min), High-Sensitivity Troponin & CXR");
  }

  // Seizure / Neuro
  if (tags.includes("seizure") || tags.includes("neuro") || text.includes("seizure") || text.includes("تشنج")) {
    esi2 = true;
    riskScore += 28;
    reasonsAr.push("وجود تشنجات أو أعراض عصبية حادة يتطلب تقييم طبيب عاجل وحماية مجرى الهواء.");
    reasonsEn.push("Acute seizure or focal neurological deficit requires urgent physician evaluation.");
    ordersAr.add("احتياطات تشنجات + سكر وأملاح بالدم + تقييم عصبي");
    ordersEn.add("Seizure Precautions, Bedside Glucose, Electrolytes & Neuro Exam");
  }

  // Pregnancy + Abdominal Pain
  if (input.pregnancyStatus === "Pregnant" && (tags.includes("abdominal") || text.includes("بطن") || text.includes("نزيف"))) {
    esi2 = true;
    riskScore += 30;
    reasonsAr.push("مريضة حامل مع ألم بالبطن أو نزيف — ضرورة استبعاد حمل خارج الرحم أو طارئ نسائي.");
    reasonsEn.push("Pregnant patient with abdominal pain/bleeding — urgent ectopic/obstetric emergency rule-out.");
    ordersAr.add("تحليل حمل رقمي (Beta-hCG) + فصيلة دم + سونار حوض عاجل");
    ordersEn.add("STAT Quantitative Beta-hCG, Type & Screen, Pelvic Ultrasound");
  }

  // Severe pain
  if (pain >= 8) {
    riskScore += 18;
    if (pain >= 9 || hasChest || tags.includes("abdominal")) {
      esi2 = true;
      reasonsAr.push(`ألم شديد جداً (${pain}/10) مصحوب بأعراض عالية الخطورة.`);
      reasonsEn.push(`Severe pain (${pain}/10) paired with high-risk clinical presentation.`);
    } else {
      reasonsAr.push(`درجة ألم مرتفعة (${pain}/10) تستدعي مسكنات عاجلة.`);
      reasonsEn.push(`High pain score (${pain}/10) warranting timely analgesia.`);
    }
  }

  if (conds.includes("anticoag") && (tags.includes("trauma") || text.includes("نزيف") || text.includes("bleed"))) {
    esi2 = true;
    riskScore += 25;
    reasonsAr.push("المريض يتناول أدوية سيولة مع وجود إصابة أو نزيف — خطر مرتفع للنزيف الداخلي.");
    reasonsEn.push("Active anticoagulant therapy with trauma/bleeding — high occult hemorrhage risk.");
    ordersAr.add("تحليل سيولة (PT/INR) + صورة دم كاملة (CBC) + تحضير فصيلة دم");
    ordersEn.add("STAT PT/INR, CBC & Type and Crossmatch");
  }

  if (input.arrivalMode === "Ambulance" || input.arrivalMode === "Air Transport") {
    riskScore += 8;
  }

  // --- STEP 3: RESOURCE ESTIMATION FOR ESI 3-5 ---
  let resources = 0;
  const needsLabs =
    tags.includes("abdominal") ||
    tags.includes("fever") ||
    hasChest ||
    tags.includes("sob") ||
    tags.includes("syncope") ||
    tags.includes("vomiting") ||
    temp >= 38.0;

  const needsImaging =
    tags.includes("abdominal") ||
    hasChest ||
    tags.includes("sob") ||
    tags.includes("extremity") ||
    tags.includes("trauma") ||
    text.includes("ankle") ||
    text.includes("كاحل") ||
    text.includes("كسر");

  const needsIv =
    tags.includes("vomiting") ||
    pain >= 7 ||
    sbp < 100 ||
    hasChest;

  const needsSimpleProc = tags.includes("laceration") || tags.includes("urinary");

  if (needsLabs) {
    resources += 1;
    ordersAr.add("تحاليل معملية (صورة دم CBC ووظائف كلى/أملاح CMP)");
    ordersEn.add("Targeted Lab Panel (CBC & CMP)");
  }
  if (needsImaging) {
    resources += 1;
    ordersAr.add("فحص تصويري (أشعة سينية X-Ray أو سونار حسب موضع الشكوى)");
    ordersEn.add("Diagnostic Imaging (Targeted X-Ray or Ultrasound)");
  }
  if (needsIv) {
    resources += 1;
    ordersAr.add("تركيب كانيولا وريدية وإعطاء محاليل أو مسكنات وريدية");
    ordersEn.add("Peripheral IV Access & IV Fluids / Analgesia");
  }
  if (needsSimpleProc && resources === 0) {
    resources += 1;
    ordersAr.add("تحليل بول سريع أو غيار/خياطة بسيطة للجرح");
    ordersEn.add("Point-of-Care Urinalysis or Simple Wound Repair");
  }

  let finalEsi = 5;
  if (esi1) {
    finalEsi = 1;
    resources = 3;
  } else if (esi2) {
    finalEsi = 2;
    resources = Math.max(resources, 2);
  } else if (resources >= 2) {
    finalEsi = 3;
    riskScore = Math.max(riskScore, 44);
    reasonsAr.push("العلامات الحيوية مستقرة، لكن الحالة تحتاج موردين تشخيصيين أو علاجيين على الأقل (تحاليل + أشعة/محاليل).");
    reasonsEn.push("Hemodynamically stable vitals, but clinical presentation requires ≥2 ED resources (labs, imaging, or IV).");
  } else if (resources === 1) {
    finalEsi = 4;
    riskScore = Math.max(riskScore, 24);
    reasonsAr.push("علامات حيوية مستقرة؛ الحالة تحتاج إجراءً تشخيصياً أو علاجياً بسيطاً واحداً فقط.");
    reasonsEn.push("Stable vital signs; anticipated need of 1 simple diagnostic or therapeutic resource.");
  } else {
    finalEsi = 5;
    riskScore = Math.min(riskScore, 16);
    reasonsAr.push("جميع العلامات الحيوية طبيعية تماماً؛ الحالة تحتاج كشفاً سريرياً فقط بدون تحاليل أو أشعة.");
    reasonsEn.push("All vital signs within normal limits; clinical exam only with 0 anticipated ED resources.");
    ordersAr.add("كشف طبي سريري وتثقيف صحي / تجديد الوصفة الطبية");
    ordersEn.add("Focused Physician Exam & Discharge / Prescription Management");
  }

  const clampedRisk = Math.min(99, Math.max(6, riskScore));
  let confidence = 94;
  if (!input.clinicalNotes || input.clinicalNotes.trim().length < 8) confidence -= 5;
  if (tags.length === 0) confidence -= 4;
  if (finalEsi === 3 || finalEsi === 4) confidence -= 3;

  return {
    esiLevel: finalEsi,
    riskScore: clampedRisk,
    confidenceScore: Math.max(78, Math.min(99, confidence)),
    reasoningAr: reasonsAr,
    reasoningEn: reasonsEn,
    ordersAr: Array.from(ordersAr),
    ordersEn: Array.from(ordersEn),
    estimatedResources: Math.min(resources, 3),
    shockIndex
  };
}