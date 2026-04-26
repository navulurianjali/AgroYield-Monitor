import React, { createContext, useContext, useState, ReactNode } from "react";
import { PredictionResponse } from "@workspace/api-client-react";

interface PredictionContextType {
  prediction: PredictionResponse | null;
  setPrediction: (data: PredictionResponse | null) => void;
}

const PredictionContext = createContext<PredictionContextType | undefined>(undefined);

export function PredictionProvider({ children }: { children: ReactNode }) {
  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);

  return (
    <PredictionContext.Provider value={{ prediction, setPrediction }}>
      {children}
    </PredictionContext.Provider>
  );
}

export function usePredictionContext() {
  const context = useContext(PredictionContext);
  if (context === undefined) {
    throw new Error("usePredictionContext must be used within a PredictionProvider");
  }
  return context;
}
