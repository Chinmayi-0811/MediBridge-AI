import { HabitId } from '../types/medibridge';

export interface DailyTip {
  title: string;
  body: string;
  category: string;
}

export const DAILY_EDUCATIONAL_TIPS: DailyTip[] = [
  {
    title: 'Pair iron-rich plant foods with vitamin C',
    body: 'Non-heme iron found in lentils, spinach, and chickpeas absorbs more effectively when paired with lemon juice, bell peppers, or tomatoes.',
    category: 'Nutrition Basics',
  },
  {
    title: 'Consistent wake times anchor your sleep rhythm',
    body: 'Waking up at roughly the same time each day—even on weekends—helps stabilize circadian melatonin and adenosine cycles more reliably than occasional late sleeping.',
    category: 'Sleep',
  },
  {
    title: 'Check urine color as a simple hydration cue',
    body: 'Pale straw-yellow urine generally reflects adequate hydration for most healthy adults, whereas very dark amber can signal a need for more fluids.',
    category: 'Hydration',
  },
  {
    title: 'Ask "What should I watch for?" at medical visits',
    body: 'Bringing 2–3 written questions to a clinical appointment helps you remember key concerns and clarify which symptoms warrant follow-up.',
    category: 'Preventive Care',
  },
  {
    title: 'Watch out for "single-food cure" health claims',
    body: 'Complex hormonal or metabolic conditions rarely respond to one isolated food or drink. Evidence-based care looks at overall patterns and clinical context.',
    category: 'Health Literacy',
  },
  {
    title: 'Short movement breaks count toward daily activity',
    body: 'Breaking up long sitting periods with 5-minute walks or gentle stretching supports blood flow, posture, and steady daytime energy.',
    category: 'Exercise',
  },
];

export const CORE_HABITS: Array<{
  id: HabitId;
  label: string;
  description: string;
}> = [
  {
    id: 'sleep',
    label: 'Sleep routine',
    description: 'Consistent wind-down or 7–9 hours of rest',
  },
  {
    id: 'hydration',
    label: 'Hydration',
    description: 'Regular water intake across the day',
  },
  {
    id: 'movement',
    label: 'Movement',
    description: 'Walking, stretching, or active exercise',
  },
  {
    id: 'balanced_meals',
    label: 'Balanced meals',
    description: 'Protein, fiber, and wholesome nourishment',
  },
  {
    id: 'stress',
    label: 'Stress management',
    description: 'Mindful breathing, quiet break, or journaling',
  },
  {
    id: 'personal_wellness',
    label: 'Personal wellness',
    description: 'Screen breaks, hygiene, or self-care check-in',
  },
];

export interface WomensTopicModule {
  id: string;
  title: string;
  summary: string;
  keyFacts: string[];
  mythVsReality: { myth: string; evidence: string };
  whenToSeekCare: string[];
}

export const WOMENS_WELLNESS_TOPICS: WomensTopicModule[] = [
  {
    id: 'pcos',
    title: 'PCOS Awareness',
    summary:
      'Polycystic Ovary Syndrome (PCOS) is a common hormonal condition involving ovulation patterns, androgen levels, and metabolic signaling. Only a clinician using medical history, exams, and appropriate tests can evaluate or diagnose it.',
    keyFacts: [
      'Symptoms vary widely and can include irregular cycles, acne, or changes in hair growth.',
      'Insulin resistance often plays a role, making balanced meals and regular movement supportive topics to discuss with a doctor.',
      'Many people with PCOS manage symptoms effectively with personalized clinical care.',
    ],
    mythVsReality: {
      myth: 'A single herb, seed, or tea can permanently cure PCOS.',
      evidence:
        'PCOS is a multifaceted endocrine condition with no instant single-food cure. Sustainable nutrition, sleep, movement, and clinician-guided care help manage it.',
    },
    whenToSeekCare: [
      'Cycles consistently shorter than 21 days or longer than 35 days',
      'Missed periods for 3 or more months (when not pregnant)',
      'Sudden or distressing changes in skin or hair patterns',
    ],
  },
  {
    id: 'menstrual_health',
    title: 'Menstrual Health',
    summary:
      'A typical adult menstrual cycle spans roughly 21 to 35 days from the first day of one period to the first day of the next. Cycle length and flow can naturally fluctuate with stress, sleep, illness, or life stage.',
    keyFacts: [
      'Mild cramping on day 1–2 happens because prostaglandins trigger uterine muscle contractions.',
      'Tracking cycle start dates helps notice personal baseline patterns over time.',
      'Severe pain that disrupts daily school or work is worth discussing with a healthcare provider.',
    ],
    mythVsReality: {
      myth: 'Debilitating period pain is always normal and something you must simply endure.',
      evidence:
        'While mild discomfort is common, severe pain may point to treatable conditions like endometriosis or fibroids and deserves medical evaluation.',
    },
    whenToSeekCare: [
      'Soaking through a pad or tampon every 1–2 hours for several consecutive hours',
      'Periods lasting longer than 7–8 days regularly',
      'Severe pelvic pain not eased by routine comfort measures',
    ],
  },
  {
    id: 'period_tracking',
    title: 'Period Tracking Literacy',
    summary:
      'Observing cycle length, flow volume, energy shifts, and symptoms builds personal health awareness without replacing medical advice. Keep tracking records private and share summaries with your clinician if helpful.',
    keyFacts: [
      'Cycle Day 1 always starts on the first day of full menstrual bleeding, not light pre-period spotting.',
      'Stress, travel, significant weight shifts, and thyroid changes can temporarily alter ovulation timing.',
      'Tracking symptoms over 3+ cycles gives clinicians clearer context than guessing from memory.',
    ],
    mythVsReality: {
      myth: 'Every healthy cycle must be exactly 28 days long.',
      evidence:
        '28 days is only a population average. Cycles between 21 and 35 days that remain relatively consistent for you are commonly considered typical.',
    },
    whenToSeekCare: [
      'Sudden major shift in your usual cycle pattern',
      'Unexplained bleeding between periods or after intercourse',
    ],
  },
  {
    id: 'hygiene',
    title: 'Menstrual & Vaginal Hygiene',
    summary:
      'The vagina has a self-regulating ecosystem supported by beneficial bacteria (Lactobacillus) and a naturally slightly acidic pH. Gentle external care protects this balance.',
    keyFacts: [
      'Wash the external vulva gently with plain warm water or mild, unscented cleanser.',
      'Change pads every 4–6 hours and tampons every 4–8 hours; rinse menstrual cups cleanly as directed.',
      'Avoid internal douching or scented internal washes, which disrupt protective flora.',
    ],
    mythVsReality: {
      myth: 'Internal vaginal washing or scented washes are needed for cleanliness.',
      evidence:
        'Internal washing strips protective bacteria and raises the risk of irritation, bacterial vaginosis, and yeast infections.',
    },
    whenToSeekCare: [
      'Unusual strong odor, itching, burning, or sudden change in discharge color/texture',
      'Fever, chills, or sudden pelvic pain while using internal menstrual products',
    ],
  },
  {
    id: 'pregnancy_wellness',
    title: 'Pregnancy Wellness Education',
    summary:
      'Prenatal education covers balanced nourishment, folate awareness, gentle movement, hydration, and regular antenatal checkups. Every pregnancy has unique clinical needs best guided by an obstetrician or midwife.',
    keyFacts: [
      'Folate/folic acid around conception and early pregnancy supports neural tube development.',
      'Iron, calcium, and protein needs increase during pregnancy and are reviewed during prenatal visits.',
      'Never start or stop supplements or medications during pregnancy without clinician guidance.',
    ],
    mythVsReality: {
      myth: 'Eating for two means doubling daily food portions.',
      evidence:
        'Nutrient quality matters far more than doubling calories; modest extra energy is typically needed only in the second and third trimesters.',
    },
    whenToSeekCare: [
      'Vaginal bleeding, fluid leakage, or severe abdominal pain',
      'Persistent severe headache, vision changes, or sudden facial/hand swelling',
      'Noticeable decrease in fetal movement later in pregnancy',
    ],
  },
  {
    id: 'menopause',
    title: 'Perimenopause & Menopause',
    summary:
      'Perimenopause is the transition leading up to menopause (defined clinically as 12 consecutive months without a menstrual period). Fluctuating estrogen and progesterone can influence sleep, temperature regulation, mood, and bone health.',
    keyFacts: [
      'Hot flashes, night sweats, and irregular cycles often begin several years before the final period.',
      'Weight-bearing movement, calcium, and vitamin D support long-term bone density after menopause.',
      'Both lifestyle measures and evidence-based medical options can be discussed with a doctor.',
    ],
    mythVsReality: {
      myth: 'Menopause happens overnight at age 50.',
      evidence:
        'The transition typically unfolds gradually over several years between ages 45 and 55, with individual variation.',
    },
    whenToSeekCare: [
      'Any vaginal bleeding after 12 consecutive months without a period (always evaluate promptly)',
      'Hot flashes or sleep disruption severely affecting quality of life',
    ],
  },
  {
    id: 'hormonal_health',
    title: 'Hormonal Health Education',
    summary:
      'Hormones act as chemical messengers coordinating reproduction, thyroid metabolism, stress responses, and sleep. Viral social media often oversimplifies "hormone balancing" into quick fixes.',
    keyFacts: [
      'Thyroid hormones, insulin, cortisol, estrogen, and progesterone interact continuously.',
      'Adequate sleep, steady meals, and stress recovery support natural endocrine regulation.',
      'Persistent fatigue or cycle changes require proper lab evaluation rather than guessing.',
    ],
    mythVsReality: {
      myth: 'Expensive detox teas can "reset" all hormones in 7 days.',
      evidence:
        'Your liver and kidneys already handle detoxification; no tea resets endocrine glands in a week.',
    },
    whenToSeekCare: [
      'Unexplained weight changes, persistent cold/heat intolerance, or extreme fatigue',
      'Galactorrhea (milky nipple discharge when not pregnant/nursing) or missing periods',
    ],
  },
  {
    id: 'reproductive_wellness',
    title: 'General Reproductive Wellness',
    summary:
      'Preventive reproductive care includes routine screenings (such as cervical screening and STI testing when applicable), vaccination awareness (like HPV), and open conversations with clinicians.',
    keyFacts: [
      'Preventive screenings often catch subtle cellular changes early when care is most straightforward.',
      'Pelvic floor strength supports bladder, bowel, and core stability across all life stages.',
      'Preparing a written timeline of symptoms makes clinical visits far more productive.',
    ],
    mythVsReality: {
      myth: 'You only need to visit a gynecologist if you are pregnant or in pain.',
      evidence:
        'Routine preventive visits help establish baselines, discuss contraception or screenings, and address questions early.',
    },
    whenToSeekCare: [
      'New pelvic lumps, persistent bloating, or unexplained pain',
      'Pain during urination or intercourse',
    ],
  },
];

export interface LearningCategory {
  id: string;
  title: string;
  description: string;
}

export const LEARNING_CATEGORIES: LearningCategory[] = [
  { id: 'nutrition', title: 'Nutrition Basics', description: 'Macronutrients, fiber, and balanced plates' },
  { id: 'sleep', title: 'Sleep', description: 'Circadian rhythms, sleep stages, and rest habits' },
  { id: 'hydration', title: 'Hydration', description: 'Fluid balance, electrolytes, and daily cues' },
  { id: 'exercise', title: 'Exercise', description: 'Cardio, strength, and everyday movement' },
  { id: 'mental', title: 'Mental Wellness', description: 'Stress physiology, recovery, and boundaries' },
  { id: 'womens', title: "Women's Health", description: 'Cycle literacy, hygiene, and life stages' },
  { id: 'terminology', title: 'Medical Terminology', description: 'Common lab words and report abbreviations' },
  { id: 'preventive', title: 'Preventive Health', description: 'Screenings, vaccines, and doctor visit prep' },
];

export interface FlashcardItem {
  id: string;
  categoryId: string;
  term: string;
  plainSummary: string;
  exampleOrContext: string;
}

export const FLASHCARDS: FlashcardItem[] = [
  {
    id: 'fc-nut-1',
    categoryId: 'nutrition',
    term: 'Dietary Fiber',
    plainSummary:
      'Plant-based carbohydrates your body cannot fully digest. Soluble fiber slows sugar absorption, while insoluble fiber supports regular digestion.',
    exampleOrContext: 'Found in dal, oats, whole wheat, vegetables, fruits, and chia seeds.',
  },
  {
    id: 'fc-nut-2',
    categoryId: 'nutrition',
    term: 'Glycemic Response',
    plainSummary:
      'How quickly and how high blood glucose rises after eating a carbohydrate-containing food.',
    exampleOrContext: 'Pairing rice or roti with dal, vegetables, and protein softens blood sugar spikes.',
  },
  {
    id: 'fc-nut-3',
    categoryId: 'nutrition',
    term: 'Micronutrients',
    plainSummary:
      'Vitamins and minerals needed in small amounts that power immunity, oxygen transport, bone strength, and nerve signaling.',
    exampleOrContext: 'Examples include iron, vitamin D, vitamin B12, iodine, and folate.',
  },
  {
    id: 'fc-slp-1',
    categoryId: 'sleep',
    term: 'Circadian Rhythm',
    plainSummary:
      'Your internal ~24-hour biological clock, mainly calibrated by morning daylight and evening darkness.',
    exampleOrContext: 'Morning outdoor light helps time nighttime melatonin release.',
  },
  {
    id: 'fc-slp-2',
    categoryId: 'sleep',
    term: 'Sleep Architecture',
    plainSummary:
      'The repeating ~90-minute cycles of light sleep, deep slow-wave sleep, and REM (dream) sleep throughout the night.',
    exampleOrContext: 'Deep sleep supports physical repair; REM supports memory and emotional processing.',
  },
  {
    id: 'fc-slp-3',
    categoryId: 'sleep',
    term: 'Sleep Latency',
    plainSummary:
      'How many minutes it takes you to fall asleep after turning off the lights.',
    exampleOrContext: '10–20 minutes is common; consistently under 5 minutes can actually signal sleep deprivation.',
  },
  {
    id: 'fc-hyd-1',
    categoryId: 'hydration',
    term: 'Electrolytes',
    plainSummary:
      'Charged minerals like sodium, potassium, and magnesium that help move water into cells and support nerve and muscle function.',
    exampleOrContext: 'Heavy sweating or stomach illness loses both water and electrolytes.',
  },
  {
    id: 'fc-hyd-2',
    categoryId: 'hydration',
    term: 'Mild Dehydration',
    plainSummary:
      'A small fluid deficit that can quietly cause fatigue, mild headache, dry mouth, or reduced concentration before intense thirst hits.',
    exampleOrContext: 'Plain water, buttermilk, soups, and watery fruits all contribute to hydration.',
  },
  {
    id: 'fc-hyd-3',
    categoryId: 'hydration',
    term: 'Overhydration (Hyponatremia)',
    plainSummary:
      'Drinking far more plain water than the kidneys can excrete in a short time, diluting blood sodium levels.',
    exampleOrContext: 'Drink to steady thirst and pale-yellow urine rather than forcing excessive liters.',
  },
  {
    id: 'fc-exe-1',
    categoryId: 'exercise',
    term: 'Aerobic (Cardio) Activity',
    plainSummary:
      'Rhythmic movement using large muscles that raises heart rate and breathing to strengthen heart and lung capacity.',
    exampleOrContext: 'Brisk walking, cycling, swimming, or dancing.',
  },
  {
    id: 'fc-exe-2',
    categoryId: 'exercise',
    term: 'Resistance / Strength Training',
    plainSummary:
      'Working muscles against body weight, bands, or weights to preserve muscle mass, joint stability, and bone density.',
    exampleOrContext: 'Squats, push-ups, carrying groceries, or light dumbbells 2+ days/week.',
  },
  {
    id: 'fc-exe-3',
    categoryId: 'exercise',
    term: 'NEAT (Non-Exercise Activity)',
    plainSummary:
      'Everyday movement outside formal workouts—standing, taking stairs, household chores, and short strolls.',
    exampleOrContext: 'Often accounts for a large share of daily energy expenditure and metabolic health.',
  },
  {
    id: 'fc-men-1',
    categoryId: 'mental',
    term: 'Cortisol Curve',
    plainSummary:
      'The daily pattern of the stress-response hormone cortisol, which naturally peaks in the morning to help wakefulness and tapers at night.',
    exampleOrContext: 'Chronic unmanaged stress or late-night stimulation can flatten or disrupt this curve.',
  },
  {
    id: 'fc-men-2',
    categoryId: 'mental',
    term: 'Parasympathetic Activation',
    plainSummary:
      'The "rest and digest" branch of the nervous system that slows heart rate and lowers tension after a stressful event.',
    exampleOrContext: 'Slow exhales (longer exhale than inhale) help trigger this calming pathway.',
  },
  {
    id: 'fc-men-3',
    categoryId: 'mental',
    term: 'Burnout vs. Tiredness',
    plainSummary:
      'Tiredness improves after a good night of sleep; burnout involves prolonged emotional exhaustion, detachment, and feeling drained despite rest.',
    exampleOrContext: 'Addressing workload, boundaries, and supportive care helps recovery.',
  },
  {
    id: 'fc-wom-1',
    categoryId: 'womens',
    term: 'Ovulation',
    plainSummary:
      'The release of an egg from an ovary, typically occurring once per menstrual cycle roughly 12–16 days before the next period starts.',
    exampleOrContext: 'Stress or illness can delay ovulation, shifting when your next period arrives.',
  },
  {
    id: 'fc-wom-2',
    categoryId: 'womens',
    term: 'Luteal Phase',
    plainSummary:
      'The second half of the menstrual cycle after ovulation when progesterone rises, sometimes bringing premenstrual breast tenderness or mood shifts.',
    exampleOrContext: 'Usually lasts around 11–14 days before bleeding begins.',
  },
  {
    id: 'fc-wom-3',
    categoryId: 'womens',
    term: 'Vaginal Microbiome',
    plainSummary:
      'Beneficial bacteria (mostly Lactobacillus) that maintain a slightly acidic pH to discourage harmful overgrowth.',
    exampleOrContext: 'Preserved best by avoiding internal douching and harsh perfumed soaps.',
  },
  {
    id: 'fc-trm-1',
    categoryId: 'terminology',
    term: 'CBC (Complete Blood Count)',
    plainSummary:
      'A common blood panel measuring red blood cells (oxygen carriers), white blood cells (immune cells), and platelets (clotting cells).',
    exampleOrContext: 'Includes hemoglobin (Hb/Hgb), hematocrit, WBC, and platelet count.',
  },
  {
    id: 'fc-trm-2',
    categoryId: 'terminology',
    term: 'HbA1c (Glycated Hemoglobin)',
    plainSummary:
      'A blood test estimating average blood sugar levels over roughly the past 2 to 3 months by measuring glucose attached to hemoglobin.',
    exampleOrContext: 'Used by clinicians alongside fasting glucose and medical history.',
  },
  {
    id: 'fc-trm-3',
    categoryId: 'terminology',
    term: 'Reference Range',
    plainSummary:
      'The statistical interval seen in roughly 95% of a tested reference population—not an automatic "pass/fail" diagnosis.',
    exampleOrContext: 'A single mildly outside-range value may be harmless or meaningful depending on context.',
  },
  {
    id: 'fc-prv-1',
    categoryId: 'preventive',
    term: 'Preventive Screening',
    plainSummary:
      'Checking for health risks before symptoms appear—such as blood pressure checks, lipid panels, or cervical screenings.',
    exampleOrContext: 'Recommended intervals depend on age, sex, and family history.',
  },
  {
    id: 'fc-prv-2',
    categoryId: 'preventive',
    term: 'Evidence-Based Medicine',
    plainSummary:
      'Healthcare decisions combining the best available clinical research with clinician expertise and the patient’s own values.',
    exampleOrContext: 'Contrasts with anecdotes or single viral testimonials.',
  },
  {
    id: 'fc-prv-3',
    categoryId: 'preventive',
    term: 'Red Flag Symptoms',
    plainSummary:
      'Warning signs—such as chest pain, sudden shortness of breath, fainting, or sudden weakness—that warrant urgent medical attention.',
    exampleOrContext: 'Always seek emergency care rather than waiting for online tools during red-flag symptoms.',
  },
];

export interface LearningArticle {
  id: string;
  categoryId: string;
  title: string;
  readTime: string;
  summary: string;
  paragraphs: string[];
  takeaways: string[];
  suggestedNextTopic: string;
}

export const LEARNING_ARTICLES: LearningArticle[] = [
  {
    id: 'art-nutrition',
    categoryId: 'nutrition',
    title: 'Building a Balanced Plate Without Counting Every Calorie',
    readTime: '3 min read',
    summary: 'How visual plate proportions support steady energy, satiety, and micronutrient intake.',
    paragraphs: [
      'Extreme diet rules often fail because they feel punishing and ignore cultural foods. A simpler educational framework used by many dietitians is the balanced plate approach: filling roughly half your plate with non-starchy vegetables, one quarter with whole grains or starchy staples, and one quarter with protein-rich foods.',
      'In everyday Indian home cooking, that might look like two rotis or a sensible portion of rice paired with a generous bowl of dal or paneer/eggs, a mixed vegetable sabzi, and a side of curd or cucumber salad. Adding healthy fats like a small spoon of nuts, seeds, or cooking oil helps absorb fat-soluble vitamins A, D, E, and K.',
      'Focusing on addition—adding fiber, color, and protein—tends to be more sustainable than strict deprivation.',
    ],
    takeaways: [
      'Aim for fiber + protein + complex carbs together to keep energy steady.',
      'Traditional home-cooked staples easily fit balanced nutrition principles.',
    ],
    suggestedNextTopic: 'Hydration and Electrolyte Balance',
  },
  {
    id: 'art-sleep',
    categoryId: 'sleep',
    title: 'Why You Can Still Feel Tired After 8 Hours in Bed',
    readTime: '3 min read',
    summary: 'Understanding sleep quality, fragmented rest, circadian timing, and medical factors.',
    paragraphs: [
      'Total hours in bed is only half the story. Sleep quality depends on cycling smoothly through deep and REM sleep without frequent micro-awakenings. Caffeine late in the afternoon, alcohol before bed, bright screens, or an irregular schedule can fragment deep sleep even if you stay in bed for eight hours.',
      'Non-sleep factors can also drive persistent daytime fatigue: mild dehydration, low iron or vitamin B12, thyroid shifts, chronic stress, or conditions like obstructive sleep apnea (often accompanied by loud snoring or waking up gasping).',
      'If fatigue persists for weeks despite steady sleep routines, bringing a 1-week sleep and energy log to a clinician helps guide safe evaluation.',
    ],
    takeaways: [
      'Time in bed does not automatically equal restorative sleep quality.',
      'Persistent fatigue warrants checking lifestyle factors and discussing labs with a doctor.',
    ],
    suggestedNextTopic: 'Understanding Complete Blood Count (CBC)',
  },
  {
    id: 'art-hydration',
    categoryId: 'hydration',
    title: 'Hydration Myths: Do You Really Need 4 Liters a Day?',
    readTime: '2 min read',
    summary: 'How fluid needs vary by climate, activity, and diet—and why pale yellow beats arbitrary targets.',
    paragraphs: [
      'Fluid needs are not identical for everyone. Warm weather, physical activity, fever, or breastfeeding increase water needs, while foods like fruits, vegetables, dal, and soups already contribute meaningful fluids.',
      'Instead of forcing an arbitrary huge bottle count, most health organizations encourage listening to thirst and checking urine color: pale straw-yellow typically signals good hydration.',
      'Remember that hydration improves skin comfort when you were previously dehydrated, but drinking excessive water will not cure acne, eczema, or every skin condition.',
    ],
    takeaways: [
      'Fluids come from both beverages and water-rich foods.',
      'Pale-yellow urine is a practical everyday hydration cue.',
    ],
    suggestedNextTopic: 'Spotting Health Misinformation Online',
  },
  {
    id: 'art-exercise',
    categoryId: 'exercise',
    title: 'Starting Sustainable Movement Without Burnout',
    readTime: '3 min read',
    summary: 'Why consistency and mixing cardio, strength, and daily walking beat all-or-nothing workouts.',
    paragraphs: [
      'Many people abandon fitness routines because they jump straight into exhausting daily workouts. Public health guidelines emphasize gradual, sustainable movement—such as brisk walking, cycling, or active chores accumulated across the week, alongside two days of simple muscle-strengthening activities.',
      'Even 10-minute post-meal walks help muscles absorb glucose smoothly and gently support digestion. Consistency at a comfortable pace builds far greater long-term health than an intense week followed by injury or exhaustion.',
    ],
    takeaways: [
      'Short, regular walks add meaningful cardiovascular and metabolic benefit.',
      'Combine enjoyable aerobic movement with simple strength exercises.',
    ],
    suggestedNextTopic: 'Managing Daily Stress Physiology',
  },
  {
    id: 'art-mental',
    categoryId: 'mental',
    title: 'How Everyday Stress Shows Up in the Body',
    readTime: '3 min read',
    summary: 'Connecting nervous system signals like neck tension, stomach upset, and shallow sleep.',
    paragraphs: [
      'Mental stress is not purely "in your head"—it activates real physiological pathways. When your brain perceives prolonged pressure, stress hormones raise alertness, tighten muscles, speed up heart rate, and temporarily divert energy away from smooth digestion.',
      'That is why prolonged stress can feel like jaw clenching, afternoon crashes, stomach butterflies, or racing thoughts at bedtime. Small recovery habits—like 5 minutes of slow breathing, stepping outside into daylight, or talking with someone trusted—signal safety back to your nervous system.',
      'If anxiety, low mood, or overwhelm interferes with daily functioning for two weeks or more, reaching out to a healthcare or mental health professional is a strong, practical step.',
    ],
    takeaways: [
      'Physical tension and digestive shifts can be real body signals of stress.',
      'Brief daily nervous-system resets complement professional support when needed.',
    ],
    suggestedNextTopic: 'Circadian Rhythm and Sleep Quality',
  },
  {
    id: 'art-womens',
    categoryId: 'womens',
    title: 'Understanding Your Menstrual Cycle Beyond Period Days',
    readTime: '3 min read',
    summary: 'An overview of the follicular, ovulatory, and luteal phases in plain language.',
    paragraphs: [
      'A menstrual cycle involves more than the days of bleeding. During the follicular phase (starting on day 1 of bleeding), estrogen gradually rises to mature an egg and rebuild the uterine lining. Around mid-cycle, ovulation releases the egg.',
      'In the luteal phase afterward, progesterone rises to support the lining. If pregnancy does not occur, progesterone falls, triggering the next period. Recognizing these shifts helps explain why energy, appetite, or mood may subtly fluctuate across the month.',
    ],
    takeaways: [
      'Cycle Day 1 begins on the first day of menstrual flow.',
      'Tracking patterns over months helps spot what is typical for your body.',
    ],
    suggestedNextTopic: 'PCOS Awareness & When to Consult a Doctor',
  },
  {
    id: 'art-terminology',
    categoryId: 'terminology',
    title: 'How to Read Lab Report Abbreviations Without Panic',
    readTime: '3 min read',
    summary: 'Why "H" or "L" flags on a lab printout are starting points for conversation, not a diagnosis.',
    paragraphs: [
      'Lab reports are written primarily for clinicians, filled with dense abbreviations like CBC, TSH, ALT, AST, or LDL. Seeing a bolded value or an "H" (high) or "L" (low) marker next to a reference interval can feel alarming.',
      'In reality, reference ranges cover roughly 95% of healthy reference volunteers—meaning about 1 in 20 completely healthy results can fall slightly outside a boundary simply due to normal variation, hydration, fasting status, or time of day.',
      'Always bring the full report to your ordering clinician, who interprets each number alongside your symptoms, age, medications, and trend over time.',
    ],
    takeaways: [
      'Reference intervals are statistical guides, not standalone diagnoses.',
      'Trends and clinical symptoms matter just as much as a single number.',
    ],
    suggestedNextTopic: 'Preparing Questions for Your Doctor',
  },
  {
    id: 'art-preventive',
    categoryId: 'preventive',
    title: 'Making the Most of a 15-Minute Doctor Appointment',
    readTime: '2 min read',
    summary: 'A practical 3-step checklist to communicate clearly and leave with clear next steps.',
    paragraphs: [
      'Medical visits often feel rushed. Writing down your top two concerns beforehand ensures the most important questions are addressed first instead of at the doorknob.',
      'Bring a concise note of when symptoms started, what makes them better or worse, and every medication or supplement you take. Before leaving, ask: "What is the most likely explanation, what should I watch out for, and when should I follow up?"',
    ],
    takeaways: [
      'Prioritize your top 2–3 questions on paper or in your phone.',
      'Clarify warning signs and follow-up timing before leaving the clinic.',
    ],
    suggestedNextTopic: 'Building a Balanced Plate',
  },
];

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CategoryQuiz {
  categoryId: string;
  title: string;
  questions: QuizQuestion[];
}

export const CATEGORY_QUIZZES: CategoryQuiz[] = [
  {
    categoryId: 'nutrition',
    title: 'Nutrition Basics Check',
    questions: [
      {
        id: 'qn-1',
        question: 'Which food pairing helps improve absorption of plant-based (non-heme) iron?',
        options: [
          'Spinach or lentils paired with vitamin C (like lemon juice)',
          'Drinking strong black tea immediately with every meal',
          'Skipping protein at lunch',
          'Eating only fruit for 3 days',
        ],
        correctIndex: 0,
        explanation:
          'Vitamin C converts plant-based iron into a more easily absorbed form, whereas tannins in tea/coffee can reduce absorption if taken right with meals.',
      },
      {
        id: 'qn-2',
        question: 'Which statement best reflects evidence-based healthy eating?',
        options: [
          'One superfood can permanently cure chronic conditions',
          'Overall balanced dietary patterns matter more than any single food',
          'Skipping meals daily is always the safest way to boost energy',
          'Carbohydrates must be completely eliminated by everyone',
        ],
        correctIndex: 1,
        explanation:
          'Consistent patterns combining fiber, protein, whole grains, and healthy fats support health far more reliably than isolated "superfoods" or extreme restrictions.',
      },
      {
        id: 'qn-3',
        question: 'Why does pairing carbs (like rice or roti) with dal and vegetables help energy?',
        options: [
          'It eliminates all calories from the meal',
          'Fiber and protein slow digestion for a steadier blood sugar rise',
          'It turns carbohydrates into pure water',
          'It guarantees rapid weight loss',
        ],
        correctIndex: 1,
        explanation:
          'Fiber, protein, and healthy fats slow gastric emptying, helping prevent sharp energy spikes and crashes.',
      },
    ],
  },
  {
    categoryId: 'sleep',
    title: 'Sleep Science Check',
    questions: [
      {
        id: 'qs-1',
        question: 'What is one of the strongest daily cues for setting your circadian clock?',
        options: [
          'Bright overhead screens at midnight',
          'Consistent wake times and morning natural light',
          'Drinking espresso at 6 PM',
          'Changing bedtime by 4 hours every weekend',
        ],
        correctIndex: 1,
        explanation:
          'Morning light and regular wake times anchor your internal 24-hour clock.',
      },
      {
        id: 'qs-2',
        question: 'If someone sleeps 8 hours but still feels exhausted every day, what is true?',
        options: [
          'They must have a rare untreatable disorder',
          'Sleep fragmentation or non-sleep factors (like iron, thyroid, or sleep apnea) may be worth discussing with a doctor',
          'They should immediately stop sleeping 8 hours',
          'Drinking lemon water will fix it overnight',
        ],
        correctIndex: 1,
        explanation:
          'Persistent unrefreshing sleep can stem from disrupted sleep architecture or medical factors best evaluated by a clinician.',
      },
      {
        id: 'qs-3',
        question: 'How long is a typical human sleep cycle (moving through light, deep, and REM sleep)?',
        options: ['About 15 minutes', 'About 90 minutes', 'About 6 hours', 'About 24 hours'],
        correctIndex: 1,
        explanation: 'Adults typically cycle through sleep stages roughly every 90 minutes across the night.',
      },
    ],
  },
  {
    categoryId: 'hydration',
    title: 'Hydration Literacy Check',
    questions: [
      {
        id: 'qh-1',
        question: 'What is a practical everyday sign of adequate hydration for most healthy adults?',
        options: [
          'Pale straw-yellow urine',
          'Completely dark amber urine',
          'Forcing 6 liters of water regardless of thirst',
          'Never feeling hungry',
        ],
        correctIndex: 0,
        explanation: 'Pale straw-yellow urine generally indicates balanced hydration without overdoing plain water.',
      },
      {
        id: 'qh-2',
        question: 'Which claim about drinking water is misleading?',
        options: [
          'Water supports normal kidney and temperature regulation',
          'Plain water, soups, and fruits all add to fluid intake',
          'Drinking extra water cures every skin condition',
          'Fluid needs rise in hot weather or heavy exercise',
        ],
        correctIndex: 2,
        explanation:
          'Hydration helps skin when you are dehydrated, but skin conditions like acne or eczema have biological causes beyond water intake.',
      },
    ],
  },
  {
    categoryId: 'exercise',
    title: 'Movement & Exercise Check',
    questions: [
      {
        id: 'qe-1',
        question: 'What does NEAT stand for in movement science?',
        options: [
          'Non-Exercise Activity Thermogenesis (everyday movement like walking and chores)',
          'New Extreme Athletic Training',
          'Nutritional Energy Absorption Test',
          'Nighttime Endurance Activity Time',
        ],
        correctIndex: 0,
        explanation: 'Everyday movement outside formal workouts contributes significantly to daily health.',
      },
      {
        id: 'qe-2',
        question: 'Why are 10-minute walks after meals often recommended?',
        options: [
          'They replace all medical treatments',
          'Working muscles help absorb blood glucose smoothly and ease digestion',
          'They eliminate the need to sleep',
          'They only work if you sprint',
        ],
        correctIndex: 1,
        explanation: 'Gentle muscle contraction after eating supports steadier post-meal blood sugar.',
      },
    ],
  },
  {
    categoryId: 'mental',
    title: 'Mental Wellness Check',
    questions: [
      {
        id: 'qm-1',
        question: 'Which breathing pattern helps activate the calming parasympathetic nervous system?',
        options: [
          'Rapid shallow chest breathing',
          'Holding your breath as long as possible',
          'Slow breathing with a slightly longer exhale than inhale',
          'Breathing only during intense panic',
        ],
        correctIndex: 2,
        explanation: 'Longer, unhurried exhales stimulate vagal pathways that slow heart rate.',
      },
      {
        id: 'qm-2',
        question: 'How does burnout differ from ordinary tiredness?',
        options: [
          'Burnout disappears after one afternoon nap',
          'Burnout involves prolonged emotional exhaustion and depletion that persists despite brief rest',
          'Burnout only happens to athletes',
          'They are identical',
        ],
        correctIndex: 1,
        explanation: 'Burnout builds over chronic unrecovered strain and benefits from structural changes and support.',
      },
    ],
  },
  {
    categoryId: 'womens',
    title: "Women's Wellness Check",
    questions: [
      {
        id: 'qw-1',
        question: 'Which statement about menstrual hygiene is supported by medical evidence?',
        options: [
          'Internal vaginal douching is necessary daily for hygiene',
          'Gentle external washing with plain water is sufficient because the vagina is self-cleaning',
          'Pads can safely be worn for 24 hours continuously',
          'Scented internal washes improve protective bacteria',
        ],
        correctIndex: 1,
        explanation:
          'Internal douching disrupts protective Lactobacillus bacteria and raises infection risk.',
      },
      {
        id: 'qw-2',
        question: 'Can tracking symptoms alone confirm a diagnosis of PCOS?',
        options: [
          'Yes, an app can diagnose PCOS with 100% certainty',
          'No—only a qualified clinician using history, exam, and relevant tests can evaluate and diagnose PCOS',
          'Yes, if you miss one period by 2 days',
          'Only if you ask social media',
        ],
        correctIndex: 1,
        explanation:
          'Symptom tracking supports better doctor conversations, never a self-diagnosis.',
      },
    ],
  },
  {
    categoryId: 'terminology',
    title: 'Medical Terminology Check',
    questions: [
      {
        id: 'qt-1',
        question: 'What does a laboratory "reference range" represent?',
        options: [
          'An absolute guarantee of perfect health or disease',
          'The range seen in roughly 95% of a healthy reference group, interpreted alongside your clinical context',
          'A medication prescription',
          'A universal target identical across every lab worldwide',
        ],
        correctIndex: 1,
        explanation:
          'Reference ranges vary slightly by lab equipment and population and must be interpreted by a clinician.',
      },
      {
        id: 'qt-2',
        question: 'What does HbA1c estimate?',
        options: [
          'Blood pressure over 24 hours',
          'Average blood glucose over roughly the past 2–3 months',
          'Kidney stone count',
          'Vitamin D intake yesterday',
        ],
        correctIndex: 1,
        explanation: 'HbA1c reflects glucose attached to red blood cell hemoglobin over 8–12 weeks.',
      },
    ],
  },
  {
    categoryId: 'preventive',
    title: 'Preventive Care Check',
    questions: [
      {
        id: 'qp-1',
        question: 'What should someone do if experiencing chest pain or sudden trouble breathing?',
        options: [
          'Wait and ask an educational chatbot first',
          'Contact local emergency medical services immediately',
          'Drink herbal tea and go to sleep',
          'Search social media comments',
        ],
        correctIndex: 1,
        explanation:
          'Educational tools are never for emergencies—red-flag symptoms require immediate emergency care.',
      },
      {
        id: 'qp-2',
        question: 'Why is writing 2–3 questions before a doctor visit helpful?',
        options: [
          'It replaces the physical exam',
          'It helps focus limited appointment time on your top priorities and clarifies next steps',
          'It prevents the doctor from ordering tests',
          'It guarantees no waiting time',
        ],
        correctIndex: 1,
        explanation: 'Written notes improve communication and reduce forgotten questions.',
      },
    ],
  },
];

export function getDailyTip(): DailyTip {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  return DAILY_EDUCATIONAL_TIPS[dayOfYear % DAILY_EDUCATIONAL_TIPS.length];
}
