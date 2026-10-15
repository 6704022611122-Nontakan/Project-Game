/**
 * Chronicles of Aetheria - Travel & Caravans Engine
 * Phase 8: Inter-region Travel, Travel Days, Rations Accounting, Traveling NPCs & Deterministic Encounters
 */

import { GameSaveData } from '../types/game';
import { DETAILED_WORLD_REGIONS } from '../data/worldLocations';
import { CANONICAL_TRAVEL_ROUTES, CANONICAL_CARAVANS, TravelRoute } from '../data/economyTravelData';
import { WorldStateEngine } from './worldStateEngine';
import { SurvivalEngine } from './survivalEngine';
import { StatusEffectEngine } from './statusEffectEngine';
import { DelayedConsequenceEngine } from './delayedConsequenceEngine';
import { TravelState, TravelingCaravan } from '../types/worldState';

export interface TravelExecutionResult {
  updatedState: GameSaveData;
  originRegionId: string;
  destinationRegionId: string;
  distanceMiles: number;
  travelDays: number;
  rationsConsumed: number;
  starvationOccurred: boolean;
  encounterType: 'peaceful' | 'caravan' | 'hazard' | 'ambush';
  encounterTitleEn: string;
  encounterTitleTh: string;
  encounterDescEn: string;
  encounterDescTh: string;
  injuryOccurred?: string;
  metCaravan?: TravelingCaravan;
}

export class TravelEngine {
  /**
   * Finds or estimates travel route details between two regions.
   */
  public static getRoute(fromRegionId: string, toRegionId: string): TravelRoute {
    const route = CANONICAL_TRAVEL_ROUTES.find(r => 
      (r.fromRegionId === fromRegionId && r.toRegionId === toRegionId) ||
      (r.fromRegionId === toRegionId && r.toRegionId === fromRegionId)
    );

    if (route) {
      return route;
    }

    // Dynamic geometric distance calculation from map coordinates
    const fromReg = DETAILED_WORLD_REGIONS[fromRegionId] || DETAILED_WORLD_REGIONS.eldermoor;
    const toReg = DETAILED_WORLD_REGIONS[toRegionId] || DETAILED_WORLD_REGIONS.aetherwood;

    const dx = (fromReg.coordinates?.x || 30) - (toReg.coordinates?.x || 50);
    const dy = (fromReg.coordinates?.y || 50) - (toReg.coordinates?.y || 50);
    const distanceMiles = Math.max(8, Math.round(Math.sqrt(dx * dx + dy * dy) * 0.8));
    const baseDays = Math.max(1, Math.round(distanceMiles / 14));
    const baseHazardDC = 10 + (toReg.threatLevel || 1) * 2;

    return {
      fromRegionId,
      toRegionId,
      distanceMiles,
      baseDays,
      baseHazardDC,
      nameEn: `Highland Trail to ${toReg.nameEn}`,
      nameTh: `เส้นทางสู่ ${toReg.nameTh}`,
      terrainEn: toReg.travelHazardDescEn,
      terrainTh: toReg.travelHazardDescTh
    };
  }

  /**
   * Initializes or returns the persistent travel state.
   */
  public static getTravelState(saveData: GameSaveData): TravelState {
    const ws = WorldStateEngine.ensureWorldState(saveData);
    if (ws.travelState) {
      return ws.travelState;
    }
    return {
      currentRegionId: 'eldermoor',
      currentSubLocationId: 'loc_eldermoor_square',
      totalDaysTraveled: 0,
      totalDistanceTraveledMiles: 0,
      totalRationsConsumed: 0,
      starvationDays: 0,
      activeCaravans: JSON.parse(JSON.stringify(CANONICAL_CARAVANS))
    };
  }

  /**
   * Advances traveling caravans across regional routes.
   */
  public static advanceCaravans(
    caravans: TravelingCaravan[],
    days: number
  ): TravelingCaravan[] {
    return caravans.map(caravan => {
      const progressDelta = days * 25; // 25% per day
      let newProgress = caravan.progressPct + progressDelta;

      if (newProgress >= 100) {
        // Swap destination and origin upon arrival
        const nextOrigin = caravan.destinationRegionId;
        const nextDest = caravan.currentRegionId;
        return {
          ...caravan,
          currentRegionId: nextOrigin,
          destinationRegionId: nextDest,
          progressPct: 0,
          status: 'trading' as const
        };
      }

      return {
        ...caravan,
        progressPct: newProgress,
        status: 'traveling' as const
      };
    });
  }

  /**
   * Executes inter-region travel with full accounting for food, starvation,
   * deterministic encounters, caravan movement, and delayed consequences.
   */
  public static executeTravel(
    saveData: GameSaveData,
    destinationRegionId: string
  ): TravelExecutionResult {
    let currentState = { ...saveData };
    const ws = WorldStateEngine.ensureWorldState(currentState);
    const travelState = this.getTravelState(currentState);
    const originRegionId = travelState.currentRegionId || 'eldermoor';

    const route = this.getRoute(originRegionId, destinationRegionId);
    const travelDays = route.baseDays;
    const distanceMiles = route.distanceMiles;
    const partySize = 1 + (currentState.party?.length || 0);
    const rationsNeeded = partySize * travelDays;

    // 1. Food Consumption & Starvation Check
    const foodRes = SurvivalEngine.consumeFoodItems(currentState, rationsNeeded);
    currentState = foodRes.updatedState;
    const rationsConsumed = foodRes.consumedCount;
    const starvationOccurred = foodRes.remainingNeeded > 0;

    if (starvationOccurred) {
      // Suffer malnutrition from starving during trek
      const player = { ...currentState.player };
      StatusEffectEngine.addStatusEffect(player, {
        type: 'malnourished',
        duration: 10,
        power: 5
      });
      // Deduct minor stamina damage (cannot kill player, min 1 HP)
      player.hp = Math.max(1, player.hp - 4 * travelDays);
      currentState.player = player;
    }

    // 2. Deterministic Encounter Calculation
    const seed = (currentState.campaignSeed || 1337) ^ (travelState.totalDaysTraveled * 31) ^ (travelDays * 17);
    const rng = ((seed * 9301 + 49297) % 233280) / 233280; // Standard deterministic Mulberry-compatible float

    let encounterType: 'peaceful' | 'caravan' | 'hazard' | 'ambush' = 'peaceful';
    let encounterTitleEn = 'Safe Passage Across the Frontier';
    let encounterTitleTh = 'การเดินทางราบรื่นไร้อุปสรรค';
    let encounterDescEn = `Your party completes the ${distanceMiles}-mile march along the ${route.nameEn} without incident.`;
    let encounterDescTh = `กองคาราวานของคุณเดินทางผ่านระยะทาง ${distanceMiles} ไมล์บน ${route.nameTh} อย่างปลอดภัย`;
    let injuryOccurred: string | undefined;
    let metCaravan: TravelingCaravan | undefined;

    const destRegion = DETAILED_WORLD_REGIONS[destinationRegionId];
    const perks = WorldStateEngine.getFactionPerks(currentState.reputation || {});
    const ambushThreshold = (perks.syndicateAmbushRiskPct || 0) / 100;

    if (ambushThreshold > 0 && rng < ambushThreshold && destinationRegionId === 'black_hollow') {
      // Syndicate Ambush
      encounterType = 'ambush';
      encounterTitleEn = 'Shadow Syndicate Border Toll';
      encounterTitleTh = 'ด่านสกัดรีดไถของสมาคมเงามืด';
      encounterDescEn = 'Crossbowmen emerge from the canyon rocks, demanding a toll for traversing the gorge.';
      encounterDescTh = 'พลหน้าไม้ซุ่มยิงโผล่จากซอกหินผา ขู่กรรโชกค่าผ่านทางหุบเหวทมิฬ';
    } else if (rng < 0.28) {
      // Caravan Encounter
      encounterType = 'caravan';
      const availableCaravans = travelState.activeCaravans || CANONICAL_CARAVANS;
      metCaravan = availableCaravans[Math.floor(rng * availableCaravans.length)];
      encounterTitleEn = `Encountered ${metCaravan.nameEn}`;
      encounterTitleTh = `พบกองคาราวาน ${metCaravan.nameTh}`;
      encounterDescEn = `You cross paths with ${metCaravan.leaderEn}'s trade wagons along the road. They offer goods and safe trail advice.`;
      encounterDescTh = `คุณสวนทางกับเกวียนค้าขายของ ${metCaravan.leaderTh} พวกเขาแบ่งปันเสบียงและคำแนะนำเส้นทาง`;
    } else if (rng < 0.55 && route.baseHazardDC > 10) {
      // Environmental Hazard
      encounterType = 'hazard';
      encounterTitleEn = 'Treacherous Trail Hazard';
      encounterTitleTh = 'อุปสรรคหินถล่มตามแนวช่องผา';
      encounterDescEn = 'Loose boulders tumble from the crags! Your party scrambles through the narrow gorge.';
      encounterDescTh = 'หินกรวดเลื่อนไถลจากหน้าผาสูงชัน คณะเดินทางต้องฝ่าแนวหินร่วงข้ามช่องแคบ';

      // Check if party has survival kit
      const hasSurvivalKit = currentState.inventory?.some(i => i.id === 'survival_kit');
      if (!hasSurvivalKit && rng < 0.40) {
        injuryOccurred = 'injury_sprained_ankle';
        const player = { ...currentState.player };
        StatusEffectEngine.addStatusEffect(player, {
          type: 'injury_sprained_ankle',
          duration: 10,
          power: 2
        });
        player.hp = Math.max(1, player.hp - 5);
        currentState.player = player;
      }
    }

    // 3. Advance Traveling Caravans
    const updatedCaravans = this.advanceCaravans(travelState.activeCaravans || CANONICAL_CARAVANS, travelDays);

    // 4. Update Travel State
    const updatedTravelState: TravelState = {
      currentRegionId: destinationRegionId,
      currentSubLocationId: destRegion?.locations?.[0]?.id || 'loc_eldermoor_square',
      totalDaysTraveled: travelState.totalDaysTraveled + travelDays,
      totalDistanceTraveledMiles: travelState.totalDistanceTraveledMiles + distanceMiles,
      totalRationsConsumed: travelState.totalRationsConsumed + rationsConsumed,
      starvationDays: starvationOccurred ? travelState.starvationDays + travelDays : 0,
      activeCaravans: updatedCaravans,
      lastTravelEncounterId: encounterType
    };

    // 5. Update World State & Exploration State
    const currentExploration = ws.explorationState!;
    const discoveredRegions = currentExploration.discoveredRegionIds.includes(destinationRegionId)
      ? currentExploration.discoveredRegionIds
      : [...currentExploration.discoveredRegionIds, destinationRegionId];

    currentState.worldState = {
      ...ws,
      travelState: updatedTravelState,
      explorationState: {
        ...currentExploration,
        discoveredRegionIds: discoveredRegions
      }
    };

    if (!currentState.unlockedLocations.includes(destinationRegionId)) {
      currentState.unlockedLocations = [...currentState.unlockedLocations, destinationRegionId];
    }

    if (destRegion && destRegion.defaultStageId) {
      currentState.activeStageId = destRegion.defaultStageId;
    }

    // 6. Advance Delayed Consequences
    // Advance 'days_passed' consequences
    const daysResult = DelayedConsequenceEngine.advanceProgress(currentState, 'days_passed', travelDays);
    currentState = daysResult.updatedState;

    // Advance 'travel_count' consequences
    const travelResult = DelayedConsequenceEngine.advanceProgress(currentState, 'travel_count', 1);
    currentState = travelResult.updatedState;

    return {
      updatedState: currentState,
      originRegionId,
      destinationRegionId,
      distanceMiles,
      travelDays,
      rationsConsumed,
      starvationOccurred,
      encounterType,
      encounterTitleEn,
      encounterTitleTh,
      encounterDescEn,
      encounterDescTh,
      injuryOccurred,
      metCaravan
    };
  }
}
