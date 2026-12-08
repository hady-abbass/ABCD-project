// training-mode.js: Interactive ABCDE Step-by-Step Training Mode & Triage Assessment
// Enforces strict A -> B -> C -> D -> E order with immediate protocol alerts,
// final triage decision, and detailed strengths/mistakes performance summary.

(function () {
  const TRAINING_SCENARIOS = [
    {
      id: "bike_fall",
      difficultyAr: "متوسط · حوادث",
      difficultyEn: "Intermediate · Trauma",
      titleAr: "سقوط شاب من دراجة",
      titleEn: "Young Cyclist Fall",
      storyAr:
        "شاب يبلغ من العمر 22 عاماً سقط بقوة من دراجته على الأسفلت. تلاحظ أنه شاحب الوجه، يتعرق، ويتنفس بسرعة، ويحاول النهوض.",
      storyEn:
        "A 22-year-old man fell hard off his bicycle onto asphalt. He appears pale, sweaty, breathing rapidly, and trying to get up.",
      steps: [
        {
          letter: "A",
          nameAr: "الخطوة A — مجرى الهواء (Airway)",
          nameEn: "Step A — Airway",
          questionAr: "ما هو أول إجراء ستتخذه فور الاقتراب من المصاب؟",
          questionEn: "What is the very first action you will take upon approaching?",
          options: [
            {
              id: "a_pulse",
              textAr: "قياس النبض من الرسغ أولاً",
              textEn: "Check radial pulse at the wrist first",
              correct: false,
              errorAr: "خطأ! حسب بروتوكول ABCDE يجب تأمين مجرى الهواء أولاً قبل فحص الدورة الدموية (C).",
              errorEn: "Wrong! According to ABCDE protocol, you must secure the Airway (A) first before Circulation (C)."
            },
            {
              id: "a_airway",
              textAr: "تثبيت الرأس والرقبة وفحص مجرى الهواء والتحدث معه",
              textEn: "Stabilize head/neck, check airway patency, and speak to him",
              correct: true,
              strengthAr: "تأمين مجرى الهواء أولاً مع حماية الرقبة بعد حادث سقوط (الخطوة A)."
            },
            {
              id: "a_blanket",
              textAr: "تغطيته ببطانية لتدفئته فوراً",
              textEn: "Cover him with a blanket to warm him immediately",
              correct: false,
              errorAr: "خطأ! حسب بروتوكول ABCDE التدفئة تأتي في الخطوة الأخيرة (E)، ويجب تأمين مجرى الهواء (A) أولاً.",
              errorEn: "Wrong! In ABCDE, warming belongs to Exposure (E). You must secure the Airway (A) first."
            }
          ]
        },
        {
          letter: "B",
          nameAr: "الخطوة B — التنفس (Breathing)",
          nameEn: "Step B — Breathing",
          questionAr: "مجرى الهواء مفتوح والمصاب يتكلم بصعوبة. كيف تقيّم التنفس الآن؟",
          questionEn: "The airway is clear and he speaks in short phrases. How do you assess Breathing?",
          options: [
            {
              id: "b_look",
              textAr: "مراقبة حركة الصدر وسماع صوت التنفس وعدّ مراته لمدة 10 ثوانٍ",
              textEn: "Look, listen, and feel for chest rise and breathing rate for 10 seconds",
              correct: true,
              strengthAr: "تقييم التنفس بدقة (انظر واسمع واشعر) لاكتشاف سرعة التنفس (الخطوة B)."
            },
            {
              id: "b_water",
              textAr: "إعطاؤه كوب ماء ليهدأ تنفسه",
              textEn: "Give him water to calm his breathing",
              correct: false,
              errorAr: "خطأ! ممنوع إعطاء سوائل بالفم لمصاب حادث قبل استبعاد النزيف الداخلي والحاجة للجراحة.",
              errorEn: "Wrong! Never give oral fluids to a trauma patient due to aspiration and surgical risks."
            },
            {
              id: "b_walk",
              textAr: "مساعدته على الوقوف والمشي لفتح صدره",
              textEn: "Help him stand up and walk to open his chest",
              correct: false,
              errorAr: "خطأ! تحريك مصاب حادث قبل فحص التنفس والدورة الدموية قد يسبب صدمة أو إصابة عمود فقري.",
              errorEn: "Wrong! Moving a trauma victim before completing B and C assessment can worsen shock or spinal injury."
            }
          ]
        },
        {
          letter: "C",
          nameAr: "الخطوة C — الدورة الدموية (Circulation)",
          nameEn: "Step C — Circulation",
          questionAr: "التنفس سريع (26/دقيقة) ووجهه شاحب ومتعرق. ما الإجراء الصحيح في الخطوة C؟",
          questionEn: "Breathing is fast (26/min) with pale sweaty skin. What is the right action in Step C?",
          options: [
            {
              id: "c_circ",
              textAr: "فحص النبض والبحث عن أي نزيف خارجي لإيقافه بالضغط المباشر",
              textEn: "Check pulse and search for external bleeding to apply direct pressure",
              correct: true,
              strengthAr: "ربط شحوب الوجه والتعرق باحتمال الصدمة وفحص النبض والنزيف (الخطوة C)."
            },
            {
              id: "c_pupils",
              textAr: "فحص حدقة العين وتقييم مستوى الوعي فقط",
              textEn: "Check pupils and neurological response only",
              correct: false,
              errorAr: "خطأ! فحص الأعصاب هو الخطوة D؛ يجب فحص النبض والسيطرة على النزيف (C) قبل الانتقال لـ D.",
              errorEn: "Wrong! Neurological check is Step D; assess pulse and bleeding (C) before moving to D."
            }
          ]
        },
        {
          letter: "D",
          nameAr: "الخطوة D — الوعي والأعصاب (Disability)",
          nameEn: "Step D — Disability",
          questionAr: "النبض سريع (124/دقيقة) ولا يوجد نزيف خارجي واضح. كيف تقيّم الحالة العصبية؟",
          questionEn: "Pulse is rapid (124 bpm) with no obvious external bleeding. How do you assess Disability?",
          options: [
            {
              id: "d_avpu",
              textAr: "تقييم درجة الوعي بمقياس AVPU وفحص حركة الأطراف والإحساس",
              textEn: "Assess consciousness using AVPU scale and check limb movement/sensation",
              correct: true,
              strengthAr: "تطبيق مقياس AVPU وفحص الأطراف لاستبعاد إصابة الرأس أو العمود الفقري (الخطوة D)."
            },
            {
              id: "d_ignore",
              textAr: "تجاهل فحص الوعي طالما أنه يتنفس",
              textEn: "Skip consciousness check since he is breathing",
              correct: false,
              errorAr: "خطأ! تدهور الوعي بعد السقوط علامة خطيرة على نزيف داخلي أو ارتجاج بالمخ.",
              errorEn: "Wrong! Altered consciousness after a fall is a critical sign of internal bleeding or head injury."
            }
          ]
        },
        {
          letter: "E",
          nameAr: "الخطوة E — الفحص الشامل والبيئة (Exposure)",
          nameEn: "Step E — Exposure & Environment",
          questionAr: "المصاب مستجيب للصوت (V) ويشكو من ألم شديد بالبطن. ما الخطوة الأخيرة E؟",
          questionEn: "He responds to Voice (V) and complains of severe abdominal pain. What is Step E?",
          options: [
            {
              id: "e_expose",
              textAr: "فحص البطن والظهر للبحث عن كدمات أو إصابات خفية ثم تغطيته لمنع فقدان الحرارة",
              textEn: "Inspect abdomen/back for hidden trauma, then cover him to prevent hypothermia",
              correct: true,
              strengthAr: "الكشف عن الإصابات الخفية بالبطن مع الحفاظ على حرارة الجسم لمنع الصدمة (الخطوة E)."
            },
            {
              id: "e_leave",
              textAr: "تركه مكشوفاً في الهواء البارد حتى وصول الإسعاف",
              textEn: "Leave him uncovered in cool air until EMS arrives",
              correct: false,
              errorAr: "خطأ! انخفاض حرارة الجسم (Hypothermia) يضاعف خطورة الصدمة النزيفية؛ يجب تغطيته بعد الفحص.",
              errorEn: "Wrong! Hypothermia worsens hemorrhagic shock; always cover the patient after inspection."
            }
          ]
        }
      ],
      triageQuestionAr: "قرار الفرز النهائي: بناءً على تقييمك (شحوب، نبض 124، ألم بطن بعد سقوط)، ما قرارك؟",
      triageQuestionEn: "Final Triage Decision: Based on your assessment (pale, HR 124, abdominal pain post-fall), what is your decision?",
      triageOptions: [
        {
          id: "tr_immediate",
          textAr: "إسعاف فوري ونقل عاجل للمستشفى (اشتباه صدمة ونزيف داخلي)",
          textEn: "Immediate Emergency / EMS Transport (Suspected shock & internal bleeding)",
          correct: true,
          strengthAr: "اتخاذ قرار الفرز الصحيح (إسعاف فوري) لاشتباه الصدمة والنزيف الداخلي."
        },
        {
          id: "tr_minor",
          textAr: "رعاية أولية فقط في المكان والعودة للمنزل",
          textEn: "Basic first aid only on scene and send home",
          correct: false,
          errorAr: "خطأ في قرار الفرز! شحوب الوجه وتسارع النبض والتنفس بعد سقوط عنيف تعني صدمة داخلية تهدد الحياة وتستدعي إسعافاً فورياً.",
          errorEn: "Wrong triage decision! Pallor, tachycardia, and tachypnea after a hard fall indicate life-threatening internal shock requiring immediate EMS."
        }
      ]
    },
    {
      id: "choking_cafe",
      difficultyAr: "أساسي · مجرى الهواء",
      difficultyEn: "Essential · Airway",
      titleAr: "اختناق مفاجئ أثناء الأكل",
      titleEn: "Sudden Choking While Eating",
      storyAr:
        "شخص في مطعم يمسك رقبته بكلتا يديه فجأة، وجهه يحمرّ، ولا يصدر أي صوت أو سعال.",
      storyEn:
        "A person in a restaurant suddenly clutches their throat with both hands, face turning red, unable to speak or cough.",
      steps: [
        {
          letter: "A",
          nameAr: "الخطوة A — مجرى الهواء (Airway)",
          nameEn: "Step A — Airway",
          questionAr: "مجرى الهواء مسدود بالكامل. ما هو التصرف الفوري؟",
          questionEn: "The airway is completely obstructed. What is your immediate action?",
          options: [
            {
              id: "a_heimlich",
              textAr: "توجيه 5 ضربات ظهرية بين لوحي الكتف ثم 5 ضغطات بطنية (هيمليك) لفتح مجرى الهواء",
              textEn: "Deliver 5 sharp back blows followed by 5 abdominal thrusts (Heimlich) to clear Airway",
              correct: true,
              strengthAr: "التدخل الفوري لفتح مجرى الهواء المسدود بالضربات الظهرية ومناورة هيمليك (الخطوة A)."
            },
            {
              id: "a_pulse_choke",
              textAr: "الجلوس لقياس ضغط الدم والنبض أولاً",
              textEn: "Sit them down to measure blood pressure and pulse first",
              correct: false,
              errorAr: "خطأ! حسب بروتوكول ABCDE يجب فتح مجرى الهواء (A) فوراً؛ انسداد الهواء يقتل خلال دقائق.",
              errorEn: "Wrong! Per ABCDE protocol, Airway (A) always comes first; complete obstruction is fatal within minutes."
            }
          ]
        },
        {
          letter: "B",
          nameAr: "الخطوة B — التنفس (Breathing)",
          nameEn: "Step B — Breathing",
          questionAr: "خرجت قطعة الطعام وبدأ المصاب يسعل. ماذا تفعل في الخطوة B؟",
          questionEn: "The food piece came out and the person starts coughing. What do you do in Step B?",
          options: [
            {
              id: "b_check_breath",
              textAr: "تشجيعه على السعال ومراقبة انتظام التنفس وصوت الهواء لمدة 10 ثوانٍ",
              textEn: "Encourage coughing and check breathing rhythm and chest rise for 10 seconds",
              correct: true,
              strengthAr: "التأكد من عودة التنفس الطبيعي بعد إزالة الجسم الغريب (الخطوة B)."
            },
            {
              id: "b_leave_now",
              textAr: "المغادرة فوراً دون فحص التنفس أو الدورة الدموية",
              textEn: "Leave immediately without checking breathing or circulation",
              correct: false,
              errorAr: "خطأ! يجب إكمال تقييم B و C و D للتأكد من عدم وجود نقص أكسجين أو تورم بالحلق.",
              errorEn: "Wrong! Always complete B, C, and D checks to rule out hypoxia or airway swelling."
            }
          ]
        },
        {
          letter: "C",
          nameAr: "الخطوة C — الدورة الدموية (Circulation)",
          nameEn: "Step C — Circulation",
          questionAr: "التنفس عاد تدريجياً. كيف تفحص الدورة الدموية (C)؟",
          questionEn: "Breathing is returning. How do you check Circulation (C)?",
          options: [
            {
              id: "c_pulse_color",
              textAr: "فحص لون الشفاه والجلد وقياس النبض للتأكد من تحسن الأكسجين",
              textEn: "Check lip/skin color and radial pulse to confirm oxygenation recovery",
              correct: true,
              strengthAr: "متابعة لون الجلد والنبض للتأكد من استقرار الدورة الدموية (الخطوة C)."
            },
            {
              id: "c_skip",
              textAr: "إعطاؤه طعاماً صلباً فوراً للتجربة",
              textEn: "Give solid food immediately to test swallowing",
              correct: false,
              errorAr: "خطأ! لا تعطِ أي طعام أو شراب بعد الاختناق مباشرة.",
              errorEn: "Wrong! Do not give food or drink right after a choking episode."
            }
          ]
        },
        {
          letter: "D",
          nameAr: "الخطوة D — الوعي (Disability)",
          nameEn: "Step D — Disability",
          questionAr: "كيف تتأكد من سلامة الوعي والأعصاب بعد نقص الأكسجين المؤقت؟",
          questionEn: "How do you confirm neurological recovery after brief hypoxia?",
          options: [
            {
              id: "d_alert",
              textAr: "التأكد أنه واعٍ تماماً (Alert) ويتحدث بجمل واضحة دون دوخة",
              textEn: "Confirm he is fully Alert and speaking clearly without confusion",
              correct: true,
              strengthAr: "التحقق من استعادة الوعي الكامل (Alert) بعد الاختناق (الخطوة D)."
            },
            {
              id: "d_sleep",
              textAr: "تركه ينام بمفرده في غرفة مغلقة",
              textEn: "Let him sleep alone in a closed room",
              correct: false,
              errorAr: "خطأ! يجب مراقبة الوعي والتنفس باستمرار تحسباً لتورم مجرى الهواء.",
              errorEn: "Wrong! Continuous monitoring is needed in case delayed airway swelling occurs."
            }
          ]
        },
        {
          letter: "E",
          nameAr: "الخطوة E — الفحص الشامل (Exposure)",
          nameEn: "Step E — Exposure",
          questionAr: "تمت مناورة هيمليك بضغطات بطنية قوية. ما الفحص المطلوب في الخطوة E؟",
          questionEn: "Forceful abdominal thrusts were performed. What check is needed in Step E?",
          options: [
            {
              id: "e_abd",
              textAr: "سؤاله عن أي ألم بالبطن أو الصدر وتهدئته في وضع مريح",
              textEn: "Check for any abdominal/rib pain from thrusts and keep him comfortable",
              correct: true,
              strengthAr: "فحص البطن بعد مناورة هيمليك لاستبعاد أي مضاعفات داخلية (الخطوة E)."
            },
            {
              id: "e_none",
              textAr: "لا داعي لأي فحص أو متابعة طبية",
              textEn: "No further check or medical follow-up needed",
              correct: false,
              errorAr: "خطأ! أي شخص تلقى ضغطات بطنية (هيمليك) يحتاج فحصاً طبياً للتأكد من سلامة الأعضاء الداخلية.",
              errorEn: "Wrong! Anyone who receives abdominal thrusts should be medically evaluated for internal injury."
            }
          ]
        }
      ],
      triageQuestionAr: "قرار الفرز النهائي: المصاب استعاد تنفسه ووعيه بعد تلقيه ضغطات بطنية قوية. ما القرار الأنسب؟",
      triageQuestionEn: "Final Triage Decision: Breathing and alertness recovered after forceful abdominal thrusts. Best decision?",
      triageOptions: [
        {
          id: "tr_urgent_eval",
          textAr: "تقييم طبي عاجل بالمستشفى للاطمئنان على البطن ومجرى الهواء بعد مناورة هيمليك",
          textEn: "Urgent hospital medical evaluation after Heimlich abdominal thrusts",
          correct: true,
          strengthAr: "التوصية بالفحص الطبي بعد مناورة هيمليك وفق المعايير الإسعافية."
        },
        {
          id: "tr_nothing",
          textAr: "لا يحتاج لأي كشف طبي نهائياً",
          textEn: "No medical check needed at all",
          correct: false,
          errorAr: "خطأ! البروتوكول الإسعافي يوجب فحص المريض طبياً بعد تطبيق الضغطات البطنية.",
          errorEn: "Wrong! First-aid guidelines require medical evaluation after abdominal thrusts."
        }
      ]
    }
  ];

  let state = {
    scenarioIdx: 0,
    stepIdx: 0, // 0..4 for ABCDE, 5 for Triage Decision, 6 for Summary Report
    bannerError: "",
    strengths: [],
    mistakes: [],
    stepHadError: false
  };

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

  function injectTrainingStyles() {
    if (document.getElementById("ed-training-styles")) return;
    const style = document.createElement("style");
    style.id = "ed-training-styles";
    style.textContent = `
      .tr-wrap { max-width: 900px; margin: 0 auto; }
      .tr-header {
        padding: 18px 20px; border-radius: 16px; background: var(--surface);
        border: 1px solid var(--line); margin-bottom: 16px;
        display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px;
      }
      .tr-title { margin: 0; font-size: 1.4rem; color: var(--blue-text); }
      .tr-sub { margin: 4px 0 0; font-size: 0.88rem; color: var(--muted); }
      .tr-scen-tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }
      .tr-scen-btn {
        padding: 8px 14px; border-radius: 10px; border: 1.5px solid var(--line);
        background: var(--surface); color: var(--text); font: inherit;
        font-size: 0.86rem; font-weight: 700; cursor: pointer;
      }
      .tr-scen-btn.active { background: var(--blue); color: #ffffff; border-color: var(--blue); }

      .tr-story-card {
        padding: 16px 18px; border-radius: 14px; background: var(--soft);
        border-inline-start: 5px solid var(--blue); margin-bottom: 16px;
      }
      .tr-story-badge {
        display: inline-block; font-size: 0.76rem; font-weight: 800;
        padding: 2px 9px; border-radius: 999px; background: var(--surface);
        color: var(--blue-text); border: 1px solid var(--line); margin-bottom: 6px;
      }
      .tr-story-text { margin: 0; font-size: 1.02rem; font-weight: 600; line-height: 1.65; }

      .tr-stepper {
        display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px; margin-bottom: 16px;
      }
      @media (max-width: 600px) { .tr-stepper { grid-template-columns: repeat(3, 1fr); } }
      .tr-step-pill {
        padding: 8px 6px; border-radius: 10px; text-align: center; font-size: 0.8rem;
        font-weight: 800; border: 1px solid var(--line); background: var(--surface); color: var(--muted);
      }
      .tr-step-pill.done { background: var(--ok-bg); color: #16a34a; border-color: rgba(22, 163, 74, 0.4); }
      .tr-step-pill.current { background: var(--blue); color: #ffffff; border-color: var(--blue); }

      .tr-question-card {
        padding: 20px; border-radius: 16px; background: var(--surface);
        border: 1.5px solid var(--line);
      }
      .tr-step-heading { margin: 0 0 6px; font-size: 1.15rem; color: var(--blue-text); }
      .tr-question-text { margin: 0 0 14px; font-size: 1rem; font-weight: 700; }

      .tr-alert-box {
        padding: 12px 14px; border-radius: 11px; margin-bottom: 14px;
        background: var(--bad-bg); color: var(--danger);
        border: 1.5px solid var(--danger); font-weight: 700; font-size: 0.92rem;
      }

      .tr-options { display: flex; flex-direction: column; gap: 10px; }
      .tr-opt-btn {
        width: 100%; text-align: start; padding: 13px 16px; border-radius: 12px;
        border: 1.5px solid var(--option-border); background: var(--bg); color: var(--text);
        font: inherit; font-size: 0.94rem; font-weight: 600; cursor: pointer;
        transition: border-color 0.15s ease, background-color 0.15s ease;
      }
      .tr-opt-btn:hover { border-color: var(--blue); background: var(--soft); }

      .tr-report-grid {
        display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
        gap: 14px; margin-top: 16px;
      }
      .tr-report-box {
        padding: 16px; border-radius: 14px; border: 1px solid var(--line); background: var(--bg);
      }
      .tr-report-box.good { border-top: 4px solid #16a34a; }
      .tr-report-box.bad { border-top: 4px solid var(--danger); }
      .tr-score-banner {
        padding: 16px 18px; border-radius: 14px; background: var(--soft);
        border: 1.5px solid var(--blue-text); display: flex; flex-wrap: wrap;
        justify-content: space-between; align-items: center; gap: 12px;
      }
    `;
    document.head.appendChild(style);
  }

  function resetScenario(idx) {
    state = {
      scenarioIdx: idx,
      stepIdx: 0,
      bannerError: "",
      strengths: [],
      mistakes: [],
      stepHadError: false
    };
  }

  window.showTrainingMode = function () {
    injectTrainingStyles();
    const appEl = document.getElementById("app");
    if (!appEl) return;

    const ar = lang() === "ar";
    const sc = TRAINING_SCENARIOS[state.scenarioIdx] || TRAINING_SCENARIOS[0];
    const totalSteps = sc.steps.length; // 5 (A..E)

    const wrap = document.createElement("div");
    wrap.className = "tr-wrap";

    // Header + Scenario Switcher
    const headerHtml = `
      <div class="tr-header">
        <div>
          <h1 class="tr-title">${ar ? "وضع التدريب التفاعلي (ABCDE Interactive Scenarios)" : "Interactive ABCDE Training Mode"}</h1>
          <p class="tr-sub">${
            ar
              ? "تدرّب على ترتيب الأولويات خطوة بخطوة (A → B → C → D → E) واتخاذ قرار الفرز النهائي"
              : "Practice strict A → B → C → D → E prioritization and final triage decision-making"
          }</p>
        </div>
        <button type="button" class="btn btn-outline" id="tr-restart-btn" style="margin:0;min-height:38px;padding:6px 14px;">
          ↻ ${ar ? "إعادة السيناريو" : "Restart Scenario"}
        </button>
      </div>
      <div class="tr-scen-tabs">
        ${TRAINING_SCENARIOS.map(
          (item, i) => `
          <button type="button" class="tr-scen-btn ${i === state.scenarioIdx ? "active" : ""}" data-sc-idx="${i}">
            ${ar ? `${i + 1}. ${item.titleAr}` : `${i + 1}. ${item.titleEn}`}
          </button>`
        ).join("")}
      </div>
      <div class="tr-story-card">
        <span class="tr-story-badge">${ar ? sc.difficultyAr : sc.difficultyEn}</span>
        <p class="tr-story-text">🩺 ${esc(ar ? sc.storyAr : sc.storyEn)}</p>
      </div>
    `;

    // Progress Stepper (A, B, C, D, E, Triage)
    const pillLabels = ["A", "B", "C", "D", "E", ar ? "الفرز" : "Triage"];
    const stepperHtml = `
      <div class="tr-stepper">
        ${pillLabels
          .map((lbl, idx) => {
            const cls =
              idx < state.stepIdx
                ? "tr-step-pill done"
                : idx === state.stepIdx
                ? "tr-step-pill current"
                : "tr-step-pill";
            const prefix = idx < state.stepIdx ? "✓ " : "";
            return `<div class="${cls}">${prefix}${esc(lbl)}</div>`;
          })
          .join("")}
      </div>
    `;

    let bodyHtml = "";

    if (state.stepIdx < totalSteps) {
      // Steps A..E
      const cur = sc.steps[state.stepIdx];
      bodyHtml = `
        <div class="tr-question-card">
          <h2 class="tr-step-heading">${esc(ar ? cur.nameAr : cur.nameEn)}</h2>
          <p class="tr-question-text">${esc(ar ? cur.questionAr : cur.questionEn)}</p>
          ${state.bannerError ? `<div class="tr-alert-box">⚠️ ${esc(state.bannerError)}</div>` : ""}
          <div class="tr-options">
            ${cur.options
              .map(
                (opt, oIdx) => `
              <button type="button" class="tr-opt-btn" data-opt-idx="${oIdx}">
                ${esc(ar ? opt.textAr : opt.textEn)}
              </button>`
              )
              .join("")}
          </div>
        </div>
      `;
    } else if (state.stepIdx === totalSteps) {
      // Final Triage Decision
      bodyHtml = `
        <div class="tr-question-card">
          <h2 class="tr-step-heading">${ar ? "المرحلة النهائية — قرار الفرز (Final Triage Decision)" : "Final Stage — Triage Decision"}</h2>
          <p class="tr-question-text">${esc(ar ? sc.triageQuestionAr : sc.triageQuestionEn)}</p>
          ${state.bannerError ? `<div class="tr-alert-box">⚠️ ${esc(state.bannerError)}</div>` : ""}
          <div class="tr-options">
            ${sc.triageOptions
              .map(
                (opt, oIdx) => `
              <button type="button" class="tr-opt-btn" data-triage-idx="${oIdx}">
                ${esc(ar ? opt.textAr : opt.textEn)}
              </button>`
              )
              .join("")}
          </div>
        </div>
      `;
    } else {
      // Performance Summary
      const totalChecks = totalSteps + 1;
      const firstTryCorrect = Math.max(0, totalChecks - state.mistakes.length);
      const pct = Math.round((firstTryCorrect / totalChecks) * 100);

      bodyHtml = `
        <div class="tr-question-card">
          <div class="tr-score-banner">
            <div>
              <h2 style="margin:0;font-size:1.2rem;color:var(--blue-text);">
                ${ar ? "ملخص الأداء والتقييم التدريبي" : "Training Performance Summary"}
              </h2>
              <p style="margin:4px 0 0;font-size:0.86rem;color:var(--muted);">
                ${
                  ar
                    ? `أجبت على ${firstTryCorrect} من ${totalChecks} مراحل من المحاولة الأولى بدون أخطاء ترتيب.`
                    : `Completed ${firstTryCorrect} of ${totalChecks} stages on the first attempt without protocol errors.`
                }
              </p>
            </div>
            <div style="font-size:1.8rem;font-weight:800;color:var(--blue-text);">${pct}%</div>
          </div>

          <div class="tr-report-grid">
            <div class="tr-report-box good">
              <strong style="color:#16a34a;font-size:0.98rem;">
                ✅ ${ar ? `نقاط القوة (${state.strengths.length})` : `Strengths (${state.strengths.length})`}
              </strong>
              ${
                state.strengths.length
                  ? `<ul style="margin:10px 0 0;padding-inline-start:20px;line-height:1.65;font-size:0.88rem;">
                      ${state.strengths.map((s) => `<li>${esc(s)}</li>`).join("")}
                    </ul>`
                  : `<p class="muted" style="font-size:0.85rem;margin-top:8px;">${
                      ar ? "حاول إكمال الخطوات من المحاولة الأولى لتسجيل نقاط قوة." : "Try answering on the first attempt to build strengths."
                    }</p>`
              }
            </div>

            <div class="tr-report-box bad">
              <strong style="color:var(--danger);font-size:0.98rem;">
                ⚠️ ${ar ? `الأخطاء التي وقعت فيها (${state.mistakes.length})` : `Mistakes Made (${state.mistakes.length})`}
              </strong>
              ${
                state.mistakes.length
                  ? `<ul style="margin:10px 0 0;padding-inline-start:20px;line-height:1.65;font-size:0.88rem;">
                      ${state.mistakes.map((m) => `<li>${esc(m)}</li>`).join("")}
                    </ul>`
                  : `<p style="color:#16a34a;font-weight:700;font-size:0.88rem;margin-top:8px;">${
                      ar ? "ممتاز! لم تقع في أي خطأ ترتيب طوال السيناريو." : "Excellent! Zero protocol errors throughout the scenario."
                    }</p>`
              }
            </div>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:18px;">
            <button type="button" class="btn" id="tr-retry-same" style="margin:0;">
              ↻ ${ar ? "إعادة نفس السيناريو" : "Retry Same Scenario"}
            </button>
            <button type="button" class="btn btn-outline" id="tr-next-scen" style="margin:0;">
              ${ar ? "السيناريو التالي ←" : "Next Scenario →"}
            </button>
          </div>
        </div>
      `;
    }

    wrap.innerHTML = headerHtml + stepperHtml + bodyHtml;
    appEl.replaceChildren(wrap);
    window.scrollTo(0, 0);

    // Event handlers
    wrap.querySelector("#tr-restart-btn").onclick = () => {
      resetScenario(state.scenarioIdx);
      window.showTrainingMode();
    };

    wrap.querySelectorAll("[data-sc-idx]").forEach((btn) => {
      btn.onclick = () => {
        resetScenario(Number(btn.getAttribute("data-sc-idx")));
        window.showTrainingMode();
      };
    });

    wrap.querySelectorAll("[data-opt-idx]").forEach((btn) => {
      btn.onclick = () => {
        const cur = sc.steps[state.stepIdx];
        const chosen = cur.options[Number(btn.getAttribute("data-opt-idx"))];
        if (chosen.correct) {
          if (!state.stepHadError) {
            state.strengths.push(ar ? chosen.strengthAr : chosen.textEn);
          }
          state.bannerError = "";
          state.stepHadError = false;
          state.stepIdx += 1;
          window.showTrainingMode();
        } else {
          const msg = ar ? chosen.errorAr : chosen.errorEn;
          state.bannerError = msg;
          if (!state.mistakes.includes(msg)) state.mistakes.push(msg);
          state.stepHadError = true;
          window.showTrainingMode();
        }
      };
    });

    wrap.querySelectorAll("[data-triage-idx]").forEach((btn) => {
      btn.onclick = () => {
        const chosen = sc.triageOptions[Number(btn.getAttribute("data-triage-idx"))];
        if (chosen.correct) {
          if (!state.stepHadError) {
            state.strengths.push(ar ? chosen.strengthAr : chosen.textEn);
          }
          state.bannerError = "";
          state.stepHadError = false;
          state.stepIdx += 1;
          window.showTrainingMode();
        } else {
          const msg = ar ? chosen.errorAr : chosen.errorEn;
          state.bannerError = msg;
          if (!state.mistakes.includes(msg)) state.mistakes.push(msg);
          state.stepHadError = true;
          window.showTrainingMode();
        }
      };
    });

    const retryBtn = wrap.querySelector("#tr-retry-same");
    if (retryBtn) {
      retryBtn.onclick = () => {
        resetScenario(state.scenarioIdx);
        window.showTrainingMode();
      };
    }

    const nextBtn = wrap.querySelector("#tr-next-scen");
    if (nextBtn) {
      nextBtn.onclick = () => {
        resetScenario((state.scenarioIdx + 1) % TRAINING_SCENARIOS.length);
        window.showTrainingMode();
      };
    }
  };
})();