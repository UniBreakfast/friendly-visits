import { AnimalId } from './data';
import { PlayerProgress, makeVisitPairKey } from './engine';
import { ANIMAL_STORIES, AnimalStory, getStoriesForVisitPair } from './stories';

export type AxisHighlightStatus = 'none' | 'green' | 'gold';
export type KnowledgeRolePerspective = 'guest' | 'host';

export interface KnowledgeCell {
  guestId: AnimalId;
  hostId: AnimalId;
  isSelf: boolean;
  isVisited: boolean;
  guestStory: AnimalStory | null;
  hostStory: AnimalStory | null;
  isGuestStoryRead: boolean;
  isHostStoryRead: boolean;
}

export interface KnowledgeAxisSummary {
  animalId: AnimalId;
  role: KnowledgeRolePerspective;
  visitedCount: number;
  totalPartners: number;
  readStoriesCount: number;
  totalStoriesCount: number;
  highlight: AxisHighlightStatus;
}

export interface KnowledgeMatrixData {
  animals: AnimalId[];
  rows: KnowledgeCell[][];
  guestSummaries: Record<string, KnowledgeAxisSummary>;
  hostSummaries: Record<string, KnowledgeAxisSummary>;
  completedVisitsCount: number;
  totalPossibleVisits: number;
  readStoriesCount: number;
  totalStoriesCount: number;
}

export interface RoleStoryEntry {
  story: AnimalStory;
  partnerId: AnimalId;
  isRead: boolean;
  isNarrator: boolean;
  isVisited: boolean;
}

export function buildKnowledgeMatrix(progress: PlayerProgress): KnowledgeMatrixData {
  const orderedSource = progress.animalOrder?.length ? progress.animalOrder : progress.unlockedAnimals;
  const unlockedSet = new Set<AnimalId>(progress.unlockedAnimals);
  const animals = orderedSource.filter((id) => unlockedSet.has(id));

  const readSet = new Set<string>(progress.readStoryIds);
  const completedSet = new Set<string>(progress.completedVisitPairs ?? []);

  let completedVisitsCount = 0;
  let totalPossibleVisits = 0;
  let readStoriesCount = 0;
  let totalStoriesCount = 0;

  const rows: KnowledgeCell[][] = animals.map((guestId) =>
    animals.map((hostId) => {
      if (guestId === hostId) {
        return {
          guestId,
          hostId,
          isSelf: true,
          isVisited: false,
          guestStory: null,
          hostStory: null,
          isGuestStoryRead: false,
          isHostStoryRead: false,
        };
      }
      const { guestStory, hostStory } = getStoriesForVisitPair(guestId, hostId);
      const isGuestStoryRead = Boolean(guestStory && readSet.has(guestStory.id));
      const isHostStoryRead = Boolean(hostStory && readSet.has(hostStory.id));
      const isVisited = completedSet.has(makeVisitPairKey(guestId, hostId));

      totalPossibleVisits += 1;
      if (isVisited) completedVisitsCount += 1;
      if (guestStory) {
        totalStoriesCount += 1;
        if (isGuestStoryRead) readStoriesCount += 1;
      }
      if (hostStory) {
        totalStoriesCount += 1;
        if (isHostStoryRead) readStoriesCount += 1;
      }

      return {
        guestId,
        hostId,
        isSelf: false,
        isVisited,
        guestStory,
        hostStory,
        isGuestStoryRead,
        isHostStoryRead,
      };
    })
  );

  const guestSummaries: Record<string, KnowledgeAxisSummary> = {};
  const hostSummaries: Record<string, KnowledgeAxisSummary> = {};

  for (let r = 0; r < animals.length; r++) {
    const guestId = animals[r];
    let visitedCount = 0;
    let totalPartners = 0;
    let rowReadStories = 0;
    let rowTotalStories = 0;

    for (let c = 0; c < animals.length; c++) {
      const cell = rows[r][c];
      if (cell.isSelf) continue;
      totalPartners += 1;
      if (cell.isVisited) visitedCount += 1;
      if (cell.guestStory) {
        rowTotalStories += 1;
        if (cell.isGuestStoryRead) rowReadStories += 1;
      }
    }

    const highlight: AxisHighlightStatus =
      rowTotalStories > 0 && rowReadStories === rowTotalStories
        ? 'gold'
        : totalPartners > 0 && visitedCount === totalPartners
          ? 'green'
          : 'none';

    guestSummaries[guestId] = {
      animalId: guestId,
      role: 'guest',
      visitedCount,
      totalPartners,
      readStoriesCount: rowReadStories,
      totalStoriesCount: rowTotalStories,
      highlight,
    };
  }

  for (let c = 0; c < animals.length; c++) {
    const hostId = animals[c];
    let visitedCount = 0;
    let totalPartners = 0;
    let colReadStories = 0;
    let colTotalStories = 0;

    for (let r = 0; r < animals.length; r++) {
      const cell = rows[r][c];
      if (cell.isSelf) continue;
      totalPartners += 1;
      if (cell.isVisited) visitedCount += 1;
      if (cell.hostStory) {
        colTotalStories += 1;
        if (cell.isHostStoryRead) colReadStories += 1;
      }
    }

    const highlight: AxisHighlightStatus =
      colTotalStories > 0 && colReadStories === colTotalStories
        ? 'gold'
        : totalPartners > 0 && visitedCount === totalPartners
          ? 'green'
          : 'none';

    hostSummaries[hostId] = {
      animalId: hostId,
      role: 'host',
      visitedCount,
      totalPartners,
      readStoriesCount: colReadStories,
      totalStoriesCount: colTotalStories,
      highlight,
    };
  }

  return {
    animals,
    rows,
    guestSummaries,
    hostSummaries,
    completedVisitsCount,
    totalPossibleVisits,
    readStoriesCount,
    totalStoriesCount,
  };
}

/**
 * Returns all stories involving `animalId` from the given visit perspective:
 * - 'guest': stories where `story.guestId === animalId` (told or heard as guest)
 * - 'host': stories where `story.hostId === animalId` (told or heard as host)
 * Ordered by unlocked partner order (`animalOrder`), showing told before heard.
 */
export function getStoriesForRolePerspective(
  progress: PlayerProgress,
  animalId: AnimalId,
  role: KnowledgeRolePerspective
): RoleStoryEntry[] {
  const orderedSource = progress.animalOrder?.length ? progress.animalOrder : progress.unlockedAnimals;
  const unlockedSet = new Set<AnimalId>(progress.unlockedAnimals);
  const partnerRank = new Map<AnimalId, number>();
  orderedSource.forEach((id, idx) => partnerRank.set(id, idx));

  const readSet = new Set<string>(progress.readStoryIds);
  const completedSet = new Set<string>(progress.completedVisitPairs ?? []);

  const entries: RoleStoryEntry[] = [];
  for (const story of ANIMAL_STORIES) {
    const matches = role === 'guest' ? story.guestId === animalId : story.hostId === animalId;
    if (!matches) continue;
    const partnerId = role === 'guest' ? story.hostId : story.guestId;
    if (!unlockedSet.has(partnerId)) continue;
    entries.push({
      story,
      partnerId,
      isRead: readSet.has(story.id),
      isNarrator: story.narratorId === animalId,
      isVisited: completedSet.has(makeVisitPairKey(story.guestId, story.hostId)),
    });
  }

  return entries.sort((a, b) => {
    const ra = partnerRank.get(a.partnerId) ?? 999;
    const rb = partnerRank.get(b.partnerId) ?? 999;
    if (ra !== rb) return ra - rb;
    return Number(b.isNarrator) - Number(a.isNarrator);
  });
}
