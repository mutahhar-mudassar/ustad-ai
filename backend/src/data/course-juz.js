// Ustad AI curriculum — Unit 2: Short surahs from Juz ʿAmma + tajweed basics, topics 10–15.
// Same shape as course-quranic.js. T(english, urdu). Quran boards set `quran: true`, so spot-the-mistake only ever
// changes the MEANING shown under an ayah — never the Quranic text itself.
// Quranic text uses the same simple script with full harakat as the Fatiha lesson (sukoon written, standing alif ٰ).

const T = (en, ur) => ({ en, ur });
const BISMILLAH = { ar: "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ", note: T("In the name of Allah, the Most Gracious, the Most Merciful", "اللہ کے نام سے جو بڑا مہربان، نہایت رحم والا ہے"), say: T("We begin with Bismillah.", "ہم بسم اللہ سے شروع کرتے ہیں۔") };

module.exports = [
  /* ------------------------------------------------------------------ 10 */
  {
    slug: "kawthar", order: 10, unit: "juz", emoji: "💧",
    title: T("Surah Al-Kawthar", "سورۃ الکوثر"),
    summary: T("The shortest surah: three ayat about Allah's gift, prayer and sacrifice.", "سب سے چھوٹی سورت: اللہ کی عطا، نماز اور قربانی کے بارے میں تین آیات۔"),
    concepts: [
      { id: "atayna", name: T("Innā aʿṭaynāka", "اِنّا اَعطینٰک"),
        ar: "إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ", translit: "innā aʿṭaynākal-kawthar",
        alts: [
          T("Word by word: إِنَّا (indeed We) · أَعْطَيْنَاكَ (have given you) · الْكَوْثَرَ (Al-Kawthar — abundant good, a river in Paradise).",
            "لفظ بہ لفظ: إِنَّا (بے شک ہم نے) · أَعْطَيْنَاكَ (آپ کو عطا کیا) · الْكَوْثَرَ (کوثر — بہت زیادہ بھلائی، جنت کی ایک نہر)۔"),
          T("You know عطا from Urdu — 'عطا کرنا', to grant. أَعْطَيْنَا comes from the same root: 'We granted'.", "اردو کا 'عطا' تو آپ جانتے ہیں — 'عطا کرنا'۔ أَعْطَيْنَا اسی مادے سے ہے: 'ہم نے عطا کیا'۔"),
          T("It's the shortest surah in the Quran, so many students learn it first — and it's perfect for your daily salah.", "یہ قرآن کی سب سے چھوٹی سورت ہے، اس لیے بہت سے طالب علم اسے سب سے پہلے یاد کرتے ہیں — اور یہ روزانہ نماز کے لیے بہترین ہے۔"),
          T("Step by step: in-nā · aʿ-ṭay-nā-ka · al-kaw-thar. Hold the نّ for a moment — that hum is called ghunnah.", "قدم بہ قدم: اِن-نا · اَع-طَی-نا-کَ · اَل-کَو-ثَر۔ نّ کو ذرا ٹھہرائیں — اس گنگناہٹ کو غنہ کہتے ہیں۔") ],
        example: { ar: "إِنَّا", translit: "innā", mean: T("indeed We", "بے شک ہم") },
        exampleAlts: [
          T("إِنَّا — in-nā. The ن has a shadda, so it's doubled and held with a hum through the nose.", "إِنَّا — اِن-نا۔ ن پر شدّہ ہے، اس لیے دوہرا ہے اور ناک کی گنگناہٹ کے ساتھ ٹھہرتا ہے۔"),
          T("إِنَّا = إِنَّ (indeed) + نَا (We). It's the same نَا you hear at the end of أَعْطَيْنَا.", "إِنَّا = إِنَّ (بے شک) + نَا (ہم)۔ یہ وہی نَا ہے جو أَعْطَيْنَا کے آخر میں ہے۔") ],
        points: [T("أَعْطَيْنَا = We have given", "أَعْطَيْنَا = ہم نے عطا کیا"), T("ـكَ at the end = you", "آخر میں ـكَ = آپ کو")],
        tip: T("Tip: الْكَوْثَر shares its root with Urdu 'کثرت' and 'اکثر' — it means a great abundance.", "ٹِپ: الْكَوْثَر کا مادہ وہی ہے جو اردو 'کثرت' اور 'اکثر' کا ہے — یعنی بہت زیادہ۔"),
        q: { prompt: T("What does أَعْطَيْنَاكَ mean?", "أَعْطَيْنَاكَ کا مطلب؟"), choices: [T("We have given you", "ہم نے آپ کو عطا کیا"), T("So pray", "پس نماز پڑھیں"), T("Your enemy", "آپ کا دشمن")], answer: 0,
             right: T("Yes — We have given you.", "جی — ہم نے آپ کو عطا کیا۔"),
             wrong: T("أَعْطَيْنَا = We gave, ـكَ = you. Together: 'We have given you'.", "أَعْطَيْنَا = ہم نے دیا، ـكَ = آپ کو۔ ملا کر: 'ہم نے آپ کو عطا کیا'۔") } },
      { id: "fasalli", name: T("Fa-ṣalli li-rabbika", "فَصَلِّ لِرَبِّكَ"),
        ar: "فَصَلِّ لِرَبِّكَ وَانْحَرْ", translit: "fa-ṣalli li-rabbika wanḥar",
        alts: [
          T("Word by word: فَ (so) · صَلِّ (pray) · لِ (for) · رَبِّكَ (your Lord) · وَ (and) · انْحَرْ (sacrifice).",
            "لفظ بہ لفظ: فَ (پس) · صَلِّ (نماز پڑھیں) · لِ (کے لیے) · رَبِّكَ (اپنے رب) · وَ (اور) · انْحَرْ (قربانی کریں)۔"),
          T("صَلِّ is from صلوٰۃ — the word for prayer you already use. رَبّ is the رب of 'یا رب', and ـكَ again means 'your'.", "صَلِّ لفظ صلوٰۃ سے ہے — نماز کا وہی لفظ جو آپ پہلے سے بولتے ہیں۔ رَبّ وہی رب ہے جو 'یا رب' میں ہے، اور ـكَ پھر 'آپ کا'۔"),
          T("Many scholars explain this ayah through Eid ul-Adha: first the Eid prayer, then the qurbani.", "بہت سے علماء اس آیت کو عید الاضحیٰ سے سمجھاتے ہیں: پہلے عید کی نماز، پھر قربانی۔"),
          T("Step by step: fa-ṣal-li · li-rab-bi-ka · wan-ḥar. The ر at the end has a sukoon when you stop.", "قدم بہ قدم: فَ-صَل-لِ · لِ-رَب-بِ-کَ · وَن-حَر۔ آخر میں رکیں تو ر پر جزم ہے۔") ],
        example: { ar: "رَبِّكَ", translit: "rabbika", mean: T("your Lord", "آپ کا رب") },
        exampleAlts: [
          T("رَبّ (Lord) + كَ (your) = رَبِّكَ. Shadda on ب: rab-bi-ka.", "رَبّ (رب) + كَ (آپ کا) = رَبِّكَ۔ ب پر شدّہ: رَب-بِ-کَ۔"),
          T("In وَانْحَرْ the وَ joins straight to the ن — the alif is silent: wan-ḥar.", "وَانْحَرْ میں وَ سیدھا ن سے ملتا ہے — الف خاموش ہے: وَن-حَر۔") ],
        points: [T("صَلِّ = pray", "صَلِّ = نماز پڑھیں"), T("انْحَرْ = sacrifice", "انْحَرْ = قربانی کریں")],
        tip: T("Tip: فَ at the start means 'so / therefore' — it links this ayah to the gift in the ayah before.", "ٹِپ: شروع کا فَ 'پس / لہٰذا' کا مطلب دیتا ہے — یہ آیت کو پچھلی آیت کی نعمت سے جوڑتا ہے۔"),
        q: { prompt: T("What does وَانْحَرْ mean?", "وَانْحَرْ کا مطلب؟"), choices: [T("And sacrifice", "اور قربانی کریں"), T("And pray", "اور نماز پڑھیں"), T("And give", "اور عطا کریں")], answer: 0,
             right: T("Correct — and sacrifice.", "درست — اور قربانی کریں۔"),
             wrong: T("صَلِّ is 'pray'. انْحَرْ is 'sacrifice' — think of qurbani.", "صَلِّ 'نماز پڑھیں' ہے۔ انْحَرْ 'قربانی کریں' ہے — قربانی کو یاد کریں۔") } },
      { id: "abtar", name: T("Inna shāniʾaka", "اِنَّ شانِئَک"),
        ar: "إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ", translit: "inna shāniʾaka huwal-abtar",
        alts: [
          T("Word by word: إِنَّ (indeed) · شَانِئَكَ (the one who hates you) · هُوَ (he) · الْأَبْتَرُ (is the one cut off).",
            "لفظ بہ لفظ: إِنَّ (بے شک) · شَانِئَكَ (آپ سے دشمنی رکھنے والا) · هُوَ (وہی) · الْأَبْتَرُ (جڑ کٹا ہے)۔"),
          T("شَانِئَكَ has a hamza sitting on a ئ 'chair': shā-ni-ʾa-ka — a tiny catch in the throat. هُوَ is like Urdu 'وہ'.", "شَانِئَكَ میں ہمزہ ئ کی 'کرسی' پر بیٹھا ہے: شا-نِ-ءَ-کَ — حلق میں ہلکا سا جھٹکا۔ هُوَ اردو کے 'وہ' جیسا ہے۔"),
          T("Those who mocked the Prophet ﷺ are forgotten, while his name is called out in every adhan around the world.", "جو نبی ﷺ کا مذاق اڑاتے تھے وہ بھلا دیے گئے، اور آپ ﷺ کا نام دنیا بھر میں ہر اذان میں لیا جاتا ہے۔"),
          T("Step by step: in-na · shā-ni-ʾa-ka · hu-wal · ab-tar.", "قدم بہ قدم: اِن-نَ · شا-نِ-ءَ-کَ · هُ-وَل · اَب-تَر۔") ],
        example: { ar: "الْأَبْتَرُ", translit: "al-abtar", mean: T("the one cut off", "جڑ کٹا، بے نام و نشان") },
        exampleAlts: [
          T("In الْأَبْتَرُ the ب has a sukoon — give it a small bounce: al-ab-tar. That bounce is called qalqala!", "الْأَبْتَرُ میں ب پر جزم ہے — اسے ہلکا سا اچھالیں: اَل-اَب-تَر۔ اس اچھال کو قلقلہ کہتے ہیں!"),
          T("When you stop at the end of the surah, the last ر takes a sukoon: al-abtar.", "سورت کے آخر میں رکیں تو آخری ر پر جزم آتا ہے: اَل-اَبتَر۔") ],
        points: [T("شَانِئ = one who hates", "شَانِئ = دشمنی رکھنے والا"), T("الْأَبْتَر = cut off, forgotten", "الْأَبْتَر = جڑ کٹا، بے نام و نشان")],
        tip: T("Tip: إِنَّ (inna) and إِنَّا (innā) look alike, but إِنَّا has an extra ا — 'indeed WE'.", "ٹِپ: إِنَّ اور إِنَّا ملتے جلتے ہیں، مگر إِنَّا میں ایک اضافی ا ہے — 'بے شک ہم'۔"),
        q: { prompt: T("In this surah, who is الْأَبْتَرُ?", "اس سورت میں الْأَبْتَرُ کون ہے؟"), choices: [T("The one who hates the Prophet ﷺ", "نبی ﷺ سے دشمنی رکھنے والا"), T("The Prophet ﷺ", "نبی ﷺ"), T("The one who prays", "نماز پڑھنے والا")], answer: 0,
             right: T("Yes — the hater is the one cut off.", "جی — دشمن ہی جڑ کٹا ہے۔"),
             wrong: T("Read it again: إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ — 'the one who hates YOU is the one cut off'.", "دوبارہ پڑھیں: إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ — 'آپ سے دشمنی رکھنے والا ہی جڑ کٹا ہے'۔") } }
    ],
    board: { title: T("Surah Al-Kawthar", "سورۃ الکوثر"), quran: true, segments: [
      BISMILLAH,
      { ar: "\nإِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ", note: T("Indeed, We have given you Al-Kawthar", "بے شک ہم نے آپ کو کوثر عطا کی"), say: T("Ayah one: Indeed, We have given you Al-Kawthar — abundant good.", "پہلی آیت: بے شک ہم نے آپ کو کوثر عطا کی — بہت زیادہ بھلائی۔") },
      { ar: "\nفَصَلِّ لِرَبِّكَ وَانْحَرْ", note: T("So pray to your Lord and sacrifice", "پس اپنے رب کے لیے نماز پڑھیں اور قربانی کریں"), say: T("Ayah two: So pray to your Lord and sacrifice.", "دوسری آیت: پس اپنے رب کے لیے نماز پڑھیں اور قربانی کریں۔") },
      { ar: "\nإِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ", note: T("Indeed, the one who hates you is the one cut off", "بے شک آپ کا دشمن ہی جڑ کٹا ہے"), say: T("Ayah three: Indeed, the one who hates you is the one cut off.", "تیسری آیت: بے شک آپ کا دشمن ہی جڑ کٹا ہے۔") } ],
      read: T("Surah Al-Kawthar — 3 ayat", "سورۃ الکوثر — ۳ آیات"),
      mistake: { seg: 2, field: "note", wrong: T("Indeed, We have given you Al-Kawthar", "بے شک ہم نے آپ کو کوثر عطا کی"), decoys: [1, 3],
        why: T("That meaning belongs to ayah one. Ayah two, فَصَلِّ لِرَبِّكَ وَانْحَرْ, means 'So pray to your Lord and sacrifice' — صَلِّ = pray.", "یہ ترجمہ پہلی آیت کا ہے۔ دوسری آیت فَصَلِّ لِرَبِّكَ وَانْحَرْ کا مطلب ہے 'پس اپنے رب کے لیے نماز پڑھیں اور قربانی کریں' — صَلِّ = نماز پڑھیں۔") } },
    drills: [
      { type: "choose", prompt: T("What does الْكَوْثَرَ mean?", "الْكَوْثَرَ کا مطلب؟"), choices: [T("Abundant good (a river in Paradise)", "بہت زیادہ بھلائی (جنت کی نہر)"), T("The one cut off", "جڑ کٹا"), T("Your Lord", "آپ کا رب")], answer: 0 },
      { type: "choose", prompt: T("What does صَلِّ mean?", "صَلِّ کا مطلب؟"), choices: [T("Pray", "نماز پڑھیں"), T("Give", "عطا کریں"), T("Say", "کہیں")], answer: 0 },
      { type: "choose", prompt: T("What does إِنَّا mean?", "إِنَّا کا مطلب؟"), choices: [T("Indeed We", "بے شک ہم"), T("Indeed you", "بے شک آپ"), T("He", "وہ")], answer: 0 },
      { type: "choose", prompt: T("How many ayat are in Surah Al-Kawthar?", "سورۃ الکوثر میں کتنی آیات ہیں؟"), choices: [T("3", "۳"), T("5", "۵"), T("7", "۷")], answer: 0 },
      { type: "build", prompt: T("Put ayah one in order (right to left).", "پہلی آیت ترتیب سے لگائیں (دائیں سے بائیں)۔"), tiles: ["إِنَّا", "أَعْطَيْنَاكَ", "الْكَوْثَرَ"], answer: ["إِنَّا", "أَعْطَيْنَاكَ", "الْكَوْثَرَ"], words: true, show: "إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ" } ],
    hints: [T("Think word by word — what does each word mean on its own?", "لفظ بہ لفظ سوچیں — ہر لفظ کا الگ مطلب کیا ہے؟"), T("ـكَ at the end of a word means 'you / your'.", "لفظ کے آخر میں ـكَ کا مطلب ہے 'آپ / آپ کا'۔")],
    cards: [
      { front: "أَعْطَيْنَاكَ", sub: "aʿṭaynāka", back: T("We have given you", "ہم نے آپ کو عطا کیا") },
      { front: "الْكَوْثَرَ", sub: "al-kawthar", back: T("abundant good (a river in Paradise)", "کوثر — بہت زیادہ بھلائی") },
      { front: "فَصَلِّ", sub: "fa-ṣalli", back: T("so pray", "پس نماز پڑھیں") },
      { front: "وَانْحَرْ", sub: "wanḥar", back: T("and sacrifice", "اور قربانی کریں") } ]
  },

  /* ------------------------------------------------------------------ 11 */
  {
    slug: "ikhlas", order: 11, unit: "juz", emoji: "☝️",
    title: T("Surah Al-Ikhlas", "سورۃ الاخلاص"),
    summary: T("Four ayat about who Allah is — equal to a third of the Quran.", "اللہ کی ذات کے بارے میں چار آیات — تہائی قرآن کے برابر۔"),
    concepts: [
      { id: "ahad", name: T("Qul huwa Allāhu aḥad", "قُلْ هُوَ اللّٰهُ أَحَدٌ"),
        ar: "قُلْ هُوَ اللّٰهُ أَحَدٌ", translit: "qul huwal-lāhu aḥad",
        alts: [
          T("Word by word: قُلْ (say) · هُوَ (He is) · اللّٰهُ (Allah) · أَحَدٌ (One — unique, with no partner).",
            "لفظ بہ لفظ: قُلْ (کہہ دیجیے) · هُوَ (وہ) · اللّٰهُ (اللہ) · أَحَدٌ (ایک — یکتا، جس کا کوئی شریک نہیں)۔"),
          T("هُوَ sounds like Urdu 'وہ'. And you know 'واحد' (one) from Urdu — أَحَد is its close cousin: the One and only.", "هُوَ اردو کے 'وہ' جیسا ہے۔ اور اردو کا 'واحد' (ایک) تو آپ جانتے ہیں — أَحَد اس کا قریبی رشتہ دار ہے: ایک اور یکتا۔"),
          T("The Prophet ﷺ said this surah is equal to a third of the Quran (Bukhari) — short, but full of meaning.", "نبی ﷺ نے فرمایا کہ یہ سورت تہائی قرآن کے برابر ہے (بخاری) — چھوٹی، مگر معنی سے بھرپور۔"),
          T("Step by step: qul · hu-wal · lā-hu · a-ḥad. When the words join, the alif of اللّٰهُ is skipped: huwal-lāhu.", "قدم بہ قدم: قُل · هُ-وَل · لا-هُ · اَ-حَد۔ الفاظ ملیں تو اللّٰهُ کا الف چھوٹ جاتا ہے: هُوَللّاهُ۔") ],
        example: { ar: "أَحَدٌ", translit: "aḥad(un)", mean: T("One (and only)", "ایک (یکتا)") },
        exampleAlts: [
          T("أَحَدٌ has tanween (ٌ): 'aḥadun'. But at the end of an ayah we stop: aḥad — with a bounce on د.", "أَحَدٌ پر تنوین (ٌ) ہے: 'اَحَدُن'۔ مگر آیت کے آخر میں رکتے ہیں: اَحَد — د پر اچھال کے ساتھ۔"),
          T("The stopping rule: at the end of an ayah, drop the last vowel or tanween and read a sukoon.", "وقف کا اصول: آیت کے آخر میں آخری حرکت یا تنوین ہٹا کر جزم پڑھیں۔") ],
        points: [T("قُلْ = say", "قُلْ = کہہ دیجیے"), T("أَحَدٌ = One, with no partner", "أَحَدٌ = ایک، جس کا کوئی شریک نہیں")],
        tip: T("Tip: Al-Ikhlas, Al-Falaq and An-Nas all begin with قُلْ — and the Prophet ﷺ recited these three before sleeping.", "ٹِپ: الاخلاص، الفلق اور الناس تینوں قُلْ سے شروع ہوتی ہیں — اور نبی ﷺ سونے سے پہلے یہ تینوں پڑھتے تھے۔"),
        q: { prompt: T("What does قُلْ mean?", "قُلْ کا مطلب؟"), choices: [T("Say", "کہہ دیجیے"), T("He", "وہ"), T("One", "ایک")], answer: 0,
             right: T("Yes — qul: say.", "جی — قُلْ: کہہ دیجیے۔"),
             wrong: T("هُوَ is 'He' and أَحَد is 'One'. قُلْ is the command 'say'.", "هُوَ 'وہ' ہے اور أَحَد 'ایک'۔ قُلْ حکم ہے: 'کہہ دیجیے'۔") } },
      { id: "samad", name: T("Allāhuṣ-ṣamad", "اللّٰهُ الصَّمَدُ"),
        ar: "اللّٰهُ الصَّمَدُ", translit: "allāhuṣ-ṣamad",
        alts: [
          T("Word by word: اللّٰهُ (Allah) · الصَّمَدُ (the Self-Sufficient — everyone needs Him, and He needs no one).",
            "لفظ بہ لفظ: اللّٰهُ (اللہ) · الصَّمَدُ (بے نیاز — سب اس کے محتاج، وہ کسی کا محتاج نہیں)۔"),
          T("The best Urdu word for الصَّمَد is 'بے نیاز': Allah needs nothing, and every creature turns to Him for its needs.", "الصَّمَد کا بہترین اردو ترجمہ 'بے نیاز' ہے: اللہ کو کسی چیز کی حاجت نہیں، اور ہر مخلوق اپنی حاجت کے لیے اسی کی طرف رجوع کرتی ہے۔"),
          T("Whenever you make dua — for exams, health or family — you are turning to As-Samad, the One everyone depends on.", "جب بھی آپ دعا کرتے ہیں — امتحان، صحت یا گھر والوں کے لیے — آپ الصَّمَد کی طرف رجوع کرتے ہیں، جس پر سب کا بھروسہ ہے۔"),
          T("Step by step: al-lā-huṣ · ṣa-mad. ص is a sun letter, so the ل of 'al' is silent and ص takes a shadda.", "قدم بہ قدم: اَل-لا-هُص · صَ-مَد۔ ص شمسی حرف ہے، اس لیے 'ال' کا ل خاموش ہے اور ص پر شدّہ ہے۔") ],
        example: { ar: "الصَّمَدُ", translit: "aṣ-ṣamad", mean: T("the Self-Sufficient", "بے نیاز") },
        exampleAlts: [
          T("ص is a heavy letter — say it from deep in the mouth, not like the light Urdu س.", "ص بھاری حرف ہے — اسے منہ کے اندر سے بھر کر بولیں، ہلکے اردو س کی طرح نہیں۔"),
          T("At the stop it's aṣ-ṣamad, with a little bounce on the final د.", "رکتے وقت اَص-صَمَد پڑھیں، آخری د پر ہلکے اچھال کے ساتھ۔") ],
        points: [T("الصَّمَد = the Self-Sufficient, needed by all", "الصَّمَد = بے نیاز، سب جس کے محتاج ہیں"), T("ص is a sun letter → the ل is silent", "ص شمسی حرف ہے → ل خاموش")],
        tip: T("Tip: the name Abdus-Samad means 'servant of the Self-Sufficient'.", "ٹِپ: نام عبدالصمد کا مطلب ہے 'بے نیاز کا بندہ'۔"),
        q: { prompt: T("In الصَّمَدُ, is the ل read?", "الصَّمَدُ میں کیا ل پڑھا جاتا ہے؟"), choices: [T("No — ص is a sun letter", "نہیں — ص شمسی حرف ہے"), T("Yes — always", "ہاں — ہمیشہ"), T("Only at the start of an ayah", "صرف آیت کے شروع میں")], answer: 0,
             right: T("Right — the ص swallows the ل.", "درست — ص نے ل کو اپنے اندر لے لیا۔"),
             wrong: T("ص is a sun letter: it takes a shadda and hides the ل. We say aṣ-ṣamad.", "ص شمسی حرف ہے: اس پر شدّہ آتا ہے اور ل چھپ جاتا ہے۔ ہم اَص-صَمَد پڑھتے ہیں۔") } },
      { id: "yalid", name: T("Lam yalid wa lam yūlad", "لَمْ يَلِدْ وَلَمْ يُولَدْ"),
        ar: "لَمْ يَلِدْ وَلَمْ يُولَدْ · وَلَمْ يَكُنْ لَّهُ كُفُوًا أَحَدٌ", translit: "lam yalid wa lam yūlad · wa lam yakul-lahū kufuwan aḥad",
        alts: [
          T("Word by word: لَمْ يَلِدْ (He did not give birth) · وَلَمْ يُولَدْ (and was not born) · وَلَمْ يَكُنْ لَّهُ (and there is not for Him) · كُفُوًا أَحَدٌ (any equal).",
            "لفظ بہ لفظ: لَمْ يَلِدْ (نہ اس کی کوئی اولاد) · وَلَمْ يُولَدْ (اور نہ وہ کسی سے پیدا ہوا) · وَلَمْ يَكُنْ لَّهُ (اور نہیں ہے اس کا) · كُفُوًا أَحَدٌ (کوئی ہمسر)۔"),
          T("لَمْ makes a verb negative in the past, like Urdu 'نہیں…'. Notice each verb after لَمْ ends in a sukoon: يَلِدْ، يُولَدْ، يَكُنْ.", "لَمْ فعل کو ماضی میں منفی بناتا ہے، جیسے اردو میں 'نہیں…'۔ دیکھیں: لَمْ کے بعد ہر فعل جزم پر ختم ہوتا ہے: يَلِدْ، يُولَدْ، يَكُنْ۔"),
          T("These two ayat answer every question about Allah having parents, children or a rival: nothing is like Him.", "یہ دو آیات ہر سوال کا جواب ہیں کہ کیا اللہ کے ماں باپ، اولاد یا کوئی برابر والا ہے: کوئی بھی اس جیسا نہیں۔"),
          T("Step by step: lam · ya-lid · wa-lam · yū-lad · wa-lam · ya-kul-la-hū · ku-fu-wan · a-ḥad. The ن of يَكُنْ melts into the ل.", "قدم بہ قدم: لَم · يَ-لِد · وَ-لَم · يو-لَد · وَ-لَم · يَ-کُل-لَ-هو · کُ-فُ-وَن · اَ-حَد۔ يَكُنْ کا ن، ل میں مل جاتا ہے۔") ],
        example: { ar: "كُفُوًا", translit: "kufuwan", mean: T("an equal", "ہمسر، برابر") },
        exampleAlts: [
          T("كُفُوًا — ku-fu-wan. The alif at the end only carries the tanween ً; it isn't a long 'aa'.", "كُفُوًا — کُ-فُ-وَن۔ آخر کا الف صرف تنوین ً اٹھاتا ہے؛ یہ لمبی 'آ' نہیں۔"),
          T("You may know 'ہم کفو' from Urdu — someone of equal standing. It's the same Arabic word!", "اردو میں 'ہم کفو' آپ نے سنا ہوگا — برابر کا۔ یہ وہی عربی لفظ ہے!") ],
        points: [T("لَمْ + verb = did not", "لَمْ + فعل = نہیں ہوا / نہیں کیا"), T("كُفُوًا أَحَدٌ = any equal", "كُفُوًا أَحَدٌ = کوئی ہمسر")],
        tip: T("Tip: in يَلِدْ the د has a sukoon in the middle of the ayah — give it a light bounce. More in the Qalqala lesson.", "ٹِپ: يَلِدْ میں آیت کے بیچ د پر جزم ہے — اسے ہلکا سا اچھالیں۔ مزید قلقلہ کے سبق میں۔"),
        q: { prompt: T("What does وَلَمْ يُولَدْ mean?", "وَلَمْ يُولَدْ کا مطلب؟"), choices: [T("And He was not born", "اور نہ وہ کسی سے پیدا ہوا"), T("He did not have a child", "نہ اس کی کوئی اولاد ہے"), T("There is no equal to Him", "اس کا کوئی ہمسر نہیں")], answer: 0,
             right: T("Yes — and He was not born.", "جی — اور نہ وہ کسی سے پیدا ہوا۔"),
             wrong: T("يَلِدْ is about having a child; يُولَدْ (yūlad) is about being born.", "يَلِدْ اولاد ہونے کے بارے میں ہے؛ يُولَدْ (یولَد) پیدا کیے جانے کے بارے میں۔") } }
    ],
    board: { title: T("Surah Al-Ikhlas", "سورۃ الاخلاص"), quran: true, segments: [
      BISMILLAH,
      { ar: "\nقُلْ هُوَ اللّٰهُ أَحَدٌ", note: T("Say: He is Allah, the One", "کہہ دیجیے: وہ اللہ ایک ہے"), say: T("Ayah one: Say: He is Allah, the One.", "پہلی آیت: کہہ دیجیے: وہ اللہ ایک ہے۔") },
      { ar: "\nاللّٰهُ الصَّمَدُ", note: T("Allah, the Self-Sufficient", "اللہ بے نیاز ہے"), say: T("Ayah two: Allah, the Self-Sufficient.", "دوسری آیت: اللہ بے نیاز ہے۔") },
      { ar: "\nلَمْ يَلِدْ وَلَمْ يُولَدْ", note: T("He did not give birth, nor was He born", "نہ اس کی کوئی اولاد ہے اور نہ وہ کسی کی اولاد"), say: T("Ayah three: He did not give birth, nor was He born.", "تیسری آیت: نہ اس کی کوئی اولاد ہے اور نہ وہ کسی کی اولاد۔") },
      { ar: "\nوَلَمْ يَكُنْ لَّهُ كُفُوًا أَحَدٌ", note: T("And there is none equal to Him", "اور کوئی اس کا ہمسر نہیں"), say: T("Ayah four: And there is none equal to Him.", "چوتھی آیت: اور کوئی اس کا ہمسر نہیں۔") } ],
      read: T("Surah Al-Ikhlas — 4 ayat", "سورۃ الاخلاص — ۴ آیات"),
      mistake: { seg: 3, field: "note", wrong: T("Allah, the Self-Sufficient", "اللہ بے نیاز ہے"), decoys: [2, 4],
        why: T("That meaning belongs to ayah two. Ayah three, لَمْ يَلِدْ وَلَمْ يُولَدْ, means 'He did not give birth, nor was He born' — لَمْ = did not.", "یہ ترجمہ دوسری آیت کا ہے۔ تیسری آیت لَمْ يَلِدْ وَلَمْ يُولَدْ کا مطلب ہے 'نہ اس کی کوئی اولاد ہے اور نہ وہ کسی کی اولاد' — لَمْ = نہیں۔") } },
    drills: [
      { type: "choose", prompt: T("What does أَحَدٌ mean?", "أَحَدٌ کا مطلب؟"), choices: [T("One (and only)", "ایک (یکتا)"), T("Self-Sufficient", "بے نیاز"), T("An equal", "ہمسر")], answer: 0 },
      { type: "choose", prompt: T("What does الصَّمَدُ mean?", "الصَّمَدُ کا مطلب؟"), choices: [T("The Self-Sufficient", "بے نیاز"), T("The Most Merciful", "نہایت رحم والا"), T("The King", "بادشاہ")], answer: 0 },
      { type: "choose", prompt: T("How do you read قُلْ هُوَ اللّٰهُ when the words join?", "قُلْ هُوَ اللّٰهُ ملا کر کیسے پڑھیں گے؟"), choices: ["qul huwal-lāhu", "qulu huwa allāhu", "qul hū allāh"], answer: 0 },
      { type: "choose", prompt: T("Which ayah means 'And there is none equal to Him'?", "کس آیت کا مطلب ہے 'اور کوئی اس کا ہمسر نہیں'؟"), choices: ["وَلَمْ يَكُنْ لَّهُ كُفُوًا أَحَدٌ", "اللّٰهُ الصَّمَدُ", "لَمْ يَلِدْ وَلَمْ يُولَدْ"], answer: 0 },
      { type: "build", prompt: T("Put ayah one in order (right to left).", "پہلی آیت ترتیب سے لگائیں (دائیں سے بائیں)۔"), tiles: ["قُلْ", "هُوَ", "اللّٰهُ", "أَحَدٌ"], answer: ["قُلْ", "هُوَ", "اللّٰهُ", "أَحَدٌ"], words: true, show: "قُلْ هُوَ اللّٰهُ أَحَدٌ" } ],
    hints: [T("لَمْ means 'did not'.", "لَمْ کا مطلب ہے 'نہیں'۔"), T("Think word by word: قُلْ · هُوَ · اللّٰهُ · أَحَدٌ.", "لفظ بہ لفظ سوچیں: قُلْ · هُوَ · اللّٰهُ · أَحَدٌ۔")],
    cards: [
      { front: "قُلْ", sub: "qul", back: T("say", "کہہ دیجیے") },
      { front: "أَحَدٌ", sub: "aḥad", back: T("One (and only)", "ایک، یکتا") },
      { front: "الصَّمَدُ", sub: "aṣ-ṣamad", back: T("the Self-Sufficient", "بے نیاز") },
      { front: "كُفُوًا", sub: "kufuwan", back: T("an equal", "ہمسر") } ]
  },

  /* ------------------------------------------------------------------ 12 */
  {
    slug: "qalqala", order: 12, unit: "juz", emoji: "🔔",
    title: T("Tajweed: Qalqala (the bounce)", "تجوید: قلقلہ (اچھال)"),
    summary: T("Five letters bounce when they carry a sukoon: ق ط ب ج د.", "پانچ حروف جزم پر اچھلتے ہیں: ق ط ب ج د۔"),
    concepts: [
      { id: "letters", name: T("The five letters: قُطْبُ جَدٍّ", "پانچ حروف: قُطْبُ جَدٍّ"),
        ar: "ق ط ب ج د", translit: "qāf · ṭāʾ · bāʾ · jīm · dāl",
        alts: [
          T("Qalqala means 'shaking' or 'echo'. When ق ط ب ج د carry a sukoon, don't leave them dead and silent — release them with a small bounce, so the letter is heard clearly.",
            "قلقلہ کا مطلب ہے 'ہلنا' یا 'گونج'۔ جب ق ط ب ج د پر جزم ہو تو انہیں بے جان اور خاموش نہ چھوڑیں — ہلکے سے اچھال کے ساتھ ادا کریں تاکہ حرف صاف سنائی دے۔"),
          T("Remember them with the phrase قُطْبُ جَدٍّ (quṭbu jaddin). In Urdu we often swallow a final 'd' or 'b' — in the Quran these five must 'pop'.", "انہیں جملے قُطْبُ جَدٍّ سے یاد رکھیں۔ اردو میں ہم اکثر آخری 'د' یا 'ب' نگل جاتے ہیں — قرآن میں یہ پانچ حروف 'اچھلنے' چاہییں۔"),
          T("Listen to any good qari reciting الْفَلَقْ or أَحَدْ — you'll hear a tiny echo at the end. That echo is qalqala.", "کسی اچھے قاری کو الْفَلَقْ یا أَحَدْ پڑھتے سنیں — آخر میں ہلکی سی گونج سنائی دے گی۔ یہی گونج قلقلہ ہے۔"),
          T("How to do it: make the letter's sound, then let go quickly without adding a full vowel — 'ab', not 'aba' and not a dead 'ab'.", "طریقہ: حرف کی آواز بنائیں، پھر پوری حرکت لگائے بغیر جلدی چھوڑ دیں — 'اَب'، نہ 'اَبَ' اور نہ بے جان 'اَب'۔") ],
        example: { ar: "قُطْبُ جَدٍّ", translit: "quṭbu jaddin", mean: T("memory phrase for the 5 letters", "پانچ حروف یاد رکھنے کا جملہ") },
        exampleAlts: [
          T("Every letter in قُطْبُ جَدٍّ is a qalqala letter: ق ط ب ج د.", "قُطْبُ جَدٍّ کا ہر حرف قلقلہ کا حرف ہے: ق ط ب ج د۔"),
          T("The ط in قُطْبُ has a sukoon — so even the memory phrase has a bounce in it!", "قُطْبُ میں ط پر جزم ہے — یعنی یاد کرنے والے جملے میں بھی اچھال ہے!") ],
        points: [T("Qalqala letters: ق ط ب ج د", "قلقلہ کے حروف: ق ط ب ج د"), T("Only when the letter has a sukoon", "صرف جب حرف پر جزم ہو")],
        tip: T("Tip: a letter WITH a vowel never needs qalqala — the vowel already releases it.", "ٹِپ: حرکت والے حرف کو قلقلہ کی ضرورت نہیں — حرکت خود اسے کھول دیتی ہے۔"),
        q: { prompt: T("Which of these is a qalqala letter?", "ان میں سے قلقلہ کا حرف کون سا ہے؟"), choices: ["د", "س", "م"], answer: 0,
             right: T("Yes — د is in قُطْبُ جَدٍّ.", "جی — د، قُطْبُ جَدٍّ میں ہے۔"),
             wrong: T("Only ق ط ب ج د bounce. س and م don't.", "صرف ق ط ب ج د اچھلتے ہیں۔ س اور م نہیں۔") } },
      { id: "middle", name: T("Qalqala in the middle (light)", "بیچ میں قلقلہ (ہلکا)"),
        ar: "لَمْ يَلِدْ وَلَمْ · الْأَبْتَرُ", translit: "lam yalid wa lam · al-abtar",
        alts: [
          T("When a qalqala letter has a sukoon in the MIDDLE of your reading, give it a light, short bounce: ya-lid wa-lam; al-ab-tar.",
            "جب قلقلہ کے حرف پر پڑھائی کے بیچ میں جزم ہو تو اسے ہلکا، مختصر اچھال دیں: يَ-لِد وَ-لَم؛ اَل-اَب-تَر۔"),
          T("In Urdu 'ابتر' (in a bad state) the ب is closed and silent. In the Quran, الْأَبْتَرُ keeps a light pop on the ب.", "اردو کے 'ابتر' (بری حالت) میں ب بند اور خاموش ہے۔ قرآن میں الْأَبْتَرُ کے ب پر ہلکا سا اچھال رہتا ہے۔"),
          T("Without the bounce, a silent د or ب gets swallowed and the word becomes unclear to anyone listening.", "اچھال کے بغیر جزم والا د یا ب نگل لیا جاتا ہے اور سننے والے کو لفظ صاف سمجھ نہیں آتا۔"),
          T("Say 'ab', open your lips again with a tiny echo, and go straight on to 'tar': ab-tar.", "'اَب' کہیں، ہونٹ ہلکی سی گونج کے ساتھ دوبارہ کھولیں، اور سیدھا 'تَر' پر جائیں: اَب-تَر۔") ],
        example: { ar: "الْأَبْتَرُ", translit: "al-abtar", mean: T("the one cut off (Al-Kawthar)", "جڑ کٹا (سورۃ الکوثر)") },
        exampleAlts: [
          T("ب has a sukoon in the middle of the word → a light qalqala.", "لفظ کے بیچ ب پر جزم → ہلکا قلقلہ۔"),
          T("Compare الْكَوْثَرَ: the و has a sukoon, but و isn't a qalqala letter — so no bounce.", "الْكَوْثَرَ سے موازنہ کریں: و پر جزم ہے، مگر و قلقلہ کا حرف نہیں — اس لیے اچھال نہیں۔") ],
        points: [T("Sukoon in the middle → light bounce", "بیچ میں جزم → ہلکا اچھال"), T("Don't add a full vowel: not 'a-ba-tar'", "پوری حرکت نہ لگائیں: 'اَ-بَ-تَر' نہیں")],
        tip: T("Tip: keep the bounce short — a quick echo, not a new syllable.", "ٹِپ: اچھال مختصر رکھیں — فوری گونج، نیا حرف نہیں۔"),
        q: { prompt: T("In لَمْ يَلِدْ وَلَمْ, which letter bounces?", "لَمْ يَلِدْ وَلَمْ میں کون سا حرف اچھلتا ہے؟"), choices: ["د", "ل", "م"], answer: 0,
             right: T("Yes — the د of يَلِدْ.", "جی — يَلِدْ کا د۔"),
             wrong: T("م has a sukoon too, but م isn't a qalqala letter. The د of يَلِدْ is.", "م پر بھی جزم ہے، مگر م قلقلہ کا حرف نہیں۔ يَلِدْ کا د ہے۔") } },
      { id: "stop", name: T("Qalqala at a stop (strong)", "وقف پر قلقلہ (زیادہ)"),
        ar: "أَحَدٌ ← أَحَدْ · الْفَلَقِ ← الْفَلَقْ", translit: "aḥadun → aḥad · al-falaqi → al-falaq",
        alts: [
          T("At the end of an ayah we stop, and the last letter takes a sukoon. If that letter is ق ط ب ج د, the bounce is stronger and clearer: aḥad, al-falaq.",
            "آیت کے آخر میں ہم رکتے ہیں اور آخری حرف پر جزم آتا ہے۔ اگر وہ حرف ق ط ب ج د ہو تو اچھال زیادہ اور واضح ہوتا ہے: اَحَد، اَلفَلَق۔"),
          T("Think of a ball dropped on the floor: in the middle of a word it bounces a little; at a stop it bounces higher.", "فرش پر گرتی گیند کا سوچیں: لفظ کے بیچ میں ہلکا اچھلتی ہے؛ وقف پر زیادہ اونچا۔"),
          T("Every ayah of Al-Ikhlas and Al-Falaq ends on a qalqala letter — أَحَدْ، الصَّمَدْ، يُولَدْ، الْفَلَقْ، خَلَقْ، وَقَبْ، الْعُقَدْ، حَسَدْ. That's why they sound so rhythmic!", "سورۃ الاخلاص اور سورۃ الفلق کی ہر آیت قلقلہ کے حرف پر ختم ہوتی ہے — أَحَدْ، الصَّمَدْ، يُولَدْ، الْفَلَقْ، خَلَقْ، وَقَبْ، الْعُقَدْ، حَسَدْ۔ اسی لیے ان میں ایک خاص ترنم ہے!"),
          T("Drop the last vowel or tanween → sukoon → bounce. أَحَدٌ → أَحَدْ → aḥad!", "آخری حرکت یا تنوین ہٹائیں → جزم → اچھال۔ أَحَدٌ → أَحَدْ → اَحَد!") ],
        example: { ar: "خَلَقْ", translit: "khalaq", mean: T("He created — read at a stop", "اس نے پیدا کیا — وقف کی صورت") },
        exampleAlts: [
          T("مَا خَلَقَ at the stop becomes khalaq, with a strong bounce on ق.", "مَا خَلَقَ وقف پر خَلَق بنتا ہے، ق پر زوردار اچھال کے ساتھ۔"),
          T("ق comes from deep near the throat — the bounce comes from there, not from the lips.", "ق حلق کے قریب گہرائی سے نکلتا ہے — اچھال وہیں سے آتا ہے، ہونٹوں سے نہیں۔") ],
        points: [T("Stop on a qalqala letter → strong bounce", "قلقلہ کے حرف پر وقف → زوردار اچھال"), T("Al-Ikhlas and Al-Falaq: every ayah ends with one", "الاخلاص اور الفلق: ہر آیت اسی پر ختم ہوتی ہے")],
        tip: T("Tip: when the stopped letter also has a shadda, like الْحَقّ, the bounce is the strongest of all.", "ٹِپ: جب رکنے والے حرف پر شدّہ بھی ہو، جیسے الْحَقّ، تو اچھال سب سے زیادہ ہوتا ہے۔"),
        q: { prompt: T("Stopping at the end of قُلْ هُوَ اللّٰهُ أَحَدٌ, you say…", "قُلْ هُوَ اللّٰهُ أَحَدٌ کے آخر میں رکتے ہوئے آپ پڑھیں گے…"), choices: [T("aḥad — with a bounce on د", "اَحَد — د پر اچھال کے ساتھ"), T("aḥadun", "اَحَدُن"), T("aḥa — the د is silent", "اَحَ — د خاموش")], answer: 0,
             right: T("Perfect — aḥad, with the د bouncing.", "بہترین — اَحَد، د کے اچھال کے ساتھ۔"),
             wrong: T("At a stop the tanween goes, the د takes a sukoon — and د is a qalqala letter, so it bounces: aḥad.", "وقف پر تنوین ہٹ جاتی ہے، د پر جزم آتا ہے — اور د قلقلہ کا حرف ہے، اس لیے اچھلتا ہے: اَحَد۔") } }
    ],
    board: { title: T("Find the bounce: Al-Ikhlas and Al-Falaq", "اچھال ڈھونڈیں: الاخلاص اور الفلق"), quran: true, segments: [
      { ar: "قُلْ هُوَ اللّٰهُ أَحَدٌ", note: T("At the stop: aḥad — qalqala on د", "وقف: اَحَد — د پر قلقلہ"), say: T("Al-Ikhlas, ayah one. At the stop we say aḥad — the د bounces.", "سورۃ الاخلاص، پہلی آیت۔ وقف پر اَحَد پڑھتے ہیں — د اچھلتا ہے۔") },
      { ar: "\nلَمْ يَلِدْ وَلَمْ يُولَدْ", note: T("يَلِدْ: light bounce · يُولَدْ: strong bounce at the stop", "يَلِدْ: ہلکا اچھال · يُولَدْ: وقف پر زوردار اچھال"), say: T("Ayah three: two bounces — a light one in يَلِدْ, a strong one at the stop on يُولَدْ.", "تیسری آیت: دو اچھال — يَلِدْ میں ہلکا، اور يُولَدْ پر وقف میں زوردار۔") },
      { ar: "\nقُلْ أَعُوذُ بِرَبِّ الْفَلَقِ", note: T("At the stop: al-falaq — qalqala on ق", "وقف: اَلفَلَق — ق پر قلقلہ"), say: T("Now Al-Falaq, ayah one. Stop on al-falaq — the ق bounces.", "اب سورۃ الفلق، پہلی آیت۔ اَلفَلَق پر رکیں — ق اچھلتا ہے۔") },
      { ar: "\nوَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ", note: T("At the stop: waqab — qalqala on ب", "وقف: وَقَب — ب پر قلقلہ"), say: T("Ayah three: stop on waqab — the ب bounces.", "تیسری آیت: وَقَب پر رکیں — ب اچھلتا ہے۔") },
      { ar: "\nوَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ", note: T("At the stop: ḥasad — qalqala on د", "وقف: حَسَد — د پر قلقلہ"), say: T("Ayah five: stop on ḥasad — the د bounces once more.", "پانچویں آیت: حَسَد پر رکیں — د پھر اچھلتا ہے۔") } ],
      read: T("Every ayah ends on a qalqala letter", "ہر آیت قلقلہ کے حرف پر ختم ہوتی ہے"),
      mistake: { seg: 3, field: "note", wrong: T("At the stop: waqab — no qalqala, ب stays silent", "وقف: وَقَب — قلقلہ نہیں، ب خاموش"), decoys: [0, 2],
        why: T("ب is one of the five qalqala letters (قُطْبُ جَدٍّ). Stopping on وَقَبْ gives a clear bounce on the ب.", "ب قلقلہ کے پانچ حروف (قُطْبُ جَدٍّ) میں سے ہے۔ وَقَبْ پر رکیں تو ب پر واضح اچھال ہوتا ہے۔") } },
    drills: [
      { type: "choose", prompt: T("Which word ends with a qalqala letter?", "کون سا لفظ قلقلہ کے حرف پر ختم ہوتا ہے؟"), choices: ["الْفَلَقِ", "النَّاسِ", "الرَّحِيمِ"], answer: 0 },
      { type: "choose", prompt: T("Which letter is NOT a qalqala letter?", "کون سا حرف قلقلہ کا نہیں؟"), choices: ["ش", "ج", "ط"], answer: 0 },
      { type: "choose", prompt: T("When does a qalqala letter bounce?", "قلقلہ کا حرف کب اچھلتا ہے؟"), choices: [T("When it has a sukoon", "جب اس پر جزم ہو"), T("When it has a fatha", "جب اس پر زبر ہو"), T("Always", "ہمیشہ")], answer: 0 },
      { type: "choose", prompt: T("Where is the bounce strongest?", "اچھال سب سے زیادہ کہاں ہوتا ہے؟"), choices: [T("At a stop, at the end of an ayah", "وقف پر، آیت کے آخر میں"), T("In the middle of a word", "لفظ کے بیچ میں"), T("At the start of an ayah", "آیت کے شروع میں")], answer: 0 },
      { type: "build", prompt: T("Build the memory phrase for the five letters.", "پانچ حروف یاد رکھنے والا جملہ بنائیں۔"), tiles: ["قُطْبُ", "جَدٍّ", "قُلْ", "أَحَدٌ"], answer: ["قُطْبُ", "جَدٍّ"], words: true, show: "قُطْبُ جَدٍّ" } ],
    hints: [T("Remember قُطْبُ جَدٍّ: ق ط ب ج د.", "قُطْبُ جَدٍّ یاد رکھیں: ق ط ب ج د۔"), T("No sukoon, no bounce.", "جزم نہیں تو اچھال نہیں۔")],
    cards: [
      { front: "قُطْبُ جَدٍّ", sub: "quṭbu jaddin", back: T("the 5 qalqala letters: ق ط ب ج د", "قلقلہ کے ۵ حروف: ق ط ب ج د") },
      { front: "أَحَدْ", sub: "aḥad", back: T("stop with a bounce on د", "د پر اچھال کے ساتھ وقف") },
      { front: "الْأَبْتَرُ", sub: "al-abtar", back: T("light qalqala on ب", "ب پر ہلکا قلقلہ") },
      { front: "الْفَلَقْ", sub: "al-falaq", back: T("strong qalqala on ق at the stop", "وقف پر ق کا زوردار قلقلہ") } ]
  },

  /* ------------------------------------------------------------------ 13 */
  {
    slug: "falaq", order: 13, unit: "juz", emoji: "🌅",
    title: T("Surah Al-Falaq", "سورۃ الفلق"),
    summary: T("Seeking protection with the Lord of daybreak — five ayat.", "صبح کے رب کی پناہ — پانچ آیات۔"),
    concepts: [
      { id: "audhu", name: T("Qul aʿūdhu bi-rabbil-falaq", "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ"),
        ar: "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ", translit: "qul aʿūdhu bi-rabbil-falaq",
        alts: [
          T("Word by word: قُلْ (say) · أَعُوذُ (I seek protection) · بِرَبِّ (with the Lord) · الْفَلَقِ (of the daybreak).",
            "لفظ بہ لفظ: قُلْ (کہہ دیجیے) · أَعُوذُ (میں پناہ مانگتا ہوں) · بِرَبِّ (رب کی) · الْفَلَقِ (صبح کے)۔"),
          T("You say 'اعوذ باللہ' before reciting — أَعُوذُ is that same word. Its ذ is a soft 'dh' (tongue tip between the teeth), not Urdu ز.", "تلاوت سے پہلے آپ 'اعوذ باللہ' کہتے ہیں — أَعُوذُ وہی لفظ ہے۔ اس کا ذ نرم 'dh' ہے (زبان کی نوک دانتوں کے بیچ)، اردو ز نہیں۔"),
          T("Just as morning light breaks through the night, the Lord of daybreak can lift any darkness or fear you feel.", "جیسے صبح کی روشنی رات کا اندھیرا چیر دیتی ہے، ویسے ہی صبح کا رب ہر اندھیرا اور ہر ڈر دور کر سکتا ہے۔"),
          T("Step by step: qul · a-ʿū-dhu · bi-rab-bil · fa-laq.", "قدم بہ قدم: قُل · اَ-عو-ذُ · بِ-رَب-بِل · فَ-لَق۔") ],
        example: { ar: "أَعُوذُ", translit: "aʿūdhu", mean: T("I seek protection", "میں پناہ مانگتا ہوں") },
        exampleAlts: [
          T("أَعُوذُ: the و after ع makes a long 'ū': a-ʿū-dhu.", "أَعُوذُ: ع کے بعد و لمبی 'او' بناتا ہے: اَ-عو-ذُ۔"),
          T("ذ is the 'th' of 'this' — tongue tip between the teeth. Urdu speakers often say ز; try to get it right.", "ذ انگریزی لفظ 'this' والی آواز ہے — زبان کی نوک دانتوں کے بیچ۔ اردو بولنے والے اکثر ز کہتے ہیں؛ درست ادا کرنے کی کوشش کریں۔") ],
        points: [T("أَعُوذُ = I seek protection", "أَعُوذُ = میں پناہ مانگتا ہوں"), T("الْفَلَق = the daybreak", "الْفَلَق = صبح کا پھوٹنا")],
        tip: T("Tip: الْفَلَق comes from 'to split' — the dawn splits the darkness.", "ٹِپ: الْفَلَق 'پھاڑنے' کے معنی سے ہے — صبح اندھیرے کو چیر دیتی ہے۔"),
        q: { prompt: T("What does الْفَلَقِ mean?", "الْفَلَقِ کا مطلب؟"), choices: [T("The daybreak", "صبح"), T("The night", "رات"), T("The people", "لوگ")], answer: 0,
             right: T("Yes — the daybreak.", "جی — صبح۔"),
             wrong: T("الْفَلَق is the daybreak — when light splits the night.", "الْفَلَق صبح ہے — جب روشنی رات کو چیرتی ہے۔") } },
      { id: "sharr", name: T("Min sharri mā khalaq", "مِنْ شَرِّ مَا خَلَقَ"),
        ar: "مِنْ شَرِّ مَا خَلَقَ · وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ", translit: "min sharri mā khalaq · wa min sharri ghāsiqin idhā waqab",
        alts: [
          T("Word by word: مِنْ (from) · شَرِّ (the evil of) · مَا خَلَقَ (what He created) · غَاسِقٍ (darkness) · إِذَا وَقَبَ (when it settles).",
            "لفظ بہ لفظ: مِنْ (سے) · شَرِّ (شر) · مَا خَلَقَ (جو اس نے پیدا کیا) · غَاسِقٍ (اندھیرا) · إِذَا وَقَبَ (جب چھا جائے)۔"),
          T("شَرّ is the Urdu 'شر' — evil, mischief, as in 'شرارت' and 'شریر'. And خَلَقَ is the root of 'خالق' and 'مخلوق'.", "شَرّ اردو کا 'شر' ہے — برائی، فساد، جیسے 'شرارت' اور 'شریر'۔ اور خَلَقَ 'خالق' اور 'مخلوق' کا مادہ ہے۔"),
          T("Night is when many fears come. Here Allah teaches us to ask for His protection from the harm of darkness.", "رات کو بہت سے ڈر آتے ہیں۔ یہاں اللہ ہمیں اندھیرے کے نقصان سے اپنی پناہ مانگنا سکھاتا ہے۔"),
          T("Step by step: min · shar-ri · mā · kha-laq. Then: wa-min · shar-ri · ghā-si-qin · i-dhā · wa-qab.", "قدم بہ قدم: مِن · شَر-رِ · ما · خَ-لَق۔ پھر: وَ-مِن · شَر-رِ · غا-سِ-قِن · اِ-ذا · وَ-قَب۔") ],
        example: { ar: "غَاسِقٍ", translit: "ghāsiqin", mean: T("the darkness (of night)", "اندھیری رات") },
        exampleAlts: [
          T("غ is a throaty 'gh', like a soft gargle — not Urdu گ.", "غ حلق سے نکلنے والی آواز ہے، ہلکے غرارے جیسی — اردو گ نہیں۔"),
          T("غَاسِقٍ ends with a double kasra (ٍ): ghā-si-qin.", "غَاسِقٍ کے آخر میں دو زیر (ٍ) ہیں: غا-سِ-قِن۔") ],
        points: [T("شَرّ = evil, harm", "شَرّ = برائی، نقصان"), T("خَلَقَ = He created", "خَلَقَ = اس نے پیدا کیا")],
        tip: T("Tip: in مِنْ شَرِّ the ن hides in the nose before ش — that's called ikhfa. You'll practise it in the Ghunnah lesson.", "ٹِپ: مِنْ شَرِّ میں ن، ش سے پہلے ناک میں چھپ جاتا ہے — اسے اخفاء کہتے ہیں۔ اس کی مشق غنہ کے سبق میں ہوگی۔"),
        q: { prompt: T("What does شَرِّ mean?", "شَرِّ کا مطلب؟"), choices: [T("Evil, harm", "برائی، شر"), T("Lord", "رب"), T("Night", "رات")], answer: 0,
             right: T("Yes — just like Urdu 'شر'.", "جی — بالکل اردو کے 'شر' کی طرح۔"),
             wrong: T("شَرّ is evil or harm — the same as Urdu 'شر'.", "شَرّ برائی یا نقصان ہے — اردو کے 'شر' کی طرح۔") } },
      { id: "hasid", name: T("Wa min sharri ḥāsidin", "وَمِنْ شَرِّ حَاسِدٍ"),
        ar: "وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ · وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ", translit: "wa min sharrin-naffāthāti fil-ʿuqad · wa min sharri ḥāsidin idhā ḥasad",
        alts: [
          T("Word by word: النَّفَّاثَاتِ (those who blow) · فِي الْعُقَدِ (on knots — a kind of magic) · حَاسِدٍ (an envier) · إِذَا حَسَدَ (when he envies).",
            "لفظ بہ لفظ: النَّفَّاثَاتِ (پھونکنے والیاں) · فِي الْعُقَدِ (گرہوں میں — جادو کی ایک قسم) · حَاسِدٍ (حسد کرنے والا) · إِذَا حَسَدَ (جب وہ حسد کرے)۔"),
          T("حَسَد and حَاسِد are Urdu words too — 'حسد' (jealousy) and 'حاسد' (a jealous person). Same root: ح س د.", "حَسَد اور حَاسِد اردو کے الفاظ بھی ہیں — 'حسد' اور 'حاسد'۔ مادہ ایک ہی ہے: ح س د۔"),
          T("Envy harms both the envier and others. This ayah teaches us to seek Allah's protection from it — and not to envy anyone ourselves.", "حسد حاسد کو بھی نقصان دیتا ہے اور دوسروں کو بھی۔ یہ آیت ہمیں اس سے اللہ کی پناہ مانگنا سکھاتی ہے — اور یہ بھی کہ ہم خود کسی سے حسد نہ کریں۔"),
          T("Step by step: an-naf-fā-thā-ti · fil · ʿu-qad. Then: ḥā-si-din · i-dhā · ḥa-sad.", "قدم بہ قدم: اَن-نَف-فا-ثا-تِ · فِل · عُ-قَد۔ پھر: حا-سِ-دِن · اِ-ذا · حَ-سَد۔") ],
        example: { ar: "حَاسِدٍ", translit: "ḥāsidin", mean: T("one who envies", "حسد کرنے والا") },
        exampleAlts: [
          T("ح is a breathy 'ḥ' from the middle of the throat — not the light Urdu ہ.", "ح حلق کے بیچ سے نکلنے والی سانس بھری 'ح' ہے — ہلکی اردو ہ نہیں۔"),
          T("Root ح س د: حَسَد (envy), حَاسِد (envier), حَسَدَ (he envied).", "مادہ ح س د: حَسَد (حسد)، حَاسِد (حاسد)، حَسَدَ (اس نے حسد کیا)۔") ],
        points: [T("حَاسِد = one who envies", "حَاسِد = حسد کرنے والا"), T("الْعُقَد = knots (magic)", "الْعُقَد = گرہیں (جادو)")],
        tip: T("Tip: before sleeping, the Prophet ﷺ would recite Al-Ikhlas, Al-Falaq and An-Nas, blow into his hands and wipe over his body (Bukhari).", "ٹِپ: سونے سے پہلے نبی ﷺ الاخلاص، الفلق اور الناس پڑھ کر ہاتھوں پر پھونکتے اور جسم پر پھیرتے تھے (بخاری)۔"),
        q: { prompt: T("What does حَاسِدٍ mean?", "حَاسِدٍ کا مطلب؟"), choices: [T("One who envies", "حسد کرنے والا"), T("One who blows", "پھونکنے والا"), T("Darkness", "اندھیرا")], answer: 0,
             right: T("Yes — an envier.", "جی — حاسد۔"),
             wrong: T("حَاسِد is the Urdu 'حاسد' — one who envies.", "حَاسِد اردو کا 'حاسد' ہے — حسد کرنے والا۔") } }
    ],
    board: { title: T("Surah Al-Falaq", "سورۃ الفلق"), quran: true, segments: [
      BISMILLAH,
      { ar: "\nقُلْ أَعُوذُ بِرَبِّ الْفَلَقِ", note: T("Say: I seek protection with the Lord of daybreak", "کہہ دیجیے: میں صبح کے رب کی پناہ مانگتا ہوں"), say: T("Ayah one: Say: I seek protection with the Lord of daybreak.", "پہلی آیت: کہہ دیجیے: میں صبح کے رب کی پناہ مانگتا ہوں۔") },
      { ar: "\nمِنْ شَرِّ مَا خَلَقَ", note: T("from the evil of what He created", "ہر اس چیز کے شر سے جو اس نے پیدا کی"), say: T("Ayah two: from the evil of what He created.", "دوسری آیت: ہر اس چیز کے شر سے جو اس نے پیدا کی۔") },
      { ar: "\nوَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ", note: T("and from the evil of darkness when it settles", "اور اندھیری رات کے شر سے جب وہ چھا جائے"), say: T("Ayah three: and from the evil of darkness when it settles.", "تیسری آیت: اور اندھیری رات کے شر سے جب وہ چھا جائے۔") },
      { ar: "\nوَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ", note: T("and from the evil of those who blow on knots", "اور گرہوں میں پھونکنے والیوں کے شر سے"), say: T("Ayah four: and from the evil of those who blow on knots.", "چوتھی آیت: اور گرہوں میں پھونکنے والیوں کے شر سے۔") },
      { ar: "\nوَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ", note: T("and from the evil of an envier when he envies", "اور حسد کرنے والے کے شر سے جب وہ حسد کرے"), say: T("Ayah five: and from the evil of an envier when he envies.", "پانچویں آیت: اور حسد کرنے والے کے شر سے جب وہ حسد کرے۔") } ],
      read: T("Surah Al-Falaq — 5 ayat", "سورۃ الفلق — ۵ آیات"),
      mistake: { seg: 5, field: "note", wrong: T("and from the evil of darkness when it settles", "اور اندھیری رات کے شر سے جب وہ چھا جائے"), decoys: [3, 4],
        why: T("That meaning belongs to ayah three. Ayah five ends with حَاسِدٍ إِذَا حَسَدَ — 'an envier when he envies'.", "یہ ترجمہ تیسری آیت کا ہے۔ پانچویں آیت حَاسِدٍ إِذَا حَسَدَ پر ختم ہوتی ہے — 'حسد کرنے والا جب وہ حسد کرے'۔") } },
    drills: [
      { type: "choose", prompt: T("What does أَعُوذُ mean?", "أَعُوذُ کا مطلب؟"), choices: [T("I seek protection", "میں پناہ مانگتا ہوں"), T("I worship", "میں عبادت کرتا ہوں"), T("I created", "میں نے پیدا کیا")], answer: 0 },
      { type: "choose", prompt: T("What does خَلَقَ mean?", "خَلَقَ کا مطلب؟"), choices: [T("He created", "اس نے پیدا کیا"), T("He envied", "اس نے حسد کیا"), T("It settled", "وہ چھا گیا")], answer: 0 },
      { type: "choose", prompt: T("Which Urdu word shares its root with حَاسِد?", "کون سا اردو لفظ حَاسِد کے مادے سے ہے؟"), choices: [T("hasad (حسد)", "حسد"), T("hisaab (حساب)", "حساب"), T("haasil (حاصل)", "حاصل")], answer: 0 },
      { type: "choose", prompt: T("How many ayat does Surah Al-Falaq have?", "سورۃ الفلق میں کتنی آیات ہیں؟"), choices: [T("5", "۵"), T("4", "۴"), T("6", "۶")], answer: 0 },
      { type: "build", prompt: T("Put ayah two in order (right to left).", "دوسری آیت ترتیب سے لگائیں (دائیں سے بائیں)۔"), tiles: ["مِنْ", "شَرِّ", "مَا", "خَلَقَ"], answer: ["مِنْ", "شَرِّ", "مَا", "خَلَقَ"], words: true, show: "مِنْ شَرِّ مَا خَلَقَ" } ],
    hints: [T("شَرّ = evil — like Urdu 'شر'.", "شَرّ = برائی — اردو کے 'شر' کی طرح۔"), T("Four ayat start with مِنْ شَرِّ / وَمِنْ شَرِّ — 'from the evil of'.", "چار آیات مِنْ شَرِّ / وَمِنْ شَرِّ سے شروع ہوتی ہیں — 'کے شر سے'۔")],
    cards: [
      { front: "أَعُوذُ", sub: "aʿūdhu", back: T("I seek protection", "میں پناہ مانگتا ہوں") },
      { front: "الْفَلَقِ", sub: "al-falaq", back: T("the daybreak", "صبح") },
      { front: "شَرِّ", sub: "sharri", back: T("the evil of", "کا شر") },
      { front: "حَاسِدٍ", sub: "ḥāsidin", back: T("an envier", "حسد کرنے والا") } ]
  },

  /* ------------------------------------------------------------------ 14 */
  {
    slug: "ghunnah", order: 14, unit: "juz", emoji: "👃",
    title: T("Tajweed: Ghunnah (the nasal hum)", "تجوید: غنہ (ناک کی گنگناہٹ)"),
    summary: T("Hold نّ and مّ with a hum, and hide the ن before certain letters.", "نّ اور مّ کو گنگناہٹ سے ٹھہرائیں، اور کچھ حروف سے پہلے ن چھپائیں۔"),
    concepts: [
      { id: "what", name: T("What is ghunnah?", "غنہ کیا ہے؟"),
        ar: "نّ · مّ", translit: "nn · mm — held, with a hum",
        alts: [
          T("Ghunnah is a sound that comes from the nose. Every ن and م has a little, but when they carry a shadda (نّ مّ) you hold the hum for about two counts.",
            "غنہ وہ آواز ہے جو ناک سے نکلتی ہے۔ ہر ن اور م میں تھوڑا سا ہوتا ہے، مگر جب ان پر شدّہ ہو (نّ مّ) تو گنگناہٹ تقریباً دو حرکت تک ٹھہرائیں۔"),
          T("Urdu already has a nasal sound — the ں in 'میں' and 'ہاں'. Ghunnah is a stronger, held version of that hum.", "اردو میں ناک کی آواز پہلے سے موجود ہے — 'میں' اور 'ہاں' کا ں۔ غنہ اسی گنگناہٹ کا زیادہ مضبوط اور ٹھہرا ہوا روپ ہے۔"),
          T("Try it: pinch your nose while saying إِنَّا — the sound stops! That proves it comes from the nose.", "آزما کر دیکھیں: ناک دبا کر إِنَّا کہیں — آواز رک جاتی ہے! اس سے پتا چلتا ہے کہ یہ ناک سے آتی ہے۔"),
          T("Close on the ن or م, hum for two beats (one, two), then release with the vowel: in——nā.", "ن یا م پر رکیں، دو گنتی تک گنگنائیں (ایک، دو)، پھر حرکت کے ساتھ چھوڑیں: اِن——نا۔") ],
        example: { ar: "إِنَّ", translit: "inna", mean: T("indeed", "بے شک") },
        exampleAlts: [
          T("إِنَّ: in——na. Hold the نّ for two counts with a hum.", "إِنَّ: اِن——نَ۔ نّ کو دو حرکت گنگناہٹ کے ساتھ ٹھہرائیں۔"),
          T("One 'count' is about the time it takes to fold and straighten one finger.", "ایک 'حرکت' تقریباً اتنی دیر ہے جتنی ایک انگلی موڑ کر سیدھی کرنے میں لگتی ہے۔") ],
        points: [T("Ghunnah = a hum from the nose", "غنہ = ناک سے گنگناہٹ"), T("نّ and مّ: hold for 2 counts", "نّ اور مّ: دو حرکت ٹھہرائیں")],
        tip: T("Tip: ghunnah belongs to ن and م only — no other letter has it.", "ٹِپ: غنہ صرف ن اور م کا ہے — کسی اور حرف کا نہیں۔"),
        q: { prompt: T("Where does ghunnah come from?", "غنہ کہاں سے نکلتا ہے؟"), choices: [T("The nose", "ناک"), T("The throat", "حلق"), T("The lips", "ہونٹ")], answer: 0,
             right: T("Yes — the nose.", "جی — ناک سے۔"),
             wrong: T("Pinch your nose and try إِنَّا — the sound stops. Ghunnah comes from the nose.", "ناک دبا کر إِنَّا کہیں — آواز رک جاتی ہے۔ غنہ ناک سے نکلتا ہے۔") } },
      { id: "mushaddad", name: T("Ghunnah in An-Nas", "سورۃ الناس میں غنہ"),
        ar: "النَّاسِ · الْخَنَّاسِ · الْجِنَّةِ", translit: "an-nās · al-khannās · al-jinnah",
        alts: [
          T("Every ayah of An-Nas has a نّ: النَّاسِ، الْخَنَّاسِ، الْجِنَّةِ. Hold each one for two counts.",
            "سورۃ الناس کی ہر آیت میں نّ ہے: النَّاسِ، الْخَنَّاسِ، الْجِنَّةِ۔ ہر ایک کو دو حرکت ٹھہرائیں۔"),
          T("Urdu 'جن' and 'جنت' come from Arabic too — in Arabic the نّ is doubled and hums: al-jin——nah.", "اردو کے 'جن' اور 'جنت' بھی عربی سے ہیں — عربی میں نّ دوہرا ہے اور گنگناتا ہے: اَل-جِن——نَہ۔"),
          T("Because An-Nas repeats النَّاس so often, it's the perfect surah for practising ghunnah every night.", "چونکہ سورۃ الناس میں النَّاس بار بار آتا ہے، یہ ہر رات غنہ کی مشق کے لیے بہترین سورت ہے۔"),
          T("Step by step: an——nās. The ل of 'al' is silent (ن is a sun letter), then hum on the نّ.", "قدم بہ قدم: اَن——ناس۔ 'ال' کا ل خاموش ہے (ن شمسی حرف ہے)، پھر نّ پر گنگنائیں۔") ],
        example: { ar: "الْخَنَّاسِ", translit: "al-khannās", mean: T("the one who sneaks away (the whisperer)", "پیچھے ہٹ جانے والا (وسوسہ ڈالنے والا)") },
        exampleAlts: [
          T("al-khan——nās: خ is a scraping 'kh', then hold the نّ.", "اَل-خَن——ناس: خ کھردری 'خ' ہے، پھر نّ کو ٹھہرائیں۔"),
          T("Count it: khan (one, two) nās.", "گن کر پڑھیں: خَن (ایک، دو) ناس۔") ],
        points: [T("نّ in النَّاسِ: hold 2 counts", "النَّاسِ میں نّ: دو حرکت"), T("Every ayah of An-Nas has a نّ", "سورۃ الناس کی ہر آیت میں نّ ہے")],
        tip: T("Tip: ثُمَّ (thumma — 'then') is a common Quranic word with مّ — hold the م with the same hum.", "ٹِپ: ثُمَّ ('پھر') قرآن کا عام لفظ ہے جس میں مّ ہے — م کو اسی گنگناہٹ سے ٹھہرائیں۔"),
        q: { prompt: T("How long do you hold the نّ?", "نّ کو کتنی دیر ٹھہراتے ہیں؟"), choices: [T("About 2 counts", "تقریباً دو حرکت"), T("Not at all", "بالکل نہیں"), T("6 counts", "چھ حرکت")], answer: 0,
             right: T("Yes — about two counts.", "جی — تقریباً دو حرکت۔"),
             wrong: T("Ghunnah on نّ or مّ lasts about two counts.", "نّ یا مّ کا غنہ تقریباً دو حرکت کا ہوتا ہے۔") } },
      { id: "ikhfa", name: T("Hiding the ن: مِنْ شَرِّ", "ن کو چھپانا: مِنْ شَرِّ"),
        ar: "مِنْ شَرِّ · أَنْتَ", translit: "min sharri · anta — the ن is hidden",
        alts: [
          T("When ن has a sukoon (نْ) and the next letter is one of 15 'hiding' letters, the ن isn't said sharply — it hides in the nose with a light hum. ش and ت are two of them: مِنْ شَرِّ، أَنْتَ.",
            "جب ن پر جزم ہو (نْ) اور اگلا حرف پندرہ 'چھپانے' والے حروف میں سے ہو تو ن صاف نہیں پڑھا جاتا — ہلکی گنگناہٹ کے ساتھ ناک میں چھپ جاتا ہے۔ ش اور ت انہی میں سے ہیں: مِنْ شَرِّ، أَنْتَ۔"),
          T("Say the Urdu word 'انگور' — your ن is half-hidden in the nose. Ikhfa feels like that: the tongue doesn't press firmly for the ن.", "اردو لفظ 'انگور' کہیں — آپ کا ن آدھا ناک میں چھپ جاتا ہے۔ اخفاء ایسا ہی ہے: ن کے لیے زبان مضبوطی سے نہیں لگتی۔"),
          T("Al-Falaq and An-Nas both have مِنْ شَرِّ — practise the hidden ن every time you recite them.", "سورۃ الفلق اور سورۃ الناس دونوں میں مِنْ شَرِّ ہے — جب بھی پڑھیں، چھپے ن کی مشق کریں۔"),
          T("Don't touch the tongue firmly for the ن. Glide towards ش while humming: mi(n)——sharri.", "ن کے لیے زبان مضبوطی سے نہ لگائیں۔ گنگناتے ہوئے ش کی طرف بڑھیں: مِ(ن)——شَرِّ۔") ],
        example: { ar: "مِنْ شَرِّ", translit: "min sharri", mean: T("from the evil of", "کے شر سے") },
        exampleAlts: [
          T("mi(n)——sharri: the ن turns into a hum that glides into the ش.", "مِ(ن)——شَرِّ: ن گنگناہٹ بن کر ش میں چلا جاتا ہے۔"),
          T("Compare مِنْ أَهْلِ — before أ the ن is said clearly. The throat letters ء ه ع ح غ خ keep the ن clear.", "مِنْ أَهْلِ سے موازنہ کریں — أ سے پہلے ن صاف پڑھا جاتا ہے۔ حلق کے حروف ء ه ع ح غ خ کے ساتھ ن واضح رہتا ہے۔") ],
        points: [T("نْ before ش, ت… → hidden with a hum (ikhfa)", "نْ کے بعد ش، ت… → گنگناہٹ کے ساتھ چھپانا (اخفاء)"), T("نْ before throat letters (ء ه ع ح غ خ) → clear", "نْ کے بعد حلق کے حروف (ء ه ع ح غ خ) → صاف")],
        tip: T("Tip: in أَنْعَمْتَ (Al-Fatiha) the ن is clear, because ع is a throat letter.", "ٹِپ: أَنْعَمْتَ (الفاتحہ) میں ن صاف پڑھا جاتا ہے، کیونکہ ع حلق کا حرف ہے۔"),
        q: { prompt: T("In مِنْ شَرِّ, how is the ن read?", "مِنْ شَرِّ میں ن کیسے پڑھا جاتا ہے؟"), choices: [T("Hidden, with a light hum", "چھپا ہوا، ہلکی گنگناہٹ کے ساتھ"), T("Clear and sharp", "صاف اور واضح"), T("Not at all — silent", "بالکل نہیں — خاموش")], answer: 0,
             right: T("Right — that's ikhfa.", "درست — یہی اخفاء ہے۔"),
             wrong: T("Before ش the ن hides in the nose with a hum — not sharp, but not silent either.", "ش سے پہلے ن گنگناہٹ کے ساتھ ناک میں چھپ جاتا ہے — نہ صاف، نہ بالکل خاموش۔") } }
    ],
    board: { title: T("Hear the hum", "گنگناہٹ سنیں"), quran: true, segments: [
      { ar: "إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ", note: T("إِنَّا: ghunnah on نّ — 2 counts", "إِنَّا: نّ پر غنہ — دو حرکت"), say: T("From Al-Kawthar: innā — hold the نّ for two counts.", "سورۃ الکوثر سے: إِنَّا — نّ کو دو حرکت ٹھہرائیں۔") },
      { ar: "\nقُلْ أَعُوذُ بِرَبِّ النَّاسِ", note: T("النَّاسِ: ghunnah on نّ", "النَّاسِ: نّ پر غنہ"), say: T("From An-Nas: an-nās — hum on the نّ.", "سورۃ الناس سے: النَّاس — نّ پر گنگنائیں۔") },
      { ar: "\nمِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ", note: T("مِنْ شَرِّ: hidden ن · الْخَنَّاسِ: ghunnah", "مِنْ شَرِّ: چھپا ن · الْخَنَّاسِ: غنہ"), say: T("Two kinds here: the hidden ن in min sharri, and the held نّ in al-khannās.", "یہاں دو قسمیں ہیں: مِنْ شَرِّ میں چھپا ن، اور الْخَنَّاسِ میں ٹھہرا ہوا نّ۔") },
      { ar: "\nمِنَ الْجِنَّةِ وَالنَّاسِ", note: T("الْجِنَّةِ and النَّاسِ: ghunnah", "الْجِنَّةِ اور النَّاسِ: غنہ"), say: T("And the last ayah: al-jinnah and an-nās — two نّ, two hums.", "اور آخری آیت: الْجِنَّة اور النَّاس — دو نّ، دو گنگناہٹیں۔") } ],
      read: T("Every نّ hums for 2 counts", "ہر نّ دو حرکت گنگناتا ہے"),
      mistake: { seg: 1, field: "note", wrong: T("النَّاسِ: no ghunnah — read it quickly", "النَّاسِ: غنہ نہیں — جلدی پڑھیں"), decoys: [0, 3],
        why: T("النَّاسِ has a shadda on the ن, so it must be held with ghunnah for two counts: an——nās.", "النَّاسِ میں ن پر شدّہ ہے، اس لیے دو حرکت غنہ کے ساتھ ٹھہرانا ضروری ہے: اَن——ناس۔") } },
    drills: [
      { type: "choose", prompt: T("Which letters can have ghunnah?", "کن حروف میں غنہ ہوتا ہے؟"), choices: [T("ن and م", "ن اور م"), T("ق and د", "ق اور د"), T("ر and ل", "ر اور ل")], answer: 0 },
      { type: "choose", prompt: T("Which word has a ghunnah on مّ?", "کس لفظ میں مّ پر غنہ ہے؟"), choices: ["ثُمَّ", "لَمْ", "مَا"], answer: 0 },
      { type: "choose", prompt: T("In مِنْ أَهْلِ, the ن is…", "مِنْ أَهْلِ میں ن…"), choices: [T("Clear — أ is a throat letter", "صاف — أ حلق کا حرف ہے"), T("Hidden", "چھپا ہوا"), T("Silent", "خاموش")], answer: 0 },
      { type: "choose", prompt: T("Which word has a hidden ن (ikhfa)?", "کس لفظ میں ن چھپا ہوا ہے (اخفاء)؟"), choices: ["أَنْتَ", "أَنْعَمْتَ", "مِنْ أَهْلِ"], answer: 0 },
      { type: "build", prompt: T("Build: 'from among the jinn and mankind'.", "بنائیں: 'جنوں میں سے اور انسانوں میں سے'۔"), tiles: ["مِنَ", "الْجِنَّةِ", "وَالنَّاسِ", "النَّاسِ"], answer: ["مِنَ", "الْجِنَّةِ", "وَالنَّاسِ"], words: true, show: "مِنَ الْجِنَّةِ وَالنَّاسِ" } ],
    hints: [T("Look for a shadda on ن or م.", "ن یا م پر شدّہ دیکھیں۔"), T("Throat letters ء ه ع ح غ خ keep the ن clear.", "حلق کے حروف ء ه ع ح غ خ کے ساتھ ن صاف رہتا ہے۔")],
    cards: [
      { front: "غُنَّةٌ", sub: "ghunnah", back: T("nasal hum, 2 counts on نّ / مّ", "ناک کی گنگناہٹ، نّ / مّ پر دو حرکت") },
      { front: "إِنَّا", sub: "innā", back: T("indeed We — ghunnah on نّ", "بے شک ہم — نّ پر غنہ") },
      { front: "ثُمَّ", sub: "thumma", back: T("then — ghunnah on مّ", "پھر — مّ پر غنہ") },
      { front: "مِنْ شَرِّ", sub: "min sharri", back: T("from the evil of — hidden ن", "کے شر سے — چھپا ن") } ]
  },

  /* ------------------------------------------------------------------ 15 */
  {
    slug: "nas", order: 15, unit: "juz", emoji: "🛡️",
    title: T("Surah An-Nas", "سورۃ الناس"),
    summary: T("The last surah of the Quran: protection from the whisperer — six ayat.", "قرآن کی آخری سورت: وسوسہ ڈالنے والے سے پناہ — چھ آیات۔"),
    concepts: [
      { id: "rabb", name: T("Rabb, Malik, Ilāh", "رب، ملک، الٰہ"),
        ar: "بِرَبِّ النَّاسِ · مَلِكِ النَّاسِ · إِلٰهِ النَّاسِ", translit: "bi-rabbin-nās · malikin-nās · ilāhin-nās",
        alts: [
          T("Three names of Allah, each with النَّاس (mankind): رَبّ — the Lord who cares for us; مَلِك — the King who rules over us; إِلٰه — the God we worship.",
            "اللہ کے تین نام، ہر ایک کے ساتھ النَّاس (انسان): رَبّ — جو ہماری پرورش کرتا ہے؛ مَلِك — بادشاہ جو ہم پر حکمران ہے؛ إِلٰه — معبود جس کی ہم عبادت کرتے ہیں۔"),
          T("All three are Urdu words: 'رب', 'ملک' (as in 'ملکہ', queen) and 'الٰہ' (as in 'لا الٰہ الا اللہ').", "تینوں اردو میں بھی ہیں: 'رب'، 'ملک' (جیسے 'ملکہ') اور 'الٰہ' (جیسے 'لا الٰہ الا اللہ')۔"),
          T("Whatever you're afraid of, the One who cares for you, rules over everything and alone is worshipped is protection enough.", "آپ کو جس چیز کا بھی ڈر ہو، وہ ذات جو آپ کی پرورش کرتی ہے، سب پر حکمران ہے اور اکیلی عبادت کے لائق ہے — وہی کافی پناہ ہے۔"),
          T("Step by step: bi-rab-bin-nās · ma-li-kin-nās · i-lā-hin-nās. Each time, hold the نّ of النَّاس.", "قدم بہ قدم: بِ-رَب-بِن-ناس · مَ-لِ-کِن-ناس · اِ-لا-هِن-ناس۔ ہر بار النَّاس کا نّ ٹھہرائیں۔") ],
        example: { ar: "مَلِكِ", translit: "maliki", mean: T("the King", "بادشاہ") },
        exampleAlts: [
          T("مَلِك (King) has no alif after م, so it's short: ma-lik. In Al-Fatiha, مٰلِكِ has a small standing alif and is read long: mā-lik.", "مَلِك (بادشاہ) میں م کے بعد الف نہیں، اس لیے چھوٹا ہے: مَ-لِک۔ الفاتحہ میں مٰلِكِ پر کھڑا الف ہے اور لمبا پڑھا جاتا ہے: ما-لِک۔"),
          T("One small mark changes the reading — that's why harakat matter!", "ایک چھوٹا سا نشان پڑھائی بدل دیتا ہے — اسی لیے حرکات اہم ہیں!") ],
        points: [T("رَبّ = Lord · مَلِك = King · إِلٰه = God", "رَبّ = رب · مَلِك = بادشاہ · إِلٰه = معبود"), T("النَّاس = mankind, people", "النَّاس = انسان، لوگ")],
        tip: T("Tip: إِلٰه has a small standing alif over the ل — read it long: i-lāh.", "ٹِپ: إِلٰه میں ل پر کھڑا الف ہے — لمبا پڑھیں: اِ-لاہ۔"),
        q: { prompt: T("What does مَلِكِ النَّاسِ mean?", "مَلِكِ النَّاسِ کا مطلب؟"), choices: [T("King of mankind", "انسانوں کا بادشاہ"), T("Lord of mankind", "انسانوں کا رب"), T("God of mankind", "انسانوں کا معبود")], answer: 0,
             right: T("Yes — King of mankind.", "جی — انسانوں کا بادشاہ۔"),
             wrong: T("رَبّ = Lord, مَلِك = King, إِلٰه = God. مَلِكِ النَّاسِ = King of mankind.", "رَبّ = رب، مَلِك = بادشاہ، إِلٰه = معبود۔ مَلِكِ النَّاسِ = انسانوں کا بادشاہ۔") } },
      { id: "waswas", name: T("Al-waswās al-khannās", "الْوَسْوَاسِ الْخَنَّاسِ"),
        ar: "مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ", translit: "min sharril-waswāsil-khannās",
        alts: [
          T("Word by word: مِنْ شَرِّ (from the evil of) · الْوَسْوَاسِ (the whisperer) · الْخَنَّاسِ (who sneaks away).",
            "لفظ بہ لفظ: مِنْ شَرِّ (کے شر سے) · الْوَسْوَاسِ (وسوسہ ڈالنے والا) · الْخَنَّاسِ (پیچھے ہٹ جانے والا)۔"),
          T("Urdu 'وسوسہ' is this very word — a bad whisper in the mind. الْوَسْوَاس is the one who whispers it.", "اردو کا 'وسوسہ' یہی لفظ ہے — ذہن میں برا خیال۔ الْوَسْوَاس وہ ہے جو یہ خیال ڈالتا ہے۔"),
          T("Shaytan whispers, but when you remember Allah he pulls back — that's why he is called الْخَنَّاس.", "شیطان وسوسہ ڈالتا ہے، مگر جب آپ اللہ کو یاد کرتے ہیں تو وہ پیچھے ہٹ جاتا ہے — اسی لیے اسے الْخَنَّاس کہا گیا۔"),
          T("Step by step: al-was-wā-sil · khan-nās. The word repeats 'was-wās' — it sounds like a whisper itself!", "قدم بہ قدم: اَل-وَس-وا-سِل · خَن-ناس۔ لفظ میں 'وَس-واس' دہرایا گیا ہے — یہ خود سرگوشی جیسا لگتا ہے!") ],
        example: { ar: "الْوَسْوَاسِ", translit: "al-waswās", mean: T("the whisperer", "وسوسہ ڈالنے والا") },
        exampleAlts: [
          T("was-wās: listen to the s, s, s — the word itself sounds like whispering.", "وَس-واس: س، س، س سنیں — یہ لفظ خود سرگوشی جیسا ہے۔"),
          T("The root و س و س gives Urdu 'وسوسہ'.", "مادہ و س و س سے اردو کا 'وسوسہ' بنا ہے۔") ],
        points: [T("الْوَسْوَاس = the whisperer", "الْوَسْوَاس = وسوسہ ڈالنے والا"), T("الْخَنَّاس = who pulls back when Allah is remembered", "الْخَنَّاس = جو اللہ کے ذکر پر پیچھے ہٹ جائے")],
        tip: T("Tip: the س in الْوَسْوَاس is light — don't make it heavy like ص.", "ٹِپ: الْوَسْوَاس کا س ہلکا ہے — اسے ص کی طرح بھاری نہ کریں۔"),
        q: { prompt: T("What does الْوَسْوَاسِ mean?", "الْوَسْوَاسِ کا مطلب؟"), choices: [T("The whisperer", "وسوسہ ڈالنے والا"), T("The King", "بادشاہ"), T("The jinn", "جن")], answer: 0,
             right: T("Yes — like Urdu 'وسوسہ'.", "جی — اردو کے 'وسوسہ' کی طرح۔"),
             wrong: T("Think of Urdu 'وسوسہ': الْوَسْوَاس is the whisperer.", "اردو کا 'وسوسہ' سوچیں: الْوَسْوَاس وسوسہ ڈالنے والا ہے۔") } },
      { id: "sudur", name: T("Fī ṣudūrin-nās", "فِي صُدُورِ النَّاسِ"),
        ar: "الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ · مِنَ الْجِنَّةِ وَالنَّاسِ", translit: "alladhī yuwaswisu fī ṣudūrin-nās · minal-jinnati wan-nās",
        alts: [
          T("Word by word: الَّذِي (who) · يُوَسْوِسُ (whispers) · فِي صُدُورِ (into the chests) · النَّاسِ (of people) · مِنَ الْجِنَّةِ (from among the jinn) · وَالنَّاسِ (and mankind).",
            "لفظ بہ لفظ: الَّذِي (جو) · يُوَسْوِسُ (وسوسہ ڈالتا ہے) · فِي صُدُورِ (سینوں میں) · النَّاسِ (لوگوں کے) · مِنَ الْجِنَّةِ (جنوں میں سے) · وَالنَّاسِ (اور انسانوں میں سے)۔"),
          T("Urdu 'صدر' can mean the chest — صُدُور is its plural, 'chests'. And الْجِنَّة is linked to Urdu 'جن'.", "اردو میں 'صدر' سینے کے معنی میں بھی آتا ہے — صُدُور اس کی جمع ہے، 'سینے'۔ اور الْجِنَّة کا تعلق اردو کے 'جن' سے ہے۔"),
          T("Bad whispers can come from jinn AND from people — like a friend pushing you towards something wrong. This surah protects from both.", "برے وسوسے جنوں سے بھی آ سکتے ہیں اور انسانوں سے بھی — جیسے کوئی دوست غلط کام پر اکسائے۔ یہ سورت دونوں سے پناہ ہے۔"),
          T("Step by step: al-la-dhī · yu-was-wi-su · fī · ṣu-dū-rin-nās · mi-nal · jin-na-ti · wan-nās.", "قدم بہ قدم: اَل-لَ-ذی · یُ-وَس-وِ-سُ · فی · صُ-دو-رِن-ناس · مِ-نَل · جِن-نَ-تِ · وَن-ناس۔") ],
        example: { ar: "صُدُورِ", translit: "ṣudūri", mean: T("chests, hearts", "سینے") },
        exampleAlts: [
          T("ص is heavy, then comes a long 'ū': ṣu-dū-ri.", "ص بھاری ہے، پھر لمبی 'او' آتی ہے: صُ-دو-رِ۔"),
          T("صَدْر (one chest) → صُدُور (many chests).", "صَدْر (ایک سینہ) → صُدُور (بہت سے سینے)۔") ],
        points: [T("يُوَسْوِسُ = he whispers", "يُوَسْوِسُ = وہ وسوسہ ڈالتا ہے"), T("مِنَ الْجِنَّةِ وَالنَّاسِ = from jinn and mankind", "مِنَ الْجِنَّةِ وَالنَّاسِ = جنوں اور انسانوں میں سے")],
        tip: T("Tip: An-Nas is the last surah of the Quran — and now you can read the last three surahs with meaning, mashaAllah!", "ٹِپ: الناس قرآن کی آخری سورت ہے — اور اب آپ آخری تین سورتیں معنی کے ساتھ پڑھ سکتے ہیں، ماشاءاللہ!"),
        q: { prompt: T("According to the last ayah, who whispers?", "آخری آیت کے مطابق وسوسہ کون ڈالتا ہے؟"), choices: [T("Jinn and people", "جن اور انسان"), T("Only animals", "صرف جانور"), T("Only angels", "صرف فرشتے")], answer: 0,
             right: T("Yes — from among the jinn and mankind.", "جی — جنوں میں سے اور انسانوں میں سے۔"),
             wrong: T("مِنَ الْجِنَّةِ وَالنَّاسِ — from among the jinn and mankind.", "مِنَ الْجِنَّةِ وَالنَّاسِ — جنوں میں سے اور انسانوں میں سے۔") } }
    ],
    board: { title: T("Surah An-Nas", "سورۃ الناس"), quran: true, segments: [
      BISMILLAH,
      { ar: "\nقُلْ أَعُوذُ بِرَبِّ النَّاسِ", note: T("Say: I seek protection with the Lord of mankind", "کہہ دیجیے: میں انسانوں کے رب کی پناہ مانگتا ہوں"), say: T("Ayah one: Say: I seek protection with the Lord of mankind.", "پہلی آیت: کہہ دیجیے: میں انسانوں کے رب کی پناہ مانگتا ہوں۔") },
      { ar: "\nمَلِكِ النَّاسِ", note: T("the King of mankind", "انسانوں کے بادشاہ کی"), say: T("Ayah two: the King of mankind.", "دوسری آیت: انسانوں کے بادشاہ کی۔") },
      { ar: "\nإِلٰهِ النَّاسِ", note: T("the God of mankind", "انسانوں کے معبود کی"), say: T("Ayah three: the God of mankind.", "تیسری آیت: انسانوں کے معبود کی۔") },
      { ar: "\nمِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ", note: T("from the evil of the whisperer who pulls back", "وسوسہ ڈال کر پیچھے ہٹ جانے والے کے شر سے"), say: T("Ayah four: from the evil of the whisperer who pulls back.", "چوتھی آیت: وسوسہ ڈال کر پیچھے ہٹ جانے والے کے شر سے۔") },
      { ar: "\nالَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ", note: T("who whispers into the hearts of people", "جو لوگوں کے سینوں میں وسوسہ ڈالتا ہے"), say: T("Ayah five: who whispers into the hearts of people.", "پانچویں آیت: جو لوگوں کے سینوں میں وسوسہ ڈالتا ہے۔") },
      { ar: "\nمِنَ الْجِنَّةِ وَالنَّاسِ", note: T("from among the jinn and mankind", "جنوں میں سے اور انسانوں میں سے"), say: T("Ayah six: from among the jinn and mankind.", "چھٹی آیت: جنوں میں سے اور انسانوں میں سے۔") } ],
      read: T("Surah An-Nas — 6 ayat", "سورۃ الناس — ۶ آیات"),
      mistake: { seg: 3, field: "note", wrong: T("the King of mankind", "انسانوں کے بادشاہ کی"), decoys: [1, 2],
        why: T("مَلِك is King — that's ayah two. Ayah three, إِلٰهِ النَّاسِ, means 'the God of mankind': إِلٰه = God, the One worshipped.", "مَلِك بادشاہ ہے — وہ دوسری آیت ہے۔ تیسری آیت إِلٰهِ النَّاسِ کا مطلب ہے 'انسانوں کے معبود کی': إِلٰه = معبود۔") } },
    drills: [
      { type: "choose", prompt: T("What does النَّاسِ mean?", "النَّاسِ کا مطلب؟"), choices: [T("Mankind, people", "انسان، لوگ"), T("Jinn", "جن"), T("Hearts", "دل")], answer: 0 },
      { type: "choose", prompt: T("Which word means 'God (the One worshipped)'?", "کس لفظ کا مطلب 'معبود' ہے؟"), choices: ["إِلٰهِ", "مَلِكِ", "رَبِّ"], answer: 0 },
      { type: "choose", prompt: T("What does صُدُورِ mean?", "صُدُورِ کا مطلب؟"), choices: [T("Chests, hearts", "سینے"), T("Evil", "شر"), T("Whisper", "وسوسہ")], answer: 0 },
      { type: "choose", prompt: T("Which word has a ghunnah?", "کس لفظ میں غنہ ہے؟"), choices: ["الْخَنَّاسِ", "الْوَسْوَاسِ", "صُدُورِ"], answer: 0 },
      { type: "build", prompt: T("Put ayah one in order (right to left).", "پہلی آیت ترتیب سے لگائیں (دائیں سے بائیں)۔"), tiles: ["قُلْ", "أَعُوذُ", "بِرَبِّ", "النَّاسِ"], answer: ["قُلْ", "أَعُوذُ", "بِرَبِّ", "النَّاسِ"], words: true, show: "قُلْ أَعُوذُ بِرَبِّ النَّاسِ" } ],
    hints: [T("رَبّ = Lord, مَلِك = King, إِلٰه = God.", "رَبّ = رب، مَلِك = بادشاہ، إِلٰه = معبود۔"), T("Urdu 'وسوسہ' = Arabic الْوَسْوَاس.", "اردو 'وسوسہ' = عربی الْوَسْوَاس۔")],
    cards: [
      { front: "النَّاسِ", sub: "an-nās", back: T("mankind, people", "انسان، لوگ") },
      { front: "مَلِكِ", sub: "malik", back: T("King", "بادشاہ") },
      { front: "إِلٰهِ", sub: "ilāh", back: T("God (the One worshipped)", "معبود") },
      { front: "الْوَسْوَاسِ", sub: "al-waswās", back: T("the whisperer", "وسوسہ ڈالنے والا") },
      { front: "صُدُورِ", sub: "ṣudūr", back: T("chests, hearts", "سینے") } ]
  }
];
