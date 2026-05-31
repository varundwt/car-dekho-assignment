"use client";

import React, { useState } from "react";
import { ArrowRight, Sparkles, ShieldCheck, Gauge, Car, Zap } from "lucide-react";
import { UserPreferences, RecommendationResponse } from "@/types";
import { Button } from "@/components/Button";
import { Input, Select } from "@/components/Input";
import { RecommendationCard } from "@/components/RecommendationCard";
import { summarizePreferences } from "@/lib/utils";

export default function Home() {
  const [step, setStep] = useState<"landing" | "preferences" | "results">(
    "landing"
  );
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] =
    useState<RecommendationResponse | null>(null);

  const [preferences, setPreferences] = useState<UserPreferences>({
    budget: { min: 500000, max: 2000000 },
    driving: "both",
    familySize: 4,
    bodyType: [],
    fuelType: ["petrol", "diesel"],
    transmission: ["manual", "automatic"],
    mileageImportance: "medium",
    safetyImportance: "medium",
    mustHaveFeatures: [],
  });

  const [userInput, setUserInput] = useState("");

  const handleStartJourney = () => {
    setStep("preferences");
  };

  const handleParseInput = async () => {
    if (!userInput.trim()) return;

    setLoading(true);
    try {
      const response = await fetch("/api/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: userInput }),
      });

      if (response.ok) {
        const parsed = await response.json();
        setPreferences((prev) => ({
          ...prev,
          ...parsed,
          budget: parsed.budget || prev.budget,
          bodyType: parsed.bodyType || prev.bodyType,
          fuelType: parsed.fuelType || prev.fuelType,
          transmission: parsed.transmission || prev.transmission,
        }));
      }
    } catch (error) {
      console.error("Error parsing input:", error);
    } finally {
      setLoading(false);
      setUserInput("");
    }
  };

  const handleGetRecommendations = async () => {
    if (preferences.bodyType.length === 0) {
      alert("Please select at least one body type");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preferences }),
      });

      if (response.ok) {
        const data = await response.json();
        setRecommendations(data);
        setStep("results");
      }
    } catch (error) {
      console.error("Error getting recommendations:", error);
      alert("Failed to get recommendations");
    } finally {
      setLoading(false);
    }
  };

  if (step === "landing") {
    return (
      <main className="min-h-screen overflow-hidden bg-slate-50 dark:bg-slate-950">
        <div className="relative isolate px-4 py-16 sm:py-24">
          <div className="absolute inset-x-0 top-0 -z-10 overflow-hidden">
            <div className="absolute left-[10%] top-0 h-[360px] w-[360px] rounded-full bg-indigo-500/15 blur-3xl dark:bg-sky-500/20" />
            <div className="absolute right-[10%] top-10 h-[280px] w-[280px] rounded-full bg-cyan-400/10 blur-3xl dark:bg-blue-500/10" />
          </div>

          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1.1fr_0.9fr] items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm shadow-slate-900/5 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200">
                <Sparkles className="h-4 w-4 text-indigo-500" />
                AI shortlist tailored for Indian buyers
              </div>

              <div className="space-y-6">
                <h1 className="text-5xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-6xl">
                  Your next car match, made effortless.
                </h1>
                <p className="max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
                  Stop guessing and start comparing. We blend your priorities with India’s top cars so you can shortlist with confidence.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
                <Button variant="primary" size="lg" onClick={handleStartJourney}>
                  Start your car journey
                </Button>
                <button
                  onClick={handleParseInput}
                  disabled={loading || !userInput.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-900 shadow-sm transition hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-500"
                >
                  <Zap className="h-4 w-4" />
                  {loading ? "Parsing your idea..." : "Describe your ideal car"}
                </button>
              </div>

              <div className="rounded-[2rem] border border-slate-200 bg-white/95 p-6 shadow-2xl shadow-slate-900/10 backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/80 dark:shadow-black/20">
                <div className="grid gap-4 sm:grid-cols-[1fr_auto] items-center">
                  <div>
                    <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">
                      Describe once, drive smart
                    </p>
                    <h2 className="mt-3 text-2xl font-semibold text-slate-950 dark:text-white">
                      Tell us what matters and we do the rest.
                    </h2>
                  </div>
                  <span className="inline-flex items-center rounded-full bg-indigo-500/10 px-4 py-2 text-sm font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200">
                    <Car className="mr-2 h-4 w-4" /> India-ready insights
                  </span>
                </div>
                <div className="mt-6 relative">
                  <Input
                    placeholder="e.g. ₹15L, SUV, family trips, top safety"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    className="pr-44"
                  />
                  <Button
                    variant="primary"
                    size="md"
                    className="absolute right-2 top-2.5"
                    onClick={handleParseInput}
                    disabled={loading || !userInput.trim()}
                  >
                    {loading ? "Parsing..." : "Parse"}
                  </Button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="panel rounded-3xl border border-slate-200 px-5 py-6 text-left dark:border-slate-700">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-slate-950 dark:text-white">Smarter choices</h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                    Filter by safety, budget, comfort and resale value at once.
                  </p>
                </div>
                <div className="panel rounded-3xl border border-slate-200 px-5 py-6 text-left dark:border-slate-700">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-600 dark:bg-cyan-500/15 dark:text-cyan-300">
                    <Gauge className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-slate-950 dark:text-white">Fast results</h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                    Get curated recommendations in seconds, not hours.
                  </p>
                </div>
                <div className="panel rounded-3xl border border-slate-200 px-5 py-6 text-left dark:border-slate-700">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-slate-950 dark:text-white">Trusted results</h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                    Recommendations built on real specs, safety ratings, and pricing.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-5 rounded-[2rem] border border-slate-200 bg-white/90 p-8 shadow-2xl shadow-slate-900/10 dark:border-slate-700 dark:bg-slate-900/90 dark:shadow-black/20">
              <div className="flex items-center gap-3 text-slate-950 dark:text-white">
                <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-300">
                  <ArrowRight className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Built for comfort</p>
                  <p className="mt-1 text-xl font-semibold">Premium discovery for every buyer.</p>
                </div>
              </div>
              <div className="grid gap-4">
                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800">
                  <p className="text-sm text-slate-500 dark:text-slate-400">Personalized guidance that feels premium, not generic.</p>
                </div>
                <div className="rounded-3xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
                  <p className="text-sm text-slate-500 dark:text-slate-400">A luxury-grade shortlist without the agency price tag.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (step === "preferences") {
    return (
      <main className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 px-4">
        <div className="max-w-5xl mx-auto space-y-8">
          {/* Header */}
          <div className="text-center space-y-3">
            <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm dark:bg-slate-900 dark:text-slate-200">
              <Gauge className="h-4 w-4 text-cyan-500" />
              Fine-tune your shortlist
            </div>
            <h1 className="text-4xl font-semibold tracking-tight text-slate-950 dark:text-white">
              Tell us what matters most.
            </h1>
            <p className="text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
              Share your priorities so we can narrow the search to cars that fit your budget, lifestyle, and safety needs.
            </p>
          </div>

          {/* Main Preference Form */}
          <div className="panel rounded-[2rem] p-8 space-y-8 border border-slate-200 dark:border-slate-700 ring-1 ring-white/70 dark:ring-white/10 shadow-2xl shadow-slate-900/5 dark:shadow-black/10">
            {/* Budget Section */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-slate-950 dark:text-white">Budget</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  type="number"
                  label="Minimum Budget (₹)"
                  value={preferences.budget.min}
                  onChange={(e) =>
                    setPreferences({
                      ...preferences,
                      budget: {
                        ...preferences.budget,
                        min: parseInt(e.target.value) || 0,
                      },
                    })
                  }
                  step="100000"
                />
                <Input
                  type="number"
                  label="Maximum Budget (₹)"
                  value={preferences.budget.max}
                  onChange={(e) =>
                    setPreferences({
                      ...preferences,
                      budget: {
                        ...preferences.budget,
                        max: parseInt(e.target.value) || 0,
                      },
                    })
                  }
                  step="100000"
                />
              </div>
            </div>

            {/* Body Type Section */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-slate-950 dark:text-white">Body Type</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {[
                  { value: "sedan", label: "Sedan" },
                  { value: "suv", label: "SUV" },
                  { value: "hatchback", label: "Hatchback" },
                  { value: "muv", label: "MUV" },
                  { value: "coupe", label: "Coupe" },
                ].map((type) => (
                  <button
                    key={type.value}
                    onClick={() => {
                      setPreferences((prev) => ({
                        ...prev,
                        bodyType: prev.bodyType.includes(type.value)
                          ? prev.bodyType.filter((t) => t !== type.value)
                          : [...prev.bodyType, type.value],
                      }));
                    }}
                    className={`p-3 rounded-lg border-2 font-medium transition-colors ${
                          preferences.bodyType.includes(type.value)
                        ? "border-blue-600 bg-blue-50 text-blue-900 dark:bg-indigo-900/30 dark:text-white"
                        : "border-slate-300 bg-white/90 text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-transparent dark:text-slate-300 hover:dark:border-slate-600"
                    }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Driving Pattern */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-slate-950 dark:text-white">Primary Driving</h2>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: "city", label: "City" },
                  { value: "highway", label: "Highway" },
                  { value: "both", label: "Both" },
                ].map((type) => (
                  <button
                    key={type.value}
                    onClick={() =>
                      setPreferences({ ...preferences, driving: type.value as any })
                    }
                    className={`p-3 rounded-lg border-2 font-medium transition-colors ${
                      preferences.driving === type.value
                        ? "border-blue-600 bg-blue-50 text-blue-900 dark:bg-indigo-900/30 dark:text-white"
                        : "border-slate-300 bg-white/90 text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-transparent dark:text-slate-300 hover:dark:border-slate-600"
                    }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Family Size */}
            <div className="space-y-4">
              <label className="text-xl font-semibold text-slate-950 dark:text-white block">
                How many people in your family?
              </label>
              <Input
                type="number"
                min="1"
                max="10"
                value={preferences.familySize}
                onChange={(e) =>
                  setPreferences({
                    ...preferences,
                    familySize: parseInt(e.target.value) || 4,
                  })
                }
              />
            </div>

            {/* Fuel Type */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-slate-950 dark:text-white">Fuel Type</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { value: "petrol", label: "Petrol" },
                  { value: "diesel", label: "Diesel" },
                  { value: "hybrid", label: "Hybrid" },
                  { value: "electric", label: "Electric" },
                ].map((fuel) => (
                  <button
                    key={fuel.value}
                    onClick={() => {
                      setPreferences((prev) => ({
                        ...prev,
                        fuelType: prev.fuelType.includes(fuel.value)
                          ? prev.fuelType.filter((f) => f !== fuel.value)
                          : [...prev.fuelType, fuel.value],
                      }));
                    }}
                    className={`p-3 rounded-lg border-2 font-medium transition-colors ${
                      preferences.fuelType.includes(fuel.value)
                        ? "border-blue-600 bg-blue-50 text-blue-900 dark:bg-indigo-900/30 dark:text-white"
                        : "border-slate-300 bg-white/90 text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-transparent dark:text-slate-300 hover:dark:border-slate-600"
                    }`}
                  >
                    {fuel.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Transmission */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-slate-950 dark:text-white">Transmission</h2>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: "manual", label: "Manual" },
                  { value: "automatic", label: "Automatic" },
                ].map((trans) => (
                  <button
                    key={trans.value}
                    onClick={() => {
                      setPreferences((prev) => ({
                        ...prev,
                        transmission: prev.transmission.includes(trans.value)
                          ? prev.transmission.filter((t) => t !== trans.value)
                          : [...prev.transmission, trans.value],
                      }));
                    }}
                    className={`p-3 rounded-lg border-2 font-medium transition-colors ${
                      preferences.transmission.includes(trans.value)
                        ? "border-blue-600 bg-blue-50 text-blue-900 dark:bg-indigo-900/30 dark:text-white"
                        : "border-slate-300 bg-white/90 text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-transparent dark:text-slate-300 hover:dark:border-slate-600"
                    }`}
                  >
                    {trans.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Importance Sliders */}
            <div className="space-y-6 pt-4 border-t border-gray-200">
              <div className="space-y-3">
                <h3 className="font-semibold text-slate-950 dark:text-white">Mileage Importance</h3>
                <div className="flex gap-3">
                  {[
                    { value: "low", label: "Low" },
                    { value: "medium", label: "Medium" },
                    { value: "high", label: "High" },
                  ].map((importance) => (
                    <button
                      key={importance.value}
                      onClick={() =>
                        setPreferences({
                          ...preferences,
                          mileageImportance: importance.value as any,
                        })
                      }
                      className={`flex-1 p-2 rounded-lg border-2 transition-colors ${
                        preferences.mileageImportance === importance.value
                          ? "border-blue-600 bg-blue-50 text-blue-900 dark:bg-indigo-900/30 dark:text-white"
                          : "border-slate-300 bg-white/90 text-slate-700 dark:border-slate-700 dark:bg-transparent dark:text-slate-300"
                      }`}
                    >
                      {importance.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold text-slate-950 dark:text-white">Safety Importance</h3>
                <div className="flex gap-3">
                  {[
                    { value: "low", label: "Low" },
                    { value: "medium", label: "Medium" },
                    { value: "high", label: "High" },
                  ].map((importance) => (
                    <button
                      key={importance.value}
                      onClick={() =>
                        setPreferences({
                          ...preferences,
                          safetyImportance: importance.value as any,
                        })
                      }
                      className={`flex-1 p-2 rounded-lg border-2 transition-colors ${
                        preferences.safetyImportance === importance.value
                          ? "border-blue-600 bg-blue-50 text-blue-900 dark:bg-indigo-900/30 dark:text-white"
                          : "border-slate-300 bg-white/90 text-slate-700 dark:border-slate-700 dark:bg-transparent dark:text-slate-300"
                      }`}
                    >
                      {importance.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Summary */}
            <div className="rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-800 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
              <p className="text-sm font-medium">
                {summarizePreferences(preferences)}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 justify-center">
            <Button
              variant="outline"
              size="lg"
              onClick={() => setStep("landing")}
              disabled={loading}
            >
              ← Back
            </Button>
            <Button
              variant="primary"
              size="lg"
              onClick={handleGetRecommendations}
              disabled={loading || preferences.bodyType.length === 0}
            >
              {loading ? "Finding matches..." : "Get Recommendations →"}
            </Button>
          </div>
        </div>
      </main>
    );
  }

  if (step === "results" && recommendations) {
    return (
      <main className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 px-4">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Header */}
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm dark:bg-slate-900 dark:text-slate-200">
              <Sparkles className="h-4 w-4 text-cyan-500" />
              Top picks, matched to your needs
            </div>
            <h1 className="text-4xl font-semibold tracking-tight text-slate-950 dark:text-white">
              Your Perfect Car Matches
            </h1>
            <p className="text-slate-600 dark:text-slate-400 text-lg">
              {recommendations.userPreferencesSummary}
            </p>
          </div>

          {/* Results Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {recommendations.recommendations.map((rec, idx) => (
              <RecommendationCard
                key={rec.car.id}
                recommendation={rec}
                rank={idx + 1}
                onSelect={(carId) => {
                  // Handle selection - could open detail view
                  console.log("Selected car:", carId);
                }}
              />
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 justify-center pt-8">
            <Button
              variant="outline"
              size="lg"
              onClick={() => setStep("preferences")}
            >
              ← Refine Preferences
            </Button>
            <Button
              variant="primary"
              size="lg"
              onClick={() => setStep("landing")}
            >
              Start Over
            </Button>
          </div>
        </div>
      </main>
    );
  }

  return null;
}
