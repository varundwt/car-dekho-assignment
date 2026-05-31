import { UserPreferences } from "../types";

/**
 * Parse natural language input to extract structured preferences
 * This is a fallback function when OpenAI is not available
 */
export function parseUserInputFallback(input: string): Partial<UserPreferences> {
  const preferences: Partial<UserPreferences> = {
    budget: { min: 500000, max: 3000000 }, // Default budget
    driving: "both",
    familySize: 4,
    bodyType: [],
    fuelType: [],
    transmission: [],
    mustHaveFeatures: [],
    mileageImportance: "medium",
    safetyImportance: "medium",
  };

  const lowerInput = input.toLowerCase();

  // Budget extraction
  const budgetMatch = input.match(/(\d{1,2})\s*(?:lakh|lac|l|-)\s*(\d{1,2})\s*(?:lakh|lac|l)?/i);
  if (budgetMatch) {
    preferences.budget = {
      min: parseInt(budgetMatch[1]) * 100000,
      max: parseInt(budgetMatch[2]) * 100000,
    };
  } else if (input.match(/under\s*(\d{1,2})\s*(?:lakh|lac|l)/i)) {
    const amount = parseInt(input.match(/\d{1,2}/)![0]) * 100000;
    preferences.budget = { min: 300000, max: amount };
  }

  // Body type extraction
  const bodyTypes = ["sedan", "suv", "hatchback", "muv", "coupe"];
  bodyTypes.forEach((type) => {
    if (lowerInput.includes(type)) {
      preferences.bodyType!.push(type);
    }
  });

  // Common SUV keywords
  if (
    lowerInput.includes("rav4") ||
    lowerInput.includes("creta") ||
    lowerInput.includes("xuv") ||
    lowerInput.includes("scorpio") ||
    lowerInput.includes("hector") ||
    lowerInput.includes("nexon")
  ) {
    if (!preferences.bodyType!.includes("suv")) {
      preferences.bodyType!.push("suv");
    }
  }

  // Fuel type extraction
  if (lowerInput.includes("petrol")) {
    preferences.fuelType!.push("petrol");
  }
  if (lowerInput.includes("diesel")) {
    preferences.fuelType!.push("diesel");
  }
  if (lowerInput.includes("hybrid")) {
    preferences.fuelType!.push("hybrid");
  }
  if (lowerInput.includes("electric") || lowerInput.includes("ev")) {
    preferences.fuelType!.push("electric");
  }

  // Default to all if no specific fuel type mentioned
  if (preferences.fuelType!.length === 0) {
    preferences.fuelType! = ["petrol", "diesel"];
  }

  // Transmission extraction
  if (lowerInput.includes("automatic") || lowerInput.includes("auto")) {
    preferences.transmission!.push("automatic");
  }
  if (lowerInput.includes("manual")) {
    preferences.transmission!.push("manual");
  }

  // Default to both if not specified
  if (preferences.transmission!.length === 0) {
    preferences.transmission! = ["manual", "automatic"];
  }

  // Driving pattern extraction
  if (lowerInput.includes("city") || lowerInput.includes("commuting")) {
    preferences.driving = "city";
  } else if (lowerInput.includes("highway") || lowerInput.includes("long drive")) {
    preferences.driving = "highway";
  }

  // Family size extraction
  const sizeMatch = input.match(/(\d)\s*(?:people|persons|members|seats|family)/i);
  if (sizeMatch) {
    preferences.familySize = parseInt(sizeMatch[1]);
  }

  // Feature extraction
  if (lowerInput.includes("sunroof")) {
    preferences.mustHaveFeatures!.push("sunroof");
  }
  if (lowerInput.includes("touchscreen") || lowerInput.includes("infotainment")) {
    preferences.mustHaveFeatures!.push("touchscreen");
  }
  if (lowerInput.includes("camera")) {
    preferences.mustHaveFeatures!.push("camera");
  }
  if (lowerInput.includes("cruise control")) {
    preferences.mustHaveFeatures!.push("cruise control");
  }

  // Importance extraction
  if (lowerInput.includes("mileage") && lowerInput.includes("important")) {
    preferences.mileageImportance = "high";
  }
  if (lowerInput.includes("safety") && lowerInput.includes("important")) {
    preferences.safetyImportance = "high";
  }

  return preferences;
}

/**
 * Generate explanation text using OpenAI if available, with fallback
 */
export async function generateExplanation(
  text: string,
  context: string
): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    // Return fallback explanation
    return generateExplanationFallback(text, context);
  }

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content:
              "You are a helpful car recommendation expert. Provide concise, clear explanations about cars and recommendations. Keep responses under 100 words.",
          },
          {
            role: "user",
            content: `${context}: ${text}`,
          },
        ],
        temperature: 0.7,
        max_tokens: 150,
      }),
    });

    if (!response.ok) {
      console.error("OpenAI API error:", response.statusText);
      return generateExplanationFallback(text, context);
    }

    const data = await response.json();
    return data.choices[0].message.content || generateExplanationFallback(text, context);
  } catch (error) {
    console.error("Error calling OpenAI API:", error);
    return generateExplanationFallback(text, context);
  }
}

/**
 * Fallback explanation generator (deterministic)
 */
function generateExplanationFallback(text: string, context: string): string {
  const explanations: { [key: string]: string } = {
    "Why is this a good recommendation?":
      "This car balances your budget, preferences, and performance requirements optimally. It offers the best combination of features, fuel efficiency, and reliability within your constraints.",
    "How does this compare to other options?":
      "Compared to alternatives, this model provides superior value. It outperforms in key areas that matter most to you while maintaining competitive pricing and running costs.",
    "What should I know about this car?":
      "This is a well-established model with proven reliability. It offers practical features for daily use and has good resale value. Regular maintenance will keep it running smoothly.",
    "Is this safe?":
      "Yes, this model includes multiple airbags, ABS, and modern safety features. It has a solid safety rating and performs well in crash tests, making it a reliable choice for family use.",
    default:
      "This vehicle is a smart choice based on your preferences. Consider test driving it to experience the comfort and performance firsthand.",
  };

  return explanations[text] || explanations.default;
}

/**
 * Format currency for Indian market (in Rupees)
 */
export function formatPrice(price: number): string {
  if (price >= 10000000) {
    return `₹${(price / 10000000).toFixed(1)} Cr`;
  } else if (price >= 100000) {
    return `₹${(price / 100000).toFixed(1)}L`;
  }
  return `₹${price.toLocaleString("en-IN")}`;
}

/**
 * Format mileage value
 */
export function formatMileage(mileage: number): string {
  return `${mileage} kmpl`;
}

/**
 * Get user-friendly body type label
 */
export function getBodyTypeLabel(bodyType: string): string {
  const labels: { [key: string]: string } = {
    sedan: "Sedan",
    suv: "SUV",
    hatchback: "Hatchback",
    muv: "MUV",
    coupe: "Coupe",
    wagon: "Station Wagon",
  };
  return labels[bodyType] || bodyType;
}

/**
 * Get safety rating label
 */
export function getSafetyLabel(rating: number): string {
  if (rating >= 4.5) return "Excellent";
  if (rating >= 4) return "Very Good";
  if (rating >= 3.5) return "Good";
  if (rating >= 3) return "Satisfactory";
  return "Basic";
}

/**
 * Combine user preferences into a readable summary
 */
export function summarizePreferences(preferences: UserPreferences): string {
  const parts: string[] = [];

  const minL = preferences.budget.min / 100000;
  const maxL = preferences.budget.max / 100000;
  parts.push(`Budget: ₹${minL}L - ₹${maxL}L`);

  if (preferences.bodyType.length > 0) {
    parts.push(`Body Type: ${preferences.bodyType.join(", ")}`);
  }

  const familyText = preferences.familySize === 5 ? "5 seaters" : `${preferences.familySize} people`;
  parts.push(`For: ${familyText}`);

  if (preferences.driving !== "both") {
    parts.push(`Primary Use: ${preferences.driving} driving`);
  }

  return parts.join(" • ");
}
