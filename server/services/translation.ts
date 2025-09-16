// Translation service for Malayalam-English conversion
// Using Google Translate API or fallback to mock translation for MVP

export async function translateText(text: string, from: string, to: string): Promise<string> {
  // If same language, return as is
  if (from === to) {
    return text;
  }
  
  try {
    // Try to use Google Translate API if available
    const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY || process.env.TRANSLATE_API_KEY;
    
    if (apiKey) {
      const response = await fetch(
        `https://translation.googleapis.com/language/translate/v2?key=${apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            q: text,
            source: from === 'ml' ? 'ml' : 'en',
            target: to === 'ml' ? 'ml' : 'en',
          }),
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        return data.data.translations[0].translatedText;
      }
    }
    
    // Fallback to basic translation for common phrases
    return await getMockTranslation(text, from, to);
  } catch (error) {
    console.error("Translation error:", error);
    // Return original text if translation fails
    return text;
  }
}

// Mock translation service for development and fallback
async function getMockTranslation(text: string, from: string, to: string): Promise<string> {
  // Basic translation mapping for common agricultural terms
  const translations = {
    'en_to_ml': {
      'hello': 'ഹലോ',
      'thank you': 'നന്ദി',
      'rice': 'നെല്ല്',
      'disease': 'രോഗം',
      'pest': 'കീടം',
      'fertilizer': 'വളം',
      'water': 'വെള്ളം',
      'leaf': 'ഇല',
      'plant': 'ചെടി',
      'crop': 'വിള',
      'farmer': 'കൃഷിക്കാരൻ',
      'field': 'വയൽ',
      'soil': 'മണ്ണ്',
      'weather': 'കാലാവസ്ഥ',
      'rain': 'മഴ',
      'sun': 'സൂര്യൻ',
      'seed': 'വിത്ത്',
      'harvest': 'വിളവെടുപ്പ്',
      'coconut': 'തേങ്ങ',
      'banana': 'വാഴ',
      'pepper': 'കുരുമുളക്',
      'cardamom': 'ഏലം',
      'what should i do': 'ഞാൻ എന്താണ് ചെയ്യേണ്ടത്',
      'help': 'സഹായം',
      'problem': 'പ്രശ്നം',
      'yellow leaves': 'മഞ്ഞ ഇലകൾ',
      'brown spots': 'തവിട്ട് പാടുകൾ',
      'My rice plant leaves are turning yellow': 'എന്റെ നെല്ല് ചെടിയുടെ ഇലകൾ മഞ്ഞയായി വരുന്നു',
      'What should I do': 'ഞാൻ എന്താണ് ചെയ്യേണ്ടത്',
    },
    'ml_to_en': {
      'ഹലോ': 'hello',
      'നന്ദി': 'thank you',
      'നെല്ല്': 'rice',
      'രോഗം': 'disease',
      'കീടം': 'pest',
      'വളം': 'fertilizer',
      'വെള്ളം': 'water',
      'ഇല': 'leaf',
      'ചെടി': 'plant',
      'വിള': 'crop',
      'കൃഷിക്കാരൻ': 'farmer',
      'വയൽ': 'field',
      'മണ്ണ്': 'soil',
      'കാലാവസ്ഥ': 'weather',
      'മഴ': 'rain',
      'സൂര്യൻ': 'sun',
      'വിത്ത്': 'seed',
      'വിളവെടുപ്പ്': 'harvest',
      'തേങ്ങ': 'coconut',
      'വാഴ': 'banana',
      'കുരുമുളക്': 'pepper',
      'ഏലം': 'cardamom',
      'ഞാൻ എന്താണ് ചെയ്യേണ്ടത്': 'what should i do',
      'സഹായം': 'help',
      'പ്രശ്നം': 'problem',
      'മഞ്ഞ ഇലകൾ': 'yellow leaves',
      'തവിട്ട് പാടുകൾ': 'brown spots',
      'എന്റെ നെല്ല് ചെടിയുടെ ഇലകൾ മഞ്ഞയായി വരുന്നു': 'My rice plant leaves are turning yellow',
      'എന്റെ നെൽക്കൃഷിയിൽ ഇലകൾ മഞ്ഞയായി വരുന്നു. എന്താണ് കാരണം?': 'My rice crop leaves are turning yellow. What could be the reason?',
      'തേങ്ങയുടെ ഇലകളിൽ തവിട്ട് പാടുകൾ വരുന്നു. ചികിത്സ എന്താണ്?': 'Brown spots are appearing on coconut leaves. What is the treatment?',
      'എന്റെ നെല്ല് ചെടിയുടെ ഇലകളിൽ തവിട്ട് നിറത്തിലുള്ള പാടുകൾ കാണുന്നു': 'I see brown spots on my rice plant leaves',
    }
  };
  
  const translationKey = `${from}_to_${to}` as keyof typeof translations;
  const translationMap = translations[translationKey];
  
  if (translationMap) {
    // Try exact match first
    const exactMatch = Object.keys(translationMap).find(
      key => key.toLowerCase() === text.toLowerCase()
    );
    
    if (exactMatch) {
      return translationMap[exactMatch as keyof typeof translationMap];
    }
    
    // Try partial matches for longer texts
    let translatedText = text;
    Object.keys(translationMap).forEach(key => {
      if (text.toLowerCase().includes(key.toLowerCase())) {
        const translation = translationMap[key as keyof typeof translationMap];
        translatedText = translatedText.replace(
          new RegExp(key, 'gi'), 
          translation
        );
      }
    });
    
    if (translatedText !== text) {
      return translatedText;
    }
  }
  
  // If no translation found, return original text
  return text;
}

export async function detectLanguage(text: string): Promise<string> {
  // Simple language detection based on character patterns
  const malayalamPattern = /[\u0D00-\u0D7F]/;
  
  if (malayalamPattern.test(text)) {
    return 'ml';
  }
  
  return 'en';
}

export async function isEnglish(text: string): Promise<boolean> {
  const language = await detectLanguage(text);
  return language === 'en';
}

export async function isMalayalam(text: string): Promise<boolean> {
  const language = await detectLanguage(text);
  return language === 'ml';
}
