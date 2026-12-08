/* ==========================================================================
   data.js
   Occasions, greeting suggestions (English + Arabic), font pairings,
   quick colour palettes and optional decorative add-ons.
   ========================================================================== */
'use strict';

/* Every card is drawn on a 1000 x 1400 canvas (a 5 x 7 card).
   The live preview and the PNG export both scale this same drawing. */
const CARD_W = 1000;
const CARD_H = 1400;

/* Font pairings. Each entry is [Google font family, weight, size multiplier, fallback].
   "head" is used for the title and names, "body" for the message.
   When a block of text contains Arabic letters, the "ar" pairing is used automatically. */
const FONT_STYLES = {
  editorial: {
    label: 'Editorial',
    en: { head: ['Playfair Display', 700, 1, 'serif'], body: ['Cormorant Garamond', 600, 1.14, 'serif'] },
    ar: { head: ['Amiri', 700, 1.1, 'serif'], body: ['Amiri', 400, 1.02, 'serif'] }
  },
  script: {
    label: 'Script',
    en: { head: ['Great Vibes', 400, 1.32, 'cursive'], body: ['Montserrat', 400, 0.88, 'sans-serif'] },
    ar: { head: ['Aref Ruqaa', 700, 1.05, 'serif'], body: ['Tajawal', 400, 0.96, 'sans-serif'] }
  },
  modern: {
    label: 'Modern',
    en: { head: ['Poppins', 700, 0.9, 'sans-serif'], body: ['Poppins', 400, 0.92, 'sans-serif'] },
    ar: { head: ['Cairo', 800, 0.92, 'sans-serif'], body: ['Cairo', 500, 0.92, 'sans-serif'] }
  },
  playful: {
    label: 'Playful',
    en: { head: ['Pacifico', 400, 0.86, 'cursive'], body: ['Quicksand', 600, 1, 'sans-serif'] },
    ar: { head: ['Lalezar', 400, 1.12, 'sans-serif'], body: ['Cairo', 600, 0.92, 'sans-serif'] }
  },
  classic: {
    label: 'Classic',
    en: { head: ['Cinzel', 700, 0.8, 'serif'], body: ['Lora', 400, 0.95, 'serif'] },
    ar: { head: ['Reem Kufi', 700, 0.95, 'sans-serif'], body: ['Amiri', 400, 1.02, 'serif'] }
  },
  handwritten: {
    label: 'Handwritten',
    en: { head: ['Dancing Script', 700, 1.15, 'cursive'], body: ['Caveat', 600, 1.24, 'cursive'] },
    ar: { head: ['Aref Ruqaa', 700, 1.05, 'serif'], body: ['Tajawal', 500, 0.96, 'sans-serif'] }
  },
  bold: {
    label: 'Bold Display',
    en: { head: ['Abril Fatface', 400, 1, 'serif'], body: ['DM Sans', 500, 0.95, 'sans-serif'] },
    ar: { head: ['Lalezar', 400, 1.12, 'sans-serif'], body: ['Tajawal', 500, 0.96, 'sans-serif'] }
  }
};

/* Small labels printed on the card */
const LABELS = {
  en: { for: 'For', from: 'From' },
  ar: { for: 'إلى', from: 'من' }
};

const OCCASIONS = [
  {
    id: 'birthday', name: 'Birthday', blurb: 'Candles, confetti and big wishes', tint: '#ffe8c7',
    title: { en: 'Happy Birthday', ar: 'عيد ميلاد سعيد' },
    messages: {
      en: [
        'Wishing you a day filled with laughter, love, and all your favorite things. Happy birthday!',
        'Another year older, another year more wonderful. May this one be your best yet.',
        'May your birthday be as bright and joyful as your smile.',
        'Cheers to you and everything the new year of your life will bring!'
      ],
      ar: [
        'أتمنى لك يومًا مليئًا بالفرح والمحبة وكل ما تحب. كل عام وأنت بخير!',
        'عام جديد من العمر يحمل لك السعادة والنجاح وتحقيق كل أحلامك.',
        'في يوم ميلادك، أرسل لك أجمل الأمنيات وأصدق الدعوات.',
        'تمنياتي لك بعام مليء بالإنجازات والأيام الجميلة.'
      ]
    }
  },
  {
    id: 'wedding', name: 'Wedding', blurb: 'Flowers, rings and forever', tint: '#fbe3e8',
    title: { en: 'Happy Wedding Day', ar: 'زواج مبارك' },
    messages: {
      en: [
        'Wishing you a lifetime of love, laughter, and happiness together. Congratulations!',
        'May your love grow stronger with each passing day. Cheers to the happy couple!',
        'Two hearts, one beautiful journey. Congratulations on your wedding day.',
        'Wishing you both a marriage filled with joy, understanding, and endless love.'
      ],
      ar: [
        'نتمنى لكما حياة زوجية مليئة بالحب والسعادة والتفاهم. مبارك لكما!',
        'بارك الله لكما وبارك عليكما وجمع بينكما في خير.',
        'قلبان وطريق واحد جميل. ألف مبروك في يوم زفافكما.',
        'تمنياتنا لكما بحياة سعيدة مليئة بأجمل الذكريات.'
      ]
    }
  },
  {
    id: 'anniversary', name: 'Anniversary', blurb: 'Celebrate every year together', tint: '#f3dfd8',
    title: { en: 'Happy Anniversary', ar: 'ذكرى سنوية سعيدة' },
    messages: {
      en: [
        'Every year with you is better than the last. Happy anniversary, my love.',
        "Congratulations on another year of love and togetherness. Here's to many more!",
        'Thank you for being my partner, my best friend, and my home.',
        "Still choosing you, today and every day. Happy anniversary!"
      ],
      ar: [
        'كل عام معك أجمل من الذي قبله. ذكرى سنوية سعيدة يا عمري.',
        'مبروك عامٌ آخر من الحب والعشرة الطيبة، وإلى سنوات كثيرة قادمة.',
        'شكرًا لأنك شريك حياتي وأعز أصدقائي ومصدر سعادتي.',
        'ما زلت أختارك اليوم وكل يوم. ذكرى سنوية سعيدة!'
      ]
    }
  },
  {
    id: 'eid', name: 'Eid', blurb: 'Crescents, lanterns and blessings', tint: '#d7ece5',
    title: { en: 'Eid Mubarak', ar: 'عيد مبارك' },
    messages: {
      en: [
        'Wishing you and your family a joyful Eid filled with peace, blessings, and happiness.',
        'May Allah accept your prayers and fill your home with love and light. Eid Mubarak!',
        'Taqabbal Allahu minna wa minkum. Wishing you a blessed Eid.',
        'May this Eid bring you closer to those you love. Eid Mubarak!'
      ],
      ar: [
        'كل عام وأنتم بخير، تقبل الله منا ومنكم صالح الأعمال.',
        'أعاده الله علينا وعليكم بالخير واليمن والبركات.',
        'عيدكم مبارك، وأيامكم سعيدة، وقلوبكم عامرة بالفرح والمحبة.',
        'أجمل التهاني بمناسبة العيد، جعله الله عيد خير وسلام على الجميع.'
      ]
    }
  },
  {
    id: 'uaenationalday', name: 'UAE National Day', blurb: 'Flag colours, heritage and a golden skyline', tint: '#e7eee5',
    title: { en: 'Happy UAE National Day', ar: 'عيد الاتحاد' },
    messages: {
      en: [
        'Wishing the UAE and everyone who calls it home a future filled with unity, peace and prosperity. Happy National Day!',
        'Celebrating the spirit, heritage and bright future of the United Arab Emirates. Long live the UAE!',
        'May the UAE continue to shine with unity, ambition and endless possibilities. Happy National Day!',
        'Proud of our home, inspired by its journey, and excited for its future. Happy UAE National Day!'
      ],
      ar: [
        'كل عام والإمارات وقيادتها وشعبها بخير، دام عزك يا وطن.',
        'نحتفل بروح الاتحاد ومسيرة الإنجاز، ونسأل الله دوام الأمن والازدهار لدولة الإمارات.',
        'دام اتحادنا شامخًا، ودامت راية الإمارات عالية. عيد اتحاد سعيد!',
        'بكل فخر واعتزاز، نهنئ دولة الإمارات بعيد الاتحاد.'
      ]
    }
  },
  {
    id: 'christmas', name: 'Christmas', blurb: 'Warm, cozy and festive', tint: '#f4dcdc',
    title: { en: 'Merry Christmas', ar: 'عيد ميلاد مجيد' },
    messages: {
      en: [
        'Wishing you a Christmas filled with warmth, joy, and the people you love most.',
        'May your holidays sparkle with moments of love, laughter, and peace.',
        'Merry Christmas and a very happy new year to you and your family!',
        'Sending you cozy wishes and festive cheer this Christmas season.'
      ],
      ar: [
        'أتمنى لك عيد ميلاد مجيدًا مليئًا بالدفء والفرح ومن تحب.',
        'عيد ميلاد مجيد وسنة جديدة سعيدة لك ولعائلتك!',
        'لتكن أيام العيد مليئة بالمحبة والسلام والبهجة.',
        'أطيب التمنيات لك بموسم أعياد دافئ وجميل.'
      ]
    }
  },
  {
    id: 'newyear', name: 'New Year', blurb: 'Fireworks and fresh starts', tint: '#dfe3f5',
    title: { en: 'Happy New Year', ar: 'عام جديد سعيد' },
    messages: {
      en: [
        "Here's to new beginnings, big dreams, and a year full of reasons to smile.",
        'Wishing you health, happiness, and success in the year ahead. Happy New Year!',
        'Cheers to a fresh start! May every day of the new year be better than the last.',
        "Thank you for a wonderful year. Let's make the next one even better!"
      ],
      ar: [
        'عام جديد وبدايات جديدة وأحلام كبيرة وأسباب كثيرة للابتسام.',
        'أتمنى لك الصحة والسعادة والنجاح في العام الجديد. كل عام وأنت بخير!',
        'فلنستقبل عامًا جديدًا مليئًا بالأمل، وكل يوم فيه أجمل من سابقه.',
        'شكرًا على عام رائع، وأتمنى أن يكون القادم أجمل!'
      ]
    }
  },
  {
    id: 'valentine', name: "Valentine's Day", blurb: 'Hearts, roses and sweet words', tint: '#fddde5',
    title: { en: "Happy Valentine's Day", ar: 'عيد حب سعيد' },
    messages: {
      en: [
        "You are my favorite person, today and always. Happy Valentine's Day.",
        'Every love story is beautiful, but ours is my favorite.',
        "Thank you for loving me exactly as I am. I'm so lucky to have you.",
        'My heart is, and always will be, yours.'
      ],
      ar: [
        'أنت شخصي المفضل، اليوم وكل يوم. عيد حب سعيد.',
        'كل قصص الحب جميلة، لكن قصتنا هي المفضلة عندي.',
        'وجودك في حياتي أجمل ما حدث لي، وأشكرك لأنك تحبني كما أنا.',
        'قلبي لك الآن وإلى الأبد.'
      ]
    }
  },
  {
    id: 'graduation', name: 'Graduation', blurb: 'Caps, tassels and bright futures', tint: '#dfe6f2',
    title: { en: 'Congratulations, Graduate!', ar: 'مبروك التخرج' },
    messages: {
      en: [
        "Your hard work paid off. So proud of everything you've achieved. Congratulations, graduate!",
        "The future is bright, and you're ready for it. Congratulations on your graduation!",
        'Dream big, work hard, and never stop learning. The world is waiting for you.',
        'Today you close one chapter and begin an exciting new one. Well done!'
      ],
      ar: [
        'نفخر بك وبكل ما حققته. مبروك التخرج!',
        'المستقبل مشرق وأنت قادر على صنعه. ألف مبروك التخرج!',
        'احلم كبيرًا، واجتهد، ولا تتوقف عن التعلم. العالم ينتظرك.',
        'اليوم تُغلق فصلًا وتبدأ فصلًا جديدًا ومثيرًا. أحسنت!'
      ]
    }
  },
  {
    id: 'thanks', name: 'Thank You', blurb: 'Say it with gratitude', tint: '#e5ecd9',
    title: { en: 'Thank You', ar: 'شكرًا لك' },
    messages: {
      en: [
        'Thank you from the bottom of my heart. Your kindness means more than you know.',
        "I'm so grateful for your support, your time, and your generosity.",
        "Words can't fully say it, but thank you for everything you do.",
        'You made a difference. Thank you for being you!'
      ],
      ar: [
        'شكرًا من أعماق قلبي، لطفك يعني لي أكثر مما تتخيل.',
        'أشكرك على دعمك ووقتك وكرمك الكبير.',
        'الكلمات لا تكفي، لكن شكرًا على كل ما تفعله.',
        'لقد أحدثت فرقًا. شكرًا لأنك كما أنت!'
      ]
    }
  },
  {
    id: 'congrats', name: 'Congratulations', blurb: 'Celebrate big wins', tint: '#fff0b8',
    title: { en: 'Congratulations!', ar: 'ألف مبروك' },
    messages: {
      en: [
        'You did it! Your dedication and talent have truly paid off. Congratulations!',
        'Huge congratulations on your amazing achievement. You deserve every bit of it.',
        "Celebrating you today and cheering you on tomorrow!",
        "What a milestone! So proud of you."
      ],
      ar: [
        'لقد نجحت! جهدك وموهبتك أثمرا فعلًا. ألف مبروك!',
        'أجمل التهاني على إنجازك الرائع، فأنت تستحق كل التوفيق.',
        'نحتفل بك اليوم ونشجعك دائمًا في كل خطوة!',
        'يا له من إنجاز! نفخر بك كثيرًا.'
      ]
    }
  },
  {
    id: 'getwell', name: 'Get Well Soon', blurb: 'Warm wishes for a speedy recovery', tint: '#e0f0f0',
    title: { en: 'Get Well Soon', ar: 'الشفاء العاجل' },
    messages: {
      en: [
        'Sending you warm thoughts and healing wishes. Get well soon!',
        "Rest up, recharge, and come back stronger. We're thinking of you.",
        'Wishing you a speedy recovery and brighter days ahead.',
        "Take all the time you need. We're here for you every step of the way."
      ],
      ar: [
        'أرسل لك أطيب الأمنيات بالشفاء العاجل. سلامتك!',
        'ارتح واستعد نشاطك، وعد إلينا أقوى. نفكر بك دائمًا.',
        'شفاك الله وعافاك، وأعادك إلينا سالمًا معافى.',
        'خذ كل الوقت الذي تحتاجه، ونحن بجانبك في كل خطوة.'
      ]
    }
  },
  {
    id: 'justbecause', name: 'Just Because', blurb: 'No reason needed', tint: '#e8def7',
    title: { en: 'Just Because', ar: 'فقط لأنك أنت' },
    messages: {
      en: [
        "No special reason, I just wanted you to know I'm thinking of you.",
        "Just a little note to brighten your day. You're wonderful!",
        'Thanks for being you. The world is better with you in it.',
        'Sending a little love, a lot of smiles, and a big hug.'
      ],
      ar: [
        'بلا مناسبة، أردت فقط أن تعرف أنني أفكر فيك.',
        'رسالة صغيرة لأجمّل يومك. أنت شخص رائع!',
        'شكرًا لأنك أنت. العالم أجمل بوجودك فيه.',
        'أرسل لك القليل من الحب والكثير من الابتسامات وعناقًا كبيرًا.'
      ]
    }
  }
];

/* Quick colour palettes: background, text, decoration accent */
const PALETTES = [
  { name: 'Ivory & Ink',   bg: '#f7f2e9', text: '#1f1d1a', accent: '#b9935a' },
  { name: 'Midnight Gold', bg: '#10131f', text: '#f0d98c', accent: '#d4af37' },
  { name: 'Blush',         bg: '#fde8ec', text: '#6a2c3e', accent: '#e0607e' },
  { name: 'Emerald',       bg: '#0f4d40', text: '#fdf3d7', accent: '#f2c14e' },
  { name: 'Ocean',         bg: '#e3f0fb', text: '#173a5e', accent: '#3b82c4' },
  { name: 'Sunset',        bg: '#ffe3cf', text: '#5b2a1b', accent: '#f2723b' },
  { name: 'Lavender',      bg: '#efe9fb', text: '#3b2a66', accent: '#8b6fe0' },
  { name: 'Mint',          bg: '#e7f6ee', text: '#1f4d3a', accent: '#3fae82' },
  { name: 'Charcoal',      bg: '#1f2125', text: '#f4f4f2', accent: '#ff6b4a' },
  { name: 'Berry',         bg: '#4a1237', text: '#ffe3f0', accent: '#ff5fa2' }
];

/* Optional extras the user can scatter around the edges of any card */
const ADDONS = [
  { id: 'sparkles', label: 'Sparkles' },
  { id: 'hearts',   label: 'Hearts' },
  { id: 'stars',    label: 'Stars' },
  { id: 'confetti', label: 'Confetti' },
  { id: 'flowers',  label: 'Flowers' },
  { id: 'snow',     label: 'Snowflakes' },
  { id: 'frame',    label: 'Border' }
];
