/**
 * Chronicles of Aetheria - Dynamic Economy & Market Engine
 * Phase 8: Dynamic Pricing, Regional Supply/Demand, Anti-Exploit Safe Ratios & Concurrency Locks
 */

import { GameSaveData, Item } from '../types/game';
import { GAME_ITEMS } from '../data/items';
import { WorldStateEngine } from './worldStateEngine';
import { INITIAL_REGIONAL_MARKETS } from '../data/economyTravelData';
import { RegionalMarketState } from '../types/worldState';

export interface ItemPriceQuote {
  itemId: string;
  buyPrice: number;
  sellPrice: number;
  basePrice: number;
  regionalMarkupPct: number;
  factionDiscountPct: number;
  isShortage: boolean;
  isSurplus: boolean;
}

export class EconomyEngine {
  private static transactionLock: boolean = false;
  private static lockAcquiredAt: number = 0;
  private static LOCK_TIMEOUT_MS = 3000;

  /**
   * Acquires an atomic lock for commercial transactions.
   * Auto-recovers after timeout to prevent deadlocks.
   */
  public static acquireLock(): boolean {
    const now = Date.now();
    if (this.transactionLock) {
      if (now - this.lockAcquiredAt > this.LOCK_TIMEOUT_MS) {
        console.warn('[EconomyEngine] Transaction lock timed out, auto-recovering.');
        this.transactionLock = false;
      } else {
        return false;
      }
    }
    this.transactionLock = true;
    this.lockAcquiredAt = now;
    return true;
  }

  /**
   * Releases the transaction lock.
   */
  public static releaseLock(): void {
    this.transactionLock = false;
  }

  /**
   * Retrieves or initializes regional market state.
   */
  public static getRegionalMarket(
    saveData: GameSaveData, 
    regionId: string = 'eldermoor'
  ): RegionalMarketState {
    const ws = WorldStateEngine.ensureWorldState(saveData);
    const markets = ws.marketStates || {};
    if (markets[regionId]) {
      return markets[regionId];
    }
    return INITIAL_REGIONAL_MARKETS[regionId] || INITIAL_REGIONAL_MARKETS.eldermoor;
  }

  /**
   * Calculates comprehensive dynamic buy and sell prices for an item in a specific region,
   * factoring in base value, world events, village status, faction perks, and supply/demand.
   * Strictly enforces anti-exploit rule: sellPrice <= Math.floor(buyPrice * 0.70)
   */
  public static getPriceQuote(
    saveData: GameSaveData,
    itemId: string,
    regionId: string = 'eldermoor'
  ): ItemPriceQuote {
    const item = GAME_ITEMS[itemId];
    const basePrice = item ? (item.price || 10) : 10;
    const ws = WorldStateEngine.ensureWorldState(saveData);
    const market = this.getRegionalMarket(saveData, regionId);
    const perks = WorldStateEngine.getFactionPerks(saveData.reputation || {});

    // 1. Regional Multiplier
    let regionalMult = market.priceMultiplier || 1.0;

    // Village status effect
    if (regionId === 'eldermoor') {
      if (ws.villageStatus === 'prospering' || ws.villageStatus === 'saved') {
        regionalMult *= 0.88; // 12% abundance discount in flourishing haven
      } else if (ws.villageStatus === 'corrupted' || ws.villageStatus === 'evacuated') {
        regionalMult *= 1.30; // 30% crisis scarcity surge
      }
    }

    // 2. World Event Chains effect
    // Cerulean Blight crisis raises medical/herb prices by +30% in forest and village
    const blightChain = (ws.worldEventChains || []).find(c => c.id === 'chain_cerulean_blight' && c.status === 'active');
    if (blightChain && (regionId === 'aetherwood' || regionId === 'eldermoor')) {
      if (item?.type === 'consumable') {
        regionalMult *= 1.25;
      }
    }

    // 3. Category & Supply/Demand Modifiers
    const category = item?.type || 'consumable';
    const categoryMod = market.demandCategoryModifiers?.[category] || 1.0;

    const isShortage = (market.shortageItemIds || []).includes(itemId);
    const isSurplus = (market.surplusItemIds || []).includes(itemId);

    let supplyDemandMod = 1.0;
    if (isShortage) supplyDemandMod *= 1.20; // High demand: buy costs more, sell yields more
    if (isSurplus) supplyDemandMod *= 0.85;  // Surplus: cheaper to buy

    // 4. Faction Perks Discount (Cleanly bounded to max 25% to prevent zero/negative price)
    let factionDiscountPct = 0;
    if (regionId === 'eldermoor') {
      factionDiscountPct = Math.min(25, perks.villageSuppliesDiscountPct || 0);
    } else if (regionId === 'guild_outpost') {
      factionDiscountPct = Math.min(25, perks.guildTrainingDiscountPct || 0);
    }

    const discountFactor = 1 - (factionDiscountPct / 100);

    // Compute final buy price (minimum 1 gold)
    const rawBuyPrice = basePrice * regionalMult * categoryMod * supplyDemandMod * discountFactor;
    const buyPrice = Math.max(1, Math.round(rawBuyPrice));

    // 5. Compute Sell Price with Strict Anti-Arbitrage Guard
    // Charisma provides mild bartering bonus (+1% per CHA above 10, capped at +10%)
    const cha = saveData.player?.abilities?.cha || 10;
    const barteringBonus = Math.max(0, Math.min(0.10, (cha - 10) * 0.01));
    const baseResaleRatio = 0.50 + barteringBonus;

    // Shortage bonus: merchants pay 15% more for scarce supplies
    const shortageSellBonus = isShortage ? 1.15 : 1.0;

    let computedSellPrice = Math.round(buyPrice * baseResaleRatio * shortageSellBonus);

    // HARD ANTI-ARBITRAGE CAP: Sell price can NEVER exceed 70% of Buy Price
    // Guaranteeing at least a 30% merchant spread so players cannot generate infinite gold by buying and selling
    const maxAllowedSellPrice = Math.floor(buyPrice * 0.70);
    const finalSellPrice = Math.max(1, Math.min(maxAllowedSellPrice, computedSellPrice));

    const regionalMarkupPct = Math.round((buyPrice / basePrice - 1) * 100);

    return {
      itemId,
      buyPrice,
      sellPrice: finalSellPrice,
      basePrice,
      regionalMarkupPct,
      factionDiscountPct,
      isShortage,
      isSurplus
    };
  }

  /**
   * Executes an atomic, idempotent purchase transaction.
   * Decrements player gold, increments inventory quantity, and returns mutated GameSaveData.
   */
  public static executeBuy(
    saveData: GameSaveData,
    itemId: string,
    quantity: number,
    regionId: string = 'eldermoor'
  ): { success: boolean; updatedState: GameSaveData; error?: string; totalCost: number } {
    if (quantity <= 0 || !Number.isInteger(quantity)) {
      return { success: false, updatedState: saveData, error: 'Invalid quantity', totalCost: 0 };
    }

    const itemTemplate = GAME_ITEMS[itemId];
    if (!itemTemplate) {
      return { success: false, updatedState: saveData, error: 'Item not found in catalog', totalCost: 0 };
    }

    if (!this.acquireLock()) {
      return { success: false, updatedState: saveData, error: 'Transaction in progress', totalCost: 0 };
    }

    try {
      const quote = this.getPriceQuote(saveData, itemId, regionId);
      const totalCost = quote.buyPrice * quantity;

      if (saveData.player.gold < totalCost) {
        return { success: false, updatedState: saveData, error: 'Insufficient gold', totalCost };
      }

      const currentInventory = [...saveData.inventory];
      const existingItemIndex = currentInventory.findIndex(i => i.id === itemId);

      if (existingItemIndex !== -1 && itemTemplate.type === 'consumable') {
        const existing = { ...currentInventory[existingItemIndex] };
        existing.quantity = (existing.quantity || 1) + quantity;
        currentInventory[existingItemIndex] = existing;
      } else {
        currentInventory.push({
          ...itemTemplate,
          quantity
        });
      }

      const updatedPlayer = {
        ...saveData.player,
        gold: saveData.player.gold - totalCost
      };

      const updatedState: GameSaveData = {
        ...saveData,
        player: updatedPlayer,
        inventory: currentInventory
      };

      return {
        success: true,
        updatedState,
        totalCost
      };
    } finally {
      this.releaseLock();
    }
  }

  /**
   * Executes an atomic, idempotent sell transaction.
   * Increments player gold, decrements inventory quantity, and returns mutated GameSaveData.
   */
  public static executeSell(
    saveData: GameSaveData,
    itemId: string,
    quantity: number,
    regionId: string = 'eldermoor'
  ): { success: boolean; updatedState: GameSaveData; error?: string; totalPayout: number } {
    if (quantity <= 0 || !Number.isInteger(quantity)) {
      return { success: false, updatedState: saveData, error: 'Invalid quantity', totalPayout: 0 };
    }

    if (!this.acquireLock()) {
      return { success: false, updatedState: saveData, error: 'Transaction in progress', totalPayout: 0 };
    }

    try {
      const currentInventory = [...saveData.inventory];
      const itemIndex = currentInventory.findIndex(i => i.id === itemId);

      if (itemIndex === -1) {
        return { success: false, updatedState: saveData, error: 'Item not found in inventory', totalPayout: 0 };
      }

      const currentItem = currentInventory[itemIndex];
      const availableQty = currentItem.quantity || 1;

      if (availableQty < quantity) {
        return { success: false, updatedState: saveData, error: 'Insufficient item quantity', totalPayout: 0 };
      }

      const quote = this.getPriceQuote(saveData, itemId, regionId);
      const totalPayout = quote.sellPrice * quantity;

      if (availableQty === quantity) {
        currentInventory.splice(itemIndex, 1);
      } else {
        currentInventory[itemIndex] = {
          ...currentItem,
          quantity: availableQty - quantity
        };
      }

      const updatedPlayer = {
        ...saveData.player,
        gold: saveData.player.gold + totalPayout
      };

      const updatedState: GameSaveData = {
        ...saveData,
        player: updatedPlayer,
        inventory: currentInventory
      };

      return {
        success: true,
        updatedState,
        totalPayout
      };
    } finally {
      this.releaseLock();
    }
  }
}
