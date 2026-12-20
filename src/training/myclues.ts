import { load, save } from '../storage';
import type { ClueItem, CluePack } from './packs';

type MyClues = Record<string, ClueItem[]>;

const all = (): MyClues => {
  const m = load<MyClues>('myclues', {});
  return m && typeof m === 'object' ? m : {};
};

export function myCluesPack(category: string): CluePack {
  const items = all()[category];
  return { id: `my:${category}`, category, items: Array.isArray(items) ? items : [] };
}

export function saveMyClue(clue: Omit<ClueItem, 'id'> & { category: string }): void {
  const { category, ...rest } = clue;
  const m = all();
  const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  m[category] = [...(m[category] ?? []), { id, ...rest }];
  save('myclues', m);
}

export function deleteMyClue(category: string, id: string): void {
  const m = all();
  m[category] = (m[category] ?? []).filter((c) => c.id !== id);
  save('myclues', m);
}
