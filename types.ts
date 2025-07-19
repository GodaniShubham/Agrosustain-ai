
export interface Diagnosis {
  diseaseName: string;
  confidenceScore: number;
  description: string;
  possibleCauses: string[];
  organicTreatments: string[];
  chemicalTreatments: string[];
}

export interface SchemeSource {
  uri: string;
  title: string;
}

export interface GovernmentScheme {
  schemeName: string;
  summary: string;
  sources: SchemeSource[];
}

export interface MarketPriceResult {
  summary: string;
  sources: SchemeSource[];
}
