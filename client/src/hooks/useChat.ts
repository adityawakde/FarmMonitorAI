import { useState, useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { QueryWithRelations } from "@shared/schema";

interface ChatMessage {
  id: string;
  type: "farmer" | "ai";
  content: string;
  timestamp: Date;
  language: string;
  images?: string[];
  queryId?: string;
}

interface UseChatReturn {
  messages: ChatMessage[];
  isLoading: boolean;
  sendMessage: (text: string, language: string) => Promise<void>;
  uploadImage: (file: File) => Promise<void>;
  farmerId: string | null;
  setFarmerId: (id: string) => void;
  clearChat: () => void;
}

export function useChat(): UseChatReturn {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [farmerId, setFarmerId] = useState<string | null>(null);

  // Auto-detect language helper
  const detectLanguage = (text: string): string => {
    const malayalamPattern = /[\u0D00-\u0D7F]/;
    return malayalamPattern.test(text) ? "ml" : "en";
  };

  // Create farmer mutation
  const createFarmerMutation = useMutation({
    mutationFn: async (farmerData: { phoneNumber?: string; district?: string; preferredLanguage: string }) => {
      const response = await apiRequest("POST", "/api/farmers", farmerData);
      return response.json();
    },
    onError: (error) => {
      console.error("Error creating farmer:", error);
      toast({
        title: "Error",
        description: "Failed to create farmer profile. Using anonymous session.",
        variant: "destructive",
      });
    }
  });

  // Send query mutation
  const sendQueryMutation = useMutation({
    mutationFn: async (queryData: {
      farmerId: string;
      originalText: string;
      originalLanguage: string;
      category?: string;
    }) => {
      const response = await apiRequest("POST", "/api/queries", queryData);
      return response.json();
    },
    onSuccess: (query: QueryWithRelations) => {
      // Add AI response to chat
      const aiMessage: ChatMessage = {
        id: `ai_${query.id}`,
        type: "ai",
        content: query.aiResponse || "I'm processing your request. Please wait...",
        timestamp: new Date(),
        language: query.originalLanguage,
        queryId: query.id,
      };
      
      setMessages(prev => [...prev, aiMessage]);
    },
    onError: (error) => {
      console.error("Error sending query:", error);
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
      
      // Add error message to chat
      const errorMessage: ChatMessage = {
        id: `error_${Date.now()}`,
        type: "ai",
        content: "I'm sorry, I'm having trouble processing your request right now. Please try again later.",
        timestamp: new Date(),
        language: "en",
      };
      
      setMessages(prev => [...prev, errorMessage]);
    }
  });

  // Upload image mutation
  const uploadImageMutation = useMutation({
    mutationFn: async ({ file, queryId }: { file: File; queryId: string }) => {
      const formData = new FormData();
      formData.append('image', file);
      
      const response = await fetch(`/api/queries/${queryId}/images`, {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error('Failed to upload image');
      }
      
      return response.json();
    },
    onSuccess: (result) => {
      toast({
        title: "Success",
        description: "Image analyzed successfully",
      });
      
      // Add analysis result to the last AI message
      if (result.analysisResult) {
        setMessages(prev => {
          const updated = [...prev];
          const lastAiIndex = updated.length - 1;
          
          if (lastAiIndex >= 0 && updated[lastAiIndex].type === "ai") {
            updated[lastAiIndex] = {
              ...updated[lastAiIndex],
              content: `${updated[lastAiIndex].content}\n\n🔍 **Image Analysis:**\n${result.analysisResult}`,
            };
          }
          
          return updated;
        });
      }
    },
    onError: (error) => {
      console.error("Error uploading image:", error);
      toast({
        title: "Error",
        description: "Failed to upload and analyze image",
        variant: "destructive",
      });
    }
  });

  // Send message function
  const sendMessage = useCallback(async (text: string, preferredLanguage: string) => {
    if (!text.trim()) return;

    // Ensure we have a farmer ID
    let currentFarmerId = farmerId;
    if (!currentFarmerId) {
      currentFarmerId = `farmer_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      setFarmerId(currentFarmerId);
      
      // Create farmer profile
      createFarmerMutation.mutate({
        preferredLanguage,
        district: "Kerala", // Default for Kerala farmers
      });
    }

    // Detect actual language from text
    const detectedLanguage = detectLanguage(text);
    
    // Add farmer message to chat
    const farmerMessage: ChatMessage = {
      id: `farmer_${Date.now()}`,
      type: "farmer",
      content: text,
      timestamp: new Date(),
      language: detectedLanguage,
    };
    
    setMessages(prev => [...prev, farmerMessage]);

    // Categorize the query for better AI response
    const category = await categorizeQuery(text);
    
    // Send query to backend
    sendQueryMutation.mutate({
      farmerId: currentFarmerId,
      originalText: text,
      originalLanguage: detectedLanguage,
      category,
    });
  }, [farmerId, setFarmerId, createFarmerMutation, sendQueryMutation]);

  // Upload image function
  const uploadImage = useCallback(async (file: File) => {
    if (!farmerId) {
      toast({
        title: "Error",
        description: "Please send a message first to start a conversation",
        variant: "destructive",
      });
      return;
    }

    // Get the last query ID from messages
    const lastQuery = messages.findLast(msg => msg.queryId);
    if (!lastQuery?.queryId) {
      // Create a new query for image analysis
      const imageQuery = {
        farmerId,
        originalText: "Please analyze this plant image for diseases or issues",
        originalLanguage: "en",
        category: "plant_disease",
      };
      
      try {
        const response = await apiRequest("POST", "/api/queries", imageQuery);
        const query = await response.json();
        
        // Upload image to the new query
        await uploadImageMutation.mutateAsync({ file, queryId: query.id });
      } catch (error) {
        console.error("Error creating image query:", error);
        toast({
          title: "Error",
          description: "Failed to process image",
          variant: "destructive",
        });
      }
    } else {
      // Upload to existing query
      uploadImageMutation.mutate({ file, queryId: lastQuery.queryId });
    }
  }, [farmerId, messages, uploadImageMutation]);

  // Helper function to categorize queries
  const categorizeQuery = async (text: string): Promise<string> => {
    const lowercaseText = text.toLowerCase();
    
    // Simple keyword-based categorization
    if (lowercaseText.includes('disease') || lowercaseText.includes('spots') || lowercaseText.includes('yellow') || 
        lowercaseText.includes('brown') || lowercaseText.includes('രോഗം') || lowercaseText.includes('പാടുകൾ')) {
      return 'crop_disease';
    }
    
    if (lowercaseText.includes('pest') || lowercaseText.includes('insect') || lowercaseText.includes('കീടം')) {
      return 'pest_control';
    }
    
    if (lowercaseText.includes('fertilizer') || lowercaseText.includes('nutrient') || lowercaseText.includes('വളം')) {
      return 'fertilizer';
    }
    
    if (lowercaseText.includes('water') || lowercaseText.includes('irrigation') || lowercaseText.includes('വെള്ളം')) {
      return 'irrigation';
    }
    
    if (lowercaseText.includes('weather') || lowercaseText.includes('rain') || lowercaseText.includes('കാലാവസ്ഥ') || lowercaseText.includes('മഴ')) {
      return 'weather';
    }
    
    if (lowercaseText.includes('planting') || lowercaseText.includes('seed') || lowercaseText.includes('വിത്ത്')) {
      return 'planting';
    }
    
    if (lowercaseText.includes('harvest') || lowercaseText.includes('വിളവെടുപ്പ്')) {
      return 'harvesting';
    }
    
    return 'general';
  };

  // Clear chat function
  const clearChat = useCallback(() => {
    setMessages([]);
  }, []);

  return {
    messages,
    isLoading: sendQueryMutation.isPending || uploadImageMutation.isPending,
    sendMessage,
    uploadImage,
    farmerId,
    setFarmerId,
    clearChat,
  };
}
