import { DealRecord } from '../types';
import { DEMO_DEALS } from './demoData';

const STORAGE_KEY = 'bolsauda_deals_v1';
const ACTIVE_DEAL_KEY = 'bolsauda_active_deal';

export const storageService = {
  getDeals(): DealRecord[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) {
        // Seed with the 3 required demo deals
        localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_DEALS));
        return DEMO_DEALS;
      }
      return JSON.parse(data);
    } catch (e) {
      console.warn('Storage read error, using fallback demos:', e);
      return DEMO_DEALS;
    }
  },

  saveDeal(deal: DealRecord): void {
    try {
      const deals = this.getDeals();
      const existingIndex = deals.findIndex(d => d.id === deal.id);
      if (existingIndex >= 0) {
        deals[existingIndex] = deal;
      } else {
        deals.unshift(deal);
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(deals));
    } catch (e) {
      console.error('Failed to save deal:', e);
    }
  },

  getActiveDeal(): DealRecord | null {
    try {
      const data = localStorage.getItem(ACTIVE_DEAL_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  setActiveDeal(deal: DealRecord | null): void {
    try {
      if (deal) {
        localStorage.setItem(ACTIVE_DEAL_KEY, JSON.stringify(deal));
      } else {
        localStorage.removeItem(ACTIVE_DEAL_KEY);
      }
    } catch (e) {
      console.error('Failed to save active deal:', e);
    }
  },

  createNewDealId(): string {
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    return `BS-2026-${randomDigits}`;
  }
};
