import { NextRequest, NextResponse } from "next/server";
import { RecommendationEngine } from "@/lib/recommendationEngine";
import { carDataset } from "@/data/cars";
import { UserPreferences, RecommendationResponse } from "@/types";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const preferences: UserPreferences = body.preferences;

    // Validate preferences
    if (!preferences || !preferences.budget) {
      return NextResponse.json(
        { error: "Invalid preferences provided" },
        { status: 400 }
      );
    }

    // Initialize recommendation engine
    const engine = new RecommendationEngine(carDataset);

    // Get top 5 recommendations
    const recommendations = engine.recommend(preferences, 5);

    // Build response
    const response: RecommendationResponse = {
      recommendations,
      summary: `Found ${recommendations.length} great matches for your needs. The top recommendation scores ${recommendations[0]?.score || 0} out of 100 for your requirements.`,
      userPreferencesSummary: `Looking for a ${preferences.bodyType.join("/")} with budget ₹${preferences.budget.min / 100000}L-${preferences.budget.max / 100000}L for ${preferences.familySize} people, ${preferences.driving} driving.`,
    };

    return NextResponse.json(response, {
      status: 200,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    console.error("Recommendation API error:", error);
    return NextResponse.json(
      { error: "Failed to generate recommendations" },
      { status: 500 }
    );
  }
}
