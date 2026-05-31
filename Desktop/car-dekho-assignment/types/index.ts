export interface Car {
  id: string;
  make: string;
  model: string;
  price: number;
  mileage: number; // kmpl (kilometers per liter)
  bodyType: "sedan" | "suv" | "hatchback" | "muv" | "coupe" | "wagon";
  fuelType: "petrol" | "diesel" | "hybrid" | "electric";
  transmission: "manual" | "automatic";
  safetyRating: number; // 1-5
  seatingCapacity: number;
  features: string[];
  pros: string[];
  cons: string[];
  cityMileage: number; // kmpl for city driving
  highwayMileage: number; // kmpl for highway driving
  wheelBase?: string;
  groundClearance?: number; // in mm
  bootSpace?: number; // in liters
  year?: number;
}

export interface UserPreferences {
  budget: {
    min: number;
    max: number;
  };
  driving: "city" | "highway" | "both";
  familySize: number;
  bodyType: string[];
  fuelType: string[];
  transmission: string[];
  mileageImportance: "low" | "medium" | "high";
  safetyImportance: "low" | "medium" | "high";
  mustHaveFeatures: string[];
  preferredBrands?: string[];
  customRequirements?: string;
}

export interface RecommendationResult {
  car: Car;
  score: number;
  reasons: string[];
  tradeoffs: string[];
  idealFor: string;
  strengths: string[];
  weaknesses: string[];
  bestUseCase: string;
  comparisonNote?: string;
}

export interface RecommendationResponse {
  recommendations: RecommendationResult[];
  summary: string;
  userPreferencesSummary: string;
}
