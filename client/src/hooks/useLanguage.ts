import { useState } from "react";

interface Translations {
  [key: string]: {
    en: string;
    ml: string;
  };
}

const translations: Translations = {
  appTitle: {
    en: "Digital Krishi Officer",
    ml: "ഡിജിറ്റൽ കൃഷി ഓഫീസർ"
  },
  appSubtitle: {
    en: "Your AI-powered farming assistant",
    ml: "നിങ്ങളുടെ AI പവർഡ് കൃഷി സഹായി"
  },
  welcomeFarmer: {
    en: "Welcome, Farmer!",
    ml: "സ്വാഗതം, കൃഷിക്കാരേ!"
  },
  welcomeMessage: {
    en: "Ask me anything about crops, diseases, weather, or farming techniques",
    ml: "വിളകൾ, രോഗങ്ങൾ, കാലാവസ്ഥ അല്ലെങ്കിൽ കൃഷി സാങ്കേതികതകളെക്കുറിച്ച് എന്തും ചോദിക്കുക"
  },
  aiAssistant: {
    en: "AI Krishi Assistant",
    ml: "AI കൃഷി സഹായി"
  },
  onlineStatus: {
    en: "Online • Ready to help",
    ml: "ഓൺലൈൻ • സഹായത്തിന് തയ്യാർ"
  },
  inputPlaceholder: {
    en: "Type your farming question here... / നിങ്ങളുടെ കൃഷി ചോദ്യം ഇവിടെ ടൈപ്പ് ചെയ്യുക...",
    ml: "നിങ്ങളുടെ കൃഷി ചോദ്യം ഇവിടെ ടൈപ്പ് ചെയ്യുക... / Type your farming question here..."
  },
  popularTopics: {
    en: "Popular Topics",
    ml: "ജനപ്രിയ വിഷയങ്ങൾ"
  },
  imageUploaded: {
    en: "Image uploaded successfully",
    ml: "ചിത്രം വിജയകരമായി അപ്‌ലോഡ് ചെയ്തു"
  },
  analyzingImage: {
    en: "AI is analyzing your plant image...",
    ml: "AI നിങ്ങളുടെ ചെടിയുടെ ചിത്രം വിശകലനം ചെയ്യുന്നു..."
  },
  aiProcessing: {
    en: "AI is analyzing your query...",
    ml: "AI നിങ്ങളുടെ ചോദ്യം വിശകലനം ചെയ്യുന്നു..."
  },
  cropDiseaseDescription: {
    en: "Get advice on plant diseases and treatments",
    ml: "സസ്യ രോഗങ്ങളും ചികിത്സകളും സംബന്ധിച്ച് ഉപദേശം നേടുക"
  },
  weatherDescription: {
    en: "Check weather forecasts for farming",
    ml: "കൃഷിക്കുള്ള കാലാവസ്ഥാ പ്രവചനങ്ങൾ പരിശോധിക്കുക"
  },
  fertilizerDescription: {
    en: "Get fertilizer recommendations",
    ml: "വള ശുപാർശകൾ നേടുക"
  }
};

export function useLanguage() {
  const [currentLanguage, setCurrentLanguage] = useState<"en" | "ml">("en");

  const toggleLanguage = () => {
    setCurrentLanguage(prev => prev === "en" ? "ml" : "en");
  };

  const t = (key: string, fallback?: string): string => {
    const translation = translations[key];
    if (translation) {
      return translation[currentLanguage];
    }
    return fallback || key;
  };

  return {
    currentLanguage,
    toggleLanguage,
    t
  };
}
