import { Item, ItemRarity, ItemType } from '../types/game';

export type Text = [en: string, th: string];

export const item = (id: string, type: ItemType, rarity: ItemRarity, icon: string, price: number, name: Text, desc: Text, rest: Partial<Item> = {}, lore?: Text): Item => ({
  id, type, rarity, icon, price, nameKey: id, nameFallbackEn: name[0], nameFallbackTh: name[1], descriptionKey: id, descFallbackEn: desc[0], descFallbackTh: desc[1],
  ...(lore ? { loreEn: lore[0], loreTh: lore[1] } : {}), ...rest
});
