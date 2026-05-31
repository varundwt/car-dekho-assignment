"use client";

import React from "react";
import { RecommendationResult } from "@/types";
import { formatPrice, formatMileage, getSafetyLabel } from "@/lib/utils";
import { Card, CardBody, CardHeader, CardFooter } from "./Card";
import { Button } from "./Button";

interface RecommendationCardProps {
  recommendation: RecommendationResult;
  rank: number;
  onSelect?: (carId: string) => void;
}

export function RecommendationCard({
  recommendation,
  rank,
  onSelect,
}: RecommendationCardProps) {
  const { car, score, reasons, strengths, idealFor } = recommendation;

  return (
    <Card hover className="overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-transparent dark:to-transparent">
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-blue-600 text-white text-sm font-bold">
                #{rank}
              </span>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                {car.make} {car.model}
              </h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300">{car.year || "Latest"} model</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-blue-600">{score}%</div>
            <p className="text-xs text-gray-600 dark:text-gray-300">Match Score</p>
          </div>
        </div>
      </CardHeader>

      <CardBody className="space-y-4">
        {/* Key Specs */}
        <div className="grid grid-cols-2 gap-3 pb-4 border-b border-gray-200 dark:border-gray-800">
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase">Price</p>
            <p className="text-lg font-bold text-gray-900 dark:text-white">{formatPrice(car.price)}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase">Mileage</p>
            <p className="text-lg font-bold text-gray-900 dark:text-white">
              {formatMileage(car.mileage)}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase">Body Type</p>
            <p className="text-sm font-semibold text-gray-900 dark:text-white capitalize">{car.bodyType}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase">Safety</p>
            <p className="text-sm font-semibold text-gray-900 dark:text-white">
              {car.safetyRating}/5 - {getSafetyLabel(car.safetyRating)}
            </p>
          </div>
        </div>

        {/* Why This Car */}
        <div>
          <h4 className="font-semibold text-gray-900 dark:text-white mb-2 text-sm">Why This Car?</h4>
          <ul className="space-y-1.5">
            {reasons.slice(0, 3).map((reason, idx) => (
              <li key={idx} className="text-sm text-gray-700 dark:text-gray-300 flex items-start gap-2">
                <span className="text-blue-600 mt-1">✓</span>
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Strengths */}
        <div>
          <h4 className="font-semibold text-gray-900 dark:text-white mb-2 text-sm">Key Strengths</h4>
          <div className="flex flex-wrap gap-2">
            {strengths.slice(0, 3).map((strength, idx) => (
              <span
                key={idx}
                className="inline-block bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-200 text-xs px-2.5 py-1 rounded-full"
              >
                {strength}
              </span>
            ))}
          </div>
        </div>

        {/* Ideal For */}
        <div className="bg-blue-50 dark:bg-transparent rounded-lg p-3">
          <p className="text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase mb-1">Ideal For</p>
          <p className="text-sm text-gray-800 dark:text-gray-100">{idealFor}</p>
        </div>

        {/* Quick Specs */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-200">
          <div className="text-center">
            <p className="text-xs text-gray-600">Seating</p>
            <p className="font-semibold text-gray-900">{car.seatingCapacity}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-600">Fuel</p>
            <p className="font-semibold text-gray-900 capitalize">{car.fuelType}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-600">Trans</p>
            <p className="font-semibold text-gray-900 capitalize">
              {car.transmission === "automatic" ? "Auto" : "Manual"}
            </p>
          </div>
        </div>
      </CardBody>

      <CardFooter className="flex gap-2">
        <Button
          variant="primary"
          size="md"
          className="flex-1"
          onClick={() => onSelect?.(car.id)}
        >
          Learn More
        </Button>
        <Button variant="outline" size="md" className="flex-1">
          Compare
        </Button>
      </CardFooter>
    </Card>
  );
}
