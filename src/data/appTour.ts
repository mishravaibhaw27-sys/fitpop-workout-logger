import type { AppLocale } from '../types/workout';

export type AppTourSlideId =
  | 'cover'
  | 'workouts'
  | 'overload'
  | 'diet'
  | 'plans'
  | 'laws'
  | 'ready';

export interface AppTourCopy {
  tag: string;
  title: string;
  body: string;
}

export interface AppTourSlide {
  id: AppTourSlideId;
  accent: string;
  copy: Record<AppLocale, AppTourCopy>;
}

export interface AppTourUiLabels {
  prev: string;
  next: string;
  start: string;
  closeAria: string;
  lawsBtn: string;
  safetyBtn: string;
  swipeHint: string;
}

export const APP_TOUR_UI: Record<AppLocale, AppTourUiLabels> = {
  'en-US': {
    prev: 'Prev',
    next: 'Next',
    start: 'Start',
    closeAria: 'Close App Guide',
    lawsBtn: '15 Basic Laws',
    safetyBtn: 'Safety · 10 Laws',
    swipeHint: 'Swipe →',
  },
  'en-GB': {
    prev: 'Prev',
    next: 'Next',
    start: 'Start',
    closeAria: 'Close App Guide',
    lawsBtn: '15 Basic Laws',
    safetyBtn: 'Safety · 10 Laws',
    swipeHint: 'Swipe →',
  },
  hi: {
    prev: 'पीछे',
    next: 'आगे',
    start: 'शुरू करें',
    closeAria: 'ऐप गाइड बंद करें',
    lawsBtn: '15 बेसिक नियम',
    safetyBtn: 'सेफ्टी · 10 नियम',
    swipeHint: 'आगे स्वाइप करें →',
  },
  'hi-Latn': {
    prev: 'Peeche',
    next: 'Aage',
    start: 'Start',
    closeAria: 'App Guide band karein',
    lawsBtn: '15 Basic Laws',
    safetyBtn: 'Safety · 10 Laws',
    swipeHint: 'Aage swipe karein →',
  },
  'zh-CN': {
    prev: '上一页',
    next: '下一页',
    start: '开始',
    closeAria: '关闭应用指南',
    lawsBtn: '15 条基本法则',
    safetyBtn: '安全 · 10 条',
    swipeHint: '向左滑动 →',
  },
  ja: {
    prev: '戻る',
    next: '次へ',
    start: '始める',
    closeAria: 'アプリガイドを閉じる',
    lawsBtn: '15の基本法則',
    safetyBtn: '安全・10の法則',
    swipeHint: 'スワイプ →',
  },
};

export const APP_TOUR_SLIDES: AppTourSlide[] = [
  {
    id: 'cover',
    accent: '#E5484D',
    copy: {
      'en-US': {
        tag: 'WELCOME',
        title: 'Meet Grow Day By Day',
        body: 'Your simple, offline fitness partner. Track everything in one fast app—no login, no ads.',
      },
      'en-GB': {
        tag: 'WELCOME',
        title: 'Meet Grow Day By Day',
        body: 'Your simple, offline fitness partner. Track everything in one fast app—no login, no ads.',
      },
      hi: {
        tag: 'स्वागत है',
        title: 'Grow Day By Day में आपका स्वागत है',
        body: 'आपका आसान, ऑफ़लाइन फिटनेस साथी। बिना लॉगिन और बिना विज्ञापन के सब कुछ एक तेज़ ऐप में ट्रैक करें।',
      },
      'hi-Latn': {
        tag: 'WELCOME',
        title: 'Grow Day By Day se milo',
        body: 'Aapka simple, offline fitness partner. Sab kuch ek fast app mein track karo—bina login, bina ads.',
      },
      'zh-CN': {
        tag: '欢迎',
        title: '认识 Grow Day By Day',
        body: '你的简洁离线健身伙伴。无需登录、没有广告，在一个快速应用里记录全部训练与饮食。',
      },
      ja: {
        tag: 'ようこそ',
        title: 'Grow Day By Day へようこそ',
        body: 'ログインも広告もない、シンプルなオフラインフィットネスアプリ。すべてをひとつで素早く記録できます。',
      },
    },
  },
  {
    id: 'workouts',
    accent: '#22C55E',
    copy: {
      'en-US': {
        tag: 'WORKOUTS',
        title: 'Log Workouts in Seconds',
        body: 'Type sets, reps, and weights easily—gym, home, or Desi Jugaad.',
      },
      'en-GB': {
        tag: 'WORKOUTS',
        title: 'Log Workouts in Seconds',
        body: 'Type sets, reps, and weights easily—gym, home, or Desi Jugaad.',
      },
      hi: {
        tag: 'वर्कआउट',
        title: 'कुछ सेकंड में वर्कआउट लॉग करें',
        body: 'जिम, घर या देसी जुगाड़—सेट, रेप्स और वजन बेहद आसानी से दर्ज करें।',
      },
      'hi-Latn': {
        tag: 'WORKOUTS',
        title: 'Seconds mein Workout Log karo',
        body: 'Sets, reps aur weight aasani se type karo—gym, home ya Desi Jugaad.',
      },
      'zh-CN': {
        tag: '训练记录',
        title: '几秒钟记录训练',
        body: '轻松填写组数、次数和重量——健身房、居家或简易器材都支持。',
      },
      ja: {
        tag: 'ワークアウト',
        title: '数秒でトレーニングを記録',
        body: 'ジム・自宅・身近な器具まで、セット数・回数・重量をかんたんに入力できます。',
      },
    },
  },
  {
    id: 'overload',
    accent: '#E5484D',
    copy: {
      'en-US': {
        tag: 'PROGRESS',
        title: 'Track Progressive Overload',
        body: 'Log workouts and watch your reps and weights grow clearly in Progress & Calendar.',
      },
      'en-GB': {
        tag: 'PROGRESS',
        title: 'Track Progressive Overload',
        body: 'Log workouts and watch your reps and weights grow clearly in Progress & Calendar.',
      },
      hi: {
        tag: 'प्रोग्रेस',
        title: 'प्रोग्रेसिव ओवरलोड ट्रैक करें',
        body: 'वर्कआउट सेव करें और प्रोग्रेस व कैलेंडर में अपने रेप्स और वजन की साफ बढ़त देखें।',
      },
      'hi-Latn': {
        tag: 'PROGRESS',
        title: 'Progressive Overload dekho',
        body: 'Workouts log karo aur Progress & Calendar mein apne reps aur weight ki growth saaf dekho.',
      },
      'zh-CN': {
        tag: '进步曲线',
        title: '追踪渐进式超负荷',
        body: '持续记录训练，在进度与日历中清楚看到次数和重量的稳步提升。',
      },
      ja: {
        tag: 'プログレス',
        title: '漸進性過負荷を見える化',
        body: '記録を重ねて、進捗とカレンダーで回数と重量の伸びをクリアに確認できます。',
      },
    },
  },
  {
    id: 'diet',
    accent: '#22C55E',
    copy: {
      'en-US': {
        tag: 'DIET & CALORIES',
        title: 'Track Calories & Desi Food',
        body: 'Add roti, dal, and daily meals by piece or grams (g). Set Cut/Gain, activity level, and water.',
      },
      'en-GB': {
        tag: 'DIET & CALORIES',
        title: 'Track Calories & Desi Food',
        body: 'Add roti, dal, and daily meals by piece or grams (g). Set Cut/Gain, activity level, and water.',
      },
      hi: {
        tag: 'डाइट व कैलोरी',
        title: 'कैलोरी और घर का खाना ट्रैक करें',
        body: 'रोटी, दाल और रोज़ के खाने को पीस या ग्राम (g) में जोड़ें। कट/गेन, एक्टिविटी लेवल और पानी सेट करें।',
      },
      'hi-Latn': {
        tag: 'DIET & CALORIES',
        title: 'Calories aur Desi Food track karo',
        body: 'Roti, dal aur daily meals piece ya grams (g) mein add karo. Cut/Gain, activity level aur paani set karo.',
      },
      'zh-CN': {
        tag: '饮食与热量',
        title: '记录热量与日常家常餐',
        body: '按份数或克数 (g) 添加主食、豆汤和每日餐食，轻松设置减脂/增肌、活动量与饮水。',
      },
      ja: {
        tag: '食事・カロリー',
        title: 'カロリーと普段の食事を記録',
        body: 'ロティやダール、毎日の食事を個数やグラム (g) で追加。減量・増量、活動レベル、水分も管理。',
      },
    },
  },
  {
    id: 'plans',
    accent: '#38BDF8',
    copy: {
      'en-US': {
        tag: 'PLANS & GUIDE',
        title: 'Find Plans That Fit You',
        body: 'Pick your body type, gear, and time to build smart weekly routines and guided workouts.',
      },
      'en-GB': {
        tag: 'PLANS & GUIDE',
        title: 'Find Plans That Fit You',
        body: 'Pick your body type, gear, and time to build smart weekly programmes and guided workouts.',
      },
      hi: {
        tag: 'प्लान व गाइड',
        title: 'अपने हिसाब से सही प्लान चुनें',
        body: 'अपना बॉडी टाइप, सामान और समय चुनकर स्मार्ट वीकली रूटीन और गाइडेड वर्कआउट बनाएं।',
      },
      'hi-Latn': {
        tag: 'PLANS & GUIDE',
        title: 'Apne fit wale Plans banao',
        body: 'Apna body type, gear aur time chuno—smart weekly routines aur guided workouts pao.',
      },
      'zh-CN': {
        tag: '计划与指南',
        title: '定制适合你的计划',
        body: '选择体型、器材和时间，生成清晰的每周训练计划与动作指导。',
      },
      ja: {
        tag: 'プラン＆ガイド',
        title: '自分に合ったプランを作成',
        body: '体型・器具・時間を選んで、スマートな週間メニューとガイド付きワークアウトを作れます。',
      },
    },
  },
  {
    id: 'laws',
    accent: '#F59E0B',
    copy: {
      'en-US': {
        tag: 'LAWS & SAFETY',
        title: 'Read 15 Laws & Safety Guidance',
        body: 'Open the ⋮ menu—or tap the buttons pinned below—to read all 15 Basic Laws and 10 Safety Laws.',
      },
      'en-GB': {
        tag: 'LAWS & SAFETY',
        title: 'Read 15 Laws & Safety Guidance',
        body: 'Open the ⋮ menu—or tap the buttons pinned below—to read all 15 Basic Laws and 10 Safety Laws.',
      },
      hi: {
        tag: 'नियम व सेफ्टी',
        title: '15 बेसिक नियम और सेफ्टी गाइडेंस पढ़ें',
        body: '⋮ मेन्यू खोलें—या नीचे पिन किए बटन दबाएं—और सभी 15 बेसिक नियम व 10 सेफ्टी नियम पढ़ें।',
      },
      'hi-Latn': {
        tag: 'LAWS & SAFETY',
        title: '15 Laws aur Safety Guidance padho',
        body: '⋮ menu kholo—ya neeche pinned buttons dabao—aur sabhi 15 Basic Laws aur 10 Safety Laws padho.',
      },
      'zh-CN': {
        tag: '法则与安全',
        title: '阅读 15 条法则与安全指南',
        body: '打开 ⋮ 菜单，或直接点击下方固定按钮，随时查看 15 条基本法则和 10 条安全指南。',
      },
      ja: {
        tag: '法則＆安全',
        title: '15の法則と安全ガイドを読む',
        body: '⋮ メニューを開くか、下の固定ボタンをタップして15の基本法則と10の安全法則を確認できます。',
      },
    },
  },
  {
    id: 'ready',
    accent: '#22C55E',
    copy: {
      'en-US': {
        tag: 'READY',
        title: 'All Yours. 100% Offline.',
        body: 'Your data stays on your phone with easy Copy/Paste and file backup. Ready to train?',
      },
      'en-GB': {
        tag: 'READY',
        title: 'All Yours. 100% Offline.',
        body: 'Your data stays on your phone with easy Copy/Paste and file backup. Ready to train?',
      },
      hi: {
        tag: 'तैयार',
        title: 'सब आपका। 100% ऑफ़लाइन।',
        body: 'आपका डेटा सुरक्षित आपके फोन पर रहता है—आसान कॉपी/पेस्ट और फाइल बैकअप के साथ। शुरू करें?',
      },
      'hi-Latn': {
        tag: 'READY',
        title: 'Sab Aapka. 100% Offline.',
        body: 'Aapka data phone par safe rehta hai, easy Copy/Paste aur file backup ke saath. Ready to train?',
      },
      'zh-CN': {
        tag: '准备就绪',
        title: '完全属于你 · 100% 离线',
        body: '所有数据仅保存在你的手机上，支持一键复制粘贴与文件备份。准备好开练了吗？',
      },
      ja: {
        tag: '準備完了',
        title: 'すべてあなたの手元に。完全オフライン。',
        body: 'データは端末内に安全保存。コピー＆ペーストやファイルバックアップも簡単。始めましょう！',
      },
    },
  },
];
