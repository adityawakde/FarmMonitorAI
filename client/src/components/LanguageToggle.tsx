import { Button } from "@/components/ui/button";

interface LanguageToggleProps {
  currentLanguage: string;
  onToggle: () => void;
}

export default function LanguageToggle({ currentLanguage, onToggle }: LanguageToggleProps) {
  return (
    <div className="flex items-center bg-muted rounded-lg p-1">
      <Button
        variant="ghost"
        size="sm"
        className={`px-3 py-1 text-sm font-medium transition-colors ${
          currentLanguage === "en" 
            ? "bg-primary text-primary-foreground" 
            : "text-muted-foreground hover:text-foreground"
        }`}
        onClick={() => currentLanguage !== "en" && onToggle()}
        data-testid="language-toggle-en"
      >
        EN
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className={`px-3 py-1 text-sm font-medium transition-colors ${
          currentLanguage === "ml" 
            ? "bg-primary text-primary-foreground" 
            : "text-muted-foreground hover:text-foreground"
        }`}
        onClick={() => currentLanguage !== "ml" && onToggle()}
        data-testid="language-toggle-ml"
      >
        മലയാളം
      </Button>
    </div>
  );
}
