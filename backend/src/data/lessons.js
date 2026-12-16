// Ustad AI curriculum: Unit 1 (Quranic reading, topics 1–9), Unit 2 (short surahs + tajweed, topics 10–15)
// and Unit 3 (Modern Standard Arabic, topics 16–18). Units 2 and 3 both open once Unit 1 is finished (see services/course.js).
// Learner-facing text is bilingual { en, ur }; Arabic carries full harakat. See course-quranic.js for the shape.
module.exports = [...require("./course-quranic"), ...require("./course-juz"), ...require("./course-msa")];
