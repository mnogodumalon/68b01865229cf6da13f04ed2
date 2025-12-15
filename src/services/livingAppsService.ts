// AUTOMATICALLY GENERATED SERVICE
import { APP_IDS } from '@/types/app';
import type { Einkaufsgruppe, Produkte, Produkt, Preiseintrag, Preise } from '@/types/app';

// Base Configuration
const API_BASE_URL = 'https://my.living-apps.de/rest';

// --- HELPER FUNCTIONS ---
export function extractRecordId(url: string | null | undefined): string | null {
  if (!url) return null;
  const parts = url.split('/');
  return parts[parts.length - 1];
}

export function createRecordUrl(appId: string, recordId: string): string {
  return `https://my.living-apps.de/rest/apps/${appId}/records/${recordId}`;
}

async function callApi(method: string, endpoint: string, data?: any) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',  // Nutze Session Cookies für Auth
    body: data ? JSON.stringify(data) : undefined
  });
  if (!response.ok) throw new Error(await response.text());
  // DELETE returns often empty body or simple status
  if (method === 'DELETE') return true;
  return response.json();
}

export class LivingAppsService {
  // --- EINKAUFSGRUPPE ---
  static async getEinkaufsgruppe(): Promise<Einkaufsgruppe[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.EINKAUFSGRUPPE}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getEinkaufsgruppeEntry(id: string): Promise<Einkaufsgruppe | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.EINKAUFSGRUPPE}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createEinkaufsgruppeEntry(fields: Einkaufsgruppe['fields']) {
    return callApi('POST', `/apps/${APP_IDS.EINKAUFSGRUPPE}/records`, { fields });
  }
  static async updateEinkaufsgruppeEntry(id: string, fields: Partial<Einkaufsgruppe['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.EINKAUFSGRUPPE}/records/${id}`, { fields });
  }
  static async deleteEinkaufsgruppeEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.EINKAUFSGRUPPE}/records/${id}`);
  }

  // --- PRODUKTE ---
  static async getProdukte(): Promise<Produkte[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.PRODUKTE}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getProdukteEntry(id: string): Promise<Produkte | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.PRODUKTE}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createProdukteEntry(fields: Produkte['fields']) {
    return callApi('POST', `/apps/${APP_IDS.PRODUKTE}/records`, { fields });
  }
  static async updateProdukteEntry(id: string, fields: Partial<Produkte['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.PRODUKTE}/records/${id}`, { fields });
  }
  static async deleteProdukteEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.PRODUKTE}/records/${id}`);
  }

  // --- PRODUKT ---
  static async getProdukt(): Promise<Produkt[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.PRODUKT}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getProduktEntry(id: string): Promise<Produkt | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.PRODUKT}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createProduktEntry(fields: Produkt['fields']) {
    return callApi('POST', `/apps/${APP_IDS.PRODUKT}/records`, { fields });
  }
  static async updateProduktEntry(id: string, fields: Partial<Produkt['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.PRODUKT}/records/${id}`, { fields });
  }
  static async deleteProduktEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.PRODUKT}/records/${id}`);
  }

  // --- PREISEINTRAG ---
  static async getPreiseintrag(): Promise<Preiseintrag[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.PREISEINTRAG}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getPreiseintragEntry(id: string): Promise<Preiseintrag | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.PREISEINTRAG}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createPreiseintragEntry(fields: Preiseintrag['fields']) {
    return callApi('POST', `/apps/${APP_IDS.PREISEINTRAG}/records`, { fields });
  }
  static async updatePreiseintragEntry(id: string, fields: Partial<Preiseintrag['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.PREISEINTRAG}/records/${id}`, { fields });
  }
  static async deletePreiseintragEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.PREISEINTRAG}/records/${id}`);
  }

  // --- PREISE ---
  static async getPreise(): Promise<Preise[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.PREISE}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getPreiseEntry(id: string): Promise<Preise | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.PREISE}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createPreiseEntry(fields: Preise['fields']) {
    return callApi('POST', `/apps/${APP_IDS.PREISE}/records`, { fields });
  }
  static async updatePreiseEntry(id: string, fields: Partial<Preise['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.PREISE}/records/${id}`, { fields });
  }
  static async deletePreiseEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.PREISE}/records/${id}`);
  }

}