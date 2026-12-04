import { Question } from "./types";

export const bundledQuestions: Question[] = [
  { key: "age", text_en: "What is your age?", text_sw: "Una umri gani?", type: "int", min: 18, max: 49, section: "about" },
  { key: "chronic_pain_level", text_en: "How severe is your usual pain?", text_sw: "Maumivu yako huwa makali kiasi gani?", type: "scale", min: 0, max: 10, section: "pain" },
  { key: "irregular_periods", text_en: "Do your periods often come irregularly?", text_sw: "Je, hedhi yako huja kwa njia isiyo ya kawaida?", type: "yesno", min: 0, max: 1, section: "about" },
  { key: "infertility", text_en: "Have you had difficulty becoming pregnant?", text_sw: "Je, umewahi kupata ugumu wa kupata mimba?", type: "yesno", min: 0, max: 1, section: "about" },
  { key: "hormone_abnormality", text_en: "Have you been told you may have a hormone abnormality?", text_sw: "Je, umewahiambiwa una matatizo ya homoni?", type: "yesno", min: 0, max: 1, section: "about" },
  { key: "disabling_period_pain", text_en: "Does period pain stop you from your usual activities?", text_sw: "Je, maumivu ya hedhi hukuzuia kufanya shughuli zako?", type: "yesno", min: 0, max: 1, section: "pain" },
  { key: "pelvic_pain_between_periods", text_en: "Do you have pelvic pain between periods?", text_sw: "Je, una maumivu ya pelvic kati ya hedhi?", type: "yesno", min: 0, max: 1, section: "pain" },
  { key: "heavy_bleeding", text_en: "Do you have unusually heavy bleeding?", text_sw: "Je, damu yako ya hedhi ni nzito zaidi?", type: "yesno", min: 0, max: 1, section: "body" },
  { key: "pain_during_sex", text_en: "Do you have pain during sexual activity?", text_sw: "Je, una maumivu wakati wa tendo la ndoa?", type: "yesno", min: 0, max: 1, section: "body" },
  { key: "pain_passing_urine_or_stool", text_en: "Do you have pain when passing urine or stool?", text_sw: "Je, una maumivu wakati wa kukojoa au haja kubwa?", type: "yesno", min: 0, max: 1, section: "body" },
  { key: "bloating_or_nausea", text_en: "Do you often have bloating or nausea?", text_sw: "Je, mara nyingi una uvimbe au kichefuchefu?", type: "yesno", min: 0, max: 1, section: "body" },
  { key: "family_history", text_en: "Is endometriosis in your family?", text_sw: "Je, kuna mtu wa familia yako aliye na endometriosis?", type: "yesno", min: 0, max: 1, section: "life" },
  { key: "days_missed_per_month", text_en: "How many usual activity or school/work days do you miss each month?", text_sw: "Unakosa siku ngapi za shule au kazi kwa mwezi?", type: "int", min: 0, max: 31, section: "life" },
  { key: "sudden_severe_pain", text_en: "Is there sudden, severe pain?", text_sw: "Je, una maumivu ya ghafla na makali?", type: "yesno", min: 0, max: 1, section: "urgent" },
  { key: "missed_period_with_pain", text_en: "Have you missed a period and have pelvic pain?", text_sw: "Je, umecheleweshwa hedhi na una maumivu ya pelvic?", type: "yesno", min: 0, max: 1, section: "urgent" },
  { key: "fever_with_pelvic_pain", text_en: "Do you have fever with pelvic pain?", text_sw: "Je, una homa na maumivu ya pelvic?", type: "yesno", min: 0, max: 1, section: "urgent" },
  { key: "heavy_bleeding_with_dizziness", text_en: "Is heavy bleeding accompanied by dizziness?", text_sw: "Je, damu nzito inaambatana na kizunguzungu?", type: "yesno", min: 0, max: 1, section: "urgent" },
];
