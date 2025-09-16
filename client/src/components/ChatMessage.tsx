import { format } from "date-fns";

interface ChatMessageProps {
  type: "farmer" | "ai";
  content: string;
  timestamp: Date;
  language?: string;
  images?: string[];
  isLoading?: boolean;
}

export default function ChatMessage({ 
  type, 
  content, 
  timestamp, 
  language = "en",
  images = [],
  isLoading = false 
}: ChatMessageProps) {
  const isAI = type === "ai";
  
  if (isLoading) {
    return (
      <div className="flex items-start space-x-3 chat-message">
        <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
          <i className="fas fa-robot text-primary-foreground text-sm"></i>
        </div>
        <div className="flex-1 bg-muted rounded-lg p-3 max-w-xs">
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground">{content}</span>
            <div className="typing-indicator">
              <div className="typing-dot"></div>
              <div className="typing-dot"></div>
              <div className="typing-dot"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-start space-x-3 chat-message ${!isAI ? 'justify-end' : ''}`} data-testid={`message-${type}`}>
      {isAI && (
        <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
          <i className="fas fa-robot text-primary-foreground text-sm"></i>
        </div>
      )}
      
      <div className={`rounded-lg p-3 max-w-md ${
        isAI 
          ? 'bg-muted' 
          : 'bg-primary text-primary-foreground'
      }`}>
        <div className="flex justify-between items-start mb-2">
          <span className="font-semibold text-sm">
            {isAI ? "Digital Krishi Officer" : "You"}
          </span>
          <span className={`text-xs ${
            isAI ? 'text-muted-foreground' : 'text-primary-foreground/70'
          }`}>
            {format(timestamp, 'HH:mm')}
          </span>
        </div>
        
        <div className="space-y-2">
          <p className="text-sm whitespace-pre-wrap">{content}</p>
          
          {images.length > 0 && (
            <div className="grid grid-cols-2 gap-2">
              {images.map((image, index) => (
                <img 
                  key={index}
                  src={image} 
                  alt={`Uploaded image ${index + 1}`}
                  className="w-full h-24 object-cover rounded border"
                />
              ))}
            </div>
          )}
        </div>
        
        {language && (
          <div className={`mt-2 text-xs ${
            isAI ? 'text-muted-foreground' : 'text-primary-foreground/70'
          }`}>
            <i className="fas fa-language mr-1"></i>
            {language === "ml" ? "മലയാളം" : "English"}
          </div>
        )}
      </div>
      
      {!isAI && (
        <div className="w-8 h-8 bg-accent rounded-full flex items-center justify-center flex-shrink-0">
          <i className="fas fa-user text-accent-foreground text-sm"></i>
        </div>
      )}
    </div>
  );
}
