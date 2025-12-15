// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export interface Einkaufsgruppe {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    gruppenname?: string;
    beschreibung?: string;
    organisator_vorname?: string;
    datum?: string; // Format: YYYY-MM-DD oder ISO String
    organisator_nachname?: string;
  };
}

export interface Produkte {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    produktname?: string;
    menge?: number;
    einheit?: 'stueck' | 'kg' | 'g' | 'l' | 'ml' | 'packung';
    notiz?: string;
  };
}

export interface Produkt {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    einkaufsgruppe?: string; // applookup -> URL zu 'Einkaufsgruppe' Record
    produktname?: string;
    menge?: number;
    einheit?: 'stueck' | 'kg' | 'g' | 'l' | 'ml' | 'packung';
    notiz?: string;
  };
}

export interface Preiseintrag {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    preis?: number;
    bemerkung?: string;
    produktname?: string;
  };
}

export interface Preise {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    produkt?: string; // applookup -> URL zu 'Produkte' Record
    anbieter?: string;
    preis?: number;
    bemerkung?: string;
  };
}

export const APP_IDS = {
  EINKAUFSGRUPPE: '68b018529eaac120e9fe58e9',
  PRODUKTE: '68b018f79fc79c98846d08ed',
  PRODUKT: '68b0185544cf788584b0d063',
  PREISEINTRAG: '68b01856500907a02beb9169',
  PREISE: '68b018f9a4dbee45e5211894',
} as const;

// Helper Types for creating new records
export type CreateEinkaufsgruppe = Einkaufsgruppe['fields'];
export type CreateProdukte = Produkte['fields'];
export type CreateProdukt = Produkt['fields'];
export type CreatePreiseintrag = Preiseintrag['fields'];
export type CreatePreise = Preise['fields'];