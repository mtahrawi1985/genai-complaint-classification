const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, AlignmentType, Table, TableRow, TableCell, WidthType, BorderStyle,
  ShadingType, ImageRun, LevelFormat, PageNumber, Footer, VerticalAlign, ExternalHyperlink, PageBreak,
} = require("docx");

const AR = "Arial", EN = "Times New Roman";
const F = { ascii: EN, hAnsi: EN, cs: AR, eastAsia: AR };
const W = 9360;

function runs(text, base = {}) {
  const out = []; const re = /(\*\*[^*]+\*\*)/g; let last = 0, m;
  const mk = (t, b) => new TextRun({ text: t, font: F, rightToLeft: true, bold: b, boldComplexScript: b,
    size: base.size || 24, sizeComplexScript: base.size || 24 });
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) out.push(mk(text.slice(last, m.index), base.bold));
    out.push(mk(m[0].slice(2, -2), true)); last = m.index + m[0].length;
  }
  if (last < text.length) out.push(mk(text.slice(last), base.bold));
  return out;
}
const P = (t) => new Paragraph({ bidirectional: true, alignment: AlignmentType.BOTH, spacing: { after: 120, line: 300 }, children: runs(t) });
const order = ["الأول","الثاني","الثالث","الرابع","الخامس","السادس","السابع","الثامن","التاسع","العاشر","الحادي عشر","الثاني عشر"];
let h1n = 0, h2n = 0;
const H1 = (t) => { h2n = 0; return new Paragraph({ bidirectional: true, keepNext: true, spacing: { before: 300, after: 140 },
  border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "7F7F7F", space: 2 } },
  children: runs(`${++h1n}. ${t}`, { size: 30, bold: true }) }); };
const H1u = (t) => new Paragraph({ bidirectional: true, keepNext: true, spacing: { before: 300, after: 140 },
  border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "7F7F7F", space: 2 } }, children: runs(t, { size: 30, bold: true }) });
const abjad = ["أ","ب","ج","د","هـ","و","ز"];
const H2 = (t) => new Paragraph({ bidirectional: true, keepNext: true, spacing: { before: 180, after: 80 },
  children: runs(`${abjad[h2n++]}. ${t}`, { size: 26, bold: true }) });
const BUL = (t) => new Paragraph({ bidirectional: true, alignment: AlignmentType.BOTH, numbering: { reference: "bul", level: 0 },
  spacing: { after: 80, line: 300 }, children: runs(t) });
const OBJ = (t) => new Paragraph({ bidirectional: true, alignment: AlignmentType.BOTH, numbering: { reference: "obj", level: 0 },
  spacing: { after: 80, line: 300 }, children: runs(t) });

const tnum = ["الأول","الثاني","الثالث","الرابع","الخامس"];
const CAP = (n, t) => new Paragraph({ bidirectional: true, alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 200, after: 80 },
  children: runs(`الجدول ${tnum[n - 1]}: ${t}`, { size: 22, bold: true }) });
const bd = { style: BorderStyle.SINGLE, size: 4, color: "000000" };
function TABLE(header, rows, widths) {
  const mk = (cells, head) => new TableRow({ cantSplit: true, children: cells.map((c, i) => new TableCell({
    borders: { top: bd, bottom: bd, left: bd, right: bd }, width: { size: widths[i], type: WidthType.DXA },
    shading: head ? { fill: "E6E6E6", type: ShadingType.CLEAR, color: "auto" } : undefined,
    margins: { top: 50, bottom: 50, left: 80, right: 80 }, verticalAlign: VerticalAlign.CENTER,
    children: [new Paragraph({ bidirectional: true, alignment: head ? AlignmentType.CENTER : AlignmentType.START,
      children: runs(String(c), { size: 19, bold: head }) })] })) });
  return new Table({ visuallyRightToLeft: true, width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA },
    columnWidths: widths, alignment: AlignmentType.CENTER, rows: [mk(header, true), ...rows.map(r => mk(r, false))] });
}
let fn = 0;
const FIG = (file, w, h, cap) => [
  new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 160 },
    children: [new ImageRun({ type: "png", data: fs.readFileSync(file), transformation: { width: Math.round(w * 96), height: Math.round(h * 96) },
      altText: { title: cap, description: cap, name: file } })] }),
  new Paragraph({ bidirectional: true, alignment: AlignmentType.CENTER, spacing: { before: 60, after: 200 }, children: runs(`الشكل ${++fn}: ${cap}`, { size: 20 }) }),
];
const gap = () => new Paragraph({ children: [], spacing: { after: 60 } });

const c = [];
// Title block
c.push(new Paragraph({ bidirectional: true, alignment: AlignmentType.CENTER, spacing: { after: 80 }, children: runs("ترجمة عربية لمقترح الجزء الأول – مساق الذكاء الاصطناعي التوليدي (Generative AI)", { size: 22 }) }));
c.push(new Paragraph({ bidirectional: true, alignment: AlignmentType.CENTER, spacing: { after: 80 }, children: runs("تصنيف شكاوى العملاء وتوليد الردود عليها باستخدام الذكاء الاصطناعي التوليدي", { size: 36, bold: true }) }));
c.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 }, children: [new TextRun({ text: "Generative AI-Based Customer Complaint Classification and Response Generation", font: F, size: 24, italics: true })] }));
c.push(new Paragraph({ bidirectional: true, alignment: AlignmentType.CENTER, spacing: { after: 300 }, children: runs("ملاحظة: هذه ترجمة للفهم والمراجعة؛ النسخة الإنجليزية هي النسخة الرسمية للتسليم. أُبقيت المصطلحات التقنية بالإنجليزية بين قوسين.", { size: 20 }) }));

c.push(H1u("الملخص (Abstract)"));
c.push(P("يتعيّن على المؤسسات التي تتعامل مع العملاء توجيه أعداد كبيرة من الشكاوى إلى الفريق المختص والرد عليها بسرعة ومن دون اختلاق تفاصيل غير موجودة في سياساتها. المصنِّفات الحالية (classifiers) تضع تصنيفاً للشكوى لكنها تترك كتابة الرد لموظف خدمة العملاء، في حين تجيب روبوتات المحادثة العامة بطلاقة لكنها قد تهلوس (hallucinate). نقترح مساراً من مرحلتين (two-stage pipeline) يعتمد على نموذج لغوي صغير مفتوح الأوزان (open-weight small language model)، هو Qwen2.5-3B-Instruct بعد ضبطه بتقنية QLoRA، يصنّف الشكوى ضمن واحدة من 27 نية (intents) و11 فئة (categories)، ثم يولّد رداً مستنداً (grounded) إلى بطاقات سياسات خاصة بكل نية وإلى حالات مشابهة جرى حلها سابقاً ويتم استرجاعها. مجموعة البيانات الرئيسية هي Bitext Customer Support العامة (26,872 زوجاً من الطلب والرد)، وتُستخدم Banking77 لاختبار التعميم عند تغيّر المجال (domain shift). نقارن الطريقة المقترحة بـ TF-IDF مع الانحدار اللوجستي (logistic regression)، وبنموذج DistilBERT بعد ضبطه (fine-tuned)، وبالرد القائم على الاسترجاع فقط (retrieval-only)، وبالتلقين بلا أمثلة وبأمثلة قليلة (zero-/few-shot prompting). تُقاس جودة التصنيف بـ macro F1 وROC-AUC وPR-AUC، وتُقاس جودة الردود بـ ROUGE-L وBERTScore والأمانة للمصدر (faithfulness) ونسبة الهلوسة (hallucination rate) ومعايير تقييم (rubric) يطبّقها مقيّمان بشريان ونموذج حَكَم لغوي (LLM judge) جرى التحقق من صدقه. ستبيّن الدراسة ما إذا كان نموذج صغير قابل للتشغيل محلياً يستطيع مجاراة المشفّرات المضبوطة (fine-tuned encoders) في توجيه الشكاوى، مع إنتاج ردود مستندة إلى المصدر وإبقاء بيانات العملاء داخل المؤسسة."));
c.push(P("**الكلمات المفتاحية (Index Terms):** تصنيف الشكاوى (complaint classification)، توليد الردود (response generation)، النماذج اللغوية الصغيرة (small language models)، التوليد المعزّز بالاسترجاع (retrieval-augmented generation)، QLoRA، النموذج اللغوي كحَكَم (LLM-as-a-judge)."));

c.push(H1("المقدمة والدافع (Introduction and Motivation)"));
c.push(P("الشكاوى من أوضح الإشارات التي تتلقاها الشركة عن مواطن الخلل في منتجاتها وخدماتها، وحجمها كبير ومتزايد: فقد أعلن مكتب حماية المستهلك المالي الأمريكي (CFPB) وحده أنه تلقى نحو 3.19 مليون شكوى من المستهلكين في عام 2024، وكان لا بد من توجيه كل منها إلى الشركة المعنية والرد عليها خلال مهل محددة [1]. ويتكرر العمل نفسه داخل مراكز الاتصال في الشركات: يقرأ الموظف الرسالة، ويحدد ما يريده العميل (إلغاء طلب، استعادة كلمة مرور، الاعتراض على مبلغ)، ويختار السياسة المناسبة ثم يكتب الرد. وعندما يتم ذلك يدوياً يكون التوجيه بطيئاً وغير متسق، وتتفاوت الردود في نبرتها ودقتها من موظف لآخر."));
c.push(P("دُرس التصنيف الآلي للشكاوى منذ سنوات، بدءاً بالنماذج القائمة على السمات (feature-based models) ثم بمشفّرات المحوّلات المضبوطة (fine-tuned transformer encoders) التي حققت دقة عالية في التعرف على الشكاوى وترتيب أولوياتها [2]، [3]. لكن هذه الأنظمة تتوقف عند التصنيف، ويبقى الرد مهمة بشرية. غيّرت النماذج اللغوية الكبيرة (LLMs) هذه الصورة، لأن نموذجاً واحداً يستطيع فهم الطلب وكتابة رد طليق بقليل من التدريب الخاص بالمهمة أو من دونه [4]. غير أن مشكلتين تحدّان من استخدامها في خدمة العملاء: الأولى أنها قد تنتج محتوى واثقاً لكنه غير مدعوم، كاختلاق مدة استرداد أو رسوم، وهي نقطة ضعف معروفة في توليد النصوص العصبي [5]؛ والثانية أن إرسال رسائل العملاء إلى واجهة برمجية (API) لطرف ثالث يثير مخاوف تتعلق بالخصوصية والتكلفة، خاصة للمؤسسات في المناطق محدودة الموارد."));
c.push(P("يمكن تشغيل النماذج اللغوية الصغيرة (SLMs) الحديثة ذات المليارات القليلة من المعاملات، مثل عائلة Qwen2.5 [6]، على وحدة معالجة رسومية (GPU) واحدة استهلاكية أو سحابية مجانية، كما تجعل طرق الضبط الدقيق الموفّرة للمعاملات (parameter-efficient fine-tuning) مثل LoRA وQLoRA تكييفها ممكناً على عتاد متواضع [7]، [8]. ويوفّر التوليد المعزّز بالاسترجاع (RAG) وسيلة لربط النص المولَّد بأدلة صريحة [9]. ومع ذلك، لا يزال غير واضح ما إذا كان نموذج صغير يجمع هذه المكونات يستطيع مجاراة مشفّر مضبوط في التصنيف، مع إنتاج ردود أمينة لسياسة الشركة."));
c.push(P("**ملخص هذه الدراسة:** سنبني ونقيّم مساراً من مرحلتين، يتنبأ فيه نموذج Qwen2.5-3B-Instruct المكيَّف بـ QLoRA أولاً بنية الشكوى وفئتها، ثم يكتب رداً مشروطاً بالنية المتوقعة وبأدلة مسترجعة من مجموعة التدريب فقط. سنقارنه بنماذج أساسية توليدية وغير توليدية على مجموعة Bitext العامة لدعم العملاء، ونختبر متانته (robustness) أمام المدخلات المشوّشة واختلال توازن الفئات (class imbalance) ومجموعة Banking77 من خارج المجال، ونقيّم جودة الردود بالمقاييس الآلية والمقيّمين البشريين ونموذج حَكَم جرى التحقق من صدقه."));

c.push(H1("بيان المشكلة (Problem Statement)"));
c.push(P("**المدخل:** رسالة نصية حرة واحدة من العميل (شكوى أو طلب خدمة) باللغة الإنجليزية، بعد إزالة المعرّفات الشخصية. **المخرج:** (1) تصنيف للفئة من بين 11 فئة وتصنيف للنية من بين 27 نية، مع توزيع احتمالي لكل منهما؛ (2) رد قصير يعالج الطلب، ويتبع السياسة الخاصة بالنية المتوقعة، ويستخدم عناصر نائبة (placeholders) بدل اختلاق التفاصيل (مثل {{Order Number}})، ويوضح متى تلزم إحالة الحالة إلى موظف بشري. **ما ينقص حالياً:** الأنظمة الحالية إما تصنّف من دون رد [2]، [3]، وإما تولّد الردود بنماذج كبيرة مملوكة (proprietary) نادراً ما تُقاس أمانتها للسياسة. ولا توجد أدلة كافية ومضبوطة على قدرة نموذج صغير قابل للتشغيل محلياً، يجمع التصنيف والاسترجاع والتوليد، على تحقيق توجيه دقيق وردود مستندة إلى المصدر معاً، ولا على إسهام كل مكوّن في ذلك."));

c.push(H1("أسئلة البحث والأهداف (Research Questions and Objectives)"));
c.push(H2("أسئلة البحث (Research Questions)"));
c.push(BUL("**RQ1:** هل يحقق نموذج لغوي صغير بـ 3 مليارات معامل، مضبوط بـ QLoRA، قيمة macro-F1 في تصنيف 27 نية مماثلة (بفارق لا يتجاوز نقطة واحدة) لنموذج DistilBERT المضبوط؟ وبكم يتفوق على التلقين بلا أمثلة وبأمثلة قليلة (zero-shot / few-shot prompting) للنموذج نفسه؟"));
c.push(BUL("**RQ2:** هل يؤدي اشتراط توليد الرد على النية المتوقعة وعلى أدلة السياسات المسترجعة إلى خفض نسبة الهلوسة ورفع الأمانة للمصدر (faithfulness)، مقارنة بتوليد الرد مباشرة من الشكوى؟"));
c.push(BUL("**RQ3:** بأي قدر ينخفض الأداء عند المدخلات المشوّشة (أخطاء إملائية، اختصارات، لغة عامية)، وعند اختلال توازن الفئات المفتعل، وعند الانتقال إلى مجال الاستفسارات المصرفية (Banking77)؟ وأي الطرق يتراجع أداؤها أقل؟"));
c.push(H2("الأهداف (Objectives)"));
c.push(OBJ("بناء مسار قابل لإعادة الإنتاج (reproducible) ببذور عشوائية ثابتة (fixed seeds) وكود ذي إصدارات، يُخرج لكل شكوى الفئة والنية واحتمالات الفئات ورداً مستنداً إلى المصدر."));
c.push(OBJ("تدريب ثلاثة نماذج أساسية (baselines) على الأقل والطريقة المقترحة وتقييمها على مجموعة اختبار محجوزة واحدة، مع إيراد P/R/F1 بمتوسط macro ولكل فئة، وROC-AUC وPR-AUC."));
c.push(OBJ("قياس أثر كل مكوّن (الضبط الدقيق، الاسترجاع، الأمثلة القليلة، الاشتراط على النية، حجم النموذج) عبر دراسات الإزالة (ablations)."));
c.push(OBJ("قياس المتانة تحت ثلاثة ظروف ضاغطة، وإيراد نسبة الانخفاض في macro-F1 لكل طريقة."));
c.push(OBJ("تقييم جودة الردود على 100 عينة على الأقل بمقيّمَين بشريين (بهدف κ موزون تربيعياً ≥ 0.6)، والتحقق من صدق نموذج الحَكَم مقارنة بهما."));

c.push(H1("مراجعة الأدبيات (Literature Review)"));
c.push(H2("التعرّف على الشكاوى وتصنيفها"));
c.push(P("قدّم Preoţiuc-Pietro وزملاؤه [10] مجموعة بيانات عامة من تويتر للتعرّف على الشكاوى، وبيّنوا أن السمات اللغوية مع النماذج العصبية تصل إلى نحو 79 F1. واستبدل Jin وAletras [3] هذه النماذج بشبكات محوّلات مدرّبة مسبقاً (pre-trained transformer networks)، ودمجوها بمعلومات الموضوع والمشاعر، فوصلوا إلى macro-F1 يبلغ 87 على البيانات نفسها. يتعامل كلا العملين مع اكتشاف الشكوى كمهمة ثنائية، ولا يولّدان ردوداً. واقترب Vairetti وزملاؤه [2] من الواقع التشغيلي: صنّفوا شكاوى إسبانية حسب الإلحاح باستخدام اتخاذ القرار متعدد المعايير (MCDM)، ثم صنّفوها بنموذج BETO (نسخة BERT الإسبانية)، فحصلوا على دقة 92.1% وAUC بقيمة 0.9785. تعتمد هذه الدراسات على BERT [11] ونسخته المقطَّرة DistilBERT [12]، وهما لا يزالان نموذجين أساسيين قويين ورخيصين في تصنيف النصوص المُشرف عليه (supervised). أما القيد المشترك بينها فهو حاجتها إلى بيانات موسومة لكل مجموعة تصنيفات جديدة، وتوقفها عند التوجيه."));
c.push(H2("النماذج اللغوية الكبيرة كمصنِّفات"));
c.push(P("تستطيع النماذج اللغوية الكبيرة تصنيف النصوص بالتلقين وحده. اقترح Sun وزملاؤه [13] أسلوب التلقين بالقرائن والاستدلال (clue-and-reasoning prompting)، وحققوا أفضل النتائج (state of the art) في أربعة من خمسة معايير قياسية لتصنيف النصوص، لكن على حساب نماذج مملوكة كبيرة وتلقينات طويلة. وفي مجال الشكاوى قارن Güllü وزملاؤه [14] بين LSTM وCNN وBERT وRoBERTa وGPT-2 وLlama-3.1-8B على مجموعتي شكاوى بتوزيعات فئات مختلفة، فوجدوا أن النماذج الكبيرة المضبوطة حققت أعلى دقة وF1. ولاكتشاف النوايا (intent detection)، المرتبط ارتباطاً وثيقاً بتوجيه الشكاوى، معاييره الخاصة؛ إذ أصدر Casanueva وزملاؤه [15] مجموعة Banking77 بـ 77 نية دقيقة، وبيّنوا أن المشفّرات المزدوجة للجمل (dual sentence encoders) يمكن أن تتفوق على BERT-Large المضبوط بالكامل، خاصة عند قلة الأمثلة لكل نية. تشير هذه النتائج إلى أن النماذج التوليدية قد تكون مصنِّفات منافسة، لكن النماذج الصغيرة المضبوطة دون 4 مليارات معامل نادراً ما تُقارن بالمشفّرات تحت التقسيمات والمقاييس نفسها."));
c.push(H2("توليد الردود والاستناد إلى الاسترجاع في خدمة العملاء"));
c.push(P("بيّن Lewis وزملاؤه [9] أن استرجاع المقاطع واشتراط التوليد عليها يحسّن الإجابة عن الأسئلة الواقعية. وطبّق Xu وزملاؤه [16] الاسترجاع على رسم معرفي (knowledge graph) مبني من تذاكر الدعم السابقة في LinkedIn، فحسّنوا MRR للاسترجاع بنسبة 77.6% وBLEU بمقدار 0.32 مقارنة باسترجاع النصوص، وخفّضوا الزمن الوسيط لحل المشكلة بنسبة 28.6% عند التشغيل الفعلي. وتساءل Bolshinsky وزملاؤه [17] عمّا إذا كانت مساعدات الخدمة تحتاج إلى التعرّف الصريح على النية قبل توليد الرد، فقارنوا بين التوليد بعد تحديد النية (intent-first) والتوليد المباشر (direct generation) باستخدام T5 مضبوط وعدة نماذج كبيرة على مجموعتي بيانات عامتين، وخلصت نتائجهم إلى أن خطوة النية الصريحة ليست ضرورية دائماً. وهذا ما يبرر مباشرة تجربة الإزالة لدينا التي تحذف الاشتراط على النية. ومن الهواجس المتكررة في هذا الخط من الأعمال الهلوسة، التي استعرضها Ji وزملاؤه [5]، مميّزين بين المحتوى الذي يناقض المصدر والمحتوى الذي لا يمكن التحقق منه من المصدر."));
c.push(H2("التكييف الموفّر للمعاملات للنماذج الصغيرة"));
c.push(P("تجمّد تقنية LoRA [7] الأوزان المدرّبة مسبقاً وتتعلم تحديثات منخفضة الرتبة (low-rank updates)، فتقلل عدد المعاملات القابلة للتدريب بمراتب كبيرة. وتضيف QLoRA [8] التكميم إلى 4 بت بصيغة NormalFloat ومحسِّنات مُرقّمة الصفحات (paged optimizers)، ما مكّن من ضبط نموذج بـ 65 مليار معامل على GPU واحدة بذاكرة 48 GB مع الحفاظ على جودة قريبة من الدقة الكاملة. وتوفر النماذج الصغيرة مفتوحة الترخيص، مثل Qwen2.5 [6] وعائلة Llama 3 [18]، نسخاً مضبوطة على التعليمات (instruction-tuned) بأحجام من 0.5 إلى 8 مليارات معامل، ما يجعل الضبط على GPU مجانية بذاكرة 16 GB ممكناً."));
c.push(H2("تقييم الردود المولَّدة"));
c.push(P("مقاييس التداخل مثل ROUGE [19] رخيصة، لكنها تكافئ التشابه السطحي. أما BERTScore [20] فيقارن التمثيلات السياقية (contextual embeddings) ويرتبط بالحكم البشري ارتباطاً أفضل. ولا يتحقق أي منهما مما إذا كان الرد مدعوماً بالأدلة، ولهذا ظهرت مقاييس لا تحتاج إلى مرجع (reference-free) مثل RAGAS [22] التي تقيس الأمانة للمصدر وملاءمة الإجابة. وبيّن Zheng وزملاؤه [21] أن النماذج الكبيرة القوية عند استخدامها حَكَماً تتفق مع تفضيلات البشر بمعدل يقارب اتفاق البشر فيما بينهم، لكنهم وثّقوا أيضاً انحياز الموضع والإسهاب (position and verbosity bias)، ولهذا ينبغي التحقق من درجات الحَكَم مقارنة بتقييمات بشرية."));
c.push(P("يلخّص الجدول الأول الدراسات التي جرت مراجعتها."));
c.push(CAP(1, "مقارنة الدراسات المراجَعة"));
c.push(TABLE(["المرجع", "السنة", "الطريقة", "البيانات", "النتيجة", "القيد"], [
  ["[10]", "2019", "سمات لغوية + مصنِّفات عصبية", "شكاوى تويتر (عامة)", "حتى 79 F1", "اكتشاف ثنائي فقط؛ لا رد"],
  ["[3]", "2020", "شبكات محوّلات + الموضوع/المشاعر", "شكاوى تويتر نفسها", "macro-F1 حتى 87", "ثنائي؛ تغريدات إنجليزية فقط؛ لا رد"],
  ["[2]", "2024", "وسم بـ MCDM + مصنّف BETO", "شكاوى إسبانية (شركة)", "دقة 92.1%، AUC 0.9785", "فئتا أولوية؛ بيانات خاصة؛ لا رد"],
  ["[14]", "2025", "LSTM/CNN وBERT/RoBERTa مقابل GPT-2 وLlama-3.1-8B مضبوطين", "مجموعتا شكاوى", "النماذج الكبيرة المضبوطة الأفضل في الدقة وF1", "تكلفة نموذج 8B؛ لا توليد ولا استناد"],
  ["[13]", "2023", "تلقين بالقرائن والاستدلال للنماذج الكبيرة", "5 معايير لتصنيف النصوص", "الأفضل في 4 من 5", "يعتمد على نماذج مملوكة كبيرة؛ تلقينات طويلة"],
  ["[15]", "2020", "مشفّرات جمل مزدوجة (USE, ConveRT)", "Banking77 (77 نية)", "يتفوق على BERT-Large عند قلة الأمثلة", "تصنيف فقط"],
  ["[9]", "2020", "توليد معزّز بالاسترجاع (RAG)", "معايير الأسئلة المفتوحة", "الأفضل في الأسئلة المفتوحة وقتها", "لم يُختبر على ردود الخدمة"],
  ["[16]", "2024", "RAG على رسم معرفي من التذاكر", "تذاكر دعم LinkedIn", "MRR +77.6%؛ زمن الحل −28.6%", "بيانات مملوكة؛ لا دراسة للتصنيف"],
  ["[17]", "2025", "التوليد بعد النية مقابل التوليد المباشر (T5 ونماذج كبيرة)", "مجموعتا خدمة عامتان", "النية الصريحة ليست ضرورية دائماً", "تحليل محدود للاستناد والهلوسة"],
  ["[8]", "2023", "ضبط QLoRA بـ 4 بت", "معايير اتباع التعليمات", "ضبط 65B على GPU واحدة 48 GB", "مجال عام؛ ليس خاصاً بالشكاوى"],
  ["[21]", "2023", "النموذج الكبير كحَكَم (MT-Bench, Arena)", "حوار متعدد الأدوار", "حَكَم GPT-4 يتفق مع البشر بأكثر من 80%", "انحياز الموضع والإسهاب"],
  ["[22]", "2024", "مقاييس RAG بلا مرجع (RAGAS)", "WikiEval", "الأمانة للمصدر متوافقة مع الوسوم البشرية", "تعتمد على النموذج المستخدم في التقييم"],
], [800, 700, 2100, 1700, 2000, 2060]));
c.push(gap());

c.push(H1("الفجوة البحثية والإسهام (Research Gap and Contribution)"));
c.push(P("تكشف المراجعة ثلاث فجوات: (1) **فصل المهام:** دراسات الشكاوى إما تصنّف [2]، [3]، [14] وإما تولّد [16]، [17]، وقليل منها يقيّم الأمرين على البيانات ومجموعة الاختبار نفسها. (2) **حجم النموذج وطريقة التشغيل:** النتائج القوية تأتي عادة من نماذج مملوكة أو نماذج بـ 8 مليارات معامل فأكثر [13]، [14]، وهذا يتعارض مع شرط عدم إرسال بيانات العملاء إلى واجهات خارجية، ولم تُقارَن النماذج بـ 3 مليارات معامل المكيّفة بـ QLoRA بشكل منهجي مع المشفّرات المضبوطة في توجيه الشكاوى. (3) **الاستناد إلى المصدر نادراً ما يُقاس:** يُقيَّم التوليد في خدمة العملاء غالباً بمقاييس التداخل مثل BLEU أو ROUGE [16]، بينما نادراً ما تُذكر الأمانة للمصدر ونسبة الهلوسة وموثوقية نماذج الحَكَم [21]."));
c.push(P("**الإسهامات المتوقعة:**"));
c.push(BUL("مسار قابل لإعادة الإنتاج من مرحلتين قائم على نموذج صغير، يصنّف الشكاوى (27 نية و11 فئة) ويولّد ردوداً مشروطة بالنية ومستندة إلى الاسترجاع، ويعمل على GPU مجانية واحدة."));
c.push(BUL("مقارنة مضبوطة مع نماذج أساسية غير توليدية وأخرى قائمة على التلقين على التقسيمات نفسها، مع دراسة إزالة للضبط الدقيق والاسترجاع والأمثلة القليلة والاشتراط على النية وحجم النموذج."));
c.push(BUL("بروتوكول تقييم للردود المولَّدة يجمع مقاييس التداخل والتشابه الدلالي والأمانة للمصدر ودرجات حَكَم جرى التحقق منها بشرياً، مع تحليل للمتانة تحت التشويش واختلال التوازن وتغيّر المجال."));

c.push(H1("المنهجية المقترحة (Proposed Methodology)"));
c.push(P("يوضح الشكل 1 مسار العمل. تعمل جميع المكونات التوليدية محلياً بأوزان مفتوحة، فلا يغادر أي نص للعملاء بيئة الحوسبة."));
c.push(...FIG("arch.png", 3.6, 3.6 * 2508 / 1775, "المسار المقترح: المعالجة المسبقة، والتصنيف بالنموذج الصغير، واسترجاع بطاقات سياسات النوايا والحالات المشابهة من مجموعة التدريب، ثم التوليد المستند إلى المصدر والفحص اللاحق."));
c.push(H2("المعالجة المسبقة (Pre-processing)"));
c.push(P("يُوحَّد ترميز النص (Unicode normalisation) وتُنظَّف المسافات، مع الإبقاء على حالة الأحرف وعلامات الترقيم لأنها تحمل النبرة. وتُخفى عناوين البريد الإلكتروني وأرقام الهواتف وأرقام الحسابات وأسماء الأشخاص بعناصر نائبة محددة النوع، عبر التعابير النمطية (regular expressions) ومُعرِّف الكيانات المسماة (NER) في spaCy. وتُحذف الطلبات المكررة حرفياً والمتقاربة جداً (تشابه جيب التمام cosine similarity ≥ 0.95 على التمثيلات) عبر التقسيمات."));
c.push(H2("المرحلة الأولى: التصنيف بالنموذج الصغير"));
c.push(P("المكوّن التوليدي هو **الضبط الدقيق بتقنية QLoRA** [8] لنموذج **Qwen2.5-3B-Instruct** [6] (أوزان مفتوحة، ترخيص Apache-2.0، عبر مكتبة Hugging Face Transformers). يُدرَّب النموذج بصيغة تعليمات تطلب تصنيف نية الرسالة. وعند الاستدلال (inference) نستخدم **التقييم المقيَّد للتصنيفات (constrained label scoring)**: يُحسب لوغاريتم الاحتمال (log-likelihood) لكل اسم من أسماء النوايا الـ 27 بمعلومية التلقين، ثم يُطبَّع بدالة softmax، فينتج توزيع احتمالي صالح (لازم لحساب ROC-AUC وPR-AUC) ويمنع ظهور تصنيفات غير صالحة. وتُستنتج الفئة من النية عبر خريطة Bitext الثابتة. المعاملات الفائقة (hyperparameters) المخطط لها: تكميم NF4 بـ 4 بت، رتبة LoRA تساوي 16، α = 32، إسقاط (dropout) 0.05 على جميع إسقاطات الانتباه وMLP، معدل تعلم 2×10⁻⁴ بجدولة جيب التمام (cosine schedule)، دورتان (epochs)، حجم دفعة فعلي 16، طول أقصى 512 رمزاً (tokens)، والبذور 13 و42 و2026."));
c.push(H2("المرحلة الثانية: الاسترجاع (Retrieval)"));
c.push(P("يُبنى مصدرا أدلة من **مجموعة التدريب فقط**: (أ) **بطاقات سياسات النوايا (intent policy cards):** لكل نية من النوايا الـ 27 بطاقة قصيرة (≤ 120 كلمة) يكتبها الفريق من ردود التدريب، تذكر الخطوات والعناصر النائبة المطلوبة وقاعدة الإحالة. (ب) **الحالات المشابهة:** تُمثَّل جميع أزواج (الطلب، الرد) في التدريب بنموذج التمثيل **bge-small-en-v1.5** [23] وتُفهرس بمكتبة FAISS [24] (الضرب الداخلي على متجهات مُطبَّعة). ولكل رسالة اختبار نسترجع بطاقة النية المتوقعة وأقرب k = 4 حالات مشابهة، مع تصفيتها حسب النية المتوقعة متى أمكن."));
c.push(H2("المرحلة الثالثة: التوليد المستند إلى المصدر والفحص اللاحق"));
c.push(P("يتلقى النموذج نفسه المكيَّف بـ QLoRA الشكوى والنية المتوقعة والأدلة المسترجعة، ويُوجَّه إلى الإجابة من الأدلة فقط، والإبقاء على العناصر النائبة، وعدم اختلاق مبالغ أو تواريخ، والتوصية بموظف بشري عندما لا تكفي الأدلة. يُستخدم في فك الترميز (decoding) درجة حرارة 0.2 وtop-p بقيمة 0.9 وبحد أقصى 256 رمزاً جديداً. ويرصد فحص لاحق قائم على القواعد (rule-based post-check) الردود التي تُسقط عناصر نائبة مطلوبة أو تحتوي أرقاماً غير موجودة في الأدلة؛ وتُعدّ هذه الردود ولا تُصحَّح بصمت، كي تبقى الهلوسة قابلة للقياس."));
c.push(H2("النماذج الأساسية ونموذج الحَكَم"));
c.push(P("**B1:** تمثيل TF-IDF (n-grams كلمات من 1 إلى 2، وn-grams حروف من 3 إلى 5) مع انحدار لوجستي متعدد الحدود (multinomial logistic regression)، وهو غير توليدي. **B2:** نموذج DistilBERT-base-uncased [12] مضبوط لثلاث دورات، وهو غير توليدي. **B3:** رد بالاسترجاع فقط، يُعاد فيه رد أقرب جار من التدريب كما هو، وهو نموذج أساسي غير توليدي للتوليد. **B4** و**B5:** تلقين Qwen2.5-3B-Instruct بلا أمثلة، وبأمثلة قليلة (k = 8 أمثلة من التدريب)، من دون ضبط. ويُستخدم **Llama-3.1-8B-Instruct** [18]، وهو من عائلة نماذج مختلفة عن النموذج المولِّد، حَكَماً لغوياً لتقليل انحياز النموذج لنفسه (self-preference bias)."));

c.push(H1("مجموعات البيانات (Dataset(s))"));
c.push(P("يسرد الجدول الثاني مجموعات البيانات. تحتوي مجموعة **Bitext Customer Support LLM Chatbot Training Dataset** [25] على 26,872 زوجاً من الطلب والرد باللغة الإنجليزية، موزعة على 27 نية ضمن 11 فئة (مثل ACCOUNT وORDER وREFUND وPAYMENT وFEEDBACK)، بنحو 1,000 مثال لكل نية. ويحمل كل صف أيضاً وسوماً للتنوع اللغوي (مثل اللغة العامية، واللغة المسيئة، والأخطاء الإملائية، والاختصارات) نستخدمها لبناء مجموعات اختبار مشوّشة. البيانات اصطناعية (synthetic) ولا تحتوي هويات عملاء حقيقيين، فلا تحتاج إلى موافقة أخلاقية. وتحتوي **Banking77** [15] على 13,083 استفساراً مصرفياً بأسلوب واقعي موسوماً بـ 77 نية (10,003 للتدريب و3,080 للاختبار)، ولا تتضمن ردوداً مرجعية، فتُستخدم فقط في الجزء الخاص بالتصنيف من دراسة المتانة."));
c.push(CAP(2, "مجموعات البيانات"));
c.push(TABLE(["المجموعة", "الحجم / الفئات", "الحقول", "الترخيص وطريقة الوصول", "الاستخدام"], [
  ["Bitext Customer Support [25]", "26,872 زوجاً؛ 27 نية، 11 فئة", "instruction, response, intent, category, flags", "CDLA-Sharing-1.0؛ عامة على Hugging Face", "التدريب/التحقق/الاختبار الرئيسي (E1–E5)"],
  ["Banking77 [15]", "13,083 استفساراً؛ 77 نية", "text, label", "CC BY 4.0؛ عامة على Hugging Face", "اختبار تغيّر المجال (E4)"],
], [2000, 1900, 1900, 1900, 1660]));
c.push(gap());
c.push(P("**التقسيمات (Splits):** تُقسَّم Bitext بنسبة 70/10/20 مع التقسيم الطبقي حسب النية (stratified) بالبذرة 42 (نحو 18,810 / 2,687 / 5,375 مثالاً). تُجمَّد مجموعة الاختبار قبل أي تجربة، ولا تُستخدم أبداً في التدريب أو ضبط التلقين أو اختيار أمثلة few-shot أو بناء فهرس الاسترجاع. وتحتفظ Banking77 بتقسيمها الرسمي، مع حجز 10% من تدريبها للتحقق (validation). **فحص التسرّب (leakage check):** بعد إزالة التكرار نذكر عدد عناصر الاختبار التي يتجاوز تشابه أقرب جار لها في التدريب 0.95، قبل الإزالة وبعدها."));

c.push(H1("تصميم التجارب (Experimental Design)"));
c.push(P("تُقيَّم جميع الطرق على مجموعة الاختبار المجمّدة نفسها. تُوزَّع الإعدادات التالية على التجارب الإلزامية الخمس، وكل إعداد يتضمن تدريباً يُشغَّل بثلاث بذور ويُذكر بصيغة المتوسط ± الانحراف المعياري."));
c.push(BUL("**E1 النماذج الأساسية (اثنان على الأقل، أحدهما غير توليدي):** B1 ‏TF-IDF + LR؛ B2 ‏DistilBERT؛ B3 رد بالاسترجاع فقط؛ B4/B5 تلقين Qwen2.5-3B بلا أمثلة وبأمثلة قليلة."));
c.push(BUL("**E2 الطريقة المقترحة:** Qwen2.5-3B مع QLoRA + الاشتراط على النية + RAG ‏(k = 4) + الفحص اللاحق، بثلاث بذور."));
c.push(BUL("**E3 دراسات الإزالة (Ablations):** A1 بلا ضبط دقيق (few-shot + RAG)؛ A2 بلا استرجاع؛ A3 حالات مسترجعة فقط بلا بطاقات سياسات؛ A4 بلا اشتراط على النية (رد مباشر)؛ A5 نماذج أصغر Qwen2.5-1.5B و0.5B."));
c.push(BUL("**E4 المتانة (Robustness):** R1 مجموعة فرعية مشوّشة (وسوم Bitext للأخطاء الإملائية والاختصارات واللغة العامية) مع تشويش حرفي اصطناعي بنسبة 5% و10%؛ R2 اختلال توازن مفتعل (تقليص ست نوايا إلى 5% في التدريب)؛ R3 تغيّر المجال إلى Banking77."));
c.push(BUL("**E5 جودة المخرجات:** 100 رد اختبار مختار طبقياً لكل نظام يقيّمها بشريان؛ وحَكَم Llama-3.1-8B على 500 رد، يُتحقق من صدقه على المجموعة التي قيّمها البشر."));
c.push(P("**المقاييس وأسباب اختيارها:** يسرد الجدول الثالث المقاييس. في التصنيف نذكر الدقة (precision) والاستدعاء (recall) وF1 بمتوسط macro ولكل فئة، مع مصفوفة الالتباس (confusion matrix)، لأن متوسط macro يعطي كل نية وزناً متساوياً، وتُذكر الدقة الكلية (accuracy) رقماً ثانوياً فقط. ويُحسب ROC-AUC (واحد مقابل البقية one-vs-rest) وPR-AUC من احتمالات الفئات الناتجة عن التقييم المقيّد، مع التركيز على PR-AUC في إعداد اختلال التوازن (R2). وتُختبر الفروق بين الطريقة المقترحة وأقوى نموذج أساسي باختبار McNemar وبفترات ثقة bootstrap مزدوجة بـ 1,000 عينة لقيمة macro-F1."));
c.push(CAP(3, "مقاييس التقييم"));
c.push(TABLE(["المقياس", "السبب"], [
  ["P وR وF1 بمتوسط macro ولكل فئة؛ مصفوفة الالتباس", "وزن متساوٍ لكل نية؛ تُظهر النوايا التي يُخلط بينها"],
  ["ROC-AUC وPR-AUC ‏(macro, OvR)", "جودة الترتيب بلا عتبة؛ PR-AUC أنسب عند اختلال التوازن"],
  ["ROUGE-L [19]", "التداخل اللفظي مع الرد المرجعي"],
  ["BERTScore-F1 [20]", "تشابه دلالي لا يتأثر بإعادة الصياغة"],
  ["الأمانة للمصدر (Faithfulness) بأسلوب RAGAS [22]", "نسبة ادعاءات الرد المدعومة بالأدلة المسترجعة"],
  ["نسبة الهلوسة (Hallucination rate)", "نسبة الردود التي فيها ادعاء واحد على الأقل غير مدعوم أو رقم مختلق"],
  ["استدعاء العناصر النائبة (Placeholder recall)", "الإبقاء على العناصر النائبة المطلوبة بدل اختلاق التفاصيل"],
  ["معايير التقييم (1–5) + Cohen’s κ [26]", "جودة متمحورة حول الإنسان وموثوقية المقيّمين"],
  ["زمن الاستجابة، ساعات GPU", "قابلية التشغيل العملي"],
], [4200, 5160]));
c.push(gap());
c.push(P("**تقييم النص المولَّد:** تُستكمل المقاييس الآلية بمعايير تقييم (rubric) من خمسة بنود يُعطى كل منها درجة من 1 إلى 5: ملاءمة الرد للطلب، وصحته بالنسبة لبطاقة السياسة، وخلوه من الهلوسة، واكتمال الخطوات التالية، والنبرة والتعاطف. يقيّم عضوا الفريق 100 رد اختبار مختارة طبقياً لكل نظام بشكل مستقل، مع إخفاء هوية النظام وخلط الترتيب؛ ويُقاس الاتفاق بمعامل Cohen’s κ الموزون تربيعياً [26]، وتُناقش الخلافات التي تزيد على درجة واحدة وتُسجَّل. ويطبّق نموذج الحَكَم المعايير نفسها على 500 رد لكل نظام بترتيب عشوائي، ولا تُعتمد درجاته إلا إذا بلغ معامل ارتباط Spearman ‏(ρ) بينه وبين متوسط البشر 0.6 على الأقل على المجموعة التي قيّمها البشر [21]."));

c.push(H1("النتائج المتوقعة (Expected Outcomes)"));
c.push(P("**الفرضية H1 ‏(RQ1):** لأن نوايا Bitext متمايزة جيداً، نتوقع أن يتجاوز B2 والنموذج المقترح قيمة 0.95 في macro-F1، وأن يكون التلقين بلا أمثلة أدنى بوضوح لأن بعض النوايا متقاربة دلالياً (مثل track_refund وget_refund). تُدعم H1 إذا كانت الطريقة المقترحة ضمن نقطة واحدة من B2 في macro-F1 (فترة bootstrap بثقة 95%) وأعلى من B5 بخمس نقاط على الأقل. **الفرضية H2 ‏(RQ2):** نتوقع أن يخفض الاشتراط على النية واسترجاع بطاقات السياسات نسبة الهلوسة ويرفع الأمانة للمصدر مقارنة بـ A2 وA4، مع فروق أصغر في ROUGE-L. تُدعم H2 إذا كانت نسبة الهلوسة في E2 أقل من A2 وA4 في البذور الثلاث، وتحسّنت درجة الصحة البشرية بمقدار 0.3 على الأقل. **الفرضية H3 ‏(RQ3):** نتوقع أن يكون TF-IDF الأكثر تراجعاً مع النصوص المشوّشة، وأن تنخفض جميع النماذج المُشرف عليها بحدة على Banking77؛ ونتوقع أن يحافظ النموذج الصغير المضبوط على التعليمات، القادر على قراءة أوصاف التصنيفات، على أداء أفضل عند تغيّر المجال. تُدعم H3 إذا كان انخفاضه النسبي في macro-F1 هو الأصغر بين الطرق. وإذا لم تُدعم فرضية ما، فسيبيّن تحليل الأخطاء النوايا وأنواع المدخلات المسؤولة عن ذلك."));

c.push(H1("الاعتبارات الأخلاقية والمخاطر (Ethical Considerations and Risks)"));
c.push(P("يسرد الجدول الرابع خطراً تقنياً واحداً وإجراءً للتخفيف منه لكل مجال."));
c.push(CAP(4, "المخاطر الأخلاقية وإجراءات التخفيف"));
c.push(TABLE(["المجال", "الخطر التقني", "إجراء التخفيف"], [
  ["الخصوصية (Privacy)", "قد تحتوي بيانات التشغيل الحقيقية أسماء وأرقام حسابات وبيانات اتصال تتسرب إلى التلقينات أو السجلات أو أوزان النموذج.", "استخدام بيانات عامة اصطناعية أو معيارية فقط؛ إخفاء آلي للبيانات الشخصية (PII masking) قبل أي معالجة؛ نماذج محلية مفتوحة الأوزان، فلا يُرسل أي نص إلى واجهات خارجية."],
  ["الانحياز (Bias)", "قد تُصنَّف الصياغات العامية أو غير الأصلية أو المسيئة بشكل أسوأ، فيُوجَّه بعض العملاء خطأً أو يتلقون ردوداً أضعف.", "إيراد F1 لكل وسم لغوي (عامي، أخطاء إملائية، مسيء) ولكل نية؛ تحليل حالات الفشل حسب أسلوب المدخل؛ مناقشة الفجوات في التقرير."],
  ["الهلوسة (Hallucination)", "قد يختلق المولِّد مدد استرداد أو رسوماً أو تفاصيل طلبات تخالف السياسة.", "الاستناد إلى بطاقات السياسات، والعناصر النائبة الصريحة، والفحص الرقمي اللاحق، واعتماد نسبة الهلوسة مقياساً رئيسياً، والتوصية بتدخل بشري للردود المرصودة."],
  ["إساءة الاستخدام (Misuse)", "قد تُستخدم الردود الآلية بالكامل لصرف الشكاوى المشروعة أو لإنتاج ردود مضللة بكميات كبيرة.", "تقديم النظام أداةً لصياغة مسودات تساعد الموظف؛ إظهار النية المتوقعة والأدلة دائماً؛ قاعدة إحالة للشكاوى والتنبؤات منخفضة الثقة."],
  ["ترخيص البيانات (Data licensing)", "استخدام البيانات خارج شروط الترخيص أو إعادة توزيعها بشكل خاطئ.", "التحقق من التراخيص (CDLA-Sharing-1.0, CC BY 4.0)؛ ذكر المصادر؛ مشاركة التقسيمات المشتقة والكود فقط، مع الإسناد، في المستودع."],
], [1700, 3600, 4060]));
c.push(gap());

c.push(H1("خطة العمل (Work Plan)"));
c.push(P("يوضح الشكل 2 الجدول الزمني من المقترح إلى العرض التقديمي؛ ويتقاسم العمل عضوا المجموعة محمد (Mohammed) ومنصور (Mansour)؛ يتولى كل منهما تجربة إلزامية واحدة على الأقل، ويعمل كلاهما مقيّمَين بشريين مستقلين في التجربة E5، ويُسهم كلاهما بتعديلات (commits) في مستودع GitHub المشترك."));
c.push(...FIG("gantt.png", 6.4, 6.4 * 960 / 2160, "مخطط Gantt لخطة العمل (الأسابيع W1–W13، من المقترح إلى العرض). تشير الألوان إلى العضو المسؤول (الرمادي: العضوان معاً)، وتحدد الخطوط المتقطعة مواعيد تسليم الجزأين الأول والثاني."));

c.push(H1("الموارد والميزانية (Resources and Budget)"));
c.push(P("**الحوسبة:** تكفي دفاتر Google Colab وKaggle المزوّدة بـ NVIDIA T4 ‏(16 GB) لضبط نموذج 3B بـ QLoRA ولاستدلال نموذج الحَكَم 8B بـ 4 بت. نقدّر نحو 6 ساعات GPU لكل بذرة ضبط، و25–30 ساعة GPU إجمالاً. **البرمجيات:** Python 3.11 وPyTorch وHugging Face Transformers وPEFT وbitsandbytes وsentence-transformers وFAISS وscikit-learn وevaluate (لـ ROUGE وBERTScore) وspaCy وmatplotlib، وستُثبَّت جميع الإصدارات في ملف requirements.txt. **الواجهات البرمجية (API):** لا يُرسل أي نص للعملاء إلى واجهات خارجية. ويعطي الجدول الخامس تقدير التكلفة بسعر صرف مفترض يقارب 280 روبية باكستانية للدولار."));
c.push(CAP(5, "الميزانية التقديرية"));
c.push(TABLE(["البند", "التكلفة"], [
  ["GPU من نوع T4 على Colab / Kaggle (الخطط المجانية)", "0 دولار"],
  ["Colab Pro لشهر واحد (اختياري، لتشغيل دون انتظار)", "≈ 10 دولارات (≈ 2,800 روبية)"],
  ["تحقق إضافي اختياري من الحَكَم بواجهة تجارية على بيانات Bitext الاصطناعية فقط", "≈ 1 دولار (≈ 280 روبية)"],
  ["مستودع GitHub خاص، ونماذج وبيانات مفتوحة", "0 دولار"],
  ["**الإجمالي (حد أعلى)**", "**≈ 11 دولاراً (≈ 3,100 روبية)**"],
], [6000, 3360]));
c.push(gap());

c.push(H1u("إقرار استخدام الذكاء الاصطناعي (AI-Use Declaration)"));
c.push(P("استُخدم Claude ‏(Anthropic)، وهو مساعد ذكاء اصطناعي، للمساعدة في صياغة نص هذا المقترح وتنظيمه، والبحث عن الأدبيات المرشّحة ووثائق مجموعات البيانات، وإنتاج الشكلين 1 و2. وجرى التحقق من كل مرجع على صفحة الناشر أو ACL Anthology أو arXiv أو الصفحة الرسمية. وراجع الفريق جميع المحتوى وعدّله، ويتحمل المسؤولية الكاملة عنه."));

// ---------- References with links ----------
const refs = [
  ["Consumer Financial Protection Bureau, “Consumer Response Annual Report: January 1 – December 31, 2024,” Washington, DC, USA, May 2025.", "https://www.consumerfinance.gov/data-research/research-reports/2024-consumer-response-annual-report/"],
  ["C. Vairetti, I. Aránguiz, S. Maldonado, J. P. Karmy, and A. Leal, “Analytics-driven complaint prioritisation via deep learning and multicriteria decision-making,” Eur. J. Oper. Res., vol. 312, no. 3, pp. 1108–1118, 2024.", "https://ideas.repec.org/a/eee/ejores/v312y2024i3p1108-1118.html"],
  ["M. Jin and N. Aletras, “Complaint identification in social media with transformer networks,” in Proc. COLING, 2020, pp. 1765–1771.", "https://aclanthology.org/2020.coling-main.157"],
  ["T. B. Brown et al., “Language models are few-shot learners,” in Proc. NeurIPS, vol. 33, 2020, pp. 1877–1901.", "https://arxiv.org/abs/2005.14165"],
  ["Z. Ji et al., “Survey of hallucination in natural language generation,” ACM Comput. Surv., vol. 55, no. 12, pp. 1–38, 2023.", "https://doi.org/10.1145/3571730"],
  ["Qwen Team, A. Yang et al., “Qwen2.5 technical report,” arXiv:2412.15115, 2024.", "https://arxiv.org/abs/2412.15115"],
  ["E. J. Hu et al., “LoRA: Low-rank adaptation of large language models,” in Proc. ICLR, 2022.", "https://arxiv.org/abs/2106.09685"],
  ["T. Dettmers, A. Pagnoni, A. Holtzman, and L. Zettlemoyer, “QLoRA: Efficient finetuning of quantized LLMs,” in Proc. NeurIPS, vol. 36, 2023.", "https://arxiv.org/abs/2305.14314"],
  ["P. Lewis et al., “Retrieval-augmented generation for knowledge-intensive NLP tasks,” in Proc. NeurIPS, vol. 33, 2020, pp. 9459–9474.", "https://arxiv.org/abs/2005.11401"],
  ["D. Preoţiuc-Pietro, M. Gaman, and N. Aletras, “Automatically identifying complaints in social media,” in Proc. ACL, 2019, pp. 5008–5019.", "https://aclanthology.org/P19-1495/"],
  ["J. Devlin, M.-W. Chang, K. Lee, and K. Toutanova, “BERT: Pre-training of deep bidirectional transformers for language understanding,” in Proc. NAACL-HLT, 2019, pp. 4171–4186.", "https://aclanthology.org/N19-1423/"],
  ["V. Sanh, L. Debut, J. Chaumond, and T. Wolf, “DistilBERT, a distilled version of BERT,” arXiv:1910.01108, 2019.", "https://arxiv.org/abs/1910.01108"],
  ["X. Sun et al., “Text classification via large language models,” in Findings of EMNLP 2023.", "https://aclanthology.org/2023.findings-emnlp.603/"],
  ["M. Güllü, E. Atagün, S. Biroğul, and N. Barışçı, “Customer complaint classification with large language models,” in Proc. ACDSA, 2025.", "https://doi.org/10.1109/ACDSA65407.2025.11166338"],
  ["I. Casanueva, T. Temčinas, D. Gerz, M. Henderson, and I. Vulić, “Efficient intent detection with dual sentence encoders,” in Proc. 2nd Workshop NLP for ConvAI, 2020, pp. 38–45.", "https://aclanthology.org/2020.nlp4convai-1.5"],
  ["Z. Xu et al., “Retrieval-augmented generation with knowledge graphs for customer service question answering,” in Proc. ACM SIGIR, 2024, pp. 2905–2909.", "https://arxiv.org/abs/2404.17723"],
  ["I. Bolshinsky, S. Kupiec, A. Sasson, Y. Aperstein, and A. Apartsin, “Do large language models need intent? Revisiting response generation strategies for service assistant,” arXiv:2509.05006, 2025.", "https://arxiv.org/abs/2509.05006"],
  ["A. Dubey et al., “The Llama 3 herd of models,” arXiv:2407.21783, 2024.", "https://arxiv.org/abs/2407.21783"],
  ["C.-Y. Lin, “ROUGE: A package for automatic evaluation of summaries,” in Text Summarization Branches Out, 2004, pp. 74–81.", "https://aclanthology.org/W04-1013/"],
  ["T. Zhang, V. Kishore, F. Wu, K. Q. Weinberger, and Y. Artzi, “BERTScore: Evaluating text generation with BERT,” in Proc. ICLR, 2020.", "https://arxiv.org/abs/1904.09675"],
  ["L. Zheng et al., “Judging LLM-as-a-judge with MT-Bench and Chatbot Arena,” in Proc. NeurIPS Datasets and Benchmarks, vol. 36, 2023.", "https://arxiv.org/abs/2306.05685"],
  ["S. Es, J. James, L. Espinosa-Anke, and S. Schockaert, “RAGAS: Automated evaluation of retrieval augmented generation,” in Proc. EACL System Demonstrations, 2024, pp. 150–158.", "https://aclanthology.org/2024.eacl-demo.16"],
  ["S. Xiao, Z. Liu, P. Zhang, N. Muennighoff, D. Lian, and J.-Y. Nie, “C-Pack: Packed resources for general Chinese embeddings,” in Proc. ACM SIGIR, 2024, pp. 641–649.", "https://arxiv.org/abs/2309.07597"],
  ["J. Johnson, M. Douze, and H. Jégou, “Billion-scale similarity search with GPUs,” IEEE Trans. Big Data, vol. 7, no. 3, pp. 535–547, 2021.", "https://arxiv.org/abs/1702.08734"],
  ["Bitext Innovations, “Bitext customer support LLM chatbot training dataset,” Hugging Face, 2023.", "https://huggingface.co/datasets/bitext/Bitext-customer-support-llm-chatbot-training-dataset"],
  ["J. Cohen, “A coefficient of agreement for nominal scales,” Educ. Psychol. Meas., vol. 20, no. 1, pp. 37–46, 1960.", "https://doi.org/10.1177/001316446002000104"],
];
c.push(new Paragraph({ children: [new PageBreak()] }));
c.push(H1u("قائمة المراجع مع الروابط (References)"));
c.push(P("المراجع بصيغة IEEE كما وردت في المقترح الإنجليزي، ويتبع كلاً منها رابط مباشر للوصول إليه. أُضيف رابط صفحة Banking77 في النهاية."));
refs.forEach(([t, u], i) => {
  c.push(new Paragraph({ alignment: AlignmentType.LEFT, indent: { left: 480, hanging: 480 }, spacing: { after: 20 }, keepNext: true,
    children: [new TextRun({ text: `[${i + 1}]\t${t}`, font: F, size: 20 })], tabStops: [{ type: "left", position: 480 }] }));
  c.push(new Paragraph({ alignment: AlignmentType.LEFT, indent: { left: 480 }, spacing: { after: 140 },
    children: [new ExternalHyperlink({ link: u, children: [new TextRun({ text: u, style: "Hyperlink", font: F, size: 18 })] })] }));
});
c.push(new Paragraph({ alignment: AlignmentType.LEFT, indent: { left: 480 }, spacing: { after: 140 }, children: [
  new TextRun({ text: "Banking77 dataset (PolyAI, CC BY 4.0): ", font: F, size: 20 }),
  new ExternalHyperlink({ link: "https://huggingface.co/datasets/PolyAI/banking77", children: [new TextRun({ text: "https://huggingface.co/datasets/PolyAI/banking77", style: "Hyperlink", font: F, size: 18 })] }) ] }));

const doc = new Document({
  styles: { default: { document: { run: { font: F, size: 24 } } } },
  numbering: { config: [
    { reference: "bul", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.START,
      style: { paragraph: { indent: { start: 500, hanging: 300 } } } }] },
    { reference: "obj", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "O%1.", alignment: AlignmentType.START,
      style: { paragraph: { indent: { start: 600, hanging: 500 } } } }] },
  ] },
  sections: [{
    properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } }, bidi: true },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], font: F, size: 20 })] })] }) },
    children: c,
  }],
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync("Proposal_AR.docx", b); console.log("ok"); });
