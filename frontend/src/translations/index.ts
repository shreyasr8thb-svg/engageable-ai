import type { LanguageCode } from '../types';

export interface TranslationDict {
  appName: string;
  tagline: string;
  helloBuddy: string;
  repeatAudio: string;
  needHelp: string;
  takeBreak: string;
  stopSession: string;
  resumeLearning: string;
  breakMessage: string;
  skipActivity: string;
  takeYourTime: string;
  tryAnotherWay: string;
  greatEffort: string;
  voiceUnavailableNotice: string;
  speakAnswer: string;
  listeningNow: string;
  unclearSpeechHint: string;
  learningGarden: string;
  finishSession: string;
  nav: {
    overview: string;
    children: string;
    planner: string;
    library: string;
    analytics: string;
    history: string;
    reports: string;
    settings: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationDict> = {
  en: {
    appName: 'EngageAble AI',
    tagline: 'Every Response Shapes the Next Question.',
    helloBuddy: 'Hello! Shall we learn something together?',
    repeatAudio: 'Hear Again',
    needHelp: 'Help / Hint',
    takeBreak: 'Take a Break',
    stopSession: 'Stop',
    resumeLearning: 'I Am Ready to Continue',
    breakMessage: 'Rest your eyes and take slow, gentle breaths. You can continue whenever you feel ready.',
    skipActivity: 'Try Something Else',
    takeYourTime: 'Take your time.',
    tryAnotherWay: "Let's try this in a different way.",
    greatEffort: 'Wonderful effort!',
    voiceUnavailableNotice: 'Spoken voice for this language is unavailable on this device. Showing translated text and pictures.',
    speakAnswer: 'Speak Answer',
    listeningNow: 'Buddy is listening gently...',
    unclearSpeechHint: 'I did not catch that clearly — no worries! You can tap a picture card or try speaking again.',
    learningGarden: 'Learning Garden',
    finishSession: 'Finish & See Report',
    nav: {
      overview: 'Overview',
      children: 'Children',
      planner: 'Session Planner',
      library: 'Activity Library',
      analytics: 'Learning Analytics',
      history: 'Session History',
      reports: 'Reports',
      settings: 'Settings',
    },
  },
  kn: {
    appName: 'ಎಂಗೇಜ್‌ಏಬಲ್ AI (EngageAble AI)',
    tagline: 'ಪ್ರತಿ ಪ್ರತಿಕ್ರಿಯೆಯೂ ಮುಂದಿನ ಪ್ರಶ್ನೆಯನ್ನು ರೂಪಿಸುತ್ತದೆ.',
    helloBuddy: 'ನಮಸ್ಕಾರ! ನಾವು ಒಟ್ಟಿಗೆ ಕಲಿಯೋಣವೇ?',
    repeatAudio: 'ಮತ್ತೆ ಕೇಳಿ',
    needHelp: 'ಸಹಾಯ',
    takeBreak: 'ವಿರಾಮ ತೆಗೆದುಕೊಳ್ಳಿ',
    stopSession: 'ನಿಲ್ಲಿಸಿ',
    resumeLearning: 'ಮುಂದುವರಿಸಲು ಸಿದ್ಧ',
    breakMessage: 'ನಿಧಾನವಾಗಿ ಉಸಿರಾಡಿ ಮತ್ತು ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ. ನಿಮಗೆ ಸಿದ್ಧವಾದಾಗ ಮುಂದುವರಿಸಿ.',
    skipActivity: 'ಬೇರೆ ಚಟುವಟಿಕೆ',
    takeYourTime: 'ನಿಮ್ಮ ಸಮಯ ತೆಗೆದುಕೊಳ್ಳಿ.',
    tryAnotherWay: 'ಬೇರೆ ರೀತಿಯಲ್ಲಿ ಪ್ರಯತ್ನಿಸೋಣ.',
    greatEffort: 'ತುಂಬಾ ಒಳ್ಳೆಯ ಪ್ರಯತ್ನ!',
    voiceUnavailableNotice: 'ಈ ಸಾಧನದಲ್ಲಿ ಕನ್ನಡ ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ. ಅನುವಾದಿತ ಪಠ್ಯ ಮತ್ತು ಚಿತ್ರಗಳನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ.',
    speakAnswer: 'ಮಾತನಾಡಿ ಉತ್ತರಿಸಿ',
    listeningNow: 'ಬಡ್ಡಿ ಕೇಳುತ್ತಿದ್ದಾರೆ...',
    unclearSpeechHint: 'ಸ್ಪಷ್ಟವಾಗಿ ಕೇಳಿಸಲಿಲ್ಲ — ಪರವಾಗಿಲ್ಲ! ಚಿತ್ರವನ್ನು ಸ್ಪರ್ಶಿಸಿ ಅಥವಾ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    learningGarden: 'ಕಲಿಕೆಯ ಉದ್ಯಾನ',
    finishSession: 'ಮುಗಿಸಿ ಮತ್ತು ವರದಿ ನೋಡಿ',
    nav: {
      overview: 'ಅವಲೋಕನ',
      children: 'ಮಕ್ಕಳು',
      planner: 'ಸೆಷನ್ ಯೋಜಕ',
      library: 'ಚಟುವಟಿಕೆಗಳು',
      analytics: 'ವಿಶ್ಲೇಷಣೆ',
      history: 'ಇತಿಹಾಸ',
      reports: 'ವರದಿಗಳು',
      settings: 'ಸಂಯೋಜನೆಗಳು',
    },
  },
  hi: {
    appName: 'एंगेजएबल AI (EngageAble AI)',
    tagline: 'हर उत्तर अगले प्रश्न को आकार देता है।',
    helloBuddy: 'नमस्ते! क्या हम साथ में कुछ नया सीखें?',
    repeatAudio: 'फिर से सुनें',
    needHelp: 'मदद / संकेत',
    takeBreak: 'थोड़ा आराम करें',
    stopSession: 'रोकें',
    resumeLearning: 'मैं आगे बढ़ने के लिए तैयार हूँ',
    breakMessage: 'धीरे-धीरे साँस लें और आराम करें। जब आप तैयार हों तब आगे बढ़ें।',
    skipActivity: 'कुछ और आज़माएँ',
    takeYourTime: 'अपना समय लें।',
    tryAnotherWay: 'आइए इसे एक अलग तरीके से करके देखते हैं।',
    greatEffort: 'बहुत अच्छा प्रयास!',
    voiceUnavailableNotice: 'इस डिवाइस पर हिन्दी आवाज़ उपलब्ध नहीं है। अनुवादित पाठ और चित्र दिखाए जा रहे हैं।',
    speakAnswer: 'बोलकर उत्तर दें',
    listeningNow: 'बडी ध्यान से सुन रहा है...',
    unclearSpeechHint: 'आवाज़ स्पष्ट नहीं थी — कोई बात नहीं! आप चित्र कार्ड पर टैप कर सकते हैं।',
    learningGarden: 'सीखने का बगीचा',
    finishSession: 'समाप्त करें और रिपोर्ट देखें',
    nav: {
      overview: 'अवलोकन',
      children: 'बच्चे',
      planner: 'सत्र योजनाकार',
      library: 'गतिविधियाँ',
      analytics: 'विश्लेषण',
      history: 'इतिहास',
      reports: 'रिपोर्ट',
      settings: 'सेटिंग्स',
    },
  },
  ta: {
    appName: 'எங்கேஜ்ஏபிள் AI (EngageAble AI)',
    tagline: 'ஒவ்வொரு பதிலும் அடுத்த கேள்வியை வடிவமைக்கிறது.',
    helloBuddy: 'வணக்கம்! நாம் சேர்ந்து கற்றுக்கொள்வோமா?',
    repeatAudio: 'மீண்டும் கேள்',
    needHelp: 'உதவி',
    takeBreak: 'இடைவேளை எடு',
    stopSession: 'நிறுத்து',
    resumeLearning: 'தொடரத் தயார்',
    breakMessage: 'மெதுவாக மூச்சு விட்டு ஓய்வெடுங்கள். தயாராக இருக்கும்போது தொடரலாம்.',
    skipActivity: 'வேறு செயல்பாடு',
    takeYourTime: 'உங்கள் நேரத்தை எடுத்துக்கொள்ளுங்கள்.',
    tryAnotherWay: 'இதை வேறு விதமாக முயற்சிப்போம்.',
    greatEffort: 'அருமையான முயற்சி!',
    voiceUnavailableNotice: 'இந்த சாதனத்தில் தமிழ் குரல் இல்லை. தமிழ் உரை மற்றும் படங்கள் காட்டப்படுகின்றன.',
    speakAnswer: 'பேசி பதில் சொல்',
    listeningNow: 'பட்டி கவனமாகக் கேட்கிறார்...',
    unclearSpeechHint: 'தெளிவாகக் கேட்கவில்லை — கவலை வேண்டாம்! படத்தைத் தொடலாம்.',
    learningGarden: 'கற்றல் தோட்டம்',
    finishSession: 'முடித்து அறிக்கையைப் பார்',
    nav: {
      overview: 'கண்ணோட்டம்',
      children: 'குழந்தைகள்',
      planner: 'திட்டமிடல்',
      library: 'செயல்பாடுகள்',
      analytics: 'பகுப்பாய்வு',
      history: 'வரலாறு',
      reports: 'அறிக்கைகள்',
      settings: 'அமைப்புகள்',
    },
  },
};

export function t(lang: LanguageCode = 'en'): TranslationDict {
  return TRANSLATIONS[lang] || TRANSLATIONS.en;
}
