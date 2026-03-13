/**
 * TranslationEngine
 * Processes multi-language input and handles detection/translation.
 * For this local version, we use a robust dictionary-based approach for common languages
 * and provide a framework for real API integration.
 */

const LANGUAGE_MAP = {
    'es': {
        name: 'Spanish',
        greetings: ['hola', 'buenos dias', 'como estas', 'que tal'],
        confirm: 'Entendido. Estoy traduciendo tu mensaje.',
        detector: /hola|gracias|adios|como|esta|esto|porque|que/i
    },
    'fr': {
        name: 'French',
        greetings: ['bonjour', 'salut', 'ca va', 'comment allez-vous'],
        confirm: 'Compris. Je traduis votre message.',
        detector: /bonjour|merci|salut|pourquoi|comment|est|oui|non/i
    },
    'de': {
        name: 'German',
        greetings: ['hallo', 'guten tag', 'wie gehts', 'moin'],
        confirm: 'Verstanden. Ich übersetze deine Nachricht.',
        detector: /hallo|danke|tschüss|waum|wie|ist|ja|nein/i
    },
    'hi': {
        name: 'Hindi',
        greetings: ['namaste', 'kaise ho', 'shubh prabhat'],
        confirm: 'समझ गया। मैं आपके संदेश का अनुवाद कर रहा हूँ।',
        detector: /नमस्ते|धन्यवाद|कैसे|क्या|है|हाँ|नहीं/i
    },
    'ta': {
        name: 'Tamil',
        greetings: ['vanakkam', 'eppadi irukkinga', 'nalama'],
        confirm: 'புரிந்தது. உங்கள் செய்தியை நான் மொழிபெயர்க்கிறேன்.',
        detector: /வணக்கம்|எப்படி|நன்றாக|இருக்கிறீர்கள்|நன்றி/i
    }
};

// Simplified translation dictionary for demo purposes
// In a real app, this would call Google Cloud Translation API
const MOCK_TRANSLATIONS = {
    'hola': 'hello',
    'como estas': 'how are you',
    'quien eres': 'who are you',
    'que puedes hacer': 'what can you do',
    'ayudame': 'help me',
    'gracias': 'thank you',
    'adios': 'goodbye',
    'bonjour': 'hello',
    'ca va': 'how are you',
    'merci': 'thank you',
    'hallo': 'hello',
    'wie gehts': 'how are you',
    'danke': 'thank you',
    'namaste': 'hello',
    'kaise ho': 'how are you',
    'dhanyawad': 'thank you',
    'vanakkam': 'hello',
    'eppadi irukkinga': 'how are you',
    'nandri': 'thank you',
    'வணக்கம்': 'hello',
    'எப்படி இருக்கிறீர்கள்': 'how are you',
    'நன்றி': 'thank you'
};

class TranslationEngine {
    constructor() {
        this.detectedLang = 'en';
    }

    /**
     * Detects language based on keywords and characters
     */
    detectLanguage(text) {
        const lowerText = text.toLowerCase();

        // Simple heuristic detection
        for (const [code, lang] of Object.entries(LANGUAGE_MAP)) {
            if (lang.detector.test(lowerText) || lang.greetings.some(g => lowerText.includes(g))) {
                return code;
            }
        }

        // Handle Hindi/Devanagari script specifically
        if (/[\u0900-\u097F]/.test(text)) return 'hi';
        // Handle Tamil script specifically
        if (/[\u0B80-\u0BFF]/.test(text)) return 'ta';

        return 'en';
    }

    /**
     * Translates input to English for processing
     */
    toEnglish(text) {
        this.detectedLang = this.detectLanguage(text);
        if (this.detectedLang === 'en') return text;

        const lowerText = text.toLowerCase().trim();

        // Check mock dictionary first
        if (MOCK_TRANSLATIONS[lowerText]) {
            return MOCK_TRANSLATIONS[lowerText];
        }

        // Real-world fallback: In a production app, we would use:
        // const result = await translate.translate(text, 'en');
        // return result[0];

        return text; // Return original if no translation found
    }

    /**
     * Translates English response back to original language
     */
    fromEnglish(text, targetLang) {
        if (!targetLang || targetLang === 'en') return text;

        const lang = LANGUAGE_MAP[targetLang];
        if (!lang) return text;

        // Add a small notice about translation
        const prefix = `*(Translated from ${lang.name})*\n\n`;

        // Mock translation logic: replace common English words back
        // In a real app, use an API
        let translated = text;

        // Very basic mock replacement for common phrases
        const reverseMock = {
            'Hey there!': '¡Hola! / வணக்கம்!',
            'Hello!': '¡Hola! / வணக்கம்!',
            'I\'m NOVA AI': 'Soy NOVA AI / நான் NOVA AI',
            'I\'m doing great': 'Estoy muy bien / நான் நன்றாக இருக்கிறேன்',
            'You\'re welcome!': '¡De nada! / நல்வரவு!',
            'Goodbye!': '¡Adiós! / விடைபெறுகிறேன்!',
            'Nice to meet you': 'Mucho gusto / உங்களை சந்தித்ததில் மகிழ்ச்சி',
            'I will remember': 'Recordaré / நான் நினைவில் கொள்வேன்',
            'Tamil culture is rich': 'La cultura tamil es rica / தமிழ் கலாச்சாரம் மிகவும் செழுமையானது',
            'Science is the study': 'La ciencia es el estudio / அறிவியல் என்பது ஒரு முறையான அறிவு',
            'Technology is transforming': 'La tecnología está transformando / தொழில்நுட்பம் உலகை மாற்றிக்கொண்டிருக்கிறது',
            'How can I assist you?': '¿Cómo puedo ayudarte? / நான் உங்களுக்கு எப்படி உதவ முடியும்?',
            'I am ready to help': 'Estoy listo para ayudar / நான் உங்களுக்கு உதவத் தயாராக இருக்கிறேன்'
        };

        for (const [en, target] of Object.entries(reverseMock)) {
            if (translated.includes(en)) {
                // Return language-specific translation if Tamil is selected
                if (targetLang === 'ta') {
                    translated = translated.replace(en, target.split(' / ')[1] || target);
                } else {
                    translated = translated.replace(en, target.split(' / ')[0] || target);
                }
            }
        }

        return translated;
    }
}

export const translationEngine = new TranslationEngine();
