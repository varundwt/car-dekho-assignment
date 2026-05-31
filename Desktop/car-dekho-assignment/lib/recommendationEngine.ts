import { Car, UserPreferences, RecommendationResult } from "../types";

export class RecommendationEngine {
  private cars: Car[];

  constructor(cars: Car[]) {
    this.cars = cars;
  }

  /**
   * Main recommendation function
   * Filters and ranks cars based on user preferences with weighted scoring
   */
  recommend(preferences: UserPreferences, topN: number = 5): RecommendationResult[] {
    const scoredCars = this.cars
      .map((car) => ({
        car,
        score: this.calculateScore(car, preferences),
      }))
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, topN);

    return scoredCars.map((item) =>
      this.buildRecommendation(item.car, preferences, item.score)
    );
  }

  /**
   * Calculate weighted score for a car based on user preferences
   * Score out of 100
   */
  private calculateScore(car: Car, preferences: UserPreferences): number {
    let score = 0;
    const weights = {
      budget: 25,
      bodyType: 20,
      fuelType: 15,
      transmission: 10,
      mileage: 15,
      safety: 10,
      seatingCapacity: 5,
    };

    // Budget scoring (0-100 scale)
    const budgetScore = this.scoreBudget(car.price, preferences.budget);
    score += (budgetScore / 100) * weights.budget;

    // Body type matching (0-100 scale)
    const bodyTypeScore = preferences.bodyType.includes(car.bodyType) ? 100 : 0;
    score += (bodyTypeScore / 100) * weights.bodyType;

    // Fuel type preference (0-100 scale)
    const fuelTypeScore = preferences.fuelType.includes(car.fuelType) ? 100 : 30;
    score += (fuelTypeScore / 100) * weights.fuelType;

    // Transmission preference (0-100 scale)
    const transmissionScore = preferences.transmission.includes(car.transmission)
      ? 100
      : 50;
    score += (transmissionScore / 100) * weights.transmission;

    // Mileage scoring based on driving type and importance
    const mileageScore = this.scoreMileage(car, preferences);
    score += (mileageScore / 100) * weights.mileage;

    // Safety scoring based on importance
    const safetyScore = this.scoreSafety(car.safetyRating, preferences.safetyImportance);
    score += (safetyScore / 100) * weights.safety;

    // Seating capacity check
    const seatingScore = car.seatingCapacity >= preferences.familySize ? 100 : 40;
    score += (seatingScore / 100) * weights.seatingCapacity;

    return score;
  }

  /**
   * Score budget fit: perfect fit gets 100, gradually decreases
   */
  private scoreBudget(carPrice: number, budget: { min: number; max: number }): number {
    if (carPrice >= budget.min && carPrice <= budget.max) {
      // Perfect fit
      return 100;
    } else if (carPrice < budget.min) {
      // Below budget (still good, but might be too basic)
      const discount = (budget.min - carPrice) / budget.min;
      return Math.max(70, 100 - discount * 30);
    } else {
      // Above budget (penalize heavily)
      const excess = (carPrice - budget.max) / budget.max;
      return Math.max(0, 100 - excess * 100);
    }
  }

  /**
   * Score mileage based on driving pattern and importance
   */
  private scoreMileage(car: Car, preferences: UserPreferences): number {
    let mileage = 0;

    if (preferences.driving === "city") {
      mileage = car.cityMileage;
    } else if (preferences.driving === "highway") {
      mileage = car.highwayMileage;
    } else {
      // Both: average of city and highway
      mileage = (car.cityMileage + car.highwayMileage) / 2;
    }

    // Base score from mileage (normalize to 100)
    const mileageScore = Math.min(100, (mileage / 25) * 100);

    // Apply importance multiplier
    if (preferences.mileageImportance === "high") {
      return mileageScore;
    } else if (preferences.mileageImportance === "medium") {
      return Math.max(50, mileageScore);
    } else {
      // Low importance: minimum score 30
      return Math.max(30, mileageScore * 0.7);
    }
  }

  /**
   * Score safety rating based on importance
   */
  private scoreSafety(
    safetyRating: number,
    importance: "low" | "medium" | "high"
  ): number {
    const baseScore = (safetyRating / 5) * 100;

    if (importance === "high") {
      // High importance: penalize low ratings heavily
      return safetyRating < 3.5 ? Math.max(0, baseScore - 30) : baseScore;
    } else if (importance === "medium") {
      return baseScore * 0.8 + 20;
    } else {
      // Low importance: rating doesn't matter much
      return 60;
    }
  }

  /**
   * Build a detailed recommendation with explanation
   */
  private buildRecommendation(
    car: Car,
    preferences: UserPreferences,
    score: number
  ): RecommendationResult {
    const reasons = this.generateReasons(car, preferences);
    const strengths = this.generateStrengths(car);
    const weaknesses = this.generateWeaknesses(car, preferences);
    const { idealFor, bestUseCase } = this.generateProfile(car, preferences);
    const tradeoffs = this.generateTradeoffs(car, preferences);

    return {
      car,
      score: Math.round(score),
      reasons,
      tradeoffs,
      idealFor,
      strengths,
      weaknesses,
      bestUseCase,
    };
  }

  /**
   * Generate key reasons why this car matches the user's needs
   */
  private generateReasons(car: Car, preferences: UserPreferences): string[] {
    const reasons: string[] = [];

    // Budget reason
    if (car.price >= preferences.budget.min && car.price <= preferences.budget.max) {
      reasons.push(`Fits perfectly within your ₹${preferences.budget.min / 100000}–${preferences.budget.max / 100000}L budget`);
    } else if (car.price < preferences.budget.min) {
      const savings = ((preferences.budget.max - car.price) / preferences.budget.max * 100).toFixed(0);
      reasons.push(`Saves ₹${(preferences.budget.max - car.price) / 100000}L compared to max budget (~${savings}% cheaper)`);
    }

    // Body type reason
    if (preferences.bodyType.includes(car.bodyType)) {
      reasons.push(`${car.bodyType.charAt(0).toUpperCase() + car.bodyType.slice(1)} body type matches your preference`);
    }

    // Driving pattern reason
    if (preferences.driving === "city" && car.cityMileage > 15) {
      reasons.push(`Excellent city mileage (${car.cityMileage} kmpl) for daily commuting`);
    } else if (preferences.driving === "highway" && car.highwayMileage > 18) {
      reasons.push(`Great highway mileage (${car.highwayMileage} kmpl) for long drives`);
    }

    // Safety reason
    if (preferences.safetyImportance === "high" && car.safetyRating >= 4) {
      reasons.push(`Strong safety rating (${car.safetyRating}/5) with multiple airbags`);
    }

    // Seating reason
    if (car.seatingCapacity > preferences.familySize) {
      reasons.push(`Comfortable seating for your family of ${preferences.familySize} with extra space`);
    } else if (car.seatingCapacity === preferences.familySize) {
      reasons.push(`Perfect seating capacity for your family of ${preferences.familySize}`);
    }

    // Feature reason
    if (preferences.mustHaveFeatures.length > 0) {
      const hasFeatures = preferences.mustHaveFeatures.filter((feature) =>
        car.features.some((f) => f.toLowerCase().includes(feature.toLowerCase()))
      );
      if (hasFeatures.length > 0) {
        reasons.push(`Includes your must-have features: ${hasFeatures.join(", ")}`);
      }
    }

    return reasons.slice(0, 4); // Return top 4 reasons
  }

  /**
   * Generate list of car strengths
   */
  private generateStrengths(car: Car): string[] {
    const strengths: string[] = [];

    // Price strength
    if (car.price < 800000) {
      strengths.push("Excellent value for money");
    }

    // Mileage strength
    if (car.cityMileage > 18) {
      strengths.push("Outstanding fuel efficiency");
    }

    // Safety strength
    if (car.safetyRating >= 4.5) {
      strengths.push("Best-in-class safety features");
    } else if (car.safetyRating >= 4) {
      strengths.push("Strong safety rating");
    }

    // Features strength
    if (car.features.length > 8) {
      strengths.push("Loaded with modern features");
    }

    // Transmission strength
    if (car.transmission === "automatic") {
      strengths.push("Smooth automatic transmission");
    }

    // Reliability (based on brand)
    const reliableBrands = [
      "Toyota",
      "Honda",
      "Maruti",
      "Tata",
      "Mahindra",
    ];
    if (reliableBrands.includes(car.make)) {
      strengths.push("Proven brand reliability");
    }

    // Seating strength
    if (car.seatingCapacity >= 7) {
      strengths.push("Spacious 7-seater layout");
    }

    return strengths.slice(0, 4);
  }

  /**
   * Generate list of car weaknesses
   */
  private generateWeaknesses(car: Car, preferences: UserPreferences): string[] {
    const weaknesses: string[] = [];

    // Price weakness
    if (car.price > 3000000) {
      weaknesses.push("Premium pricing - significant budget commitment");
    }

    // Mileage weakness
    if (car.cityMileage < 12) {
      weaknesses.push("Poor fuel efficiency in city driving");
    }

    // Safety weakness
    if (car.safetyRating < 3) {
      weaknesses.push("Limited safety features");
    }

    // Comfort weakness
    if (
      car.bodyType === "sedan" &&
      car.price < 1000000 &&
      car.safetyRating < 3.5
    ) {
      weaknesses.push("Basic comfort and features");
    }

    // Seating weakness
    if (
      preferences.familySize > 4 &&
      car.seatingCapacity < preferences.familySize
    ) {
      weaknesses.push(
        `Limited seating for family size - fits only ${car.seatingCapacity}`
      );
    }

    // Brand perception
    if (!["Toyota", "Honda", "Maruti", "Hyundai", "Mahindra", "Tata", "Kia"].includes(car.make)) {
      weaknesses.push("Niche brand with limited service network");
    }

    return weaknesses.slice(0, 3);
  }

  /**
   * Generate ideal buyer profile and best use case
   */
  private generateProfile(
    car: Car,
    preferences: UserPreferences
  ): { idealFor: string; bestUseCase: string } {
    let idealFor = "";
    let bestUseCase = "";

    if (car.price < 700000) {
      idealFor = "Budget-conscious first-time buyers";
      if (car.cityMileage > 18) {
        bestUseCase = "Daily city commuting with minimal fuel costs";
      } else {
        bestUseCase = "Basic transportation for daily use";
      }
    } else if (car.price < 1200000) {
      idealFor = "Young professionals and small families";
      if (car.bodyType === "suv") {
        bestUseCase = "Weekend getaways and city driving";
      } else {
        bestUseCase = "Reliable daily commuting";
      }
    } else if (car.price < 2000000) {
      idealFor = "Growing families and business owners";
      if (car.seatingCapacity >= 7) {
        bestUseCase = "Family vacations with all members";
      } else {
        bestUseCase = "Premium comfort for regular use";
      }
    } else {
      idealFor = "Premium buyers seeking luxury and features";
      bestUseCase = "Status symbol with latest technology";
    }

    return { idealFor, bestUseCase };
  }

  /**
   * Generate tradeoffs users should be aware of
   */
  private generateTradeoffs(
    car: Car,
    preferences: UserPreferences
  ): string[] {
    const tradeoffs: string[] = [];

    // Price vs features tradeoff
    if (car.price < preferences.budget.max * 0.5) {
      tradeoffs.push("Lower price means fewer modern features and comfort amenities");
    }

    // Mileage vs power tradeoff
    if (car.mileage < 12 && car.fuelType === "diesel") {
      tradeoffs.push("Powerful diesel engine comes at cost of higher fuel consumption");
    }

    // Manual vs automatic tradeoff
    if (car.transmission === "manual") {
      tradeoffs.push("Manual transmission requires more driver engagement in traffic");
    }

    // Body type tradeoff
    if (car.bodyType === "suv") {
      tradeoffs.push("SUV offers higher ground clearance but may be harder to park");
    } else if (car.bodyType === "sedan") {
      tradeoffs.push("Sedan prioritizes comfort and efficiency over ground clearance");
    }

    // Seating tradeoff
    if (car.seatingCapacity === 5 && preferences.familySize > 4) {
      tradeoffs.push("5-seater layout means no room for regular passengers beyond family");
    }

    // Brand tradeoff
    if (!["Toyota", "Honda", "Maruti"].includes(car.make)) {
      tradeoffs.push("Lesser-known brand may have limited resale value and service availability");
    }

    return tradeoffs.slice(0, 3);
  }

  /**
   * Generate comparison note when comparing two cars
   */
  generateComparisonNote(car1: Car, car2: Car): string {
    const priceDiff = Math.abs(car1.price - car2.price);
    const mileageDiff = Math.abs(car1.mileage - car2.mileage);

    if (car1.price < car2.price) {
      const savings = (priceDiff / car2.price) * 100;
      return `${car1.make} ${car1.model} is ${savings.toFixed(0)}% cheaper while maintaining similar features`;
    } else if (mileageDiff > 5) {
      const better = car1.mileage > car2.mileage ? car1.make : car2.make;
      return `${better} offers significantly better fuel efficiency`;
    }

    return "Both cars offer distinct value propositions - choice depends on priority";
  }
}
