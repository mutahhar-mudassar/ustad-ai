// Placement test: one question per topic, in course order. Unit 1 is tested out up to the first question the learner
// misses (or answers "I don't know"); if they know all of Unit 1, Units 2 and 3 are each tested out the same way.
// Answers are checked on the server. See services/course.js → placementResult().
const T = (en, ur) => ({ en, ur });

module.exports = [
  { topic: "letters-1", prompt: T("Which letter is this?", "یہ کون سا حرف ہے؟"), ar: "ث", choices: [T("thaa (th)", "ثا"), T("taa (t)", "تا"), T("baa (b)", "با")], answer: 0 },
  { topic: "letters-2", prompt: T("Which letter says 'sh'?", "کون سا حرف 'ش' بولتا ہے؟"), choices: ["ش", "س", "ص"], answer: 0 },
  { topic: "letters-3", prompt: T("Which letter is 'qaaf'?", "'قاف' کون سا ہے؟"), choices: ["ق", "ف", "غ"], answer: 0 },
  { topic: "letters-4", prompt: T("Which letter is Arabic 'yaa'?", "عربی 'یا' کون سا ہے؟"), choices: ["ي", "ن", "ب"], answer: 0 },
  { topic: "joining", prompt: T("Which letters never join to the NEXT letter?", "کون سے حروف اگلے حرف سے نہیں جڑتے؟"), choices: ["ا د ر و", "ب ت ن ي", "س ش ص ض"], answer: 0 },
  { topic: "harakat", prompt: T("How do you read this?", "اسے کیسے پڑھیں گے؟"), ar: "بُ", choices: ["bu", "ba", "bi"], answer: 0 },
  { topic: "sukoon-shadda", prompt: T("How do you read this?", "اسے کیسے پڑھیں گے؟"), ar: "رَبِّ", choices: ["rabbi", "rabi", "rubba"], answer: 0 },
  { topic: "tanween-madd", prompt: T("How do you read this?", "اسے کیسے پڑھیں گے؟"), ar: "كِتَابٌ", choices: ["kitaabun", "kataba", "kutubun"], answer: 0 },
  { topic: "fatiha", prompt: T("What does this mean?", "اس کا مطلب کیا ہے؟"), ar: "رَبِّ الْعَالَمِينَ", choices: [T("Lord of all the worlds", "تمام جہانوں کا رب"), T("Master of the Day of Judgement", "روزِ جزا کا مالک"), T("The straight path", "سیدھا راستہ")], answer: 0 },
  { topic: "kawthar", prompt: T("What does أَعْطَيْنَاكَ mean?", "أَعْطَيْنَاكَ کا مطلب؟"), choices: [T("We have given you", "ہم نے آپ کو عطا کیا"), T("So pray", "پس نماز پڑھیں"), T("Your enemy", "آپ کا دشمن")], answer: 0 },
  { topic: "ikhlas", prompt: T("What does this mean?", "اس کا مطلب کیا ہے؟"), ar: "اللّٰهُ الصَّمَدُ", choices: [T("Allah, the Self-Sufficient", "اللہ بے نیاز ہے"), T("Say: He is Allah, the One", "کہہ دیجیے: وہ اللہ ایک ہے"), T("And there is none equal to Him", "اور کوئی اس کا ہمسر نہیں")], answer: 0 },
  { topic: "qalqala", prompt: T("Which letters bounce (qalqala) when they have a sukoon?", "جزم پر کون سے حروف اچھلتے ہیں (قلقلہ)؟"), choices: ["ق ط ب ج د", "ء ه ع ح غ خ", "ي ر م ل و ن"], answer: 0 },
  { topic: "falaq", prompt: T("What does this mean?", "اس کا مطلب کیا ہے؟"), ar: "مِنْ شَرِّ مَا خَلَقَ", choices: [T("From the evil of what He created", "ہر اس چیز کے شر سے جو اس نے پیدا کی"), T("I seek protection with the Lord of daybreak", "میں صبح کے رب کی پناہ مانگتا ہوں"), T("When he envies", "جب وہ حسد کرے")], answer: 0 },
  { topic: "ghunnah", prompt: T("How do you read the نّ in إِنَّا?", "إِنَّا میں نّ کیسے پڑھیں گے؟"), choices: [T("Held for 2 counts with a nasal hum", "دو حرکت، ناک کی گنگناہٹ کے ساتھ"), T("Quickly, like a normal ن", "عام ن کی طرح جلدی"), T("With a bounce", "اچھال کے ساتھ")], answer: 0 },
  { topic: "nas", prompt: T("What does الْوَسْوَاسِ mean?", "الْوَسْوَاسِ کا مطلب؟"), choices: [T("The whisperer", "وسوسہ ڈالنے والا"), T("The King", "بادشاہ"), T("Mankind", "انسان")], answer: 0 },
  { topic: "greetings", prompt: T("Someone says السَّلَامُ عَلَيْكُمْ. The reply is…", "کوئی السَّلَامُ عَلَيْكُمْ کہے تو جواب…"), choices: ["وَعَلَيْكُمُ السَّلَامُ", "شُكْرًا", "مَعَ السَّلَامَةِ"], answer: 0 },
  { topic: "pronouns", prompt: T("When do you use هٰذِهِ?", "هٰذِهِ کب استعمال ہوتا ہے؟"), choices: [T("For feminine things", "مؤنث چیزوں کے لیے"), T("For masculine things", "مذکر چیزوں کے لیے"), T("For many people", "بہت سے لوگوں کے لیے")], answer: 0 },
  { topic: "sentences-numbers", prompt: T("What does this mean?", "اس کا مطلب کیا ہے؟"), ar: "أَنَا طَالِبٌ", choices: [T("I am a student", "میں طالب علم ہوں"), T("He is a teacher", "وہ استاد ہے"), T("This is a book", "یہ کتاب ہے")], answer: 0 },
];
