// triage-ui.js: Complete Smart ED Command Dashboard, Intake Modal, Detail Drawer & Clinician Override Audit Trail
// Integrates seamlessly into #triage route in app.js with full AR/EN & Light/Dark theme support.

(function () {
  const STORAGE_KEY = "aegised_triage_patients_v1";
  let liveTimerId = null;
  let activeFilter = "ACTIVE";
  let selectedPatientId = null;

  function lang() {
    return document.documentElement.lang === "en" ? "en" : "ar";
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function minsAgoIso(mins) {
    return new Date(Date.now() - mins * 60000).toISOString();
  }

  function buildSeedPatients() {
    const rawSeeds = [
      {
        id: "seed-1",
        mrn: "ED-2026-1041",
        fullName: "محمود عبد الرحمن / Marcus Vance",
        age: 64,
        gender: "Male",
        arrivalMode: "Ambulance",
        chiefComplaint: "ألم ضاغط شديد بمنتصف الصدر يمتد للذراع الأيسر مع تعرق غزير",
        complaintTags: ["chest_pain", "sob"],
        clinicalNotes: "بدأ الألم منذ 25 دقيقة مع شحوب وتعرق. تم إعطاء أسبرين بالإسعاف.",
        heartRate: 134,
        systolicBp: 82,
        diastolicBp: 50,
        respiratoryRate: 26,
        spo2: 89,
        temperature: 36.6,
        painScale: 9,
        avpu: "Voice",
        allergies: ["Penicillin"],
        chronicConditions: ["cardiac", "htn", "dm"],
        pregnancyStatus: "Not Applicable",
        status: "IN_ASSESSMENT",
        assignedBay: "Resus-1",
        arrivedAt: minsAgoIso(3)
      },
      {
        id: "seed-2",
        mrn: "ED-2026-1042",
        fullName: "فاطمة السيد / Eleanor Sterling",
        age: 76,
        gender: "Female",
        arrivalMode: "Ambulance",
        chiefComplaint: "حمى مرتفعة ورعشة وتشوش حاد بالوعي (اشتباه تسمم دموي)",
        complaintTags: ["fever", "ams", "urinary"],
        clinicalNotes: "خمول حاد وارتفاع حرارة منذ 24 ساعة مع حرقان بالبول.",
        heartRate: 122,
        systolicBp: 92,
        diastolicBp: 56,
        respiratoryRate: 25,
        spo2: 92,
        temperature: 39.6,
        painScale: 4,
        avpu: "Voice",
        allergies: ["Sulfa"],
        chronicConditions: ["dm", "htn"],
        pregnancyStatus: "Not Applicable",
        status: "WAITING",
        assignedBay: "",
        arrivedAt: minsAgoIso(14) // >10m SLA breach for ESI-2
      },
      {
        id: "seed-3",
        mrn: "ED-2026-1043",
        fullName: "يوسف رامز / Leo Ramirez",
        age: 3,
        gender: "Male",
        arrivalMode: "Walk-in",
        chiefComplaint: "تشنجات حرارية بالمنزل استمرت دقيقتين مع حرارة 39.7",
        complaintTags: ["seizure", "fever"],
        clinicalNotes: "أول نوبة تشنج حراري، الطفل حالياً يستجيب لصوت الأم.",
        heartRate: 152,
        systolicBp: 96,
        diastolicBp: 60,
        respiratoryRate: 30,
        spo2: 95,
        temperature: 39.7,
        painScale: 3,
        avpu: "Voice",
        allergies: [],
        chronicConditions: [],
        pregnancyStatus: "Not Applicable",
        status: "ASSIGNED",
        assignedBay: "Peds-Acute-2",
        arrivedAt: minsAgoIso(8)
      },
      {
        id: "seed-4",
        mrn: "ED-2026-1044",
        fullName: "نورهان طارق / Priya Nair",
        age: 28,
        gender: "Female",
        arrivalMode: "Walk-in",
        chiefComplaint: "ألم حاد أسفل يمين البطن مع غثيان وحرارة خفيفة",
        complaintTags: ["abdominal", "vomiting"],
        clinicalNotes: "الألم انتقل من حول السرة لأسفل اليمين خلال 12 ساعة (اشتباه زائدة دودية).",
        heartRate: 102,
        systolicBp: 116,
        diastolicBp: 74,
        respiratoryRate: 18,
        spo2: 99,
        temperature: 38.1,
        painScale: 7,
        avpu: "Alert",
        allergies: [],
        chronicConditions: [],
        pregnancyStatus: "Negative",
        status: "WAITING",
        assignedBay: "",
        arrivedAt: minsAgoIso(24)
      },
      {
        id: "seed-5",
        mrn: "ED-2026-1045",
        fullName: "كريم أشرف / Devon Brooks",
        age: 34,
        gender: "Male",
        arrivalMode: "Walk-in",
        chiefComplaint: "التواء بالكاحل الأيمن أثناء لعب كرة القدم مع تورم جانبي",
        complaintTags: ["extremity"],
        clinicalNotes: "يستطيع التحميل الجزئي على القدم، النبض الطرفي سليم.",
        heartRate: 82,
        systolicBp: 126,
        diastolicBp: 80,
        respiratoryRate: 16,
        spo2: 99,
        temperature: 36.9,
        painScale: 5,
        avpu: "Alert",
        allergies: [],
        chronicConditions: [],
        pregnancyStatus: "Not Applicable",
        status: "WAITING",
        assignedBay: "",
        arrivedAt: minsAgoIso(36),
        presetOverride: {
          updatedEsi: 3,
          clinicianName: "د. سارة جينكينز / ممرضة فرز أولى",
          reason: "تم رفع التصنيف إلى ESI-3 لوجود ألم عظمي حاد يستدعي أشعة متعددة الزوايا ومسكن وريدي."
        }
      },
      {
        id: "seed-6",
        mrn: "ED-2026-1046",
        fullName: "هدى محمود / Hannah Lindqvist",
        age: 41,
        gender: "Female",
        arrivalMode: "Walk-in",
        chiefComplaint: "انتهاء علاج الضغط اليومي بدون أي أعراض",
        complaintTags: ["refill"],
        clinicalNotes: "لا يوجد صداع أو ألم صدر أو ضيق تنفس.",
        heartRate: 74,
        systolicBp: 136,
        diastolicBp: 84,
        respiratoryRate: 14,
        spo2: 99,
        temperature: 36.8,
        painScale: 0,
        avpu: "Alert",
        allergies: ["Latex"],
        chronicConditions: ["htn"],
        pregnancyStatus: "Negative",
        status: "WAITING",
        assignedBay: "",
        arrivedAt: minsAgoIso(47)
      }
    ];

    return rawSeeds.map((item) => {
      const decision = evaluateSmartTriage(item);
      const ov = item.presetOverride;
      return {
        ...item,
        aiEsiLevel: decision.esiLevel,
        currentEsiLevel: ov ? ov.updatedEsi : decision.esiLevel,
        isOverridden: Boolean(ov),
        riskScore: decision.riskScore,
        confidenceScore: decision.confidenceScore,
        reasoningAr: decision.reasoningAr,
        reasoningEn: decision.reasoningEn,
        ordersAr: decision.ordersAr,
        ordersEn: decision.ordersEn,
        triagedAt: new Date(new Date(item.arrivedAt).getTime() + 85000).toISOString(),
        auditLogs: ov
          ? [
              {
                id: "log-seed-1",
                originalEsi: decision.esiLevel,
                updatedEsi: ov.updatedEsi,
                clinicianName: ov.clinicianName,
                reason: ov.reason,
                createdAt: new Date(new Date(item.arrivedAt).getTime() + 180000).toISOString()
              }
            ]
          : []
      };
    });
  }

  function loadPatients() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {}
    const seeded = buildSeedPatients();
    savePatients(seeded);
    return seeded;
  }

  function savePatients(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (_) {}
  }

  function showToast(msg) {
    const old = document.getElementById("ed-toast-msg");
    if (old) old.remove();
    const el = document.createElement("div");
    el.id = "ed-toast-msg";
    el.className = "ed-toast";
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 4000);
  }

  function formatWait(ms) {
    const sec = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0) return `${h}h ${m}m`;
    return `${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
  }

  function simulateIncomingCase(scenarioKey) {
    const ar = lang() === "ar";
    const templates = {
      stemi: {
        fullName: ar ? "طارق المنشاوي (محاكاة STEMI)" : "Arthur Pendelton (Sim STEMI)",
        age: 59,
        gender: "Male",
        arrivalMode: "Ambulance",
        chiefComplaint: ar ? "ألم حاد خلف عظمة القص مع تعرق وغثيان" : "Acute retrosternal chest pain with diaphoresis",
        complaintTags: ["chest_pain", "sob"],
        clinicalNotes: "Sudden onset 15 mins ago, pale and diaphoretic.",
        heartRate: 132,
        systolicBp: 86,
        diastolicBp: 54,
        respiratoryRate: 24,
        spo2: 90,
        temperature: 36.7,
        painScale: 9,
        avpu: "Alert",
        allergies: ["Morphine"],
        chronicConditions: ["cardiac", "htn"],
        pregnancyStatus: "Not Applicable"
      },
      sepsis: {
        fullName: ar ? "سعاد إبراهيم (محاكاة Sepsis)" : "Beatrice Holloway (Sim Sepsis)",
        age: 81,
        gender: "Female",
        arrivalMode: "Ambulance",
        chiefComplaint: ar ? "حمى ورعشة وهبوط حاد بالضغط وخمول" : "Fever, rigors, hypotension, and acute lethargy",
        complaintTags: ["fever", "ams", "urinary"],
        clinicalNotes: "Suspected urosepsis with mottled extremities.",
        heartRate: 128,
        systolicBp: 74,
        diastolicBp: 44,
        respiratoryRate: 30,
        spo2: 87,
        temperature: 39.8,
        painScale: 5,
        avpu: "Voice",
        allergies: [],
        chronicConditions: ["dm", "ckd"],
        pregnancyStatus: "Not Applicable"
      },
      peds: {
        fullName: ar ? "ليلى عمرو (محاكاة تشنج طفل)" : "Maya Lin (Sim Peds Seizure)",
        age: 2,
        gender: "Female",
        arrivalMode: "Walk-in",
        chiefComplaint: ar ? "تشنج حراري بالاستقبال مع حرارة 39.9" : "Febrile seizure in lobby, post-ictal",
        complaintTags: ["seizure", "fever"],
        clinicalNotes: "90-second generalized seizure witnessed at triage.",
        heartRate: 162,
        systolicBp: 92,
        diastolicBp: 58,
        respiratoryRate: 34,
        spo2: 94,
        temperature: 39.9,
        painScale: 4,
        avpu: "Voice",
        allergies: [],
        chronicConditions: [],
        pregnancyStatus: "Not Applicable"
      },
      minor: {
        fullName: ar ? "عمر خالد (محاكاة التواء بسيط)" : "Tyler Kowalski (Sim Sprain)",
        age: 24,
        gender: "Male",
        arrivalMode: "Walk-in",
        chiefComplaint: ar ? "التواء بسيط بالكاحل الأيمن" : "Mild right lateral ankle sprain",
        complaintTags: ["extremity"],
        clinicalNotes: "Mild swelling, neurovascular intact.",
        heartRate: 78,
        systolicBp: 122,
        diastolicBp: 78,
        respiratoryRate: 15,
        spo2: 99,
        temperature: 36.8,
        painScale: 4,
        avpu: "Alert",
        allergies: [],
        chronicConditions: [],
        pregnancyStatus: "Not Applicable"
      }
    };

    const keys = Object.keys(templates);
    const chosen = templates[scenarioKey] || templates[keys[Math.floor(Math.random() * keys.length)]];
    const decision = evaluateSmartTriage(chosen);
    const nowIso = new Date().toISOString();

    const newPatient = {
      ...chosen,
      id: "pt-" + Date.now(),
      mrn: "ED-2026-" + Math.floor(1000 + Math.random() * 9000),
      aiEsiLevel: decision.esiLevel,
      currentEsiLevel: decision.esiLevel,
      isOverridden: false,
      riskScore: decision.riskScore,
      confidenceScore: decision.confidenceScore,
      reasoningAr: decision.reasoningAr,
      reasoningEn: decision.reasoningEn,
      ordersAr: decision.ordersAr,
      ordersEn: decision.ordersEn,
      status: "WAITING",
      assignedBay: "",
      arrivedAt: nowIso,
      triagedAt: new Date(Date.now() + 65000).toISOString(),
      auditLogs: []
    };

    const list = loadPatients();
    list.unshift(newPatient);
    savePatients(list);
    selectedPatientId = newPatient.id;
    window.showSmartTriage();
    showToast(
      ar
        ? `وصول حالة محاكاة: ${newPatient.fullName} → التصنيف ESI-${newPatient.currentEsiLevel}`
        : `Simulated Arrival: ${newPatient.fullName} → Assigned ESI-${newPatient.currentEsiLevel}`
    );
  }

  function openIntakeModal() {
    const ar = lang() === "ar";
    const modalWrap = document.createElement("div");
    modalWrap.className = "ed-modal-backdrop";

    const selectedTags = new Set();
    const selectedConds = new Set();

    modalWrap.innerHTML = `
      <div class="ed-modal" role="dialog" aria-modal="true">
        <div class="ed-modal-head">
          <h2>${ar ? "تسجيل وفرز حالة طوارئ جديدة (ESI Intake)" : "New Emergency Triage Intake"}</h2>
          <button type="button" class="ed-modal-close" id="ed-close-intake">✕</button>
        </div>
        <form class="ed-modal-body" id="ed-intake-form">
          <div class="ed-form-grid">
            <div class="ed-field" style="grid-column: span 2;">
              <label>${ar ? "اسم المريض بالكامل *" : "Patient Full Name *"}</label>
              <input type="text" class="ed-input" id="in-name" required placeholder="${ar ? "مثال: أحمد محمود" : "e.g., Jordan Vance"}">
            </div>
            <div class="ed-field">
              <label>${ar ? "السن (سنة) *" : "Age (Years) *"}</label>
              <input type="number" class="ed-input" id="in-age" value="45" min="0" max="120" required>
            </div>
            <div class="ed-field">
              <label>${ar ? "النوع" : "Gender"}</label>
              <select class="ed-select" id="in-gender">
                <option value="Male">${ar ? "ذكر" : "Male"}</option>
                <option value="Female">${ar ? "أنثى" : "Female"}</option>
              </select>
            </div>
            <div class="ed-field">
              <label>${ar ? "طريقة الوصول" : "Arrival Mode"}</label>
              <select class="ed-select" id="in-arrival">
                <option value="Walk-in">${ar ? "سيراً على الأقدام (Walk-in)" : "Walk-in"}</option>
                <option value="Ambulance">${ar ? "سيارة إسعاف (Ambulance)" : "Ambulance"}</option>
                <option value="Air Transport">${ar ? "إسعاف طائر" : "Air Transport"}</option>
              </select>
            </div>
            <div class="ed-field" id="in-preg-wrap" style="display:none;">
              <label>${ar ? "حالة الحمل" : "Pregnancy Status"}</label>
              <select class="ed-select" id="in-preg">
                <option value="Not Applicable">${ar ? "غير منطبق" : "Not Applicable"}</option>
                <option value="Negative">${ar ? "سلبي" : "Negative"}</option>
                <option value="Pregnant">${ar ? "حامل (Pregnant)" : "Pregnant"}</option>
              </select>
            </div>
          </div>

          <div class="ed-field">
            <label>${ar ? "الشكوى الرئيسية *" : "Chief Complaint *"}</label>
            <input type="text" class="ed-input" id="in-complaint" required placeholder="${ar ? "مثال: ألم حاد بالصدر مع ضيق تنفس..." : "e.g., Sudden chest pressure with dyspnea..."}">
          </div>

          <div class="ed-field">
            <label>${ar ? "تصنيفات الأعراض السريعة" : "Structured Symptom Tags"}</label>
            <div class="ed-chips-wrap" id="in-tags-box"></div>
          </div>

          <div class="ed-field">
            <label>${ar ? "ملاحظات ممرض الفرز السريرية" : "Triage Clinical Notes"}</label>
            <textarea rows="2" class="ed-textarea" id="in-notes" placeholder="${ar ? "بداية الأعراض، الحالة الظاهرية، تدخلات الإسعاف..." : "Onset, appearance, EMS interventions..."}"></textarea>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong style="font-size:0.9rem;color:var(--blue-text);">${ar ? "العلامات الحيوية ومستوى الوعي" : "Vital Signs & Consciousness"}</strong>
            <span id="in-shock-badge" style="font-family:monospace;font-size:0.8rem;font-weight:800;padding:3px 9px;border-radius:6px;background:var(--soft);">Shock Index: 0.67</span>
          </div>

          <div class="ed-form-grid">
            <div class="ed-field">
              <label>${ar ? "النبض (HR bpm)" : "Heart Rate (bpm)"} <span id="w-hr"></span></label>
              <input type="number" class="ed-input" id="in-hr" value="84" required>
            </div>
            <div class="ed-field">
              <label>${ar ? "الضغط الانقباضي (SBP)" : "Systolic BP"} <span id="w-bp"></span></label>
              <input type="number" class="ed-input" id="in-sbp" value="122" required>
            </div>
            <div class="ed-field">
              <label>${ar ? "الضغط الانبساطي (DBP)" : "Diastolic BP"}</label>
              <input type="number" class="ed-input" id="in-dbp" value="78" required>
            </div>
            <div class="ed-field">
              <label>${ar ? "معدل التنفس (/دقيقة)" : "Resp. Rate (/min)"} <span id="w-rr"></span></label>
              <input type="number" class="ed-input" id="in-rr" value="16" required>
            </div>
            <div class="ed-field">
              <label>${ar ? "نسبة الأكسجين (SpO2 %)" : "SpO2 (%)"} <span id="w-spo2"></span></label>
              <input type="number" class="ed-input" id="in-spo2" value="98" min="40" max="100" required>
            </div>
            <div class="ed-field">
              <label>${ar ? "الحرارة (°C)" : "Temperature (°C)"} <span id="w-temp"></span></label>
              <input type="number" step="0.1" class="ed-input" id="in-temp" value="36.9" required>
            </div>
            <div class="ed-field">
              <label>${ar ? "مقياس الألم (0–10)" : "Pain Scale (0–10)"}</label>
              <input type="number" class="ed-input" id="in-pain" value="3" min="0" max="10" required>
            </div>
            <div class="ed-field">
              <label>${ar ? "مستوى الوعي (AVPU)" : "Consciousness (AVPU)"}</label>
              <select class="ed-select" id="in-avpu">
                <option value="Alert">Alert (واعي)</option>
                <option value="Voice">Voice (يستجيب للصوت)</option>
                <option value="Pain">Pain (يستجيب للألم)</option>
                <option value="Unresponsive">Unresponsive (لا يستجيب)</option>
              </select>
            </div>
          </div>

          <div class="ed-form-grid">
            <div class="ed-field">
              <label>${ar ? "الأمراض المزمنة" : "Chronic Conditions"}</label>
              <div class="ed-chips-wrap" id="in-conds-box"></div>
            </div>
            <div class="ed-field">
              <label>${ar ? "الحساسية المعروفة (مفصولة بفاصلة)" : "Known Allergies (comma-separated)"}</label>
              <input type="text" class="ed-input" id="in-allergies" placeholder="${ar ? "مثال: بنسلين، سلفا" : "e.g., Penicillin, Sulfa"}">
            </div>
          </div>

          <div style="display:flex;justify-content:flex-end;gap:8px;padding-top:8px;border-top:1px solid var(--line);">
            <button type="button" class="btn btn-outline ed-btn-sm" id="ed-cancel-intake">${ar ? "إلغاء" : "Cancel"}</button>
            <button type="submit" class="btn ed-btn-sm">${ar ? "حساب مستوى ESI وإضافة للطابور" : "Compute ESI & Add to Queue"}</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(modalWrap);

    const tagsBox = modalWrap.querySelector("#in-tags-box");
    TRIAGE_COMPLAINT_TAGS.forEach((tag) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "ed-select-chip";
      b.textContent = ar ? tag.ar : tag.en;
      b.onclick = () => {
        if (selectedTags.has(tag.id)) {
          selectedTags.delete(tag.id);
          b.classList.remove("active");
        } else {
          selectedTags.add(tag.id);
          b.classList.add("active");
        }
      };
      tagsBox.appendChild(b);
    });

    const condsBox = modalWrap.querySelector("#in-conds-box");
    TRIAGE_CONDITIONS.forEach((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "ed-select-chip";
      b.textContent = ar ? c.ar : c.en;
      b.onclick = () => {
        if (selectedConds.has(c.id)) {
          selectedConds.delete(c.id);
          b.classList.remove("active");
        } else {
          selectedConds.add(c.id);
          b.classList.add("active");
        }
      };
      condsBox.appendChild(b);
    });

    const genderEl = modalWrap.querySelector("#in-gender");
    const pregWrap = modalWrap.querySelector("#in-preg-wrap");
    genderEl.onchange = () => {
      pregWrap.style.display = genderEl.value === "Female" ? "block" : "none";
    };

    function refreshLiveWarnings() {
      const w = checkLiveVitalWarnings(
        {
          age: modalWrap.querySelector("#in-age").value,
          heartRate: modalWrap.querySelector("#in-hr").value,
          systolicBp: modalWrap.querySelector("#in-sbp").value,
          respiratoryRate: modalWrap.querySelector("#in-rr").value,
          spo2: modalWrap.querySelector("#in-spo2").value,
          temperature: modalWrap.querySelector("#in-temp").value
        },
        lang()
      );
      const pairs = [
        ["#w-hr", "#in-hr", w.hr],
        ["#w-bp", "#in-sbp", w.bp],
        ["#w-rr", "#in-rr", w.rr],
        ["#w-spo2", "#in-spo2", w.spo2],
        ["#w-temp", "#in-temp", w.temp]
      ];
      pairs.forEach(([badgeSel, inputSel, label]) => {
        const badge = modalWrap.querySelector(badgeSel);
        const inp = modalWrap.querySelector(inputSel);
        if (label) {
          badge.innerHTML = `<span class="ed-vital-badge">${esc(label)}</span>`;
          inp.classList.add("critical-field");
        } else {
          badge.innerHTML = "";
          inp.classList.remove("critical-field");
        }
      });
      modalWrap.querySelector("#in-shock-badge").textContent = `Shock Index: ${w.shockIndex}`;
    }

    ["#in-age", "#in-hr", "#in-sbp", "#in-rr", "#in-spo2", "#in-temp"].forEach((sel) => {
      modalWrap.querySelector(sel).addEventListener("input", refreshLiveWarnings);
    });

    const close = () => modalWrap.remove();
    modalWrap.querySelector("#ed-close-intake").onclick = close;
    modalWrap.querySelector("#ed-cancel-intake").onclick = close;

    modalWrap.querySelector("#ed-intake-form").onsubmit = (e) => {
      e.preventDefault();
      const input = {
        fullName: modalWrap.querySelector("#in-name").value.trim(),
        age: Number(modalWrap.querySelector("#in-age").value),
        gender: genderEl.value,
        arrivalMode: modalWrap.querySelector("#in-arrival").value,
        pregnancyStatus: genderEl.value === "Female" ? modalWrap.querySelector("#in-preg").value : "Not Applicable",
        chiefComplaint: modalWrap.querySelector("#in-complaint").value.trim(),
        complaintTags: Array.from(selectedTags),
        clinicalNotes: modalWrap.querySelector("#in-notes").value.trim(),
        heartRate: Number(modalWrap.querySelector("#in-hr").value),
        systolicBp: Number(modalWrap.querySelector("#in-sbp").value),
        diastolicBp: Number(modalWrap.querySelector("#in-dbp").value),
        respiratoryRate: Number(modalWrap.querySelector("#in-rr").value),
        spo2: Number(modalWrap.querySelector("#in-spo2").value),
        temperature: Number(modalWrap.querySelector("#in-temp").value),
        painScale: Number(modalWrap.querySelector("#in-pain").value),
        avpu: modalWrap.querySelector("#in-avpu").value,
        chronicConditions: Array.from(selectedConds),
        allergies: modalWrap
          .querySelector("#in-allergies")
          .value.split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      };

      const decision = evaluateSmartTriage(input);
      const nowIso = new Date().toISOString();
      const patient = {
        ...input,
        id: "pt-" + Date.now(),
        mrn: "ED-2026-" + Math.floor(1000 + Math.random() * 9000),
        aiEsiLevel: decision.esiLevel,
        currentEsiLevel: decision.esiLevel,
        isOverridden: false,
        riskScore: decision.riskScore,
        confidenceScore: decision.confidenceScore,
        reasoningAr: decision.reasoningAr,
        reasoningEn: decision.reasoningEn,
        ordersAr: decision.ordersAr,
        ordersEn: decision.ordersEn,
        status: "WAITING",
        assignedBay: "",
        arrivedAt: nowIso,
        triagedAt: new Date(Date.now() + 70000).toISOString(),
        auditLogs: []
      };

      const list = loadPatients();
      list.unshift(patient);
      savePatients(list);
      close();
      selectedPatientId = patient.id;
      window.showSmartTriage();
      showToast(
        ar
          ? `تم فرز ${patient.fullName} → المستوى ESI-${patient.currentEsiLevel} (خطورة ${patient.riskScore}%)`
          : `Triaged ${patient.fullName} → Assigned ESI-${patient.currentEsiLevel} (Risk ${patient.riskScore}%)`
      );
    };
  }

  function openPatientDetailModal(patientId) {
    const ar = lang() === "ar";
    const list = loadPatients();
    const pt = list.find((p) => p.id === patientId);
    if (!pt) return;

    const meta = ESI_META[pt.currentEsiLevel] || ESI_META[3];
    const shockIdx = pt.systolicBp > 0 ? (pt.heartRate / pt.systolicBp).toFixed(2) : "N/A";
    const reasons = ar ? pt.reasoningAr : pt.reasoningEn;
    const orders = ar ? pt.ordersAr : pt.ordersEn;

    const wrap = document.createElement("div");
    wrap.className = "ed-modal-backdrop";

    wrap.innerHTML = `
      <div class="ed-modal" role="dialog" aria-modal="true">
        <div class="ed-modal-head">
          <div>
            <h2>${esc(pt.fullName)} <span style="font-size:0.82rem;opacity:0.85;">(${esc(pt.mrn)} · ${pt.age}y)</span></h2>
          </div>
          <button type="button" class="ed-modal-close" id="dt-close">✕</button>
        </div>
        <div class="ed-modal-body">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
            <div>
              <span class="ed-esi-badge ${meta.colorClass}">${ar ? meta.shortAr : meta.shortEn}</span>
              ${
                pt.isOverridden
                  ? `<span class="ed-override-tag">${ar ? `تم التعديل (اقتراح الذكاء الاصطناعي: ESI-${pt.aiEsiLevel})` : `Overridden (AI Suggested ESI-${pt.aiEsiLevel})`}</span>`
                  : ""
              }
            </div>
            <div style="font-family:monospace;font-size:0.82rem;font-weight:700;">
              ${ar ? `درجة الخطورة: ${pt.riskScore}% | الثقة: ${pt.confidenceScore}%` : `Risk: ${pt.riskScore}% | Confidence: ${pt.confidenceScore}%`}
            </div>
          </div>

          <!-- Workflow & Bed Assignment -->
          <div style="padding:12px 14px;border-radius:12px;background:var(--soft);border:1px solid var(--line);">
            <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:10px;">
              <div style="display:flex;align-items:center;gap:8px;">
                <label style="font-size:0.8rem;font-weight:700;">${ar ? "غرفة / سرير الطوارئ:" : "ED Bay / Bed:"}</label>
                <input type="text" class="ed-input" id="dt-bay" style="width:170px;padding:6px 10px;" value="${esc(pt.assignedBay || "")}" placeholder="Resus-1 / Acute-3">
              </div>
              <button type="button" class="btn btn-outline ed-btn-sm" id="dt-open-override" style="border-color:#d97706;color:#d97706;">
                ${ar ? "تعديل مستوى الخطورة (Clinician Override)" : "Override ESI Level"}
              </button>
            </div>
            <div class="ed-filter-tabs" id="dt-status-tabs"></div>
          </div>

          <!-- XAI Rationale -->
          <div class="ed-xai-box">
            <strong style="display:block;margin-bottom:8px;color:var(--blue-text);font-size:0.95rem;">
              ${ar ? "التفسير الطبي للقرار (Explainable AI Rationale):" : "Explainable AI (XAI) Clinical Rationale:"}
            </strong>
            <ul style="margin:0;padding-inline-start:20px;font-size:0.86rem;line-height:1.65;">
              ${reasons.map((r) => `<li>${esc(r)}</li>`).join("")}
            </ul>
          </div>

          <!-- Standing Orders -->
          <div>
            <strong style="font-size:0.9rem;">${ar ? "الفحوصات والتدخلات المبدئية المقترحة:" : "Recommended Immediate Orders & Workup:"}</strong>
            ${orders
              .map(
                (ord) => `
              <label class="ed-order-item">
                <input type="checkbox">
                <span>${esc(ord)}</span>
              </label>`
              )
              .join("")}
          </div>

          <!-- Vitals & Context -->
          <div class="ed-form-grid" style="padding:12px;border-radius:12px;border:1px solid var(--line);font-size:0.84rem;">
            <div>
              <strong>${ar ? "العلامات الحيوية:" : "Recorded Vitals:"}</strong>
              <div style="margin-top:4px;font-family:monospace;">
                HR: ${pt.heartRate} bpm | BP: ${pt.systolicBp}/${pt.diastolicBp}<br>
                RR: ${pt.respiratoryRate}/min | SpO2: ${pt.spo2}%<br>
                Temp: ${Number(pt.temperature).toFixed(1)}°C | Shock Idx: ${shockIdx}<br>
                AVPU: ${esc(pt.avpu)} | Pain: ${pt.painScale}/10
              </div>
            </div>
            <div>
              <strong>${ar ? "البيانات السريرية:" : "Clinical Context:"}</strong>
              <div style="margin-top:4px;">
                <div><b>${ar ? "الشكوى:" : "Complaint:"}</b> ${esc(pt.chiefComplaint)}</div>
                <div><b>${ar ? "الحساسية:" : "Allergies:"}</b> ${pt.allergies.length ? esc(pt.allergies.join(", ")) : "NKDA"}</div>
                ${pt.clinicalNotes ? `<div><b>${ar ? "ملاحظات:" : "Notes:"}</b> ${esc(pt.clinicalNotes)}</div>` : ""}
              </div>
            </div>
          </div>

          <!-- Human-in-the-Loop Override Form (Hidden until toggled) -->
          <div id="dt-override-panel" style="display:none;padding:14px;border-radius:12px;border:1.5px solid #d97706;background:var(--partial-bg);">
            <strong style="display:block;margin-bottom:8px;font-size:0.9rem;">
              ${ar ? "تعديل مستوى الفرز يدوياً (يسجل في سجل التدقيق غير القابل للتعديل)" : "Manual Acuity Override (Logged to Immutable Audit Trail)"}
            </strong>
            <div class="ed-form-grid">
              <div class="ed-field">
                <label>${ar ? "المستوى الجديد (ESI)" : "New ESI Level"}</label>
                <select class="ed-select" id="ov-level">
                  ${[1, 2, 3, 4, 5]
                    .map(
                      (lvl) =>
                        `<option value="${lvl}" ${lvl === pt.currentEsiLevel ? "selected" : ""}>ESI-${lvl}</option>`
                    )
                    .join("")}
                </select>
              </div>
              <div class="ed-field">
                <label>${ar ? "اسم الطبيب / الممرض *" : "Clinician Name & Role *"}</label>
                <input type="text" class="ed-input" id="ov-clinician" value="${ar ? "د. طارق حسن - طبيب طوارئ" : "Dr. Elena Rostova, Attending MD"}">
              </div>
            </div>
            <div class="ed-field" style="margin-top:8px;">
              <label>${ar ? "السبب الطبي للتعديل (إلزامي) *" : "Mandatory Clinical Justification *"}</label>
              <textarea rows="2" class="ed-textarea" id="ov-reason" placeholder="${ar ? "اكتب المبرر السريري لرفع أو خفض درجة الخطورة..." : "Document clinical findings justifying override..."}"></textarea>
            </div>
            <div style="margin-top:8px;display:flex;justify-content:flex-end;gap:8px;">
              <button type="button" class="btn ed-btn-sm ed-btn-sim" id="ov-save">${ar ? "تأكيد التعديل وحفظ السجل" : "Confirm Override & Log"}</button>
            </div>
          </div>

          <!-- Audit Log History -->
          <div>
            <strong style="font-size:0.86rem;color:var(--muted);">
              ${ar ? `سجل تعديلات الأطباء (Audit Trail - ${pt.auditLogs.length})` : `Clinician Override Audit Trail (${pt.auditLogs.length})`}
            </strong>
            ${
              pt.auditLogs.length === 0
                ? `<p class="muted" style="font-size:0.8rem;margin:4px 0 0;">${
                    ar
                      ? `لم يتم تعديل التصنيف يدوياً. تصنيف الذكاء الاصطناعي الأساسي (ESI-${pt.aiEsiLevel}) هو المعتمد.`
                      : `No manual overrides recorded. Initial AI classification (ESI-${pt.aiEsiLevel}) active.`
                  }</p>`
                : pt.auditLogs
                    .map(
                      (l) => `
                  <div class="ed-audit-item">
                    <div><b>ESI-${l.originalEsi} → ESI-${l.updatedEsi}</b> · ${esc(l.clinicianName)} (${new Date(l.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })})</div>
                    <div style="margin-top:3px;">${esc(l.reason)}</div>
                  </div>`
                    )
                    .join("")
            }
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(wrap);

    const statuses = [
      { id: "WAITING", ar: "في الانتظار", en: "Waiting" },
      { id: "IN_ASSESSMENT", ar: "قيد الفحص", en: "In Assessment" },
      { id: "ASSIGNED", ar: "تم التسكين بسرير/طبيب", en: "Assigned to Bed/MD" },
      { id: "ADMITTED", ar: "دخول داخلي", en: "Admitted" },
      { id: "DISCHARGED", ar: "خروج", en: "Discharged" }
    ];

    const tabsContainer = wrap.querySelector("#dt-status-tabs");
    statuses.forEach((st) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ed-tab-btn" + (pt.status === st.id ? " active" : "");
      btn.textContent = ar ? st.ar : st.en;
      btn.onclick = () => {
        const currentList = loadPatients();
        const target = currentList.find((x) => x.id === pt.id);
        if (target) {
          target.status = st.id;
          target.assignedBay = wrap.querySelector("#dt-bay").value.trim();
          savePatients(currentList);
          wrap.remove();
          window.showSmartTriage();
          showToast(ar ? `تم تحديث حالة المريض إلى: ${st.ar}` : `Updated disposition to ${st.en}`);
        }
      };
      tabsContainer.appendChild(btn);
    });

    wrap.querySelector("#dt-open-override").onclick = () => {
      const p = wrap.querySelector("#dt-override-panel");
      p.style.display = p.style.display === "none" ? "block" : "none";
    };

    wrap.querySelector("#ov-save").onclick = () => {
      const newLvl = Number(wrap.querySelector("#ov-level").value);
      const clinician = wrap.querySelector("#ov-clinician").value.trim();
      const reason = wrap.querySelector("#ov-reason").value.trim();
      if (reason.length < 5) {
        alert(ar ? "يجب كتابة السبب الطبي للتعديل أولاً." : "Mandatory clinical reason is required.");
        return;
      }
      const currentList = loadPatients();
      const target = currentList.find((x) => x.id === pt.id);
      if (target) {
        target.auditLogs.unshift({
          id: "log-" + Date.now(),
          originalEsi: target.currentEsiLevel,
          updatedEsi: newLvl,
          clinicianName: clinician || (ar ? "طبيب الطوارئ" : "Emergency Physician"),
          reason,
          createdAt: new Date().toISOString()
        });
        target.currentEsiLevel = newLvl;
        target.isOverridden = true;
        savePatients(currentList);
        wrap.remove();
        window.showSmartTriage();
        showToast(ar ? `تم تعديل التصنيف إلى ESI-${newLvl} وتسجيله` : `Overridden to ESI-${newLvl} & logged`);
      }
    };

    wrap.querySelector("#dt-close").onclick = () => wrap.remove();
  }

  function updateLiveClocks() {
    if (!location.hash.startsWith("#triage")) {
      if (liveTimerId) {
        clearInterval(liveTimerId);
        liveTimerId = null;
      }
      return;
    }
    const now = Date.now();
    document.querySelectorAll("[data-arrived-at]").forEach((el) => {
      const arrived = new Date(el.getAttribute("data-arrived-at")).getTime();
      el.textContent = formatWait(now - arrived);
    });
  }

  window.showSmartTriage = function () {
    const appEl = document.getElementById("app");
    if (!appEl) return;

    const ar = lang() === "ar";
    const patients = loadPatients();
    const now = Date.now();

    const activePatients = patients.filter((p) => p.status !== "DISCHARGED" && p.status !== "ADMITTED");
    const criticalCount = activePatients.filter((p) => p.currentEsiLevel <= 2).length;
    const waitingPatients = activePatients.filter((p) => p.status === "WAITING");

    const avgWaitMin = waitingPatients.length
      ? Math.round(
          waitingPatients.reduce((acc, p) => acc + Math.max(0, (now - new Date(p.arrivedAt).getTime()) / 60000), 0) /
            waitingPatients.length
        )
      : 0;

    // Distribution per ESI level 1..5
    const dist = [1, 2, 3, 4, 5].map((lvl) => {
      const grp = activePatients.filter((p) => p.currentEsiLevel === lvl);
      const wGrp = grp.filter((p) => p.status === "WAITING");
      const wAvg = wGrp.length
        ? Math.round(
            wGrp.reduce((acc, p) => acc + Math.max(0, (now - new Date(p.arrivedAt).getTime()) / 60000), 0) / wGrp.length
          )
        : 0;
      return {
        lvl,
        count: grp.length,
        avgWait: wAvg,
        pct: activePatients.length ? Math.round((grp.length / activePatients.length) * 100) : 0
      };
    });

    // Filtered & Priority-Sorted Queue (ESI 1 -> 5, then oldest arrival first)
    const queueList = patients
      .filter((p) => {
        if (activeFilter === "CRITICAL") {
          return p.currentEsiLevel <= 2 && p.status !== "DISCHARGED" && p.status !== "ADMITTED";
        }
        if (activeFilter === "COMPLETED") {
          return p.status === "DISCHARGED" || p.status === "ADMITTED";
        }
        return p.status !== "DISCHARGED" && p.status !== "ADMITTED";
      })
      .sort((a, b) => {
        if (a.currentEsiLevel !== b.currentEsiLevel) return a.currentEsiLevel - b.currentEsiLevel;
        return new Date(a.arrivedAt).getTime() - new Date(b.arrivedAt).getTime();
      });

    const statusLabels = {
      WAITING: ar ? "في الانتظار" : "Waiting",
      IN_ASSESSMENT: ar ? "قيد الفحص" : "In Assessment",
      ASSIGNED: ar ? "بسرير / مع الطبيب" : "Assigned",
      ADMITTED: ar ? "دخول داخلي" : "Admitted",
      DISCHARGED: ar ? "خروج" : "Discharged"
    };

    const wrap = document.createElement("div");
    wrap.className = "ed-container";

    wrap.innerHTML = `
      <div class="ed-topbar">
        <div>
          <h1 class="ed-topbar-title">
            ${ar ? "غرفة قيادة الفرز الذكي للطوارئ (ESI 1–5)" : "Smart ED Triage & Acuity Command"}
            <span class="ed-live-pill">● ${ar ? "نظام الفرز نشط" : "ESI Engine Live"}</span>
          </h1>
          <p class="ed-topbar-sub">
            ${
              ar
                ? "تصنيف تلقائي للخطورة، كشف تدهور العلامات الحيوية، وترتيب ذكي لطابور الطوارئ"
                : "Automated ESI acuity classification, vital deterioration alerts, and priority queue optimization"
            }
          </p>
        </div>
        <div class="ed-actions-row">
          <button type="button" class="btn ed-btn-sm ed-btn-sim" id="ed-sim-random">
            ⚡ ${ar ? "محاكاة وصول حالة طارئة" : "Simulate Incoming ED Case"}
          </button>
          <button type="button" class="btn ed-btn-sm" id="ed-open-intake">
            + ${ar ? "تسجيل حالة جديدة" : "New Triage Intake"}
          </button>
          <button type="button" class="btn btn-outline ed-btn-sm" id="ed-reset-demo" title="${ar ? "إعادة ضبط الحالات التجريبية" : "Reset demo cases"}">
            ↻
          </button>
        </div>
      </div>

      <!-- KPI Cards -->
      <div class="ed-kpi-grid">
        <div class="ed-kpi-card">
          <div class="ed-kpi-label">${ar ? "إجمالي الحالات النشطة" : "Active ED Census"}</div>
          <div class="ed-kpi-val">${activePatients.length}</div>
          <div class="ed-kpi-sub">${ar ? `${waitingPatients.length} في انتظار الكشف` : `${waitingPatients.length} currently waiting`}</div>
        </div>
        <div class="ed-kpi-card critical">
          <div class="ed-kpi-label">${ar ? "حالات حرجة (ESI 1–2)" : "Critical Cases (ESI 1–2)"}</div>
          <div class="ed-kpi-val">${criticalCount}</div>
          <div class="ed-kpi-sub">${ar ? "تدخل فوري / خلال 10 دقائق" : "Immediate / ≤10m target"}</div>
        </div>
        <div class="ed-kpi-card">
          <div class="ed-kpi-label">${ar ? "متوسط زمن الفرز" : "Avg Door-to-Triage"}</div>
          <div class="ed-kpi-val">1m 20s</div>
          <div class="ed-kpi-sub" style="color:#16a34a;font-weight:700;">${ar ? "ضمن المعيار (< 5 دقائق)" : "Within target (< 5m)"}</div>
        </div>
        <div class="ed-kpi-card">
          <div class="ed-kpi-label">${ar ? "متوسط انتظار الطابور" : "Avg Queue Wait"}</div>
          <div class="ed-kpi-val">${avgWaitMin} <span style="font-size:0.95rem;font-weight:600;">${ar ? "دقيقة" : "min"}</span></div>
          <div class="ed-kpi-sub">${ar ? "للحالات المنتظرة حالياً" : "Across waiting cohort"}</div>
        </div>
      </div>

      <!-- Acuity Distribution -->
      <div class="ed-dist-card">
        <div class="ed-dist-header">
          <span>${ar ? "توزيع الحالات ومتوسط الانتظار حسب مستوى الخطورة (ESI)" : "Acuity Distribution & Avg Wait by ESI Level"}</span>
          <span>${ar ? "مؤشر الازدحام الحي" : "Live Crowding Mix"}</span>
        </div>
        <div class="ed-stacked-bar">
          ${dist
            .map((d) =>
              d.count > 0
                ? `<div class="${ESI_META[d.lvl].colorClass}" style="width:${d.pct}%;" title="ESI-${d.lvl}: ${d.count}"></div>`
                : ""
            )
            .join("")}
        </div>
        <div class="ed-dist-pills">
          ${dist
            .map(
              (d) => `
            <div class="ed-dist-pill">
              <div class="ed-dist-pill-top">
                <span class="ed-dot ${ESI_META[d.lvl].colorClass}"></span>
                <span>ESI-${d.lvl}</span>
              </div>
              <div style="font-size:1.2rem;font-weight:800;margin:2px 0;">${d.count}</div>
              <div style="font-size:0.74rem;color:var(--muted);">${d.avgWait}m ${ar ? "انتظار" : "wait"}</div>
            </div>`
            )
            .join("")}
        </div>
      </div>

      <!-- Smart Priority Queue -->
      <div class="ed-queue-card">
        <div class="ed-queue-toolbar">
          <div>
            <strong style="font-size:1rem;">${ar ? "طابور الأولويات الذكي (Smart Priority Queue)" : "Smart Clinical Priority Queue"}</strong>
            <div style="font-size:0.78rem;color:var(--muted);">
              ${
                ar
                  ? "مرتب تلقائياً حسب درجة الخطورة (1 ← 5) ثم الأقدم في الانتظار · اضغط على أي مريض لعرض التفسير الطبي والقرارات"
                  : "Ranked by ESI Acuity (1 → 5), then longest waiting time · Click any row for XAI rationale & actions"
              }
            </div>
          </div>
          <div class="ed-filter-tabs">
            <button type="button" class="ed-tab-btn ${activeFilter === "ACTIVE" ? "active" : ""}" data-filter="ACTIVE">
              ${ar ? "الطابور النشط" : "Active Queue"}
            </button>
            <button type="button" class="ed-tab-btn ${activeFilter === "CRITICAL" ? "active" : ""}" data-filter="CRITICAL">
              ${ar ? "الحرجة فقط (ESI 1–2)" : "Critical (ESI 1–2)"}
            </button>
            <button type="button" class="ed-tab-btn ${activeFilter === "COMPLETED" ? "active" : ""}" data-filter="COMPLETED">
              ${ar ? "المنتهية (خروج / دخول)" : "Discharged / Admitted"}
            </button>
          </div>
        </div>

        <div class="ed-table-wrap">
          <table class="ed-table">
            <thead>
              <tr>
                <th>${ar ? "الخطورة / ESI" : "Acuity / ESI"}</th>
                <th>${ar ? "المريض والبيانات" : "Patient"}</th>
                <th>${ar ? "الشكوى الرئيسية" : "Chief Complaint"}</th>
                <th>${ar ? "العلامات الحيوية" : "Key Vitals"}</th>
                <th>${ar ? "مدة الانتظار / SLA" : "Wait / SLA"}</th>
                <th>${ar ? "حالة المسار" : "Status"}</th>
              </tr>
            </thead>
            <tbody>
              ${
                queueList.length === 0
                  ? `<tr><td colspan="6" style="text-align:center;padding:28px;color:var(--muted);">${
                      ar ? "لا توجد حالات في هذا العرض حالياً." : "No patients in this queue filter."
                    }</td></tr>`
                  : queueList
                      .map((pt) => {
                        const meta = ESI_META[pt.currentEsiLevel] || ESI_META[3];
                        const elapsedMs = now - new Date(pt.arrivedAt).getTime();
                        const breached = pt.status === "WAITING" && elapsedMs / 60000 > meta.slaMinutes;
                        const rowCls =
                          pt.currentEsiLevel === 1
                            ? "ed-row ed-row-esi1"
                            : pt.currentEsiLevel === 2
                            ? "ed-row ed-row-esi2"
                            : "ed-row";

                        const tagLabels = (pt.complaintTags || [])
                          .map((tid) => {
                            const found = TRIAGE_COMPLAINT_TAGS.find((x) => x.id === tid);
                            return found ? (ar ? found.ar : found.en) : tid;
                          })
                          .slice(0, 3);

                        return `
                        <tr class="${rowCls}" data-pt-id="${esc(pt.id)}">
                          <td>
                            <span class="ed-esi-badge ${meta.colorClass}">ESI-${pt.currentEsiLevel}</span>
                            <div style="font-size:0.74rem;color:var(--muted);margin-top:3px;">
                              ${ar ? `خطورة ${pt.riskScore}%` : `Risk ${pt.riskScore}%`}
                            </div>
                            ${
                              pt.isOverridden
                                ? `<span class="ed-override-tag">${ar ? "تعديل طبيب" : "MD Override"}</span>`
                                : ""
                            }
                          </td>
                          <td>
                            <strong>${esc(pt.fullName)}</strong>
                            <div style="font-size:0.76rem;color:var(--muted);margin-top:2px;">
                              ${esc(pt.mrn)} · ${pt.age}y · ${esc(pt.arrivalMode)}
                            </div>
                          </td>
                          <td style="max-width:260px;">
                            <div style="font-weight:600;">${esc(pt.chiefComplaint)}</div>
                            <div>${tagLabels.map((t) => `<span class="ed-tag-chip">${esc(t)}</span>`).join("")}</div>
                          </td>
                          <td>
                            <div class="ed-vitals-mini">
                              <span class="${pt.heartRate > 120 || pt.heartRate < 50 ? "ed-vital-danger" : ""}">HR: ${pt.heartRate}</span>
                              <span class="${pt.systolicBp < 90 || pt.systolicBp >= 180 ? "ed-vital-danger" : ""}">BP: ${pt.systolicBp}/${pt.diastolicBp}</span>
                              <span class="${pt.spo2 < 92 ? "ed-vital-danger" : ""}">SpO2: ${pt.spo2}%</span>
                              <span>T: ${Number(pt.temperature).toFixed(1)}°C</span>
                            </div>
                            <div style="font-size:0.73rem;margin-top:3px;">
                              <b>AVPU:</b> ${esc(pt.avpu)} · <b>Pain:</b> ${pt.painScale}/10
                            </div>
                          </td>
                          <td>
                            <div style="font-family:monospace;font-weight:800;" data-arrived-at="${esc(pt.arrivedAt)}">
                              ${formatWait(elapsedMs)}
                            </div>
                            ${
                              breached
                                ? `<span class="ed-sla-breach">⚠ ${ar ? `تجاوز الحد (>${meta.slaMinutes}د)` : `SLA Breach (>${meta.slaMinutes}m)`}</span>`
                                : `<div style="font-size:0.72rem;color:var(--muted);">${ar ? `الهدف ≤ ${meta.slaMinutes}د` : `Target ≤ ${meta.slaMinutes}m`}</div>`
                            }
                          </td>
                          <td>
                            <span class="ed-status-pill">${esc(statusLabels[pt.status] || pt.status)}</span>
                            ${
                              pt.assignedBay
                                ? `<div style="font-size:0.76rem;font-weight:700;color:var(--blue-text);margin-top:3px;">🛏 ${esc(pt.assignedBay)}</div>`
                                : ""
                            }
                          </td>
                        </tr>`;
                      })
                      .join("")
              }
            </tbody>
          </table>
        </div>
      </div>
    `;

    appEl.replaceChildren(wrap);
    window.scrollTo(0, 0);

    // Event bindings
    wrap.querySelector("#ed-open-intake").onclick = openIntakeModal;
    wrap.querySelector("#ed-sim-random").onclick = () => simulateIncomingCase();
    wrap.querySelector("#ed-reset-demo").onclick = () => {
      const fresh = buildSeedPatients();
      savePatients(fresh);
      window.showSmartTriage();
      showToast(ar ? "تمت إعادة ضبط الحالات التجريبية بنجاح" : "Demo clinical cases reset");
    };

    wrap.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.onclick = () => {
        activeFilter = btn.getAttribute("data-filter");
        window.showSmartTriage();
      };
    });

    wrap.querySelectorAll("[data-pt-id]").forEach((row) => {
      row.onclick = () => {
        selectedPatientId = row.getAttribute("data-pt-id");
        openPatientDetailModal(selectedPatientId);
      };
    });

    if (!liveTimerId) {
      liveTimerId = setInterval(updateLiveClocks, 1000);
    }
  };
})();