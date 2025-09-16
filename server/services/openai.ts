import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export async function getAIResponse(query: string, category?: string): Promise<string> {
  try {
    const prompt = `You are a Digital Krishi Officer, an AI-powered agricultural advisor for Kerala farmers. 
    
Query: ${query}
Category: ${category || "general farming"}

Please provide a helpful, practical response that includes:
1. Direct answer to the farmer's question
2. Specific recommendations for Kerala's climate and conditions
3. Practical steps the farmer can take
4. Any warnings or precautions
5. When to consult an agricultural officer if needed

Keep the response clear, actionable, and culturally appropriate for Kerala farmers. Respond in JSON format with the following structure:
{
  "response": "Your detailed response here",
  "recommendations": ["Step 1", "Step 2", "Step 3"],
  "urgency": "low|medium|high",
  "officerConsultation": "boolean - whether farmer should consult an officer"
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are an expert agricultural advisor specializing in Kerala farming practices, crop diseases, and sustainable agriculture."
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: { type: "json_object" },
      max_tokens: 1000,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    // Format the response for farmer
    let formattedResponse = result.response;
    
    if (result.recommendations && result.recommendations.length > 0) {
      formattedResponse += "\n\nRecommended steps:\n";
      result.recommendations.forEach((rec: string, index: number) => {
        formattedResponse += `${index + 1}. ${rec}\n`;
      });
    }
    
    if (result.officerConsultation) {
      formattedResponse += "\n⚠️ Consider consulting with your local agricultural officer for personalized guidance.";
    }
    
    return formattedResponse;
  } catch (error) {
    console.error("Error getting AI response:", error);
    return "I'm sorry, I'm having trouble processing your question right now. Please try again later or consult with your local agricultural officer.";
  }
}

export async function analyzeImageWithAI(imageBase64: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Analyze this plant image for diseases, pests, or other issues. Provide specific recommendations for treatment and prevention. Focus on conditions common in Kerala, India. Respond in JSON format with: {\"analysis\": \"description\", \"disease\": \"disease name if any\", \"treatment\": \"treatment recommendations\", \"prevention\": \"prevention tips\"}"
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${imageBase64}`
              }
            }
          ],
        },
      ],
      response_format: { type: "json_object" },
      max_tokens: 800,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    let analysisText = result.analysis || "Unable to analyze image";
    
    if (result.disease) {
      analysisText += `\n\nIdentified Issue: ${result.disease}`;
    }
    
    if (result.treatment) {
      analysisText += `\n\nTreatment: ${result.treatment}`;
    }
    
    if (result.prevention) {
      analysisText += `\n\nPrevention: ${result.prevention}`;
    }
    
    return analysisText;
  } catch (error) {
    console.error("Error analyzing image:", error);
    return "Unable to analyze image at this time. Please consult with an agricultural officer.";
  }
}

export async function categorizeQuery(query: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "Categorize the following farming query into one of these categories: crop_disease, pest_control, fertilizer, irrigation, weather, planting, harvesting, soil_health, general. Respond with only the category name."
        },
        {
          role: "user",
          content: query,
        },
      ],
      max_tokens: 10,
    });

    return response.choices[0].message.content?.trim() || "general";
  } catch (error) {
    console.error("Error categorizing query:", error);
    return "general";
  }
}
