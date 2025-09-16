import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/hooks/useLanguage";
import { useChat } from "@/hooks/useChat";
import LanguageToggle from "@/components/LanguageToggle";
import VoiceInput from "@/components/VoiceInput";
import ImageUpload from "@/components/ImageUpload";
import ChatMessage from "@/components/ChatMessage";
import { Link } from "wouter";

export default function Farmer() {
  const { toast } = useToast();
  const { currentLanguage, toggleLanguage, t } = useLanguage();
  const { 
    messages, 
    isLoading, 
    sendMessage, 
    uploadImage,
    farmerId,
    setFarmerId 
  } = useChat();
  
  const [messageText, setMessageText] = useState("");
  const [showImageUpload, setShowImageUpload] = useState(false);

  // Initialize farmer if not set
  useEffect(() => {
    if (!farmerId) {
      // Create anonymous farmer session
      const newFarmerId = `farmer_${Date.now()}`;
      setFarmerId(newFarmerId);
    }
  }, [farmerId, setFarmerId]);

  const handleSendMessage = async () => {
    if (!messageText.trim()) return;

    try {
      await sendMessage(messageText, currentLanguage);
      setMessageText("");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleVoiceInput = (text: string) => {
    setMessageText(text);
  };

  const handleImageUpload = async (file: File) => {
    try {
      await uploadImage(file);
      setShowImageUpload(false);
      toast({
        title: t("imageUploaded", "Image uploaded successfully"),
        description: t("analyzingImage", "AI is analyzing your plant image..."),
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to upload image. Please try again.",
        variant: "destructive",
      });
    }
  };

  const quickQuestions = [
    {
      key: "cropDisease",
      icon: "fas fa-bug",
      textEn: "Crop Diseases",
      textMl: "വിള രോഗങ്ങൾ",
      question: {
        en: "What are the common diseases affecting crops in Kerala?",
        ml: "കേരളത്തിലെ വിളകളെ ബാധിക്കുന്ന സാധാരണ രോഗങ്ങൾ എന്തൊക്കെയാണ്?"
      }
    },
    {
      key: "weather",
      icon: "fas fa-cloud-rain",
      textEn: "Weather Advisory",
      textMl: "കാലാവസ്ഥാ ഉപദേശം",
      question: {
        en: "What is the weather forecast for farming this week?",
        ml: "ഈ ആഴ്ച കൃഷിക്കുള്ള കാലാവസ്ഥാ പ്രവചനം എന്താണ്?"
      }
    },
    {
      key: "fertilizer",
      icon: "fas fa-seedling",
      textEn: "Fertilizer Advice",
      textMl: "വള ഉപദേശം",
      question: {
        en: "Which fertilizer should I use for my rice crop?",
        ml: "എന്റെ നെൽകൃഷിക്ക് ഏത് വളമാണ് ഉപയോഗിക്കേണ്ടത്?"
      }
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Link href="/">
                <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center cursor-pointer">
                  <i className="fas fa-seedling text-primary-foreground text-lg"></i>
                </div>
              </Link>
              <div>
                <h1 className="text-xl font-bold text-foreground">
                  {t("appTitle", "Digital Krishi Officer")}
                </h1>
                <p className="text-sm text-muted-foreground">
                  {t("appSubtitle", "Your AI-powered farming assistant")}
                </p>
              </div>
            </div>
            <LanguageToggle 
              currentLanguage={currentLanguage} 
              onToggle={toggleLanguage} 
            />
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 max-w-4xl">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-primary to-secondary rounded-xl p-6 mb-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <h2 className="text-2xl font-bold mb-2">
                {t("welcomeFarmer", "Welcome, Farmer!")}
              </h2>
              <p className="text-lg opacity-90">
                {t("welcomeMessage", "Ask me anything about crops, diseases, weather, or farming techniques")}
              </p>
            </div>
            <div className="hidden md:block">
              <img 
                src="https://images.unsplash.com/photo-1574943320219-553eb213f72d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=200&h=120" 
                alt="Modern agriculture" 
                className="rounded-lg shadow-lg w-48 h-28 object-cover"
              />
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {quickQuestions.map((item) => (
            <Button
              key={item.key}
              variant="outline"
              className="h-auto p-4 text-left justify-start bg-card hover:bg-muted/50"
              onClick={() => setMessageText(item.question[currentLanguage])}
              data-testid={`quick-action-${item.key}`}
            >
              <div className="flex flex-col items-start w-full">
                <div className="flex items-center mb-2">
                  <i className={`${item.icon} text-primary text-xl mr-3`}></i>
                  <h3 className="font-semibold">
                    {currentLanguage === "en" ? item.textEn : item.textMl}
                  </h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  {t(`${item.key}Description`, "Get expert advice and recommendations")}
                </p>
              </div>
            </Button>
          ))}
        </div>

        {/* Chat Interface */}
        <Card className="border-border shadow-sm">
          <CardHeader className="border-b border-border">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center mr-3">
                  <i className="fas fa-robot text-primary-foreground"></i>
                </div>
                <div>
                  <h3 className="font-semibold">
                    {t("aiAssistant", "AI Krishi Assistant")}
                  </h3>
                  <p className="text-sm text-green-600">
                    {t("onlineStatus", "Online • Ready to help")}
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="sm">
                <i className="fas fa-ellipsis-v"></i>
              </Button>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            {/* Chat Messages */}
            <div className="h-96 overflow-y-auto p-4 space-y-4" data-testid="chat-messages">
              {messages.length === 0 && (
                <ChatMessage
                  type="ai"
                  content={t("welcomeMessage", "Hello! I'm your Digital Krishi Officer. How can I help you today?")}
                  timestamp={new Date()}
                  language={currentLanguage}
                />
              )}
              
              {messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  type={message.type}
                  content={message.content}
                  timestamp={message.timestamp}
                  language={message.language}
                  images={message.images}
                />
              ))}
              
              {isLoading && (
                <ChatMessage
                  type="ai"
                  content={t("aiProcessing", "AI is analyzing your query...")}
                  timestamp={new Date()}
                  language={currentLanguage}
                  isLoading={true}
                />
              )}
            </div>

            {/* Input Section */}
            <div className="border-t border-border p-4">
              {/* Image Upload Section */}
              {showImageUpload && (
                <div className="mb-4">
                  <ImageUpload 
                    onUpload={handleImageUpload}
                    onCancel={() => setShowImageUpload(false)}
                  />
                </div>
              )}

              {/* Input Row */}
              <div className="flex items-end space-x-3">
                <VoiceInput 
                  onResult={handleVoiceInput}
                  language={currentLanguage}
                />
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowImageUpload(!showImageUpload)}
                  className={showImageUpload ? "bg-primary text-primary-foreground" : ""}
                  data-testid="image-upload-toggle"
                >
                  <i className="fas fa-camera"></i>
                </Button>

                <div className="flex-1">
                  <Textarea
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder={t("inputPlaceholder", "Type your farming question here... / നിങ്ങളുടെ കൃഷി ചോദ്യം ഇവിടെ ടൈപ്പ് ചെയ്യുക...")}
                    className="resize-none"
                    rows={2}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    data-testid="message-input"
                  />
                </div>

                <Button 
                  onClick={handleSendMessage}
                  disabled={!messageText.trim() || isLoading}
                  className="bg-primary hover:bg-primary/90"
                  data-testid="send-button"
                >
                  <i className="fas fa-paper-plane"></i>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Popular Topics */}
        <Card className="mt-6">
          <CardHeader>
            <h3 className="text-lg font-semibold">
              {t("popularTopics", "Popular Topics")}
            </h3>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { icon: "fas fa-pepper-hot", key: "chili", textEn: "Chili Cultivation", textMl: "മുളക് കൃഷി" },
                { icon: "fas fa-seedling", key: "rice", textEn: "Rice Farming", textMl: "നെൽകൃഷി" },
                { icon: "fas fa-leaf", key: "coconut", textEn: "Coconut Care", textMl: "തേങ്ങാ പരിചരണം" },
                { icon: "fas fa-tint", key: "irrigation", textEn: "Irrigation Tips", textMl: "ജലസേചന നുറുങ്ങുകൾ" }
              ].map((topic) => (
                <Button
                  key={topic.key}
                  variant="outline"
                  className="h-auto p-3 text-left justify-start bg-muted hover:bg-primary/10"
                  onClick={() => setMessageText(`Tell me about ${topic.textEn.toLowerCase()}`)}
                  data-testid={`topic-${topic.key}`}
                >
                  <div className="flex flex-col items-start w-full">
                    <i className={`${topic.icon} text-primary mb-2`}></i>
                    <div className="text-sm font-medium">
                      {currentLanguage === "en" ? topic.textEn : topic.textMl}
                    </div>
                  </div>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
