// Ustad AI curriculum — Unit 3: Modern Standard Arabic (Fuṣḥā), topics 16–18.
// Same shape as course-quranic.js. T(english, urdu).

const T = (en, ur) => ({ en, ur });

module.exports = [
  /* ------------------------------------------------------------------ 16 */
  {
    slug: "greetings", order: 16, unit: "msa", emoji: "👋",
    title: T("Greetings and introductions", "سلام اور تعارف"),
    summary: T("Say salaam, give your name, ask how someone is.", "سلام کریں، اپنا نام بتائیں، حال پوچھیں۔"),
    concepts: [
      { id: "salaam", name: T("Salaam and its reply", "سلام اور جواب"),
        ar: "السَّلَامُ عَلَيْكُمْ  ←  وَعَلَيْكُمُ السَّلَامُ", translit: "as-salāmu ʿalaykum → wa ʿalaykumus-salām",
        alts: [
          T("السَّلَامُ عَلَيْكُمْ means 'peace be upon you'. The reply is وَعَلَيْكُمُ السَّلَامُ — 'and upon you be peace'.",
            "السَّلَامُ عَلَيْكُمْ کا مطلب ہے 'تم پر سلامتی ہو'۔ جواب ہے وَعَلَيْكُمُ السَّلَامُ — 'اور تم پر بھی سلامتی ہو'۔"),
          T("You say this every day in Pakistan — now you can read and write it properly in Arabic, with every vowel.", "پاکستان میں آپ یہ روز کہتے ہیں — اب آپ اسے عربی میں ہر حرکت کے ساتھ صحیح پڑھ اور لکھ سکتے ہیں۔"),
          T("The reply simply flips the order and adds وَ (and): peace upon you → and upon you peace.", "جواب میں ترتیب الٹ جاتی ہے اور وَ (اور) لگتا ہے: تم پر سلامتی → اور تم پر سلامتی۔"),
          T("Step by step: as-sa-lā-mu · ʿa-lay-kum. Reply: wa-ʿa-lay-ku-mus · sa-lām.", "قدم بہ قدم: اَس-سَ-لا-مُ · عَ-لَی-کُم۔ جواب: وَ-عَ-لَی-کُ-مُس · سَ-لام۔") ],
        example: { ar: "صَبَاحُ الْخَيْرِ", translit: "ṣabāḥul-khayr", mean: T("good morning", "صبح بخیر") },
        exampleAlts: [
          T("صَبَاحُ الْخَيْرِ — good morning. صَبَاح = morning, الْخَيْر = the good. Reply: صَبَاحُ النُّورِ (morning of light).", "صَبَاحُ الْخَيْرِ — صبح بخیر۔ صَبَاح = صبح، الْخَيْر = بھلائی۔ جواب: صَبَاحُ النُّورِ (روشن صبح)۔"),
          T("Urdu 'صبح بخیر' is a cousin of this phrase — صبح and خیر are both Arabic words!", "اردو 'صبح بخیر' اسی کا رشتہ دار ہے — صبح اور خیر دونوں عربی الفاظ ہیں!") ],
        points: [T("السَّلَامُ عَلَيْكُمْ = peace be upon you", "السَّلَامُ عَلَيْكُمْ = تم پر سلامتی ہو"), T("Reply: وَعَلَيْكُمُ السَّلَامُ", "جواب: وَعَلَيْكُمُ السَّلَامُ")],
        tip: T("Tip: مَعَ السَّلَامَةِ (maʿas-salāmah) means 'goodbye' — literally 'with safety'.", "ٹِپ: مَعَ السَّلَامَةِ کا مطلب ہے 'خدا حافظ' — لفظی طور پر 'سلامتی کے ساتھ'۔"),
        q: { prompt: T("Someone says السَّلَامُ عَلَيْكُمْ. You reply…", "کوئی السَّلَامُ عَلَيْكُمْ کہے تو جواب…"), choices: ["وَعَلَيْكُمُ السَّلَامُ", "مَعَ السَّلَامَةِ", "صَبَاحُ الْخَيْرِ"], answer: 0,
             right: T("Perfect reply!", "بہترین جواب!"),
             wrong: T("مَعَ السَّلَامَةِ is goodbye and صَبَاحُ الْخَيْرِ is good morning. The reply is وَعَلَيْكُمُ السَّلَامُ.", "مَعَ السَّلَامَةِ خدا حافظ ہے اور صَبَاحُ الْخَيْرِ صبح بخیر۔ جواب وَعَلَيْكُمُ السَّلَامُ ہے۔") } },
      { id: "name", name: T("What's your name?", "آپ کا نام کیا ہے؟"),
        ar: "مَا اسْمُكَ؟  ·  اِسْمِي أَحْمَدُ", translit: "mā smuka? · ismī Aḥmad",
        alts: [
          T("مَا = what, اسْم = name. Add ـكَ for 'your' (to a male): مَا اسْمُكَ؟. Answer with ـي for 'my': اِسْمِي ... (my name is ...).",
            "مَا = کیا، اسْم = نام۔ لڑکے سے 'تمہارا' کے لیے ـكَ لگائیں: مَا اسْمُكَ؟۔ جواب میں 'میرا' کے لیے ـي: اِسْمِي ... (میرا نام ... ہے)۔"),
          T("Arabic glues 'my' and 'your' onto the end of the word — like one word instead of two. اسم + ي = اِسْمِي.", "عربی 'میرا' اور 'تمہارا' لفظ کے آخر میں جوڑ دیتی ہے — دو کی بجائے ایک لفظ۔ اسم + ي = اِسْمِي۔"),
          T("Talking to a girl? Change the last vowel: مَا اسْمُكِ؟ (ismuki). One small mark changes who you're talking to!", "لڑکی سے بات؟ آخری حرکت بدلیں: مَا اسْمُكِ؟ (اسمُکِ)۔ ایک چھوٹا سا نشان بتاتا ہے کس سے بات ہو رہی ہے!"),
          T("Step by step: ask → mā + smu + ka. Answer → ism + ī + your name.", "قدم بہ قدم: سوال → ما + سمُ + کَ۔ جواب → اسم + ی + اپنا نام۔") ],
        example: { ar: "اِسْمِي فَاطِمَةُ", translit: "ismī Fāṭimah", mean: T("my name is Fatima", "میرا نام فاطمہ ہے") },
        exampleAlts: [
          T("اِسْمِي فَاطِمَةُ — my name is Fatima. No word for 'is' — Arabic doesn't need one here.", "اِسْمِي فَاطِمَةُ — میرا نام فاطمہ ہے۔ 'ہے' کا لفظ نہیں — یہاں عربی کو اس کی ضرورت نہیں۔"),
          T("Try it with your own name: اِسْمِي + your name.", "اپنے نام سے بولیں: اِسْمِي + آپ کا نام۔") ],
        points: [T("ـكَ = your (male) · ـكِ = your (female)", "ـكَ = تمہارا (لڑکا) · ـكِ = تمہارا (لڑکی)"), T("ـي = my", "ـي = میرا")],
        tip: T("Tip: to be polite with a teacher or elder, add 'please': مِنْ فَضْلِكَ (min faḍlika).", "ٹِپ: استاد یا بڑوں سے ادب کے لیے 'براہِ مہربانی' کہیں: مِنْ فَضْلِكَ۔"),
        q: { prompt: T("How do you ask a GIRL her name?", "لڑکی سے نام کیسے پوچھیں گے؟"), choices: ["مَا اسْمُكِ؟", "مَا اسْمُكَ؟", "اِسْمِي"], answer: 0,
             right: T("Yes — ismuki, with a kasra for a girl.", "جی — اسمُکِ، لڑکی کے لیے زیر۔"),
             wrong: T("ـكَ (fatha) is for a boy. For a girl use ـكِ (kasra): مَا اسْمُكِ؟", "ـكَ (زبر) لڑکے کے لیے ہے۔ لڑکی کے لیے ـكِ (زیر): مَا اسْمُكِ؟") } },
      { id: "howareyou", name: T("How are you?", "کیا حال ہے؟"),
        ar: "كَيْفَ حَالُكَ؟  ·  أَنَا بِخَيْرٍ، وَالْحَمْدُ لِلّٰهِ", translit: "kayfa ḥāluka? · anā bikhayr, wal-ḥamdu lillāh",
        alts: [
          T("كَيْفَ = how, حَال = condition. كَيْفَ حَالُكَ؟ = how are you? Answer: أَنَا بِخَيْرٍ (I'm fine), وَالْحَمْدُ لِلّٰهِ (and praise be to Allah).",
            "كَيْفَ = کیسا، حَال = حال۔ كَيْفَ حَالُكَ؟ = کیا حال ہے؟ جواب: أَنَا بِخَيْرٍ (میں ٹھیک ہوں)، وَالْحَمْدُ لِلّٰهِ (اور الحمدللہ)۔"),
          T("You already know حال from Urdu 'حال چال'! And خیر from 'خیریت'. Arabic is full of words you know.", "حال تو آپ اردو کے 'حال چال' سے جانتے ہیں! اور خیر 'خیریت' سے۔ عربی آپ کے جانے پہچانے الفاظ سے بھری ہے۔"),
          T("A full mini-conversation: salaam → reply → how are you → fine, alhamdulillah → thanks: شُكْرًا.", "ایک مکمل چھوٹی گفتگو: سلام → جواب → حال؟ → ٹھیک، الحمدللہ → شکریہ: شُكْرًا۔"),
          T("Step by step: kay-fa · ḥā-lu-ka. Answer: a-nā · bi-khay-rin.", "قدم بہ قدم: کَی-فَ · حا-لُ-کَ۔ جواب: اَ-نا · بِ-خَی-رِن۔") ],
        example: { ar: "شُكْرًا", translit: "shukran", mean: T("thank you", "شکریہ") },
        exampleAlts: [
          T("شُكْرًا — thank you. Urdu 'شکریہ' comes from the same root ش ك ر. Notice the tanween: shukr-an.", "شُكْرًا — شکریہ۔ اردو 'شکریہ' اسی مادہ ش ك ر سے ہے۔ تنوین دیکھیں: شُکرَن۔"),
          T("The reply to thanks is عَفْوًا (ʿafwan) — 'you're welcome'.", "شکریہ کا جواب عَفْوًا ہے — 'کوئی بات نہیں'۔") ],
        points: [T("كَيْفَ حَالُكَ؟ = how are you?", "كَيْفَ حَالُكَ؟ = کیا حال ہے؟"), T("أَنَا بِخَيْرٍ = I'm fine", "أَنَا بِخَيْرٍ = میں ٹھیک ہوں")],
        tip: T("Tip: to a girl, it's كَيْفَ حَالُكِ؟ — the same ـكِ you learned for names.", "ٹِپ: لڑکی سے كَيْفَ حَالُكِ؟ — وہی ـكِ جو نام میں سیکھا۔"),
        q: { prompt: T("What does أَنَا بِخَيْرٍ mean?", "أَنَا بِخَيْرٍ کا مطلب؟"), choices: [T("I'm fine", "میں ٹھیک ہوں"), T("Thank you", "شکریہ"), T("Goodbye", "خدا حافظ")], answer: 0,
             right: T("Yes — I'm fine.", "جی — میں ٹھیک ہوں۔"),
             wrong: T("أَنَا = I, بِخَيْرٍ = in good (health). I'm fine!", "أَنَا = میں، بِخَيْرٍ = خیریت سے۔ میں ٹھیک ہوں!") } }
    ],
    board: { title: T("A first conversation", "پہلی گفتگو"), segments: [
      { ar: "— السَّلَامُ عَلَيْكُمْ", note: T("Peace be upon you", "تم پر سلامتی ہو"), say: T("Ahmad greets Ali: as-salāmu ʿalaykum.", "احمد علی کو سلام کرتا ہے: السَّلَامُ عَلَيْكُمْ۔") },
      { ar: "\n— وَعَلَيْكُمُ السَّلَامُ", note: T("And upon you be peace", "اور تم پر بھی سلامتی"), say: T("Ali replies: wa ʿalaykumus-salām.", "علی جواب دیتا ہے: وَعَلَيْكُمُ السَّلَامُ۔") },
      { ar: "\n— مَا اسْمُكَ؟", note: T("What is your name? (to a boy)", "تمہارا نام کیا ہے؟ (لڑکے سے)"), say: T("Ahmad asks Ali — a boy — his name: mā smuka?", "احمد علی سے — جو لڑکا ہے — نام پوچھتا ہے: مَا اسْمُكَ؟") },
      { ar: "\n— اِسْمِي عَلِيٌّ", note: T("My name is Ali", "میرا نام علی ہے"), say: T("Ali: ismī ʿAlī — my name is Ali.", "علی: اِسْمِي عَلِيٌّ — میرا نام علی ہے۔") },
      { ar: "\n— كَيْفَ حَالُكَ؟", note: T("How are you?", "کیا حال ہے؟"), say: T("Ahmad: kayfa ḥāluka? How are you?", "احمد: كَيْفَ حَالُكَ؟ کیا حال ہے؟") },
      { ar: "\n— أَنَا بِخَيْرٍ، وَالْحَمْدُ لِلّٰهِ", note: T("I'm fine, praise be to Allah", "میں ٹھیک ہوں، الحمدللہ"), say: T("Ali: anā bikhayr, wal-ḥamdu lillāh. A complete conversation!", "علی: أَنَا بِخَيْرٍ، وَالْحَمْدُ لِلّٰهِ۔ مکمل گفتگو!") } ],
      read: T("Salaam · reply · name · how are you · fine", "سلام · جواب · نام · حال · خیریت"),
      mistake: { seg: 2, wrong: "\n— مَا اسْمُكِ؟", decoys: [4, 5], why: T("Ali is a boy, so it must be اسْمُكَ with a fatha. ـكِ (kasra) is only for a girl.", "علی لڑکا ہے، اس لیے زبر کے ساتھ اسْمُكَ ہوگا۔ ـكِ (زیر) صرف لڑکی کے لیے ہے۔") } },
    drills: [
      { type: "choose", prompt: T("What does شُكْرًا mean?", "شُكْرًا کا مطلب؟"), choices: [T("Thank you", "شکریہ"), T("Please", "براہِ مہربانی"), T("Goodbye", "خدا حافظ")], answer: 0 },
      { type: "choose", prompt: T("How do you say 'goodbye'?", "'خدا حافظ' کیسے کہیں گے؟"), choices: ["مَعَ السَّلَامَةِ", "صَبَاحُ الْخَيْرِ", "عَفْوًا"], answer: 0 },
      { type: "choose", prompt: T("What does كَيْفَ mean?", "كَيْفَ کا مطلب؟"), choices: [T("How", "کیسا / کیسے"), T("What", "کیا"), T("Where", "کہاں")], answer: 0 },
      { type: "build", prompt: T("Build: 'My name is Ali'.", "بنائیں: 'میرا نام علی ہے'۔"), tiles: ["اِسْمِي", "عَلِيٌّ", "مَا", "كَيْفَ"], answer: ["اِسْمِي", "عَلِيٌّ"], words: true, show: "اِسْمِي عَلِيٌّ" },
      { type: "build", prompt: T("Build: 'How are you?' (to a boy)", "بنائیں: 'کیا حال ہے؟' (لڑکے سے)"), tiles: ["كَيْفَ", "حَالُكَ؟", "حَالُكِ؟", "اسْمُكَ"], answer: ["كَيْفَ", "حَالُكَ؟"], words: true, show: "كَيْفَ حَالُكَ؟" } ],
    hints: [T("ـكَ = your (boy), ـكِ = your (girl), ـي = my.", "ـكَ = تمہارا (لڑکا)، ـكِ = تمہارا (لڑکی)، ـي = میرا۔"), T("Many words are shared with Urdu: حال، خیر، شکر.", "بہت سے الفاظ اردو میں بھی ہیں: حال، خیر، شکر۔")],
    cards: [
      { front: "وَعَلَيْكُمُ السَّلَامُ", sub: "wa ʿalaykumus-salām", back: T("and upon you be peace (reply)", "اور تم پر بھی سلامتی (جواب)") },
      { front: "مَا اسْمُكَ؟", sub: "mā smuka?", back: T("What is your name? (to a boy)", "تمہارا نام کیا ہے؟ (لڑکے سے)") },
      { front: "كَيْفَ حَالُكَ؟", sub: "kayfa ḥāluka?", back: T("How are you?", "کیا حال ہے؟") },
      { front: "شُكْرًا", sub: "shukran", back: T("thank you", "شکریہ") },
      { front: "مَعَ السَّلَامَةِ", sub: "maʿas-salāmah", back: T("goodbye", "خدا حافظ") } ]
  },

  /* ------------------------------------------------------------------ 17 */
  {
    slug: "pronouns", order: 17, unit: "msa", emoji: "👥",
    title: T("I, you, he, she — this and this", "میں، تم، وہ — یہ"),
    summary: T("Pronouns and هٰذَا / هٰذِهِ with masculine and feminine.", "ضمیریں اور هٰذَا / هٰذِهِ، مذکر اور مؤنث۔"),
    concepts: [
      { id: "i-you", name: T("I and you", "میں اور تم"),
        ar: "أَنَا  ·  أَنْتَ  ·  أَنْتِ", translit: "anā · anta · anti",
        alts: [
          T("أَنَا = I. أَنْتَ = you (to a male). أَنْتِ = you (to a female). Only the last vowel changes between the two 'you's.",
            "أَنَا = میں۔ أَنْتَ = تم (لڑکے سے)۔ أَنْتِ = تم (لڑکی سے)۔ دونوں 'تم' میں صرف آخری حرکت کا فرق ہے۔"),
          T("Urdu uses one 'تم' for everyone. Arabic, like many languages, marks whether 'you' is male or female.", "اردو میں 'تم' سب کے لیے ایک ہے۔ عربی بتاتی ہے کہ 'تم' لڑکا ہے یا لڑکی۔"),
          T("Fatha for a boy, kasra for a girl — the same pattern as اسْمُكَ / اسْمُكِ.", "لڑکے کے لیے زبر، لڑکی کے لیے زیر — وہی طریقہ جو اسْمُكَ / اسْمُكِ میں تھا۔"),
          T("Step by step: a-nā (I) · an-ta (you, m) · an-ti (you, f).", "قدم بہ قدم: اَ-نا (میں) · اَن-تَ (تم، لڑکا) · اَن-تِ (تم، لڑکی)۔") ],
        example: { ar: "أَنْتَ مُعَلِّمٌ", translit: "anta muʿallim", mean: T("you are a teacher (m)", "آپ استاد ہیں") },
        exampleAlts: [
          T("أَنْتَ مُعَلِّمٌ — you (male) are a teacher. Urdu 'معلّم' is the same word!", "أَنْتَ مُعَلِّمٌ — تم (لڑکا) استاد ہو۔ اردو کا 'معلّم' یہی لفظ ہے!"),
          T("For a female teacher: أَنْتِ مُعَلِّمَةٌ.", "خاتون استاد کے لیے: أَنْتِ مُعَلِّمَةٌ۔") ],
        points: [T("أَنَا = I", "أَنَا = میں"), T("أَنْتَ (m) · أَنْتِ (f) = you", "أَنْتَ (م) · أَنْتِ (مؤ) = تم")],
        tip: T("Tip: the alif at the end of أَنَا is written but read short when you keep talking: 'ana'.", "ٹِپ: أَنَا کے آخر کا الف لکھا جاتا ہے مگر جملے میں چھوٹا پڑھتے ہیں: 'اَنَ'۔"),
        q: { prompt: T("Which means 'you' to a GIRL?", "لڑکی کے لیے 'تم' کون سا ہے؟"), choices: ["أَنْتِ", "أَنْتَ", "أَنَا"], answer: 0,
             right: T("Right — anti, with a kasra.", "درست — اَنتِ، زیر کے ساتھ۔"),
             wrong: T("Kasra for a girl: أَنْتِ.", "لڑکی کے لیے زیر: أَنْتِ۔") } },
      { id: "he-she-we", name: T("He, she and we", "وہ اور ہم"),
        ar: "هُوَ  ·  هِيَ  ·  نَحْنُ", translit: "huwa · hiya · naḥnu",
        alts: [
          T("هُوَ = he, هِيَ = she, نَحْنُ = we. Arabic always says whether 'he/she' — Urdu's 'وہ' covers both.",
            "هُوَ = وہ (لڑکا)، هِيَ = وہ (لڑکی)، نَحْنُ = ہم۔ عربی ہمیشہ بتاتی ہے مذکر یا مؤنث — اردو کا 'وہ' دونوں کے لیے ہے۔"),
          T("Remember from Al-Fatiha: نَعْبُدُ (we worship) started with ن — and نَحْنُ (we) also starts with ن!", "الفاتحہ سے یاد ہے: نَعْبُدُ (ہم عبادت کرتے ہیں) ن سے شروع ہوتا ہے — اور نَحْنُ (ہم) بھی ن سے!"),
          T("هُوَ has a damma like a boy's cap; هِيَ has a kasra — easy to remember as 'hiya, she'.", "هُوَ پر پیش ہے؛ هِيَ کے نیچے زیر — یاد رکھیں 'ہِیَ یعنی وہ لڑکی'۔"),
          T("Step by step: hu-wa (he) · hi-ya (she) · naḥ-nu (we).", "قدم بہ قدم: ہُ-وَ (وہ م) · ہِ-یَ (وہ مؤ) · نَح-نُ (ہم)۔") ],
        example: { ar: "هُوَ طَالِبٌ", translit: "huwa ṭālib", mean: T("he is a student", "وہ طالب علم ہے") },
        exampleAlts: [
          T("هُوَ طَالِبٌ — he is a student. Two words, a full sentence.", "هُوَ طَالِبٌ — وہ طالب علم ہے۔ دو لفظ، پورا جملہ۔"),
          T("هِيَ طَالِبَةٌ — she is a student. Notice the ة at the end for 'she'.", "هِيَ طَالِبَةٌ — وہ طالبہ ہے۔ 'وہ لڑکی' کے لیے آخر میں ة دیکھیں۔") ],
        points: [T("هُوَ = he · هِيَ = she", "هُوَ = وہ (م) · هِيَ = وہ (مؤ)"), T("نَحْنُ = we", "نَحْنُ = ہم")],
        tip: T("Tip: Arabic has more pronouns (they, you-plural, you-two!) — we'll keep to the most common ones first.", "ٹِپ: عربی میں اور ضمیریں بھی ہیں (وہ سب، تم سب، تم دونوں!) — ہم پہلے سب سے عام والی سیکھتے ہیں۔"),
        q: { prompt: T("What does هِيَ mean?", "هِيَ کا مطلب؟"), choices: [T("she", "وہ (لڑکی)"), T("he", "وہ (لڑکا)"), T("we", "ہم")], answer: 0,
             right: T("Yes — hiya, she.", "جی — هِيَ، وہ (لڑکی)۔"),
             wrong: T("هُوَ is he and نَحْنُ is we. هِيَ is she.", "هُوَ لڑکا ہے اور نَحْنُ ہم۔ هِيَ لڑکی ہے۔") } },
      { id: "this", name: T("This: هٰذَا and هٰذِهِ", "یہ: هٰذَا اور هٰذِهِ"),
        ar: "هٰذَا كِتَابٌ  ·  هٰذِهِ سَيَّارَةٌ", translit: "hādhā kitāb · hādhihi sayyārah",
        alts: [
          T("هٰذَا = this (masculine), هٰذِهِ = this (feminine). Use هٰذِهِ when the thing is feminine — most words ending in ة are.",
            "هٰذَا = یہ (مذکر)، هٰذِهِ = یہ (مؤنث)۔ مؤنث چیز کے لیے هٰذِهِ — ة پر ختم ہونے والے زیادہ تر الفاظ مؤنث ہیں۔"),
          T("In Urdu, things have gender too (کتاب is feminine!). Arabic gender can differ: كِتَاب is masculine in Arabic.", "اردو میں بھی چیزوں کی جنس ہوتی ہے (کتاب مؤنث ہے!)۔ عربی میں فرق ہو سکتا ہے: كِتَاب عربی میں مذکر ہے۔"),
          T("The ة is like a little badge saying 'I'm feminine' — when you see it, reach for هٰذِهِ.", "ة ایک چھوٹا بیج ہے جو کہتا ہے 'میں مؤنث ہوں' — اسے دیکھیں تو هٰذِهِ لگائیں۔"),
          T("Step by step: look at the last letter. ة → هٰذِهِ. Otherwise (usually) → هٰذَا.", "قدم بہ قدم: آخری حرف دیکھیں۔ ة → هٰذِهِ۔ ورنہ (عموماً) → هٰذَا۔") ],
        example: { ar: "هٰذِهِ مَدْرَسَةٌ", translit: "hādhihi madrasah", mean: T("this is a school", "یہ اسکول (مدرسہ) ہے") },
        exampleAlts: [
          T("هٰذِهِ مَدْرَسَةٌ — this is a school. مَدْرَسَة ends in ة, so we use هٰذِهِ.", "هٰذِهِ مَدْرَسَةٌ — یہ اسکول ہے۔ مَدْرَسَة ة پر ختم ہوتا ہے، اس لیے هٰذِهِ۔"),
          T("مَدْرَسَة shares its root with دَرْس (lesson) — the place where lessons happen!", "مَدْرَسَة کا مادہ وہی ہے جو دَرْس کا — جہاں سبق ہوتے ہیں!") ],
        points: [T("هٰذَا + masculine · هٰذِهِ + feminine", "هٰذَا + مذکر · هٰذِهِ + مؤنث"), T("Ending ة usually = feminine", "آخر میں ة عموماً = مؤنث")],
        tip: T("Tip: the small standing alif in هٰذَا is read: hā-dhā. Some prints write it هَذَا without it — same word.", "ٹِپ: هٰذَا کا کھڑا الف پڑھا جاتا ہے: ہا-ذا۔ کچھ کتابوں میں هَذَا لکھتے ہیں — لفظ وہی ہے۔"),
        q: { prompt: T("Complete: ___ سَيَّارَةٌ (this is a car)", "مکمل کریں: ___ سَيَّارَةٌ (یہ گاڑی ہے)"), choices: ["هٰذِهِ", "هٰذَا", "هُوَ"], answer: 0,
             right: T("Yes — سَيَّارَة ends in ة, so هٰذِهِ.", "جی — سَيَّارَة ة پر ختم ہوتا ہے، اس لیے هٰذِهِ۔"),
             wrong: T("Look at the ending ة — feminine — so هٰذِهِ.", "آخر میں ة دیکھیں — مؤنث — اس لیے هٰذِهِ۔") } }
    ],
    board: { title: T("Pointing at things", "چیزوں کی طرف اشارہ"), segments: [
      { ar: "هٰذَا كِتَابٌ", note: T("This is a book", "یہ کتاب ہے"), say: T("hādhā kitāb — this is a book. كِتَاب is masculine.", "هٰذَا كِتَابٌ — یہ کتاب ہے۔ كِتَاب مذکر ہے۔") },
      { ar: "\nهٰذِهِ مَدْرَسَةٌ", note: T("This is a school", "یہ اسکول ہے"), say: T("hādhihi madrasah — ends in ة, so هٰذِهِ.", "هٰذِهِ مَدْرَسَةٌ — ة پر ختم، اس لیے هٰذِهِ۔") },
      { ar: "\nهُوَ طَالِبٌ", note: T("He is a student", "وہ طالب علم ہے"), say: T("huwa ṭālib — he is a student.", "هُوَ طَالِبٌ — وہ طالب علم ہے۔") },
      { ar: "\nهِيَ مُعَلِّمَةٌ", note: T("She is a teacher", "وہ استانی ہے"), say: T("hiya muʿallimah — she is a teacher. Feminine ة again.", "هِيَ مُعَلِّمَةٌ — وہ استانی ہے۔ پھر سے مؤنث ة۔") } ],
      read: T("this (m) · this (f) · he · she", "یہ (م) · یہ (مؤ) · وہ (م) · وہ (مؤ)"),
      mistake: { seg: 1, wrong: "\nهٰذَا مَدْرَسَةٌ", decoys: [0, 3], why: T("مَدْرَسَة ends in ة, so it's feminine and needs هٰذِهِ, not هٰذَا.", "مَدْرَسَة ة پر ختم ہوتا ہے، یعنی مؤنث ہے، اس لیے هٰذِهِ آئے گا، هٰذَا نہیں۔") } },
    drills: [
      { type: "choose", prompt: T("What does نَحْنُ mean?", "نَحْنُ کا مطلب؟"), choices: [T("we", "ہم"), T("I", "میں"), T("you", "تم")], answer: 0 },
      { type: "choose", prompt: T("Which means 'he'?", "'وہ (لڑکا)' کون سا ہے؟"), choices: ["هُوَ", "هِيَ", "أَنْتَ"], answer: 0 },
      { type: "choose", prompt: T("Complete: ___ كِتَابٌ (this is a book)", "مکمل کریں: ___ كِتَابٌ"), choices: ["هٰذَا", "هٰذِهِ", "أَنَا"], answer: 0 },
      { type: "build", prompt: T("Build: 'She is a student'.", "بنائیں: 'وہ (لڑکی) طالبہ ہے'۔"), tiles: ["هِيَ", "طَالِبَةٌ", "هُوَ", "طَالِبٌ"], answer: ["هِيَ", "طَالِبَةٌ"], words: true, show: "هِيَ طَالِبَةٌ" },
      { type: "build", prompt: T("Build: 'This is a school'.", "بنائیں: 'یہ اسکول ہے'۔"), tiles: ["هٰذِهِ", "مَدْرَسَةٌ", "هٰذَا", "كِتَابٌ"], answer: ["هٰذِهِ", "مَدْرَسَةٌ"], words: true, show: "هٰذِهِ مَدْرَسَةٌ" } ],
    hints: [T("Ending ة → feminine → هٰذِهِ / هِيَ.", "آخر میں ة → مؤنث → هٰذِهِ / هِيَ۔"), T("Fatha for a boy, kasra for a girl: أَنْتَ / أَنْتِ.", "لڑکے کے لیے زبر، لڑکی کے لیے زیر: أَنْتَ / أَنْتِ۔")],
    cards: [
      { front: "أَنَا", sub: "anā", back: T("I", "میں") },
      { front: "هُوَ / هِيَ", sub: "huwa / hiya", back: T("he / she", "وہ (م) / وہ (مؤ)") },
      { front: "نَحْنُ", sub: "naḥnu", back: T("we", "ہم") },
      { front: "هٰذَا / هٰذِهِ", sub: "hādhā / hādhihi", back: T("this (m) / this (f)", "یہ (م) / یہ (مؤ)") } ]
  },

  /* ------------------------------------------------------------------ 18 */
  {
    slug: "sentences-numbers", order: 18, unit: "msa", emoji: "١٢٣",
    title: T("First sentences and numbers", "پہلے جملے اور گنتی"),
    summary: T("Sentences without 'is', feminine ة, and counting 1–10.", "'ہے' کے بغیر جملے، مؤنث ة، اور ۱ سے ۱۰ تک گنتی۔"),
    concepts: [
      { id: "nominal", name: T("Sentences without 'is'", "'ہے' کے بغیر جملے"),
        ar: "أَنَا طَالِبٌ", translit: "anā ṭālib",
        alts: [
          T("In Arabic present-tense descriptions, there's no word for 'am / is / are'. أَنَا طَالِبٌ = 'I (am) a student'.",
            "عربی میں حال کے بیانیہ جملوں میں 'ہوں / ہے / ہیں' کا لفظ نہیں آتا۔ أَنَا طَالِبٌ = 'میں طالب علم (ہوں)'۔"),
          T("Urdu needs 'ہوں' at the end: 'میں طالب علم ہوں'. Arabic just puts the two words side by side.", "اردو میں آخر میں 'ہوں' چاہیے: 'میں طالب علم ہوں'۔ عربی بس دو لفظ ساتھ رکھ دیتی ہے۔"),
          T("It's like a label on a jar: 'Ahmad — student'. The meaning 'is' is understood.", "جیسے مرتبان پر لیبل: 'احمد — طالب علم'۔ 'ہے' کا مطلب خود سمجھ آتا ہے۔"),
          T("Step by step: [who] + [what]. أَنَا + طَالِبٌ. هُوَ + مُعَلِّمٌ. Done!", "قدم بہ قدم: [کون] + [کیا]۔ أَنَا + طَالِبٌ۔ هُوَ + مُعَلِّمٌ۔ بس!") ],
        example: { ar: "الْبَيْتُ كَبِيرٌ", translit: "al-baytu kabīr", mean: T("the house is big", "گھر بڑا ہے") },
        exampleAlts: [
          T("الْبَيْتُ كَبِيرٌ — the house (is) big. 'The' is ال at the start; كَبِير = big (Urdu 'کبیرہ' shares the root).", "الْبَيْتُ كَبِيرٌ — گھر بڑا (ہے)۔ ال یعنی 'وہ خاص'؛ كَبِير = بڑا (اردو 'کبیرہ' اسی مادے سے)۔"),
          T("Subject first with ال, description after with tanween — the most common sentence shape in Arabic.", "پہلے ال والا مبتدا، پھر تنوین والی خبر — عربی کا سب سے عام جملہ۔") ],
        points: [T("No 'is/am/are' in present descriptions", "حال کے بیان میں 'ہے/ہوں' نہیں"), T("[who] + [what] = a sentence", "[کون] + [کیا] = جملہ")],
        tip: T("Tip: ال means 'the'. بَيْتٌ = a house, الْبَيْتُ = the house. Notice the tanween disappears with ال.", "ٹِپ: ال یعنی 'وہ خاص'۔ بَيْتٌ = کوئی گھر، الْبَيْتُ = وہ گھر۔ ال لگنے سے تنوین ہٹ جاتی ہے۔"),
        q: { prompt: T("What does أَنَا طَالِبٌ mean?", "أَنَا طَالِبٌ کا مطلب؟"), choices: [T("I am a student", "میں طالب علم ہوں"), T("He is a teacher", "وہ استاد ہے"), T("This is a book", "یہ کتاب ہے")], answer: 0,
             right: T("Yes — no 'am' needed!", "جی — 'ہوں' کی ضرورت ہی نہیں!"),
             wrong: T("أَنَا = I, طَالِب = student. I (am) a student.", "أَنَا = میں، طَالِب = طالب علم۔ میں طالب علم (ہوں)۔") } },
      { id: "feminine", name: T("Making words feminine with ة", "ة سے مؤنث بنانا"),
        ar: "طَالِبٌ ← طَالِبَةٌ", translit: "ṭālib → ṭālibah",
        alts: [
          T("Add ة (taa marbuta) to many describing words to make them feminine: طَالِبٌ → طَالِبَةٌ, مُعَلِّمٌ → مُعَلِّمَةٌ. The letter before ة takes a fatha.",
            "بہت سے صفتی الفاظ میں ة (تائے مربوطہ) لگا کر مؤنث بنائیں: طَالِبٌ → طَالِبَةٌ، مُعَلِّمٌ → مُعَلِّمَةٌ۔ ة سے پہلے والے حرف پر زبر آتی ہے۔"),
          T("Urdu borrowed this too: طالب → طالبہ, معلّم → معلّمہ. The Urdu ہ at the end is Arabic's ة!", "اردو نے بھی یہ لیا ہے: طالب → طالبہ، معلّم → معلّمہ۔ اردو کا آخری ہ دراصل عربی کی ة ہے!"),
          T("ة is pronounced 't' when you keep talking (ṭālibatun) and 'h' when you stop (ṭālibah).", "ملا کر پڑھیں تو ة کی آواز 'ت' (طالِبَتُن)، رک جائیں تو 'ہ' (طالِبَہ)۔"),
          T("Step by step: take the masculine, put fatha on the last letter, add ة: مُعَلِّم → مُعَلِّمَ + ة.", "قدم بہ قدم: مذکر لیں، آخری حرف پر زبر، اور ة لگائیں: مُعَلِّم → مُعَلِّمَ + ة۔") ],
        example: { ar: "فَاطِمَةُ طَالِبَةٌ", translit: "Fāṭimatu ṭālibah", mean: T("Fatima is a student", "فاطمہ طالبہ ہے") },
        exampleAlts: [
          T("فَاطِمَةُ طَالِبَةٌ — Fatima is a student. Both words end in ة: a feminine name and a feminine description.", "فَاطِمَةُ طَالِبَةٌ — فاطمہ طالبہ ہے۔ دونوں الفاظ ة پر ختم: مؤنث نام اور مؤنث صفت۔"),
          T("The description must match: a girl is طَالِبَة, not طَالِب.", "صفت کو میل کھانا چاہیے: لڑکی طَالِبَة ہے، طَالِب نہیں۔") ],
        points: [T("masculine + ة = feminine", "مذکر + ة = مؤنث"), T("ة = 't' when continuing, 'h' when stopping", "ة = ملا کر 'ت'، رک کر 'ہ'")],
        tip: T("Tip: not every feminine word has ة — شَمْس (sun) is feminine without it. Learn those one by one.", "ٹِپ: ہر مؤنث لفظ میں ة نہیں ہوتی — شَمْس (سورج) بغیر ة کے مؤنث ہے۔ ایسے الفاظ ایک ایک کر کے یاد کریں۔"),
        q: { prompt: T("Feminine of مُعَلِّمٌ (teacher)?", "مُعَلِّمٌ کا مؤنث؟"), choices: ["مُعَلِّمَةٌ", "مُعَلِّمٌ", "مُعَلِّمُونَ"], answer: 0,
             right: T("Yes — add ة: muʿallimah.", "جی — ة لگائیں: مُعَلِّمَة۔"),
             wrong: T("Add ة with a fatha before it: مُعَلِّمَةٌ.", "ة لگائیں اور اس سے پہلے زبر: مُعَلِّمَةٌ۔") } },
      { id: "numbers", name: T("Numbers 1–10", "گنتی ۱ سے ۱۰"),
        ar: "١ ٢ ٣ ٤ ٥ ٦ ٧ ٨ ٩ ١٠", translit: "wāḥid · ithnān · thalātha · arbaʿa · khamsa · sitta · sabʿa · thamāniya · tisʿa · ʿashara",
        alts: [
          T("وَاحِد 1, اِثْنَان 2, ثَلَاثَة 3, أَرْبَعَة 4, خَمْسَة 5, سِتَّة 6, سَبْعَة 7, ثَمَانِيَة 8, تِسْعَة 9, عَشَرَة 10.",
            "وَاحِد ۱، اِثْنَان ۲، ثَلَاثَة ۳، أَرْبَعَة ۴، خَمْسَة ۵، سِتَّة ۶، سَبْعَة ۷، ثَمَانِيَة ۸، تِسْعَة ۹، عَشَرَة ۱۰۔"),
          T("Arabic digits look almost like Urdu ones — but 4, 5, 6 are shaped differently: Arabic ٤ ٥ ٦ vs Urdu ۴ ۵ ۶.", "عربی ہندسے تقریباً اردو جیسے ہیں — مگر ۴، ۵، ۶ کی شکل مختلف: عربی ٤ ٥ ٦ اور اردو ۴ ۵ ۶۔"),
          T("You know some already from Urdu: واحد (single), اربعہ in 'خلفائے اربعہ' (the four caliphs), عشرہ in 'عشرۂ مبشرہ' (the ten). Arabic numbers hide in many Urdu words.", "کچھ آپ اردو سے جانتے ہیں: واحد (اکیلا)، 'خلفائے اربعہ' کا اربعہ (چار)، 'عشرۂ مبشرہ' کا عشرہ (دس)۔ عربی گنتی اردو کے کئی الفاظ میں چھپی ہے۔"),
          T("Step by step: learn them in pairs — 1-2, 3-4, 5-6, 7-8, 9-10 — and say each pair five times.", "قدم بہ قدم: جوڑوں میں یاد کریں — ۱-۲، ۳-۴، ۵-۶، ۷-۸، ۹-۱۰ — اور ہر جوڑا پانچ بار بولیں۔") ],
        example: { ar: "ثَلَاثَةُ كُتُبٍ", translit: "thalāthatu kutub", mean: T("three books", "تین کتابیں") },
        exampleAlts: [
          T("ثَلَاثَةُ كُتُبٍ — three books. And كُتُب is the plural you met in the harakat lesson!", "ثَلَاثَةُ كُتُبٍ — تین کتابیں۔ اور كُتُب وہی جمع ہے جو حرکات کے سبق میں ملی تھی!"),
          T("Arabic numbers 3–10 have a tricky gender rule — for now, just learn to count and read the digits.", "عربی گنتی ۳ سے ۱۰ کا جنس والا اصول مشکل ہے — ابھی صرف گنتی اور ہندسے سیکھیں۔") ],
        points: [T("وَاحِد ١ · اِثْنَان ٢ · ثَلَاثَة ٣ · ... · عَشَرَة ١٠", "وَاحِد ١ · اِثْنَان ٢ · ثَلَاثَة ٣ · ... · عَشَرَة ١٠"), T("Arabic ٤ ٥ ٦ differ from Urdu ۴ ۵ ۶", "عربی ٤ ٥ ٦ اردو ۴ ۵ ۶ سے مختلف")],
        tip: T("Tip: numbers are written left to right even inside Arabic text: ١٠ is 'ten'.", "ٹِپ: عربی عبارت میں بھی ہندسے بائیں سے دائیں لکھے جاتے ہیں: ١٠ یعنی دس۔"),
        q: { prompt: T("What number is خَمْسَة?", "خَمْسَة کون سا عدد ہے؟"), choices: ["5", "3", "7"], answer: 0,
             right: T("Yes — khamsa is five (٥).", "جی — خَمْسَة پانچ ہے (٥)۔"),
             wrong: T("ثَلَاثَة is 3, سَبْعَة is 7. خَمْسَة is 5.", "ثَلَاثَة ۳، سَبْعَة ۷۔ خَمْسَة ۵ ہے۔") } }
    ],
    board: { title: T("Sentences and counting", "جملے اور گنتی"), segments: [
      { ar: "أَنَا طَالِبٌ", note: T("I am a student", "میں طالب علم ہوں"), say: T("anā ṭālib — I am a student. No 'am' needed.", "أَنَا طَالِبٌ — میں طالب علم ہوں۔ 'ہوں' کی ضرورت نہیں۔") },
      { ar: "\nفَاطِمَةُ طَالِبَةٌ", note: T("Fatima is a student", "فاطمہ طالبہ ہے"), say: T("Fāṭimatu ṭālibah — Fatima is a student. Feminine, so ة.", "فَاطِمَةُ طَالِبَةٌ — فاطمہ طالبہ ہے۔ مؤنث، اس لیے ة۔") },
      { ar: "\nالْبَيْتُ كَبِيرٌ", note: T("The house is big", "گھر بڑا ہے"), say: T("al-baytu kabīr — the house is big.", "الْبَيْتُ كَبِيرٌ — گھر بڑا ہے۔") },
      { ar: "\n١ وَاحِد   ٢ اِثْنَان   ٣ ثَلَاثَة", note: "1 · 2 · 3", say: T("Now let's count: wāḥid, ithnān, thalātha.", "اب گنتی: وَاحِد، اِثْنَان، ثَلَاثَة۔") },
      { ar: "\n٤ أَرْبَعَة   ٥ خَمْسَة", note: "4 · 5", say: T("arbaʿa, khamsa. Notice the Arabic shapes of 4 and 5.", "أَرْبَعَة، خَمْسَة۔ ۴ اور ۵ کی عربی شکل دیکھیں۔") } ],
      read: T("I am a student · Fatima is a student · the house is big · 1–5", "میں طالب علم ہوں · فاطمہ طالبہ ہے · گھر بڑا ہے · ۱ سے ۵"),
      mistake: { seg: 1, wrong: "\nفَاطِمَةُ طَالِبٌ", decoys: [0, 2], why: T("Fatima is a girl, so the description must be feminine too: طَالِبَةٌ, with ة.", "فاطمہ لڑکی ہے، اس لیے صفت بھی مؤنث ہونی چاہیے: طَالِبَةٌ، ة کے ساتھ۔") } },
    drills: [
      { type: "choose", prompt: T("What number is ٧?", "٧ کون سا عدد ہے؟"), choices: ["7", "6", "8"], answer: 0 },
      { type: "choose", prompt: T("How do you say 10?", "۱۰ کو عربی میں کیا کہتے ہیں؟"), choices: ["عَشَرَة", "تِسْعَة", "ثَمَانِيَة"], answer: 0 },
      { type: "choose", prompt: T("Feminine of طَالِبٌ?", "طَالِبٌ کا مؤنث؟"), choices: ["طَالِبَةٌ", "طُلَّابٌ", "طَالِبٌ"], answer: 0 },
      { type: "build", prompt: T("Build: 'I am a student' (girl).", "بنائیں: 'میں طالبہ ہوں'۔"), tiles: ["أَنَا", "طَالِبَةٌ", "طَالِبٌ", "هُوَ"], answer: ["أَنَا", "طَالِبَةٌ"], words: true, show: "أَنَا طَالِبَةٌ" },
      { type: "build", prompt: T("Build: 'The house is big'.", "بنائیں: 'گھر بڑا ہے'۔"), tiles: ["الْبَيْتُ", "كَبِيرٌ", "بَيْتٌ", "هٰذِهِ"], answer: ["الْبَيْتُ", "كَبِيرٌ"], words: true, show: "الْبَيْتُ كَبِيرٌ" } ],
    hints: [T("[who] + [what] — no 'is' needed.", "[کون] + [کیا] — 'ہے' کی ضرورت نہیں۔"), T("A girl takes the ة form: طَالِبَة، مُعَلِّمَة.", "لڑکی کے لیے ة والی شکل: طَالِبَة، مُعَلِّمَة۔")],
    cards: [
      { front: "أَنَا طَالِبٌ", sub: "anā ṭālib", back: T("I am a student", "میں طالب علم ہوں") },
      { front: "مُعَلِّمَةٌ", sub: "muʿallimah", back: T("female teacher", "استانی") },
      { front: "خَمْسَة · ٥", sub: "khamsa", back: T("five", "پانچ") },
      { front: "عَشَرَة · ١٠", sub: "ʿashara", back: T("ten", "دس") },
      { front: "كَبِيرٌ", sub: "kabīr", back: T("big", "بڑا") } ]
  }
];
