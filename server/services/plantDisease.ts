import fs from 'fs';
import { analyzeImageWithAI } from './openai';

export async function analyzeImageForDisease(imagePath: string): Promise<string> {
  try {
    // Read image file and convert to base64
    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = imageBuffer.toString('base64');
    
    // Use OpenAI Vision API for analysis
    const analysis = await analyzeImageWithAI(base64Image);
    
    // Clean up the temporary file
    fs.unlinkSync(imagePath);
    
    return analysis;
  } catch (error) {
    console.error("Error analyzing plant disease:", error);
    
    // Clean up the temporary file even if analysis fails
    try {
      fs.unlinkSync(imagePath);
    } catch (cleanupError) {
      console.error("Error cleaning up file:", cleanupError);
    }
    
    return "Unable to analyze the image. Please ensure the image is clear and shows the affected plant parts.";
  }
}

export function mockPlantDiseaseDetection(imagePath: string): string {
  // Mock analysis based on filename or random selection for demo
  const mockDiseases = [
    {
      disease: "Rice Brown Spot",
      symptoms: "Brown oval spots on leaves with yellow halos",
      treatment: "Apply Mancozeb 75% WP @ 2g/L every 7-10 days",
      prevention: "Ensure proper plant spacing and avoid overhead irrigation"
    },
    {
      disease: "Coconut Bud Rot",
      symptoms: "Brown patches on leaves, rotting at growing points",
      treatment: "Apply copper oxychloride spray and improve drainage",
      prevention: "Ensure proper drainage and remove affected parts"
    },
    {
      disease: "Banana Leaf Spot",
      symptoms: "Small brown spots with yellow margins on leaves",
      treatment: "Use copper-based fungicide spray",
      prevention: "Remove affected leaves and improve air circulation"
    },
    {
      disease: "Healthy Plant",
      symptoms: "No visible disease symptoms detected",
      treatment: "Continue current care practices",
      prevention: "Maintain regular monitoring and proper plant care"
    }
  ];
  
  // Select a random mock disease for demonstration
  const randomDisease = mockDiseases[Math.floor(Math.random() * mockDiseases.length)];
  
  return `Disease Analysis Result:
  
Identified Condition: ${randomDisease.disease}

Symptoms Observed: ${randomDisease.symptoms}

Recommended Treatment: ${randomDisease.treatment}

Prevention Tips: ${randomDisease.prevention}

Note: This analysis is AI-generated. For accurate diagnosis, consult with a local agricultural officer.`;
}

export function getPossibleDiseases(crop: string): string[] {
  const diseasesByCrop: { [key: string]: string[] } = {
    rice: [
      "Brown Spot",
      "Blast Disease", 
      "Bacterial Blight",
      "Sheath Blight",
      "Tungro Virus"
    ],
    coconut: [
      "Bud Rot",
      "Leaf Spot",
      "Red Palm Weevil",
      "Rhinoceros Beetle",
      "Coconut Mite"
    ],
    banana: [
      "Panama Disease",
      "Black Sigatoka",
      "Banana Bunchy Top",
      "Anthracnose",
      "Leaf Spot"
    ],
    pepper: [
      "Pepper Wilt",
      "Anthracnose",
      "Leaf Spot",
      "Root Rot",
      "Scale Insects"
    ],
    cardamom: [
      "Capsule Rot",
      "Rhizome Rot",
      "Mosaic Disease",
      "Thrips Damage",
      "Aphid Infestation"
    ]
  };
  
  return diseasesByCrop[crop.toLowerCase()] || [
    "Fungal Infection",
    "Bacterial Disease", 
    "Viral Disease",
    "Pest Damage",
    "Nutrient Deficiency"
  ];
}
