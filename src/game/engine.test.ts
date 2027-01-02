import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ANIMAL_HEAD_CENTERS,
  AnimalId,
  UKRAINIAN_ALPHABET,
  ANIMALS,
  COUNTING_OBJECTS,
  RETURN_GIFT_NAMES,
  TREATS,
  VISIT_SCENE_IMAGES,
  computeHeadAvatarTransform,
  getAnimalById,
  getLetterInfo,
  getLetterVariant,
  getLetterVariants,
  getTreatById,
  getTreatForAnimalVisit,
  getVisitSceneImageUrl,
  inflectByGender,
} from './data';
import { prepareSpeechText, spokenLetterLabel, spokenNumberLabel } from '../utils/sound';
import {
  STORY_WORD_FAMILIES,
  buildStorySearchTask,
  getAvailableStoryTaskKinds,
  tokenizeStoryParagraph,
} from './storyReadingTasks';
import { TtsCatalog, TtsManifest, normalizeTtsKey, resolveTtsAudioUrl } from '../utils/ttsManifest';
import { applyWordMarkToComment, extractWordSelection } from '../utils/ttsMarkup';
import {
  PROGRESS_EXPORT_STORAGE_KEYS,
  applyProgressImportToStorage,
  buildProgressExportFilename,
  buildProgressExportPayload,
  parseAndValidateProgressImport,
} from '../utils/exportProgress';
import {
  ANIMAL_COLORING_STAR_COST,
  COLORING_CANVAS_ID,
  COLORING_PAGES,
  COTTAGE_COLORING_PAGES,
  COTTAGE_COLORING_STAR_COST,
  countColoredRegions,
  getColoringPageByKey,
  getColoringPageDisplayTitle,
  getColoringStarCost,
  normalizePurchasedColoringKeys,
  tryPurchaseColoringPage,
} from './coloringPages';
import { extractColorsFromRgba } from './colorExtractor';
import {
  INITIAL_GALLERY_CATEGORIES,
  formatAppRoute,
  parseAppRoute,
  resolveInitialRoute,
} from '../utils/appRoutes';
import {
  ALL_MUSIC_ROOM_PRESETS,
  MAX_STEPS,
  MUSIC_ROOM_LONG_PRESETS,
  MUSIC_ROOM_PRESETS,
  ROOM_INSTRUMENT_MAP,
  ROOM_SCALES,
  buildScaleNotes,
  cloneComposition,
  noteToFreq,
  noteToSolfegeUk,
  randomizeComposition,
  setStepNote,
  toggleStepNote,
} from './musicRoom';
import {
  clearAllPuzzleDrafts,
  clearPuzzleDraft,
  clearVisitDraft,
  loadAnyPuzzleDraft,
  loadPuzzleDraft,
  loadVisitDraft,
  normalizeAppSession,
  savePuzzleDraft,
  saveVisitDraft,
} from './sessionStorage';
import {
  PUZZLE_STAR_COST,
  buildJigsawPiecePath,
  buildJigsawSeamPath,
  centerPositionsInTable,
  countUniqueGroups,
  createInitialScatteredPositions,
  findTopPieceAtPoint,
  generateJigsawEdges,
  keepLastSinglePiecesOnTop,
  generateCirclePuzzleLayout,
  generateTrianglePuzzleLayout,
  getTriangleLineCountForPieces,
  getAllMemoryItems,
  getExactPuzzlePieceCount,
  getMemoryIdByImageUrl,
  getMemoryItemById,
  getPuzzleOptionsForMemory,
  getStoryDisplayMemoryId,
  incrementPuzzleCompleted,
  makeCottageMemoryId,
  makeMeetingMemoryId,
  makeOtherAlphabetMemoryId,
  makeOtherAnimalMemoryId,
  makeOtherItemMemoryId,
  makeStoryMemoryId,
  makeVisitMemoryId,
  normalizePurchasedPuzzles,
  normalizeUnlockedMemoryIds,
  setPuzzleActualPieces,
  shufflePuzzlePieces,
  snapAndMergeGroup,
  snapAndMergeGroupByNeighbors,
  snapGroupToBoardOrigin,
  tryPurchasePuzzle,
  unlockMemoryIds,
} from './puzzles';
import {
  ALL_INTRODUCTION_PAIR_KEYS,
  MEETING_ILLUSTRATION_URLS,
  buildIntroductionDialogue,
  buildRecommendationDialogue,
  buildRecommendationMonologues,
  createInitialIntroductionEvent,
  createUnlockIntroductionEvent,
  getNextUnillustratedMeetingBatch,
  makeIntroductionPairKey,
  normalizePendingIntroduction,
} from './introductions';
import {
  PlayerProgress,
  UI_SCALE_CHOICES,
  aggregateGiftShelf,
  applyVisitCompletion,
  createInitialProgress,
  createLetterPictureChallenge,
  createNumberIllustration,
  createPackingTrayState,
  createVisitMission,
  evaluateBasketCount,
  evaluateDoorKnock,
  evaluateHostPrepTap,
  evaluateLetterChoice,
  evaluateLetterPictureTap,
  formatUkrainianPlural,
  getAnimalTreatTurnCount,
  getBasketTreatCount,
  getCelebrateSpeechChunks,
  getLetterMatchMode,
  getNextAlphabetVariantMap,
  getNextLockedAnimal,
  makeVisitPairKey,
  moveTrayTreatToBasket,
  SECRET_UNLOCK_SCALE_SEQUENCE,
  normalizeUiScale,
  pickRandomInitialVisitPair,
  pickRandomNextHost,
  pickReturnGiftVisual,
  pickVisitSceneStyle,
  recordSecretUnlockScaleTap,
  returnBasketTreatToTray,
  selectGuestShiftingPreviousToHost,
  selectUkrainianPluralForm,
  shouldSpeakNumberSelection,
  splitIntoBalancedRows,
  unlockAllAnimalsAndStories,
  wordContainsLetter,
} from './engine';
import {
  ANIMAL_STORIES,
  AnimalStory,
  canOpenStoryChooser,
  getOrderedStoriesForVisitChooser,
  getReadStoriesByAuthor,
  getStoriesForVisitPair,
  getStoryForVisit,
  getStoryParagraphTurns,
  hasStoriesForVisitPair,
  isStoryRead,
  shouldShowStoryButton,
  updateReadStoryIds,
} from './stories';
import {
  buildKnowledgeMatrix,
  getStoriesForRolePerspective,
} from './knowledge';
import {
  EDIBLE_TREAT_IDS,
  createAddSubtractChallenge,
  createCompareChallenge,
  createFairShareChallenge,
  createFairShareState,
  createMissingNumberChallenge,
  evaluateAddSubtractChoice,
  evaluateCompareChoice,
  evaluateFairShare,
  evaluateMissingNumberChoice,
  getFairSharePlateCounts,
  moveNextTableTreatToPlate,
  returnOnePlateTreatToTable,
} from './mathTasks';
import { STORY_ILLUSTRATIONS, getStoryIllustration } from './storyIllustrations';
import {
  ANIMAL_SYLLABLES,
  HOUSE_SYLLABLES,
  RETURN_GIFT_SYLLABLES,
  SYLLABLE_TARGET_KINDS,
  TREAT_SYLLABLES,
  createSyllableChallenge,
  evaluateSyllableTap,
} from './syllables';
import { detectSmartCropRect, scaleCropRect } from './smartCrop';
import { isIOSUserAgent, isStandaloneDisplayMode } from '../utils/usePWAInstall';
import { loadProgress, resetProgress, saveProgress } from './storage';
import {
  areAllTasksEnabled,
  areOnlyDoorKnocksEnabled,
  countActiveTasksForDifficulty,
  createDefaultTaskSettings,
  disableAllTasksExceptDoorKnocks,
  enableAllTasks,
  normalizeTaskSettings,
} from './taskSettings';
import {
  ALPHABET_WORD_SYLLABLES,
  ANIMAL_SHORT_SYLLABLES,
  LETTER_SPECIMEN_FONTS,
  TREAT_WORD_SYLLABLES,
  classifyUkrainianLetter,
  countUkrainianVowels,
  createHearLetterChallenge,
  createLetterCaseChallenge,
  createMissingLetterChallenge,
  createReadMatchChallenge,
  createSyllableCountChallenge,
  createVowelConsonantChallenge,
  createWordAnagramChallenge,
  evaluateHearLetterChoice,
  evaluateLetterCasePairMatch,
  evaluateLetterCaseSingle,
  evaluateMissingLetterChoice,
  evaluateReadMatchChoice,
  evaluateSyllableCountAnswer,
  evaluateVowelConsonantPlacement,
  evaluateWordAnagramTap,
  getAllSingleAlphabetWords,
  getSpecimenFontClass,
} from './literacyTasks';
import {
  ODD_ONE_OUT_CATEGORIES,
  createOddOneOutChallenge,
  evaluateOddOneOutChoice,
} from './logicTasks';
import {
  APP_OWNED_ATTR,
  FOREIGN_CLEANUP_DELAY_MS,
  isAppOwnedBodyElement,
  removeForeignBodyElements,
} from '../utils/foreignNodeCleanup';

test('Ukrainian alphabet contains all 33 standard letters including Ґ, Є, І, Ї', () => {
  assert.equal(UKRAINIAN_ALPHABET.length, 33);
  const letters = UKRAINIAN_ALPHABET.map((entry) => entry.letter);
  for (const required of ['А', 'Ґ', 'Є', 'І', 'Ї', 'Ь', 'Ю', 'Я']) {
    assert.ok(letters.includes(required), `Missing Ukrainian letter: ${required}`);
  }
});

test('Ukrainian plural formatting and grammatical gender inflections work for all animals', () => {
  const forms: [string, string, string] = ['яблучко', 'яблучка', 'яблучок'];
  assert.equal(formatUkrainianPlural(1, forms), '1 яблучко');
  assert.equal(formatUkrainianPlural(2, forms), '2 яблучка');
  assert.equal(formatUkrainianPlural(4, forms), '4 яблучка');
  assert.equal(formatUkrainianPlural(5, forms), '5 яблучок');
  assert.equal(formatUkrainianPlural(11, forms), '11 яблучок');

  const knockForms: [string, string, string] = ['раз', 'рази', 'разів'];
  assert.equal(`${spokenNumberLabel(1)} ${selectUkrainianPluralForm(1, knockForms)}`, 'Один раз');
  assert.equal(`${spokenNumberLabel(2)} ${selectUkrainianPluralForm(2, knockForms)}`, 'Два рази');
  assert.equal(`${spokenNumberLabel(3)} ${selectUkrainianPluralForm(3, knockForms)}`, 'Три рази');
  assert.equal(`${spokenNumberLabel(4)} ${selectUkrainianPluralForm(4, knockForms)}`, 'Чотири рази');
  assert.equal(`${spokenNumberLabel(5)} ${selectUkrainianPluralForm(5, knockForms)}`, 'П’ять разів');
  assert.equal(`${spokenNumberLabel(10)} ${selectUkrainianPluralForm(10, knockForms)}`, 'Десять разів');
  assert.equal(selectUkrainianPluralForm(11, knockForms), 'разів');
  assert.equal(selectUkrainianPluralForm(12, knockForms), 'разів');
  assert.equal(selectUkrainianPluralForm(21, knockForms), 'раз');
  assert.equal(selectUkrainianPluralForm(22, knockForms), 'рази');

  const fox = getAnimalById('fox');
  const bunny = getAnimalById('bunny');
  const owl = getAnimalById('owl');
  assert.equal(inflectByGender(fox.gender, { m: 'радий', f: 'рада', n: 'раде' }), 'рада');
  assert.equal(inflectByGender(bunny.gender, { m: 'радий', f: 'рада', n: 'раде' }), 'радий');
  assert.equal(inflectByGender(owl.gender, { m: 'радий', f: 'рада', n: 'раде' }), 'раде');
});

test('Toddler mission stays within 1-5 range, has no hostPrep, and provides distinct choices', () => {
  const mission = createVisitMission('bunny', 'bear', 'toddler', 0, () => 0.42);
  assert.ok(mission.targetCount >= 1 && mission.targetCount <= 5);
  assert.equal(mission.letterChoices.length, 3);
  assert.ok(mission.letterChoices.includes(mission.targetLetter));
  assert.equal(new Set(mission.letterChoices).size, 3);
  assert.ok(mission.doorNumberChoices.includes(mission.targetCount));
  assert.notEqual(mission.guestId, mission.hostId);
  assert.equal(mission.hostPrep, null);
});

test('Explorer mission scales up to 10, prepares guest favorite treat with independent count, and alternates hostPrep modes', () => {
  const m0 = createVisitMission('hedgehog', 'fox', 'explorer', 0, () => 0.4);
  const m1 = createVisitMission('fox', 'bear', 'explorer', 1, () => 0.4);
  const m2 = createVisitMission('squirrel', 'bunny', 'explorer', 2, () => 0.4);
  const m3 = createVisitMission('owl', 'hedgehog', 'explorer', 3, () => 0.4);

  assert.ok(m0.hostPrep && m0.hostPrep.mode === 'clear_extras' && m0.hostPrep.topic === 'letter');
  assert.equal(m0.hostPrep.guestTreatId, getAnimalById('hedgehog').favoriteTreatId);
  assert.equal(m0.hostPrep.targetLabel, getTreatById(getAnimalById('hedgehog').favoriteTreatId).letter);

  assert.ok(m1.hostPrep && m1.hostPrep.mode === 'set_table' && m1.hostPrep.topic === 'number');
  assert.equal(m1.hostPrep.guestTreatId, getAnimalById('fox').favoriteTreatId);
  assert.notEqual(m1.hostPrep.preparedCount, m1.targetCount);
  assert.equal(m1.hostPrep.targetLabel, String(m1.hostPrep.preparedCount));

  assert.ok(m2.hostPrep && m2.hostPrep.mode === 'clear_extras' && m2.hostPrep.topic === 'number');
  assert.notEqual(m2.hostPrep.preparedCount, m2.targetCount);

  assert.ok(m3.hostPrep && m3.hostPrep.mode === 'set_table' && m3.hostPrep.topic === 'letter');
  assert.equal(m3.hostPrep.guestTreatId, getAnimalById('owl').favoriteTreatId);

  const mission = createVisitMission('bear', 'fox', 'explorer', 10, () => 0.99);
  assert.ok(mission.targetCount >= 2 && mission.targetCount <= 10);
  assert.equal(mission.letterChoices.length, 4);
  assert.ok(mission.letterChoices.includes(mission.targetLetter));
  assert.equal(new Set(mission.letterChoices).size, 4);
});

test('Host preparation evaluation handles clear_extras and set_table accurately', () => {
  const clearMission = createVisitMission('bunny', 'bear', 'explorer', 0, () => 0.25);
  const clearChallenge = clearMission.hostPrep!;
  const neededItem = clearChallenge.items.find((i) => i.isNeeded)!;
  const extraItems = clearChallenge.items.filter((i) => !i.isNeeded);

  const badClear = evaluateHostPrepTap(clearChallenge, neededItem.id, []);
  assert.equal(badClear.accepted, false);
  assert.equal(badClear.completed, false);

  let clearedIds: string[] = [];
  for (let i = 0; i < extraItems.length; i++) {
    const res = evaluateHostPrepTap(clearChallenge, extraItems[i].id, clearedIds);
    assert.equal(res.accepted, true);
    clearedIds = res.nextIds;
    assert.equal(res.completed, i === extraItems.length - 1);
  }

  const setMission = createVisitMission('bunny', 'bear', 'explorer', 1, () => 0.35);
  const setChallenge = setMission.hostPrep!;
  const neededItems = setChallenge.items.filter((i) => i.isNeeded);
  const wrongItem = setChallenge.items.find((i) => !i.isNeeded)!;

  const badPick = evaluateHostPrepTap(setChallenge, wrongItem.id, []);
  assert.equal(badPick.accepted, false);
  assert.equal(badPick.completed, false);

  let placedIds: string[] = [];
  for (let i = 0; i < neededItems.length; i++) {
    const res = evaluateHostPrepTap(setChallenge, neededItems[i].id, placedIds);
    assert.equal(res.accepted, true);
    placedIds = res.nextIds;
    assert.equal(res.completed, i === neededItems.length - 1);
  }
});

test('Evaluation helpers validate letters, basket count, and door knocks accurately', () => {
  const mission = createVisitMission('bunny', 'bear', 'toddler', 0, () => 0.2);
  const wrongLetter = mission.letterChoices.find((l) => l !== mission.targetLetter)!;

  assert.equal(evaluateLetterChoice(mission, mission.targetLetter).correct, true);
  assert.equal(evaluateLetterChoice(mission, wrongLetter).correct, false);

  assert.equal(evaluateBasketCount(mission, mission.targetCount).status, 'exact');
  assert.equal(evaluateBasketCount(mission, mission.targetCount - 1).status, 'too_few');
  assert.equal(evaluateBasketCount(mission, mission.targetCount + 1).status, 'too_many');

  assert.equal(evaluateDoorKnock(mission, 0).status, 'waiting');
  assert.equal(evaluateDoorKnock(mission, mission.targetCount).status, 'opened');
  assert.equal(evaluateDoorKnock(mission, mission.targetCount + 1).status, 'opened');
});

test('Completing visits grants stars, two-way gifts, and unlocks new animal friends in randomized animalOrder', () => {
  let progress = createInitialProgress('toddler', () => 0.42);
  assert.equal(progress.animalOrder.length, ANIMALS.length);
  assert.equal(ANIMALS.length, 9);
  assert.equal(progress.unlockedAnimals.length, 2);
  assert.deepEqual(progress.unlockedAnimals, progress.animalOrder.slice(0, 2));
  assert.equal(getNextLockedAnimal(0, progress.animalOrder)?.animalId, progress.animalOrder[2]);

  // Verify two different RNG seeds can produce different animal sequences
  const orderA = createInitialProgress('toddler', () => 0.1).animalOrder;
  const orderB = createInitialProgress('toddler', () => 0.9).animalOrder;
  assert.notDeepEqual(orderA, orderB);

  const mission1 = createVisitMission(
    progress.unlockedAnimals[0],
    progress.unlockedAnimals[1],
    'toddler',
    0,
    () => 0.3
  );
  const res1 = applyVisitCompletion(progress, mission1, 1000);
  progress = res1.nextProgress;
  assert.equal(res1.newlyUnlockedAnimalId, null);
  assert.equal(progress.visitsCompleted, 1);
  assert.equal(progress.stars, 1);
  assert.equal(progress.giftShelf.length, 2); // 1 given + 1 received

  const mission2 = createVisitMission(
    progress.unlockedAnimals[1],
    progress.unlockedAnimals[0],
    'toddler',
    1,
    () => 0.5
  );
  const res2 = applyVisitCompletion(progress, mission2, 2000);
  progress = res2.nextProgress;
  assert.equal(res2.newlyUnlockedAnimalId, progress.animalOrder[2]);
  assert.ok(progress.unlockedAnimals.includes(progress.animalOrder[2]));

  // Complete up to 14 visits to unlock all 9 animals
  for (let i = 2; i < 14; i++) {
    const m = createVisitMission(
      progress.unlockedAnimals[0],
      progress.unlockedAnimals[1],
      'toddler',
      i,
      () => 0.4
    );
    progress = applyVisitCompletion(progress, m, 3000 + i * 100).nextProgress;
  }
  assert.equal(progress.unlockedAnimals.length, ANIMALS.length);
  assert.equal(getNextLockedAnimal(progress.visitsCompleted, progress.animalOrder), null);
});

test('All 33 Ukrainian letters and numbers 1-10 have explicit spoken labels without TTS abbreviation traps', () => {
  for (const entry of UKRAINIAN_ALPHABET) {
    assert.ok(spokenLetterLabel(entry.letter).length > 0);
  }
  assert.equal(spokenLetterLabel('М'), 'Ем');
  assert.equal(spokenLetterLabel('Ґ'), 'Ґе');
  assert.equal(spokenLetterLabel('Ь'), 'М’який знак');
  assert.equal(spokenNumberLabel(3), 'Три');
  assert.equal(spokenNumberLabel(10), 'Десять');

  assert.equal(prepareSpeechText('Літера О.'), 'Літера о!');
  assert.equal(prepareSpeechText('Літера, О.'), 'Літера, о!');
  assert.equal(prepareSpeechText('Літера І.'), 'Літера і!');
  assert.equal(
    prepareSpeechText('Яку літеру ми запам’ятали на листівочці?'),
    'Яку літеру ми запам’ятали на листі\u0301вочці?'
  );
  assert.equal(prepareSpeechText('Обери число з листівочки'), 'Обери число з листі\u0301вочки');
  assert.equal(prepareSpeechText('Солодка малинка'), 'Солодка мали\u0301нка');
  assert.equal(prepareSpeechText('Запам’ятай запрошення!'), 'Запам’ята\u0301й запрошення!');
  assert.equal(prepareSpeechText("запам'ятай"), "запам'ята\u0301й");
  assert.equal(prepareSpeechText('Медова цукерка'), 'Медова цуке\u0301рка');
  assert.equal(prepareSpeechText('Оленятко дуже раде'), 'Оленя\u0301тко дуже раде');
  assert.equal(prepareSpeechText('Грибочок'), 'Грибо\u0301чок');
  assert.equal(prepareSpeechText('Совеня дуже раде подарунку!'), 'Совеня\u0301 дуже раде подарунку!');
  assert.equal(prepareSpeechText('Ми біля хатинки Совеняти!'), 'Ми біля хатинки Совеня\u0301ти!');
  assert.equal(prepareSpeechText('Ескімо'), 'Ескімо\u0301');
  assert.equal(prepareSpeechText('Індик'), 'Інди\u0301к');
  assert.equal(prepareSpeechText('Свіжа капустка'), 'Свіжа капу\u0301стка');
  assert.equal(prepareSpeechText('Рум’яний пиріжок'), 'Рум’яний пиріжо\u0301к');
  assert.equal(prepareSpeechText('Яблучний пеньок'), 'Яблучний пеньо\u0301к');
  assert.equal(prepareSpeechText('на пеньок'), 'на пеньо\u0301к');
  assert.equal(prepareSpeechText('Узвар'), 'Узва\u0301р');
  assert.equal(prepareSpeechText('Автобус'), 'Авто\u0301бус');
  assert.equal(prepareSpeechText('Горішок'), 'Горі\u0301шок');
  assert.equal(prepareSpeechText('Лимон'), 'Лимо\u0301н');
  assert.equal(prepareSpeechText('Чобіток'), 'Чобіто\u0301к');
  assert.equal(prepareSpeechText('Ця літера потрібна для гостя! Залиш на столі!'), 'Ця літера потрібна для гостя! Зали\u0301ш на столі!');
  assert.equal(prepareSpeechText('залиш першу'), 'зали\u0301ш першу');
  assert.equal(prepareSpeechText('Залишилося прибрати 2'), 'Залишилося прибрати 2');
  assert.equal(prepareSpeechText('Ведмедик любить малинку'), 'Ведмедик любить мали\u0301нку');
  assert.equal(prepareSpeechText('Оленятко любить цукерку'), 'Оленя\u0301тко любить цуке\u0301рку');
  assert.equal(prepareSpeechText('Зайчик любить капустку'), 'Зайчик любить капу\u0301стку');
  assert.equal(prepareSpeechText('Це Диня — на літеру Д.'), 'Це Диня — на літеру Де');
  assert.equal(prepareSpeechText('Шукаємо'), 'Шука\u0301ємо');
  assert.equal(prepareSpeechText('Шукаймо слова на літеру М!'), 'Шука\u0301ймо слова на літеру Ем!');
  assert.equal(prepareSpeechText('Шукаймо слова на літеру А!'), 'Шука\u0301ймо слова на літеру а!');
  assert.equal(prepareSpeechText('на літеру О.'), 'на літеру о!');
  assert.equal(prepareSpeechText('Борсучок'), 'Борсучо\u0301к');
  assert.equal(prepareSpeechText('Ми біля хатинки Борсучка!'), 'Ми біля хатинки Борсучка\u0301!');
  assert.equal(prepareSpeechText('для Борсучку'), 'для Борсучку\u0301');
  assert.equal(prepareSpeechText('Прибери зайві літери!'), 'Прибери\u0301 зайві літери!');
  assert.equal(
    prepareSpeechText('Порахуй частування і прибери зайві числа!'),
    'Порахуй частування і прибери\u0301 зайві числа!'
  );
  assert.equal(prepareSpeechText('Ведмедик Топтижко'), 'Ведмедик Топти\u0301жко');
  assert.equal(prepareSpeechText('для Топтижка і Топтижку'), 'для Топти\u0301жка і Топти\u0301жку');
  assert.equal(prepareSpeechText('Привіт! Завітаймо у гості!'), 'Привіт! Завіта\u0301ймо у гості!');
  assert.equal(prepareSpeechText('Завітаємо разом!'), 'Завіта\u0301ємо разом!');
  assert.equal(prepareSpeechText('Мохова оселя'), 'Мо\u0301хова оселя');
  assert.equal(prepareSpeechText('у Моховій оселі та Мохової оселі'), 'у Мо\u0301ховій оселі та Мо\u0301хової оселі');
  assert.equal(prepareSpeechText('в Мохову оселю'), 'в Мо\u0301хову оселю');
  assert.equal(getTreatById('honey').treatWord, 'Медок');
  assert.equal(getTreatById('pear').accusativeTreatWord, 'грушку');
  assert.equal(getTreatById('pear').accusativeGiftTitle, 'соковиту грушку');
  assert.equal(getTreatById('carrot').accusativeTreatWord, 'моркву');
  for (const treat of TREATS) {
    assert.ok(treat.accusativeTreatWord.length > 0, `Missing accusativeTreatWord for ${treat.id}`);
    assert.ok(treat.accusativeGiftTitle.length > 0, `Missing accusativeGiftTitle for ${treat.id}`);
  }
  const honeyMission = createVisitMission('bunny', 'bear', 'toddler', 0, () => 0.4);
  assert.equal(honeyMission.targetLetterWord, 'Медок');
});

test('COUNTING_OBJECTS excludes all animals and cottages and has 37 unique items', () => {
  assert.equal(COUNTING_OBJECTS.length, 37);
  const ids = new Set(COUNTING_OBJECTS.map((o) => o.id));
  assert.equal(ids.size, 37);
  for (const obj of COUNTING_OBJECTS) {
    assert.ok(!obj.imageUrl.includes('animal_'), `Unexpected animal image: ${obj.imageUrl}`);
    assert.ok(!obj.imageUrl.includes('cottage_'), `Unexpected cottage image: ${obj.imageUrl}`);
    for (const excluded of ['alpha_ye', 'alpha_u', 'alpha_soft', 'alpha_i']) {
      assert.ok(!obj.imageUrl.includes(excluded), `Excluded animal alphabet image: ${obj.imageUrl}`);
    }
  }
});

test('createNumberIllustration produces equal-probability simple, addition, and subtraction variants', () => {
  const fixedRng = (first: number, rest = 0.25) => {
    let called = false;
    return () => {
      if (!called) {
        called = true;
        return first;
      }
      return rest;
    };
  };

  // For target >= 2, [0, 1/3) -> simple, [1/3, 2/3) -> addition, [2/3, 1) -> subtraction
  const simple = createNumberIllustration(7, fixedRng(0.1));
  assert.equal(simple.variant, 'simple');
  assert.equal(simple.expression, null);
  assert.equal(simple.firstGroupCount, 7);
  assert.equal(simple.secondGroupCount, 0);
  assert.equal(simple.secondItem, null);

  const addition = createNumberIllustration(7, fixedRng(0.45));
  assert.equal(addition.variant, 'addition');
  assert.ok(addition.firstGroupCount >= 1 && addition.secondGroupCount >= 1);
  assert.equal(addition.firstGroupCount + addition.secondGroupCount, 7);
  assert.ok(addition.secondItem && addition.secondItem.id !== addition.firstItem.id);
  assert.equal(addition.expression, `${addition.firstGroupCount} + ${addition.secondGroupCount}`);

  const subtraction = createNumberIllustration(7, fixedRng(0.8));
  assert.equal(subtraction.variant, 'subtraction');
  assert.equal(subtraction.firstGroupCount, 7);
  assert.ok(subtraction.secondGroupCount >= 1);
  assert.equal(subtraction.secondItem, null);
  assert.equal(
    subtraction.expression,
    `${7 + subtraction.secondGroupCount} - ${subtraction.secondGroupCount}`
  );

  // Target 1 splits evenly between simple and subtraction
  const oneSimple = createNumberIllustration(1, fixedRng(0.2));
  assert.equal(oneSimple.variant, 'simple');
  assert.equal(oneSimple.expression, null);
  assert.equal(oneSimple.firstGroupCount, 1);

  const oneSub = createNumberIllustration(1, fixedRng(0.75));
  assert.equal(oneSub.variant, 'subtraction');
  assert.equal(oneSub.firstGroupCount, 1);
  assert.ok(oneSub.secondGroupCount >= 1);
  assert.equal(oneSub.expression, `${1 + oneSub.secondGroupCount} - ${oneSub.secondGroupCount}`);
});

test('Every animal has two distinct favorite treats that alternate across visits', () => {
  for (const animal of ANIMALS) {
    assert.equal(animal.favoriteTreatIds.length, 2, `${animal.id} should have 2 treats`);
    assert.notEqual(
      animal.favoriteTreatIds[0],
      animal.favoriteTreatIds[1],
      `${animal.id} treats should be distinct`
    );
    assert.equal(getTreatForAnimalVisit(animal, 0).id, animal.favoriteTreatIds[0]);
    assert.equal(getTreatForAnimalVisit(animal, 1).id, animal.favoriteTreatIds[1]);
    assert.equal(getTreatForAnimalVisit(animal, 2).id, animal.favoriteTreatIds[0]);
  }

  const bear = getAnimalById('bear');
  const bunny = getAnimalById('bunny');
  const m0 = createVisitMission('bunny', 'bear', 'explorer', 0, () => 0.4, 0, 0);
  const m1 = createVisitMission('bunny', 'bear', 'explorer', 1, () => 0.4, 1, 1);
  const m2 = createVisitMission('bunny', 'bear', 'explorer', 2, () => 0.4, 2, 2);

  assert.equal(m0.treatId, bear.favoriteTreatIds[0]);
  assert.equal(m1.treatId, bear.favoriteTreatIds[1]);
  assert.equal(m2.treatId, bear.favoriteTreatIds[0]);
  assert.equal(m0.hostPrep?.guestTreatId, bunny.favoriteTreatIds[0]);
  assert.equal(m1.hostPrep?.guestTreatId, bunny.favoriteTreatIds[1]);
  assert.equal(m2.hostPrep?.guestTreatId, bunny.favoriteTreatIds[0]);

  let progress = createInitialProgress('toddler', () => 0.2);
  assert.equal(getAnimalTreatTurnCount(progress.giftShelf, 'bear'), 0);
  progress = applyVisitCompletion(progress, m0, 1000).nextProgress;
  assert.equal(getAnimalTreatTurnCount(progress.giftShelf, 'bear'), 1);
  progress = applyVisitCompletion(progress, m1, 2000).nextProgress;
  assert.equal(getAnimalTreatTurnCount(progress.giftShelf, 'bear'), 2);
});

test('pickRandomNextHost excludes nextGuestId and picks randomly across unlocked animals', () => {
  const unlocked = ['bunny', 'bear', 'fox', 'owl'] as const;
  const candidates = ['bunny', 'bear', 'owl'];

  const pickedFirst = pickRandomNextHost([...unlocked], 'fox', () => 0.0);
  const pickedMid = pickRandomNextHost([...unlocked], 'fox', () => 0.5);
  const pickedLast = pickRandomNextHost([...unlocked], 'fox', () => 0.99);

  assert.equal(pickedFirst, candidates[0]);
  assert.equal(pickedMid, candidates[1]);
  assert.equal(pickedLast, candidates[2]);
  assert.notEqual(pickedFirst, 'fox');
  assert.notEqual(pickedMid, 'fox');
  assert.notEqual(pickedLast, 'fox');
});

test('All 33 Ukrainian letters have at least three distinct words and existing illustrations', () => {
  for (const entry of UKRAINIAN_ALPHABET) {
    const variants = getLetterVariants(entry);
    assert.ok(variants.length >= 3 && variants.length <= 6, `${entry.letter} has unexpected variant count ${variants.length}`);
    assert.ok(entry.word.length > 0);
    assert.ok(entry.secondWord.word.length > 0);
    assert.ok(entry.thirdWord.word.length > 0);

    const uniqueWords = new Set(variants.map((v) => v.word));
    const uniqueImages = new Set(variants.map((v) => v.imageUrl));
    assert.equal(uniqueWords.size, variants.length, `${entry.letter} must have distinct words`);
    assert.equal(uniqueImages.size, variants.length, `${entry.letter} must have distinct illustrations`);

    if (entry.letter !== 'И' && entry.letter !== 'Ь') {
      for (const v of variants) {
        assert.equal(
          v.word.charAt(0).toUpperCase(),
          entry.letter,
          `Word "${v.word}" must start with "${entry.letter}"`
        );
      }
    }

    for (const v of variants) {
      const diskPath = path.join(process.cwd(), v.imageUrl.replace(/^\//, ''));
      assert.ok(fs.existsSync(diskPath), `Missing image file on disk for ${entry.letter}: ${diskPath}`);
    }

    for (let i = 0; i < variants.length; i++) {
      assert.equal(getLetterVariant(entry, i).word, variants[i]!.word);
    }
  }
});

test('createVisitMission can select all alphabet words', () => {
  const lowRngMission = createVisitMission('bunny', 'bear', 'toddler', 1, () => 0.05);
  const midRngMission = createVisitMission('bunny', 'bear', 'toddler', 1, () => 0.45);
  const highRngMission = createVisitMission('bunny', 'bear', 'toddler', 1, () => 0.95);

  const lowVariants = getLetterVariants(getLetterInfo(lowRngMission.targetLetter));
  const midVariants = getLetterVariants(getLetterInfo(midRngMission.targetLetter));
  const highVariants = getLetterVariants(getLetterInfo(highRngMission.targetLetter));

  assert.equal(lowRngMission.targetLetterWord, lowVariants[Math.floor(0.05 * lowVariants.length)]!.word);
  assert.equal(midRngMission.targetLetterWord, midVariants[Math.floor(0.45 * midVariants.length)]!.word);
  assert.equal(highRngMission.targetLetterWord, highVariants[Math.floor(0.95 * highVariants.length)]!.word);
});

test('getNextAlphabetVariantMap cycles through 0, 1, 2 per letter', () => {
  let map: Record<string, number> = { А: 0 };

  const b1 = getNextAlphabetVariantMap(map, 'Б');
  assert.equal(b1.variantIndex, 0);
  map = b1.nextMap;

  const a2 = getNextAlphabetVariantMap(map, 'А');
  assert.equal(a2.variantIndex, 1);
  map = a2.nextMap;

  const a3 = getNextAlphabetVariantMap(map, 'А');
  assert.equal(a3.variantIndex, 2);
  map = a3.nextMap;

  const a4 = getNextAlphabetVariantMap(map, 'А');
  assert.equal(a4.variantIndex, 0);
  map = a4.nextMap;

  const b2 = getNextAlphabetVariantMap(map, 'Б');
  assert.equal(b2.variantIndex, 1);

  let expandedMap: Record<string, number> = {};
  const seen: number[] = [];
  for (let i = 0; i < 7; i++) {
    const step = getNextAlphabetVariantMap(expandedMap, 'А', 6);
    seen.push(step.variantIndex);
    expandedMap = step.nextMap;
  }
  assert.deepEqual(seen, [0, 1, 2, 3, 4, 5, 0]);
});

test('createVisitMission alternates choose_letter and pick_pictures with 6 valid options', () => {
  const m0 = createVisitMission('bunny', 'bear', 'toddler', 0, () => 0.2);
  const m1 = createVisitMission('bunny', 'bear', 'toddler', 1, () => 0.2);
  const m3 = createVisitMission('bunny', 'bear', 'explorer', 3, () => 0.8);

  assert.equal(m0.letterChallengeType, 'choose_letter');
  assert.equal(m1.letterChallengeType, 'pick_pictures');
  assert.equal(m3.letterChallengeType, 'pick_pictures');

  assert.equal(m1.letterPictureTargetCount, 2);
  assert.equal(m3.letterPictureTargetCount, 3);

  for (const mission of [m1, m3]) {
    assert.equal(mission.letterPictureOptions.length, 6);
    const targets = mission.letterPictureOptions.filter((o) => o.isTarget);
    const distractors = mission.letterPictureOptions.filter((o) => !o.isTarget);
    assert.equal(targets.length, mission.letterPictureTargetCount);
    assert.equal(distractors.length, 6 - mission.letterPictureTargetCount);
    assert.equal(new Set(mission.letterPictureOptions.map((o) => o.word)).size, 6);

    for (const t of targets) {
      assert.equal(t.letter, mission.targetLetter);
      assert.equal(t.word.charAt(0).toUpperCase(), mission.targetLetter);
    }
    for (const d of distractors) {
      assert.notEqual(d.letter, mission.targetLetter);
      assert.notEqual(d.word.charAt(0).toUpperCase(), mission.targetLetter);
    }
  }

  const picOptions = createLetterPictureChallenge('К', 3, () => 0.4);
  const targetPics = picOptions.filter((o) => o.isTarget);
  const distractorPic = picOptions.find((o) => !o.isTarget)!;

  const badTap = evaluateLetterPictureTap(picOptions, 3, [], distractorPic.id);
  assert.equal(badTap.accepted, false);
  assert.equal(badTap.completed, false);
  assert.deepEqual(badTap.nextIds, []);
  assert.deepEqual(badTap.spokenChunks, [
    `Це ${distractorPic.word}, на літеру ${spokenLetterLabel(distractorPic.letter)}.`,
    'Шукаймо слова на літеру Ка!',
  ]);

  let selected: string[] = [];
  for (let i = 0; i < targetPics.length; i++) {
    const res = evaluateLetterPictureTap(picOptions, 3, selected, targetPics[i].id);
    assert.equal(res.accepted, true);
    selected = res.nextIds;
    assert.equal(res.completed, i === targetPics.length - 1);
  }
});

test('shouldSpeakNumberSelection speaks only when switching to a different number', () => {
  assert.equal(shouldSpeakNumberSelection(3, 5), true);
  assert.equal(shouldSpeakNumberSelection(5, 5), false);
  assert.equal(shouldSpeakNumberSelection(5, 2), true);
  assert.equal(shouldSpeakNumberSelection(3, 3), false);
});

test('All 9 animals have existing storybook watercolor portraits, cottage, and door images on disk', () => {
  for (const animal of ANIMALS) {
    assert.ok(animal.imageUrl, `${animal.id} must have an imageUrl`);
    const portraitPath = path.join(process.cwd(), animal.imageUrl.replace(/^\//, ''));
    const cottagePath = path.join(process.cwd(), animal.cottageImageUrl.replace(/^\//, ''));
    const doorPath = path.join(process.cwd(), animal.doorImageUrl.replace(/^\//, ''));
    assert.ok(fs.existsSync(portraitPath), `Missing portrait for ${animal.id}: ${portraitPath}`);
    assert.ok(fs.existsSync(cottagePath), `Missing cottage for ${animal.id}: ${cottagePath}`);
    assert.ok(fs.existsSync(doorPath), `Missing door for ${animal.id}: ${doorPath}`);
  }
});

test('Bespoke dual-character visit scenes exist on disk for all 72 distinct (guest, host) pairs and return null for self-visits', () => {
  let pairCount = 0;
  for (const guest of ANIMALS) {
    for (const host of ANIMALS) {
      if (guest.id === host.id) {
        assert.equal(getVisitSceneImageUrl(guest.id, host.id), null);
        continue;
      }
      pairCount += 1;
      const url = getVisitSceneImageUrl(guest.id, host.id);
      assert.ok(url, `Expected bespoke visit scene for ${guest.id} -> ${host.id}`);
      const diskPath = path.join(process.cwd(), url.replace(/^\//, ''));
      assert.ok(fs.existsSync(diskPath), `Missing bespoke visit scene file: ${diskPath}`);
    }
  }

  assert.equal(pairCount, 72);
  assert.equal(Object.keys(VISIT_SCENE_IMAGES).length, 72);
});

test('pickVisitSceneStyle randomly chooses between custom_interior and cottage_overlay when interior exists', () => {
  assert.equal(pickVisitSceneStyle(false, () => 0.1), 'cottage_overlay');
  assert.equal(pickVisitSceneStyle(true, () => 0.1), 'custom_interior');
  assert.equal(pickVisitSceneStyle(true, () => 0.8), 'cottage_overlay');

  const interiorMission = createVisitMission('bunny', 'bear', 'toddler', 0, () => 0.2);
  const exteriorMission = createVisitMission('bunny', 'bear', 'toddler', 0, () => 0.9);
  assert.equal(interiorMission.sceneStyle, 'custom_interior');
  assert.equal(exteriorMission.sceneStyle, 'cottage_overlay');
});

test('aggregateGiftShelf collapses duplicate gifts and totals counts per gift across filters', () => {
  const entries = [
    {
      id: '1',
      direction: 'given' as const,
      giftVisual: 'apple' as const,
      title: '2 яблучка',
      count: 2,
      letter: 'Я',
      partnerAnimalId: 'hedgehog' as const,
      timestamp: 100,
    },
    {
      id: '2',
      direction: 'given' as const,
      giftVisual: 'apple' as const,
      title: '3 яблучка',
      count: 3,
      letter: 'Я',
      partnerAnimalId: 'hedgehog' as const,
      timestamp: 200,
    },
    {
      id: '3',
      direction: 'received' as const,
      giftVisual: 'apple' as const,
      title: 'Медове яблучко',
      count: 1,
      letter: 'Я',
      partnerAnimalId: 'hedgehog' as const,
      timestamp: 201,
    },
    {
      id: '4',
      direction: 'received' as const,
      giftVisual: 'star' as const,
      title: 'Чарівна зірочка',
      count: 1,
      letter: 'Я',
      partnerAnimalId: 'bunny' as const,
      timestamp: 150,
    },
    {
      id: '5',
      direction: 'received' as const,
      giftVisual: 'star' as const,
      title: 'Чарівна зірочка',
      count: 1,
      letter: 'Я',
      partnerAnimalId: 'fox' as const,
      timestamp: 300,
    },
  ];

  const all = aggregateGiftShelf(entries, 'all');
  assert.equal(all.length, 2);
  assert.equal(all[0].giftVisual, 'star');
  assert.equal(all[0].totalCount, 2);
  assert.equal(all[0].title, '2 зірочки');
  assert.deepEqual(all[0].receivedPartnerIds, ['bunny', 'fox']);

  assert.equal(all[1].giftVisual, 'apple');
  assert.equal(all[1].totalCount, 6);
  assert.equal(all[1].givenCount, 5);
  assert.equal(all[1].receivedCount, 1);
  assert.equal(all[1].title, '6 яблучок');

  const receivedOnly = aggregateGiftShelf(entries, 'received');
  assert.equal(receivedOnly.length, 2);
  assert.equal(receivedOnly[1].totalCount, 1);
  assert.equal(receivedOnly[1].title, '1 яблучко');

  const givenOnly = aggregateGiftShelf(entries, 'given');
  assert.equal(givenOnly.length, 1);
  assert.equal(givenOnly[0].totalCount, 5);
  assert.equal(givenOnly[0].title, '5 яблучок');
});

test('Packing tray and basket preserve exact slot positions without shifting remaining treats', () => {
  let state = createPackingTrayState(6);
  assert.deepEqual(state.traySlots, [true, true, true, true, true, true]);
  assert.deepEqual(state.basketSlots, [null, null, null, null, null, null]);
  assert.equal(getBasketTreatCount(state), 0);

  // Clicking slot 2 removes ONLY slot 2 from the tray, leaving slot 2 empty and 0,1,3,4,5 intact
  let step = moveTrayTreatToBasket(state, 2);
  assert.equal(step.moved, true);
  assert.equal(step.basketCount, 1);
  state = step.nextState;
  assert.deepEqual(state.traySlots, [true, true, false, true, true, true]);
  assert.deepEqual(state.basketSlots, [2, null, null, null, null, null]);

  // Clicking slot 0 removes ONLY slot 0 from the tray
  step = moveTrayTreatToBasket(state, 0);
  state = step.nextState;
  assert.deepEqual(state.traySlots, [false, true, false, true, true, true]);
  assert.deepEqual(state.basketSlots, [2, 0, null, null, null, null]);

  // Clicking slot 4 removes ONLY slot 4 from the tray
  step = moveTrayTreatToBasket(state, 4);
  state = step.nextState;
  assert.deepEqual(state.traySlots, [false, true, false, true, false, true]);
  assert.deepEqual(state.basketSlots, [2, 0, 4, null, null, null]);

  // Clicking an already-empty tray slot is a no-op
  const noop = moveTrayTreatToBasket(state, 2);
  assert.equal(noop.moved, false);

  // Clicking basket slot 0 removes ONLY basket slot 0, leaving basket slots 1 and 2 in place
  // and returning the treat to its original tray slot 2
  const ret = returnBasketTreatToTray(state, 0);
  assert.equal(ret.moved, true);
  assert.equal(ret.basketCount, 2);
  state = ret.nextState;
  assert.deepEqual(state.basketSlots, [null, 0, 4, null, null, null]);
  assert.deepEqual(state.traySlots, [false, true, true, true, false, true]);
});

test('splitIntoBalancedRows distributes items evenly across 1, 2, or 3 rows without 1-2 item orphan rows', () => {
  const mk = (n: number) => Array.from({ length: n }, (_, i) => i);

  assert.deepEqual(splitIntoBalancedRows([], 4), []);
  assert.deepEqual(
    splitIntoBalancedRows(mk(4), 4).map((r) => r.length),
    [4]
  );
  assert.deepEqual(
    splitIntoBalancedRows(mk(5), 4).map((r) => r.length),
    [3, 2]
  );
  assert.deepEqual(
    splitIntoBalancedRows(mk(6), 4).map((r) => r.length),
    [3, 3]
  );
  assert.deepEqual(
    splitIntoBalancedRows(mk(7), 4).map((r) => r.length),
    [4, 3]
  );
  assert.deepEqual(
    splitIntoBalancedRows(mk(9), 4).map((r) => r.length),
    [3, 3, 3]
  );
  assert.deepEqual(
    splitIntoBalancedRows(mk(10), 4).map((r) => r.length),
    [4, 3, 3]
  );
  assert.deepEqual(
    splitIntoBalancedRows(mk(11), 4).map((r) => r.length),
    [4, 4, 3]
  );

  // maxPerRow = 5 (host prep & numbers visual)
  assert.deepEqual(
    splitIntoBalancedRows(mk(6), 5).map((r) => r.length),
    [3, 3]
  );
  assert.deepEqual(
    splitIntoBalancedRows(mk(7), 5).map((r) => r.length),
    [4, 3]
  );
  assert.deepEqual(
    splitIntoBalancedRows(mk(9), 5).map((r) => r.length),
    [5, 4]
  );
  assert.deepEqual(
    splitIntoBalancedRows(mk(11), 5).map((r) => r.length),
    [4, 4, 3]
  );

  // maxPerRow = 6 (wide screens: 6 -> 6, 9 -> 5+4, 11 -> 6+5, 12 -> 6+6)
  assert.deepEqual(
    splitIntoBalancedRows(mk(6), 6).map((r) => r.length),
    [6]
  );
  assert.deepEqual(
    splitIntoBalancedRows(mk(9), 6).map((r) => r.length),
    [5, 4]
  );
  assert.deepEqual(
    splitIntoBalancedRows(mk(11), 6).map((r) => r.length),
    [6, 5]
  );
  assert.deepEqual(
    splitIntoBalancedRows(mk(12), 6).map((r) => r.length),
    [6, 6]
  );
});

test('pickRandomInitialVisitPair selects a random distinct guest and host among unlocked animals', () => {
  const unlocked: AnimalId[] = ['bunny', 'bear', 'fox', 'hedgehog'];
  const seenPairs = new Set<string>();

  for (let i = 0; i < 20; i++) {
    const rngVal = (i * 0.17) % 1;
    const pair = pickRandomInitialVisitPair(unlocked, () => rngVal);
    assert.ok(unlocked.includes(pair.guestId));
    assert.ok(unlocked.includes(pair.hostId));
    assert.notEqual(pair.guestId, pair.hostId);
    seenPairs.add(`${pair.guestId}->${pair.hostId}`);
  }
  assert.ok(seenPairs.size > 1, 'Expected multiple distinct pairs across seeds');

  // With two unlocked animals, both directions can be chosen
  const pairA = pickRandomInitialVisitPair(['bunny', 'bear'], () => 0.1);
  const pairB = pickRandomInitialVisitPair(['bunny', 'bear'], () => 0.9);
  assert.deepEqual(pairA, { guestId: 'bunny', hostId: 'bear' });
  assert.deepEqual(pairB, { guestId: 'bear', hostId: 'bunny' });
});

test('Hosts have an expanded assortment of return gifts and pickReturnGiftVisual avoids repeating already received items', () => {
  const uniqueAcrossHosts = new Set<string>();
  for (const animal of ANIMALS) {
    assert.ok(
      animal.returnGiftIds.length >= 8,
      `Expected >= 8 return gifts for ${animal.id}, got ${animal.returnGiftIds.length}`
    );
    for (const giftId of animal.returnGiftIds) {
      assert.ok(RETURN_GIFT_NAMES[giftId], `Missing RETURN_GIFT_NAMES entry for ${giftId}`);
      assert.equal(getTreatById(giftId).id, giftId, `Missing TREATS entry for ${giftId}`);
      uniqueAcrossHosts.add(giftId);
    }
  }
  assert.ok(
    uniqueAcrossHosts.size >= 34,
    `Expected >= 34 distinct return gifts across all hosts, got ${uniqueAcrossHosts.size}`
  );
  assert.ok(TREATS.length >= 43, `Expected >= 43 total treat/gift items, got ${TREATS.length}`);

  for (const file of [
    '/src/assets/images/items/music_box.webp',
    '/src/assets/images/items/kite.webp',
    '/src/assets/images/items/pinwheel.webp',
    '/src/assets/images/items/wreath.webp',
    '/src/assets/images/items/umbrella.webp',
    '/src/assets/images/items/compass.webp',
  ]) {
    const absPath = path.join(process.cwd(), file.replace(/^\//, ''));
    assert.ok(fs.existsSync(absPath), `Missing generated gift image on disk: ${file}`);
  }

  const bear = getAnimalById('bear');
  const firstSeven = bear.returnGiftIds.slice(0, 7);
  const eighth = bear.returnGiftIds[7];
  assert.equal(pickReturnGiftVisual(bear, 0, firstSeven, () => 0), eighth);

  const missionWithHistory = createVisitMission('bunny', 'bear', 'toddler', 2, () => 0, 0, 0, firstSeven);
  assert.equal(missionWithHistory.returnGiftVisual, eighth);
});

test('getCelebrateSpeechChunks announces the gifted surprise item right after "сюрприз" and stresses new gift words cleanly', () => {
  const fox = getAnimalById('fox');
  const chunks = getCelebrateSpeechChunks(fox, 'Музична скринька');
  assert.deepEqual(chunks, [
    'Ура!',
    'Лисичка дуже рада подарунку!',
    'І дарує тобі сюрприз!',
    'Це музична скринька!',
  ]);
  assert.equal(prepareSpeechText('Це музична скринька!'), 'Це музи\u0301чна скринька!');
  assert.equal(prepareSpeechText('Це веселий вітрячок!'), 'Це веселий вітрячо\u0301к!');
  assert.equal(prepareSpeechText('Це квітковий віночок!'), 'Це квітковий віно\u0301чок!');
  assert.equal(prepareSpeechText('Це веселкова парасолька!'), 'Це веселкова парасо\u0301лька!');
  assert.equal(prepareSpeechText('Це стигла вишенька!'), 'Це стигла ви\u0301шенька!');
  assert.equal(prepareSpeechText('Це лісова іграшка!'), 'Це лісова і\u0301грашка!');
});

test('Complete 144-story collection covers all 72 animal pairs x 2 roles with 6-7 richer paragraphs and single-story lock', () => {
  assert.equal(ANIMAL_STORIES.length, 144);

  const ids = new Set<string>();
  const numbers = new Set<number>();
  const titles = new Set<string>();
  const keyTuples = new Set<string>();

  for (let i = 0; i < ANIMAL_STORIES.length; i++) {
    const story = ANIMAL_STORIES[i];
    assert.equal(story.number, i + 1, `Expected story at index ${i} to be #${i + 1}, got #${story.number}`);
    assert.ok(!ids.has(story.id), `Duplicate story id: ${story.id}`);
    assert.ok(!numbers.has(story.number), `Duplicate story number: ${story.number}`);
    assert.ok(!titles.has(story.title), `Duplicate story title: ${story.title}`);
    ids.add(story.id);
    numbers.add(story.number);
    titles.add(story.title);

    assert.notEqual(story.guestId, story.hostId);
    assert.equal(
      story.narratorId,
      story.narratorRole === 'guest' ? story.guestId : story.hostId
    );
    assert.equal(
      story.listenerId,
      story.narratorRole === 'guest' ? story.hostId : story.guestId
    );

    const tupleKey = `${story.guestId}->${story.hostId}:${story.narratorRole}`;
    assert.ok(!keyTuples.has(tupleKey), `Duplicate pair+role tuple: ${tupleKey}`);
    keyTuples.add(tupleKey);

    assert.ok(
      story.paragraphs.length >= 6 && story.paragraphs.length <= 7,
      `Story #${story.number} should have 6-7 paragraphs, got ${story.paragraphs.length}`
    );

    const wordCount = story.paragraphs
      .join(' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
    assert.ok(
      wordCount >= 220,
      `Story #${story.number} should have >= 220 words for longer paragraphs, got ${wordCount}`
    );
  }

  // Verify every single one of the 72 distinct (guestId, hostId) pairs has both Guest and Host stories
  let pairCount = 0;
  for (const guest of ANIMALS) {
    for (const host of ANIMALS) {
      if (guest.id === host.id) continue;
      pairCount += 1;
      const pairStories = getStoriesForVisitPair(guest.id, host.id);
      assert.ok(pairStories.guestStory, `Missing guest story for ${guest.id} -> ${host.id}`);
      assert.ok(pairStories.hostStory, `Missing host story for ${guest.id} -> ${host.id}`);
      assert.equal(pairStories.guestStory.narratorId, guest.id);
      assert.equal(pairStories.guestStory.listenerId, host.id);
      assert.equal(pairStories.hostStory.narratorId, host.id);
      assert.equal(pairStories.hostStory.listenerId, guest.id);
      assert.equal(hasStoriesForVisitPair(guest.id, host.id), true);
      assert.equal(getStoryForVisit(guest.id, host.id, 'guest')?.id, pairStories.guestStory.id);
      assert.equal(getStoryForVisit(guest.id, host.id, 'host')?.id, pairStories.hostStory.id);
      assert.equal(shouldShowStoryButton(0, guest.id, host.id), true);
      assert.equal(shouldShowStoryButton(1, guest.id, host.id), false);
    }
  }
  assert.equal(pairCount, 72);

  // Verify one-story-per-visit chooser lock
  const sampleStory = getStoryForVisit('bear', 'fox', 'guest');
  assert.ok(sampleStory);
  assert.equal(canOpenStoryChooser(0, 'bear', 'fox', null), true);
  assert.equal(canOpenStoryChooser(0, 'bear', 'fox', sampleStory), false);
  assert.equal(canOpenStoryChooser(1, 'bear', 'fox', null), false);
});

test('PWA icon assets exist on disk and device detection helpers work reliably', () => {
  for (const iconFile of [
    'public/favicon.ico',
    'public/pwa-192x192.png',
    'public/pwa-512x512.png',
    'public/pwa-maskable-512x512.png',
    'public/apple-touch-icon.png',
  ]) {
    const absPath = path.join(process.cwd(), iconFile);
    assert.ok(fs.existsSync(absPath), `Missing PWA icon on disk: ${iconFile}`);
    assert.ok(fs.statSync(absPath).size > 500, `PWA icon file looks empty: ${iconFile}`);
  }

  assert.equal(
    isIOSUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)'),
    true
  );
  assert.equal(
    isIOSUserAgent('Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)'),
    true
  );
  assert.equal(
    isIOSUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36'),
    false
  );
  assert.equal(isStandaloneDisplayMode(), false);
});

test('Story completion tracking, author collection lookup, and unread-first visit chooser ordering work cleanly', () => {
  const initial = createInitialProgress('toddler', () => 0.42);
  assert.deepEqual(initial.readStoryIds, []);

  const guestStory = getStoryForVisit('bunny', 'squirrel', 'guest')!;
  const hostStory = getStoryForVisit('bunny', 'squirrel', 'host')!;
  assert.ok(guestStory && hostStory);

  // Neither read: guest first, neither flagged read or recommended-new
  const bothUnread = getOrderedStoriesForVisitChooser('bunny', 'squirrel', []);
  assert.equal(bothUnread.length, 2);
  assert.equal(bothUnread[0].story.id, guestStory.id);
  assert.equal(bothUnread[1].story.id, hostStory.id);
  assert.equal(bothUnread[0].isRead, false);
  assert.equal(bothUnread[0].isRecommendedNew, false);

  // Mark guest story read (and test idempotency)
  let readIds = updateReadStoryIds([], guestStory.id, true);
  readIds = updateReadStoryIds(readIds, guestStory.id, true);
  assert.deepEqual(readIds, [guestStory.id]);
  assert.equal(isStoryRead(readIds, guestStory.id), true);
  assert.equal(isStoryRead(readIds, hostStory.id), false);

  // Author collection lookup returns bunny's story under bunny, not squirrel
  const bunnyCollection = getReadStoriesByAuthor(readIds, 'bunny');
  assert.deepEqual(
    bunnyCollection.map((s) => s.id),
    [guestStory.id]
  );
  assert.deepEqual(getReadStoriesByAuthor(readIds, 'squirrel'), []);

  // Repeat analogous visit (bunny -> squirrel): unread host story MUST come BEFORE read guest story
  const hostFirst = getOrderedStoriesForVisitChooser('bunny', 'squirrel', readIds);
  assert.equal(hostFirst[0].story.id, hostStory.id);
  assert.equal(hostFirst[0].isRead, false);
  assert.equal(hostFirst[0].isRecommendedNew, true);
  assert.equal(hostFirst[1].story.id, guestStory.id);
  assert.equal(hostFirst[1].isRead, true);
  assert.equal(hostFirst[1].isRecommendedNew, false);

  // Reverse case: only host story is read -> unread guest story stays first and is recommended
  const onlyHostRead = updateReadStoryIds([], hostStory.id, true);
  const guestFirst = getOrderedStoriesForVisitChooser('bunny', 'squirrel', onlyHostRead);
  assert.equal(guestFirst[0].story.id, guestStory.id);
  assert.equal(guestFirst[0].isRead, false);
  assert.equal(guestFirst[0].isRecommendedNew, true);
  assert.equal(guestFirst[1].story.id, hostStory.id);
  assert.equal(guestFirst[1].isRead, true);

  // Both read: preserves standard guest -> host order, both flagged read
  const bothReadIds = updateReadStoryIds(readIds, hostStory.id, true);
  const bothRead = getOrderedStoriesForVisitChooser('bunny', 'squirrel', bothReadIds);
  assert.equal(bothRead[0].story.id, guestStory.id);
  assert.equal(bothRead[1].story.id, hostStory.id);
  assert.equal(bothRead[0].isRead, true);
  assert.equal(bothRead[1].isRead, true);
  assert.equal(bothRead[0].isRecommendedNew, false);

  // Unchecking removes story from read list cleanly
  const afterUncheck = updateReadStoryIds(bothReadIds, guestStory.id, false);
  assert.deepEqual(afterUncheck, [hostStory.id]);
});

test('selectGuestShiftingPreviousToHost moves previous guest into host slot on guest switch', () => {
  const unlocked: AnimalId[] = ['bunny', 'bear', 'squirrel', 'owl', 'badger'];

  // owl -> badger, select squirrel => squirrel -> owl
  const afterPickSquirrel = selectGuestShiftingPreviousToHost(
    { guestId: 'owl', hostId: 'badger' },
    'squirrel',
    unlocked
  );
  assert.deepEqual(afterPickSquirrel, { guestId: 'squirrel', hostId: 'owl' });

  // squirrel -> owl, select current host (owl) => owl -> squirrel (clean swap)
  const afterPickCurrentHost = selectGuestShiftingPreviousToHost(
    afterPickSquirrel,
    'owl',
    unlocked
  );
  assert.deepEqual(afterPickCurrentHost, { guestId: 'owl', hostId: 'squirrel' });

  // Selecting same guest preserves distinct host
  const afterSameGuest = selectGuestShiftingPreviousToHost(
    { guestId: 'owl', hostId: 'squirrel' },
    'owl',
    unlocked
  );
  assert.deepEqual(afterSameGuest, { guestId: 'owl', hostId: 'squirrel' });
});

test('Letters И and Ь use contains-letter pick_pictures challenges with distractors omitting the letter', () => {
  assert.equal(getLetterMatchMode('И'), 'contains');
  assert.equal(getLetterMatchMode('Ь'), 'contains');
  assert.equal(getLetterMatchMode('К'), 'starts_with');
  assert.equal(getLetterMatchMode('А'), 'starts_with');

  for (const letter of ['И', 'Ь'] as const) {
    for (const targetCount of [2, 3] as const) {
      const options = createLetterPictureChallenge(letter, targetCount, () => 0.37);
      assert.equal(options.length, 6);
      const targets = options.filter((o) => o.isTarget);
      const distractors = options.filter((o) => !o.isTarget);
      assert.equal(targets.length, targetCount);
      assert.equal(distractors.length, 6 - targetCount);
      assert.equal(new Set(options.map((o) => o.word)).size, 6);

      for (const t of targets) {
        assert.equal(t.letter, letter);
        assert.equal(
          wordContainsLetter(t.word, letter),
          true,
          `Target word "${t.word}" must contain "${letter}"`
        );
      }
      for (const d of distractors) {
        assert.notEqual(d.letter, letter);
        assert.equal(
          wordContainsLetter(d.word, letter),
          false,
          `Distractor word "${d.word}" must NOT contain "${letter}"`
        );
      }

      // Verify distractor tap feedback & completion speech use contains phrasing (no "на літеру Ь")
      const distractor = distractors[0]!;
      const badTap = evaluateLetterPictureTap(options, targetCount, [], distractor.id);
      assert.equal(badTap.accepted, false);
      assert.ok(!badTap.message.includes('на літеру'));
      assert.ok(badTap.spokenChunks.every((c) => !c.includes('на літеру')));

      let selected: string[] = [];
      for (let i = 0; i < targets.length; i++) {
        const goodTap = evaluateLetterPictureTap(options, targetCount, selected, targets[i].id);
        assert.equal(goodTap.accepted, true);
        selected = goodTap.nextIds;
        if (i === targets.length - 1) {
          assert.equal(goodTap.completed, true);
          assert.ok(!goodTap.message.includes('на літеру'));
          assert.ok(goodTap.spokenChunks.every((c) => !c.includes('на літеру')));
        }
      }
    }
  }

  // Verify explorer mode can draw И (idx 10/33 ≈ 0.32) and Ь (idx 30/33 ≈ 0.92) in createVisitMission
  const missionY = createVisitMission('bunny', 'bear', 'explorer', 1, () => 0.32);
  assert.equal(missionY.targetLetter, 'И');
  assert.equal(missionY.letterChallengeType, 'pick_pictures');
  assert.ok(missionY.letterPictureOptions.filter((o) => o.isTarget).every((o) => wordContainsLetter(o.word, 'И')));
  assert.ok(missionY.letterPictureOptions.filter((o) => !o.isTarget).every((o) => !wordContainsLetter(o.word, 'И')));

  const missionSoft = createVisitMission('bunny', 'bear', 'explorer', 1, () => 0.92);
  assert.equal(missionSoft.targetLetter, 'Ь');
  assert.equal(missionSoft.letterChallengeType, 'pick_pictures');
  assert.ok(missionSoft.letterPictureOptions.filter((o) => o.isTarget).every((o) => wordContainsLetter(o.word, 'Ь')));
  assert.ok(missionSoft.letterPictureOptions.filter((o) => !o.isTarget).every((o) => !wordContainsLetter(o.word, 'Ь')));
});

test('UI scale choices and normalizeUiScale default to auto and validate persistent presets', () => {
  const initial = createInitialProgress('toddler', () => 0.42);
  assert.equal(initial.uiScale, 'auto');

  assert.deepEqual(
    UI_SCALE_CHOICES.map((c) => c.value),
    ['auto', 0.75, 0.85, 1, 1.15]
  );

  assert.equal(normalizeUiScale('auto'), 'auto');
  assert.equal(normalizeUiScale(0.75), 0.75);
  assert.equal(normalizeUiScale(0.85), 0.85);
  assert.equal(normalizeUiScale(1), 1);
  assert.equal(normalizeUiScale(1.15), 1.15);

  assert.equal(normalizeUiScale(undefined), 'auto');
  assert.equal(normalizeUiScale(null), 'auto');
  assert.equal(normalizeUiScale(0.5), 'auto');
  assert.equal(normalizeUiScale('1.15'), 'auto');
});

test('getStoryParagraphTurns identifies narrator and listener dialogue turns and flags only the first paragraph of consecutive runs', () => {
  for (const story of ANIMAL_STORIES) {
    const turns = getStoryParagraphTurns(story);
    assert.equal(turns.length, story.paragraphs.length);
    assert.equal(turns[0].speakerRole, 'narrator', `Expected ${story.id} p0 to be narrator`);
    assert.equal(turns[0].isFirstInSequence, true);

    const listenerTurns = turns.filter((t) => t.speakerRole === 'listener');
    assert.equal(
      listenerTurns.length,
      1,
      `Expected 1 listener reply paragraph in ${story.id}, got ${listenerTurns.length}`
    );

    const lIdx = listenerTurns[0].index;
    assert.ok(lIdx >= 2 && lIdx <= turns.length - 2, `Unexpected listener index ${lIdx} in ${story.id}`);
    assert.equal(turns[lIdx].speakerId, story.listenerId);
    assert.equal(turns[lIdx].isFirstInSequence, true);

    for (let i = 1; i < turns.length; i++) {
      const expectedFirst = turns[i].speakerRole !== turns[i - 1].speakerRole;
      assert.equal(turns[i].isFirstInSequence, expectedFirst, `Mismatch isFirstInSequence in ${story.id} at ${i}`);
    }
  }

  // Consecutive multi-paragraph turns for both narrator and listener show avatar only on the 1st of each run
  const syntheticStory: AnimalStory = {
    id: 'synthetic',
    number: 999,
    guestId: 'bunny',
    hostId: 'bear',
    narratorRole: 'guest',
    narratorId: 'bunny',
    listenerId: 'bear',
    category: 'character_virtues',
    topic: 'Test',
    title: 'Test',
    paragraphs: [
      '— Привіт! — усміхнувся Зайчик.',
      '— Продовжую думку.',
      '— Справді? — здивувався Ведмедик.',
      '— І ще раз перепитав. — кивнув Ведмедик.',
      '— Так! — відповів Зайчик.',
      '— Ось так усе й було.',
    ],
  };

  const turns = getStoryParagraphTurns(syntheticStory);
  assert.deepEqual(
    turns.map((t) => ({ role: t.speakerRole, first: t.isFirstInSequence })),
    [
      { role: 'narrator', first: true },
      { role: 'narrator', first: false },
      { role: 'listener', first: true },
      { role: 'listener', first: false },
      { role: 'narrator', first: true },
      { role: 'narrator', first: false },
    ]
  );
});

test('Every story illustration uses an existing raster watercolor asset on disk with zero vector placeholders', () => {
  const validStoryIds = new Set(ANIMAL_STORIES.map((s) => s.id));
  const entries = Object.entries(STORY_ILLUSTRATIONS);
  assert.equal(entries.length, ANIMAL_STORIES.length, `Expected all ${ANIMAL_STORIES.length} stories illustrated, got ${entries.length}`);
  assert.equal(entries.length, 144);

  for (const [storyId, spec] of entries) {
    assert.ok(validStoryIds.has(storyId), `Unknown storyId in STORY_ILLUSTRATIONS: ${storyId}`);
    assert.equal(spec.kind, 'image');
    assert.ok(spec.caption.trim().length > 0, `Empty caption for ${storyId}`);
    assert.ok(spec.alt.trim().length > 0, `Empty alt text for ${storyId}`);
    assert.ok(
      spec.imageUrl.startsWith('/src/assets/images/') && !spec.imageUrl.endsWith('.svg'),
      `Story illustration must be a raster image, got ${spec.imageUrl}`
    );
    const absPath = path.join(process.cwd(), spec.imageUrl.replace(/^\//, ''));
    assert.ok(fs.existsSync(absPath), `Missing raster illustration on disk for ${storyId}: ${absPath}`);
  }

  for (const expectedId of [
    '003_bunny_to_hedgehog_guest',
    '004_bunny_to_squirrel_guest',
    '005_bunny_to_owl_guest',
    '007_bunny_to_badger_guest',
    '009_bunny_to_bear_host',
    '011_bunny_to_hedgehog_host',
    '012_bunny_to_squirrel_host',
    '013_bunny_to_owl_host',
    '014_bunny_to_mouse_host',
    '015_bunny_to_badger_host',
    '016_bunny_to_deer_host',
    '018_bear_to_fox_guest',
    '019_bear_to_hedgehog_guest',
    '020_bear_to_squirrel_guest',
    '021_bear_to_owl_guest',
    '022_bear_to_mouse_guest',
    '024_bear_to_deer_guest',
    '025_bear_to_bunny_host',
    '026_bear_to_fox_host',
    '027_bear_to_hedgehog_host',
    '029_bear_to_owl_host',
    '030_bear_to_mouse_host',
    '032_bear_to_deer_host',
    '033_fox_to_bunny_guest',
    '034_fox_to_bear_guest',
    '036_fox_to_squirrel_guest',
    '037_fox_to_owl_guest',
    '038_fox_to_mouse_guest',
    '040_fox_to_deer_guest',
    '041_fox_to_bunny_host',
    '044_fox_to_squirrel_host',
    '045_fox_to_owl_host',
    '046_fox_to_mouse_host',
    '047_fox_to_badger_host',
    '048_fox_to_deer_host',
    '049_hedgehog_to_bunny_guest',
    '052_hedgehog_to_squirrel_guest',
    '053_hedgehog_to_owl_guest',
    '054_hedgehog_to_mouse_guest',
    '055_hedgehog_to_badger_guest',
    '056_hedgehog_to_deer_guest',
    '057_hedgehog_to_bunny_host',
    '059_hedgehog_to_fox_host',
    '060_hedgehog_to_squirrel_host',
    '061_hedgehog_to_owl_host',
    '064_hedgehog_to_deer_host',
    '066_squirrel_to_bear_guest',
    '069_squirrel_to_owl_guest',
    '070_squirrel_to_mouse_guest',
    '071_squirrel_to_badger_guest',
    '072_squirrel_to_deer_guest',
    '073_squirrel_to_bunny_host',
    '074_squirrel_to_bear_host',
    '076_squirrel_to_hedgehog_host',
    '077_squirrel_to_owl_host',
    '079_squirrel_to_badger_host',
    '080_squirrel_to_deer_host',
    '081_owl_to_bunny_guest',
    '082_owl_to_bear_guest',
    '085_owl_to_squirrel_guest',
    '088_owl_to_deer_guest',
    '089_owl_to_bunny_host',
    '091_owl_to_fox_host',
    '092_owl_to_hedgehog_host',
    '094_owl_to_mouse_host',
    '095_owl_to_badger_host',
    '096_owl_to_deer_host',
    '097_mouse_to_bunny_guest',
    '098_mouse_to_bear_guest',
    '100_mouse_to_hedgehog_guest',
    '101_mouse_to_squirrel_guest',
    '103_mouse_to_badger_guest',
    '104_mouse_to_deer_guest',
    '106_mouse_to_bear_host',
    '108_mouse_to_hedgehog_host',
    '109_mouse_to_squirrel_host',
    '110_mouse_to_owl_host',
    '112_mouse_to_deer_host',
    '113_badger_to_bunny_guest',
    '114_badger_to_bear_guest',
    '115_badger_to_fox_guest',
    '116_badger_to_hedgehog_guest',
    '117_badger_to_squirrel_guest',
    '118_badger_to_owl_guest',
    '119_badger_to_mouse_guest',
    '120_badger_to_deer_guest',
    '122_badger_to_bear_host',
    '123_badger_to_fox_host',
    '124_badger_to_hedgehog_host',
    '125_badger_to_squirrel_host',
    '127_badger_to_mouse_host',
    '128_badger_to_deer_host',
    '129_deer_to_bunny_guest',
    '130_deer_to_bear_guest',
    '131_deer_to_fox_guest',
    '132_deer_to_hedgehog_guest',
    '133_deer_to_squirrel_guest',
    '134_deer_to_owl_guest',
    '135_deer_to_mouse_guest',
    '136_deer_to_badger_guest',
    '139_deer_to_fox_host',
    '141_deer_to_squirrel_host',
    '142_deer_to_owl_host',
    '143_deer_to_mouse_host',
    '144_deer_to_badger_host',
  ]) {
    const spec = getStoryIllustration(expectedId);
    assert.ok(spec, `Expected watercolor illustration for ${expectedId}`);
  }

  assert.equal(getStoryIllustration('094_owl_to_mouse_host')?.imageUrl.includes('items/compass.webp'), true);
  assert.equal(getStoryIllustration('083_owl_to_fox_guest')?.imageUrl.includes('stories/083_seven_color_rainbow.webp'), true);
  assert.equal(getStoryIllustration('001_bunny_to_bear_guest')?.imageUrl.includes('stories/001_carrot_pie_tea.webp'), true);
  assert.equal(getStoryIllustration('008_bunny_to_deer_guest')?.imageUrl.includes('stories/008_pocket_flashlight_bush.webp'), true);
  assert.equal(getStoryIllustration('028_bear_to_squirrel_host')?.imageUrl.includes('stories/028_toothbrush_morning_smile.webp'), true);
  assert.equal(getStoryIllustration('067_squirrel_to_fox_guest')?.imageUrl.includes('stories/067_pinecone_garland_oak.webp'), true);
  assert.equal(getStoryIllustration('131_deer_to_fox_guest')?.imageUrl.includes('stories/131_goldfinch_outside_window.webp'), true);
  for (const story of ANIMAL_STORIES) {
    assert.ok(getStoryIllustration(story.id), `Every story must be illustrated: missing ${story.id}`);
  }
});

test('Secret scale sequence unlocks all animals and all 144 stories only when exact sequence completes', () => {
  assert.deepEqual(SECRET_UNLOCK_SCALE_SEQUENCE, [1.15, 0.75, 1.15, 0.85, 1.15, 1, 1.15, 'auto']);

  // Noisy taps before the exact sequence do not prevent matching once exact sequence completes
  let history: ReturnType<typeof normalizeUiScale>[] = [];
  for (const noise of [0.75, 0.85, 1, 1.15, 1] as const) {
    const step = recordSecretUnlockScaleTap(history, noise);
    assert.equal(step.unlocked, false);
    history = step.nextHistory;
  }

  // Wrong step in the middle does not unlock
  for (const broken of [1.15, 0.75, 1.15, 1, 1.15, 1, 1.15, 'auto'] as const) {
    const step = recordSecretUnlockScaleTap(history, broken);
    assert.equal(step.unlocked, false);
    history = step.nextHistory;
  }

  // Exact sequence triggers unlock on final 'auto' step and clears buffer
  for (let i = 0; i < SECRET_UNLOCK_SCALE_SEQUENCE.length; i++) {
    const step = recordSecretUnlockScaleTap(history, SECRET_UNLOCK_SCALE_SEQUENCE[i]);
    if (i < SECRET_UNLOCK_SCALE_SEQUENCE.length - 1) {
      assert.equal(step.unlocked, false);
    } else {
      assert.equal(step.unlocked, true);
      assert.deepEqual(step.nextHistory, []);
    }
    history = step.nextHistory;
  }

  // unlockAllAnimalsAndStories unlocks all 9 animals in animalOrder and all 144 stories
  const fresh = createInitialProgress('toddler', () => 0.42);
  assert.equal(fresh.unlockedAnimals.length, 2);
  assert.equal(fresh.readStoryIds.length, 0);

  const unlocked = unlockAllAnimalsAndStories(
    { ...fresh, readStoryIds: ['094_owl_to_mouse_host'] },
    ANIMAL_STORIES.map((s) => s.id),
    5000
  );
  assert.equal(unlocked.stars, 300);
  assert.equal(unlocked.unlockedAnimals.length, ANIMALS.length);
  assert.deepEqual(unlocked.unlockedAnimals, fresh.animalOrder);
  assert.ok(unlocked.visitsCompleted >= 14);
  assert.equal(getNextLockedAnimal(unlocked.visitsCompleted, unlocked.animalOrder), null);
  assert.equal(unlocked.readStoryIds.length, ANIMAL_STORIES.length);
  assert.equal(new Set(unlocked.readStoryIds).size, 144);
  assert.equal(unlocked.readStoryIds[0], '094_owl_to_mouse_host');

  // Verify every single gift/treat variant is unlocked in giftShelf (all, received, given)
  const allGifts = aggregateGiftShelf(unlocked.giftShelf, 'all');
  const receivedGifts = aggregateGiftShelf(unlocked.giftShelf, 'received');
  const givenGifts = aggregateGiftShelf(unlocked.giftShelf, 'given');
  assert.equal(allGifts.length, TREATS.length);
  assert.equal(receivedGifts.length, TREATS.length);
  const expectedGivenVisuals = new Set(ANIMALS.flatMap((a) => a.favoriteTreatIds));
  assert.equal(givenGifts.length, expectedGivenVisuals.size);

  // Triggering a second time is idempotent, resets stars to 300, and does not duplicate gift entries
  const unlockedAgain = unlockAllAnimalsAndStories(
    { ...unlocked, stars: 12 },
    ANIMAL_STORIES.map((s) => s.id),
    6000
  );
  assert.equal(unlockedAgain.stars, 300);
  assert.equal(unlockedAgain.giftShelf.length, unlocked.giftShelf.length);
  assert.equal(unlockedAgain.readStoryIds.length, unlocked.readStoryIds.length);
  assert.equal(unlocked.unlockedMemoryIds.length, getAllMemoryItems().length);
});

test('Memories gallery tracks unique scenes including illustrated meetings, aspect/size grids, and free-form neighbor snapping', () => {
  const meetingCount = Object.keys(MEETING_ILLUSTRATION_URLS).length;
  const alphabetImgCount = new Set(
    UKRAINIAN_ALPHABET.flatMap((entry) => getLetterVariants(entry))
      .map((v) => v.imageUrl)
      .filter((u) => u.includes('/alphabet/'))
  ).size;
  const expectedOther = 9 + 27 + alphabetImgCount;
  const expectedTotal = 9 + 72 + 113 + meetingCount + expectedOther;
  const allMemories = getAllMemoryItems();
  assert.equal(allMemories.length, expectedTotal);
  assert.equal(new Set(allMemories.map((m) => m.id)).size, expectedTotal);

  const byCat = {
    cottage: allMemories.filter((m) => m.category === 'cottage'),
    visit: allMemories.filter((m) => m.category === 'visit'),
    story: allMemories.filter((m) => m.category === 'story'),
    meeting: allMemories.filter((m) => m.category === 'meeting'),
    other: allMemories.filter((m) => m.category === 'other'),
  };
  assert.equal(byCat.cottage.length, 9);
  assert.equal(byCat.visit.length, 72);
  assert.equal(byCat.story.length, 113);
  assert.equal(byCat.meeting.length, meetingCount);
  assert.equal(byCat.other.length, expectedOther);

  // Every story tab item must be a true /stories/ landscape illustration
  for (const s of byCat.story) {
    assert.ok(s.imageUrl.includes('/stories/'), `Unexpected non-story URL in Історії: ${s.imageUrl}`);
    assert.equal(s.aspect, 'landscape');
  }

  // Reused small story image (006 -> items/carrot.webp) routes to Інші, never Історії
  assert.equal(getStoryDisplayMemoryId('006_bunny_to_mouse_guest'), makeOtherItemMemoryId('carrot'));
  assert.equal(getStoryDisplayMemoryId('001_bunny_to_bear_guest'), makeStoryMemoryId('001_bunny_to_bear_guest'));
  assert.equal(getMemoryIdByImageUrl('/src/assets/images/animals/bunny.webp'), makeOtherAnimalMemoryId('bunny'));
  assert.equal(getMemoryIdByImageUrl('/src/assets/images/alphabet/a_1.webp'), makeOtherAlphabetMemoryId('a_1'));
  assert.equal(getMemoryIdByImageUrl('/src/assets/images/items/compass.webp'), makeOtherItemMemoryId('compass'));

  const cottageId = makeCottageMemoryId('bunny');
  const visitId = makeVisitMemoryId('bunny', 'bear');
  const storyId = makeStoryMemoryId('001_bunny_to_bear_guest');
  const smallItemId = makeOtherItemMemoryId('carrot');
  const animalId = makeOtherAnimalMemoryId('fox');

  // Unlock deduplicates and ignores invalid IDs
  const unlocked = unlockMemoryIds([], [cottageId, visitId, 'invalid:id', cottageId]);
  assert.deepEqual(unlocked, [cottageId, visitId]);

  // Normalize migrates old saved story:<reused> IDs into other:... IDs and backfills read stories
  const backfilled = normalizeUnlockedMemoryIds(
    [cottageId, 'story:006_bunny_to_mouse_guest'],
    ['001_bunny_to_bear_guest', '010_bunny_to_fox_host']
  );
  assert.deepEqual(backfilled, [
    cottageId,
    makeOtherItemMemoryId('carrot'),
    storyId,
    makeOtherItemMemoryId('cabbage'),
  ]);

  // Aspect & size-tier puzzle grid options
  const cottageOpts = getPuzzleOptionsForMemory(getMemoryItemById(cottageId)!);
  assert.deepEqual(cottageOpts.map((o) => `${o.cols}x${o.rows}`), ['2x2', '3x3', '4x4', '5x5', '6x6']);
  assert.ok(cottageOpts.every((o) => o.cols === o.rows));

  const animalOpts = getPuzzleOptionsForMemory(getMemoryItemById(animalId)!);
  assert.deepEqual(animalOpts.map((o) => `${o.cols}x${o.rows}`), ['2x2', '3x3', '4x4', '5x5', '6x6']);

  const smallOpts = getPuzzleOptionsForMemory(getMemoryItemById(smallItemId)!);
  assert.deepEqual(smallOpts.map((o) => `${o.cols}x${o.rows}`), ['2x2', '3x3', '4x4', '5x5']);
  assert.ok(smallOpts.every((o) => o.cols === o.rows));

  const storyOpts = getPuzzleOptionsForMemory(getMemoryItemById(storyId)!);
  assert.deepEqual(storyOpts.map((o) => `${o.cols}x${o.rows}`), ['3x2', '4x3', '5x4', '6x4', '8x6']);
  assert.ok(storyOpts.every((o) => o.cols !== o.rows));

  // Purchase rejects mismatched grid sizes for image aspect/tier
  assert.equal(tryPurchasePuzzle(10, [], cottageId, 6, 100).reason, 'invalid_grid');
  assert.equal(tryPurchasePuzzle(10, [], smallItemId, 36, 100).reason, 'invalid_grid');
  assert.equal(tryPurchasePuzzle(10, [], storyId, 4, 100).reason, 'invalid_grid');

  // Cannot buy puzzle with fewer than 3 stars
  const failPoor = tryPurchasePuzzle(2, [], cottageId, 4, 100);
  assert.equal(failPoor.ok, false);
  assert.equal(failPoor.reason, 'not_enough_stars');
  assert.equal(failPoor.nextStars, 2);

  // Small item puzzles cost 2 stars
  assert.equal(tryPurchasePuzzle(1, [], smallItemId, 4, 100).reason, 'not_enough_stars');
  const boughtSmall = tryPurchasePuzzle(2, [], smallItemId, 4, 100);
  assert.equal(boughtSmall.ok, true);
  assert.equal(boughtSmall.nextStars, 0);

  // Buying large puzzle costs exactly 3 stars and stores exact grid
  const bought = tryPurchasePuzzle(10, [], storyId, 48, 200);
  assert.equal(bought.ok, true);
  assert.equal(bought.nextStars, 10 - PUZZLE_STAR_COST);
  assert.equal(bought.nextPurchasedPuzzles.length, 1);
  assert.equal(bought.puzzle?.cols, 8);
  assert.equal(bought.puzzle?.rows, 6);

  // Duplicate purchase is blocked without spending extra stars
  const dup = tryPurchasePuzzle(bought.nextStars, bought.nextPurchasedPuzzles, storyId, 48, 300);
  assert.equal(dup.ok, false);
  assert.equal(dup.reason, 'already_owned');
  assert.equal(dup.nextStars, bought.nextStars);

  // Completion count increments cleanly and purchase assigns a persistent cutSeed
  assert.ok(typeof bought.puzzle!.cutSeed === 'string' && bought.puzzle!.cutSeed.length > 0);
  const normalizedWithSeed = normalizePurchasedPuzzles(bought.nextPurchasedPuzzles);
  assert.equal(normalizedWithSeed[0].cutSeed, bought.puzzle!.cutSeed);
  const legacySaved = [{ ...bought.puzzle!, cutSeed: undefined }];
  assert.equal(normalizePurchasedPuzzles(legacySaved)[0].cutSeed, undefined);

  const completedList = incrementPuzzleCompleted(bought.nextPurchasedPuzzles, bought.puzzle!.id);
  assert.equal(completedList[0].completedCount, 1);

  // Interlocking organic jigsaw edges match perfectly along every interior seam and stay flat on borders
  const cols = 4;
  const rows = 3;
  const edges = generateJigsawEdges(cols, rows, 'test-seed');
  const edgesOther = generateJigsawEdges(cols, rows, 'other-seed');
  assert.equal(edges.length, cols * rows);

  // Verify organic variation exists across interior seams and differs between seeds
  const rightProfiles = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols - 1; c++) {
      rightProfiles.push(edges[r * cols + c].profiles!.right);
    }
  }
  assert.ok(new Set(rightProfiles.map((p) => p.centerShift.toFixed(4))).size > 1);
  assert.ok(new Set(rightProfiles.map((p) => p.widthScale.toFixed(4))).size > 1);
  assert.ok(new Set(rightProfiles.map((p) => p.wave1.toFixed(4))).size > 1);
  assert.notEqual(
    JSON.stringify(edges[0].profiles!.right),
    JSON.stringify(edgesOther[0].profiles!.right)
  );

  // Verify exact profile sharing, bounds within 0.21 * minDim, and exact reversed neighbor path points
  const w = 120;
  const h = 100;
  const maxAllowedProtrusion = Math.min(w, h) * 0.21;
  const extractCoords = (d: string): number[] =>
    (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const e = edges[r * cols + c];
      if (r === 0) assert.equal(e.top, 0);
      else {
        assert.equal(e.top, -edges[(r - 1) * cols + c].bottom);
        assert.equal(e.profiles!.top, edges[(r - 1) * cols + c].profiles!.bottom);
      }
      if (c === 0) assert.equal(e.left, 0);
      else {
        assert.equal(e.left, -edges[r * cols + (c - 1)].right);
        assert.equal(e.profiles!.left, edges[r * cols + (c - 1)].profiles!.right);
      }
      if (r === rows - 1) assert.equal(e.bottom, 0);
      if (c === cols - 1) assert.equal(e.right, 0);

      const ox = c * w;
      const oy = r * h;
      const pathStr = buildJigsawPiecePath(ox, oy, w, h, e);
      assert.ok(pathStr.startsWith('M ') && pathStr.endsWith('Z'));

      const coords = extractCoords(pathStr);
      for (let i = 0; i < coords.length; i += 2) {
        const px = coords[i];
        const py = coords[i + 1];
        assert.ok(px >= ox - maxAllowedProtrusion && px <= ox + w + maxAllowedProtrusion);
        assert.ok(py >= oy - maxAllowedProtrusion && py <= oy + h + maxAllowedProtrusion);
      }

      if (c + 1 < cols) {
        const rightSeam = buildJigsawSeamPath(ox, oy, w, h, 'right', e.right, e.profiles!.right);
        assert.ok(pathStr.includes(rightSeam.slice(rightSeam.indexOf('C'))));
      }
      if (r + 1 < rows) {
        const bottomSeam = buildJigsawSeamPath(ox, oy, w, h, 'bottom', e.bottom, e.profiles!.bottom);
        assert.ok(pathStr.includes(bottomSeam.slice(bottomSeam.indexOf('C'))));
      }
    }
  }

  // Shuffle returns a permutation never left already solved
  const shuffled = shufflePuzzlePieces(6, () => 0.9999);
  assert.equal(shuffled.length, 6);
  assert.equal(new Set(shuffled).size, 6);
  assert.equal(shuffled.every((v, i) => v === i), false);

  // Free-form scatter keeps pieces inside table bounds
  const scattered = createInitialScatteredPositions(2, 2, 800, 600, 120, 120, 24, () => 0.5);
  assert.equal(scattered.length, 4);
  for (const p of scattered) {
    assert.ok(p.x >= 24 && p.x <= 800 - 24 - 120);
    assert.ok(p.y >= 24 && p.y <= 600 - 24 - 120);
  }

  // Free-form magnetic snapping merges adjacent neighbors and ignores non-neighbors
  const basePos = [
    { x: 100, y: 100 }, // (0,0)
    { x: 214, y: 106 }, // (0,1) slightly off ideal (200,100) by ~15px
    { x: 500, y: 100 }, // (1,0) far away
    { x: 200, y: 100 }, // (1,1) right next to (0,0) but NOT orthogonal neighbor of (0,0)!
  ];
  const noSnap = snapAndMergeGroup(basePos, [0, 1, 2, 3], 3, 2, 2, 100, 100, 30);
  assert.equal(noSnap.snapped, false);

  const blockedSnap = snapAndMergeGroup(basePos, [0, 1, 2, 3], 1, 2, 2, 100, 100, 30, new Set([0]));
  assert.equal(blockedSnap.snapped, false);
  assert.equal(countUniqueGroups(blockedSnap.groupIds), 4);

  const snap1 = snapAndMergeGroup(basePos, [0, 1, 2, 3], 1, 2, 2, 100, 100, 30);
  assert.equal(snap1.snapped, true);
  assert.equal(snap1.groupIds[0], snap1.groupIds[1]);
  assert.equal(snap1.positions[1].x, 200);
  assert.equal(snap1.positions[1].y, 100);
  assert.equal(countUniqueGroups(snap1.groupIds), 3);

  // Snap whole 2-piece group down onto matching row 1 pieces when aligned
  const readyFinal = [
    { x: 100, y: 100 },
    { x: 200, y: 100 },
    { x: 105, y: 196 },
    { x: 205, y: 196 },
  ];
  const snap2 = snapAndMergeGroup(readyFinal, [1, 1, 2, 2], 1, 2, 2, 100, 100, 30);
  assert.equal(snap2.snapped, true);
  assert.equal(countUniqueGroups(snap2.groupIds), 1);

  // Snapping directly onto the hint projection origin works both solo and merging with an already-placed neighbor
  const ghostPositions = [
    { x: 50, y: 40 }, // already sitting at ghost slot (50, 40)
    { x: 162, y: 52 }, // near its ghost slot (150, 40)
    { x: 400, y: 400 },
    { x: 160, y: 150 }, // near its ghost slot (150, 140), no orthogonal neighbor yet
  ];
  const ghostSolo = snapGroupToBoardOrigin(ghostPositions, [0, 1, 2, 3], 3, 2, 2, 100, 100, 50, 40, 30);
  assert.equal(ghostSolo.snapped, true);
  assert.equal(ghostSolo.mergedGroupCount, 0);
  assert.deepEqual(ghostSolo.positions[3], { x: 150, y: 140 });

  const ghostMerge = snapGroupToBoardOrigin(ghostPositions, [0, 1, 2, 3], 1, 2, 2, 100, 100, 50, 40, 30);
  assert.equal(ghostMerge.snapped, true);
  assert.equal(ghostMerge.mergedGroupCount, 1);
  assert.equal(ghostMerge.groupIds[0], ghostMerge.groupIds[1]);
  assert.deepEqual(ghostMerge.positions[1], { x: 150, y: 40 });

  const ghostMiss = snapGroupToBoardOrigin(ghostPositions, [0, 1, 2, 3], 2, 2, 2, 100, 100, 50, 40, 30);
  assert.equal(ghostMiss.snapped, false);

  const centered = centerPositionsInTable(snap2.positions, 600, 600, 100, 100);
  assert.equal(centered[0].x, 200);
  assert.equal(centered[0].y, 200);
});

test('Syllable dictionaries, challenge creation, evaluation, and explorer Step 4 branching work accurately', () => {
  const norm = (s: string) => s.toLocaleLowerCase('uk').replace(/-/g, '').replace(/\s+/g, ' ').trim();

  // Every animal full name & houseName matches its multi-word syllable breakdown
  for (const animal of ANIMALS) {
    assert.ok(ANIMAL_SYLLABLES[animal.id]?.length >= 2, `Missing ANIMAL_SYLLABLES for ${animal.id}`);
    const fullAnimalReconstructed = ANIMAL_SYLLABLES[animal.id].map((w) => w.join('')).join(' ');
    assert.equal(
      norm(fullAnimalReconstructed),
      norm(animal.name),
      `Mismatch for animal full name ${animal.id}: got "${fullAnimalReconstructed}", expected "${animal.name}"`
    );

    assert.ok(HOUSE_SYLLABLES[animal.id]?.length >= 2, `Missing HOUSE_SYLLABLES for ${animal.id}`);
    const houseReconstructed = HOUSE_SYLLABLES[animal.id].map((w) => w.join('')).join(' ');
    assert.equal(
      norm(houseReconstructed),
      norm(animal.houseName),
      `Mismatch for house ${animal.id}`
    );
  }

  // Every treat giftTitle & return gift name matches its multi-word syllable breakdown
  for (const treat of TREATS) {
    assert.ok(TREAT_SYLLABLES[treat.id]?.length >= 2, `Missing multi-word TREAT_SYLLABLES for ${treat.id}`);
    const giftReconstructed = TREAT_SYLLABLES[treat.id].map((w) => w.join('')).join(' ');
    assert.equal(
      norm(giftReconstructed),
      norm(treat.giftTitle),
      `Mismatch for treat giftTitle ${treat.id}: got "${giftReconstructed}", expected "${treat.giftTitle}"`
    );

    assert.ok(RETURN_GIFT_SYLLABLES[treat.id]?.length >= 2, `Missing multi-word RETURN_GIFT_SYLLABLES for ${treat.id}`);
    const returnReconstructed = RETURN_GIFT_SYLLABLES[treat.id].map((w) => w.join('')).join(' ');
    assert.equal(
      norm(returnReconstructed),
      norm(RETURN_GIFT_NAMES[treat.id]),
      `Mismatch for return gift ${treat.id}: got "${returnReconstructed}", expected "${RETURN_GIFT_NAMES[treat.id]}"`
    );
  }

  // Challenge works for all 5 target kinds with full multi-word phrases and non-overlapping distractors
  for (const kind of SYLLABLE_TARGET_KINDS) {
    const ch = createSyllableChallenge('bunny', 'bear', 'honey', 'cocoa', () => 0.37, kind);
    assert.equal(ch.kind, kind);
    assert.ok(ch.wordGroups.length >= 2, `Expected multi-word phrase for ${kind}`);
    assert.ok(ch.flatSyllables.length >= 4);
    const expectedDistractors = ch.flatSyllables.length <= 3 ? 2 : ch.flatSyllables.length <= 5 ? 1 : 0;
    assert.equal(ch.tiles.length, ch.flatSyllables.length + expectedDistractors);

    const tileTexts = ch.tiles.map((t) => t.text);
    for (const s of ch.flatSyllables) {
      assert.ok(tileTexts.includes(s), `Missing syllable "${s}" in tiles for kind ${kind}`);
    }
    if (ch.flatSyllables.length > 1) {
      assert.notDeepEqual(tileTexts.slice(0, ch.flatSyllables.length), ch.flatSyllables);
    }
  }

  // Evaluation handles duplicate syllables (ТЕП·ЛЕ КА·КА·О) and rejects wrong taps
  const cocoaCh = createSyllableChallenge('bunny', 'bear', 'honey', 'cocoa', () => 0.42, 'return_gift');
  assert.deepEqual(cocoaCh.flatSyllables, ['ТЕП', 'ЛЕ', 'КА', 'КА', 'О']);
  const tepTile = cocoaCh.tiles.find((t) => t.text === 'ТЕП')!;
  const leTile = cocoaCh.tiles.find((t) => t.text === 'ЛЕ')!;
  const kaTiles = cocoaCh.tiles.filter((t) => t.text === 'КА');
  const oTile = cocoaCh.tiles.find((t) => t.text === 'О')!;
  assert.equal(kaTiles.length, 2);

  // Wrong syllable first
  const wrongFirst = evaluateSyllableTap(cocoaCh, [], oTile.id);
  assert.equal(wrongFirst.accepted, false);
  assert.equal(wrongFirst.completed, false);
  assert.ok(wrongFirst.message.length > 0);

  const s1 = evaluateSyllableTap(cocoaCh, [], tepTile.id);
  assert.equal(s1.accepted, true);
  const s2 = evaluateSyllableTap(cocoaCh, s1.nextPlacedIds, leTile.id);
  assert.equal(s2.accepted, true);

  // Second КА tile works for slot 2, then first КА tile for slot 3, then О for slot 4
  const s3 = evaluateSyllableTap(cocoaCh, s2.nextPlacedIds, kaTiles[1].id);
  assert.equal(s3.accepted, true);
  assert.equal(s3.completed, false);

  const dupTap = evaluateSyllableTap(cocoaCh, s3.nextPlacedIds, kaTiles[1].id);
  assert.equal(dupTap.accepted, false);
  assert.equal(dupTap.message, '');

  const s4 = evaluateSyllableTap(cocoaCh, s3.nextPlacedIds, kaTiles[0].id);
  assert.equal(s4.accepted, true);
  assert.equal(s4.completed, false);

  const s5 = evaluateSyllableTap(cocoaCh, s4.nextPlacedIds, oTile.id);
  assert.equal(s5.accepted, true);
  assert.equal(s5.completed, true);
  assert.equal(s5.message, cocoaCh.spokenSuccess);

  // Mission branching: toddler stays null; explorer chooses syllables (<0.5) or host_prep (>=0.5)
  const toddler = createVisitMission('bunny', 'bear', 'toddler', 0, () => 0.2);
  assert.equal(toddler.explorerStep4Type, null);
  assert.equal(toddler.syllableChallenge, null);

  const explorerSyl = createVisitMission('bunny', 'bear', 'explorer', 0, () => 0.2);
  assert.equal(explorerSyl.explorerStep4Type, 'syllables');
  assert.ok(explorerSyl.syllableChallenge !== null);

  const explorerPrep = createVisitMission('bunny', 'bear', 'explorer', 0, () => 0.8);
  assert.equal(explorerPrep.explorerStep4Type, 'host_prep');
  assert.ok(explorerPrep.syllableChallenge !== null);
});

test('detectSmartCropRect and scaleCropRect trim margins/frames cleanly without cutting full-bleed art or cool skies', () => {
  const makeBuffer = (w: number, h: number, fill: [number, number, number]) => {
    const buf = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < w * h; i++) {
      buf[i * 4] = fill[0];
      buf[i * 4 + 1] = fill[1];
      buf[i * 4 + 2] = fill[2];
      buf[i * 4 + 3] = 255;
    }
    return buf;
  };
  const paintRect = (
    buf: Uint8ClampedArray,
    w: number,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    rgb: [number, number, number],
    texture = false
  ) => {
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        const i = (y * w + x) * 4;
        const delta = texture ? ((x * 13 + y * 29) % 35) - 17 : 0;
        buf[i] = Math.max(0, Math.min(255, rgb[0] + delta));
        buf[i + 1] = Math.max(0, Math.min(255, rgb[1] + delta));
        buf[i + 2] = Math.max(0, Math.min(255, rgb[2] + delta));
      }
    }
  };

  const w = 200;
  const h = 150;

  // 1. Full-bleed dark/saturated texture -> untouched
  const fullBleed = makeBuffer(w, h, [72, 110, 62]);
  paintRect(fullBleed, w, 0, 0, w, h, [72, 110, 62], true);
  const fullCrop = detectSmartCropRect(fullBleed, w, h);
  assert.equal(fullCrop.wasCropped, false);
  assert.deepEqual({ x: fullCrop.x, y: fullCrop.y, width: fullCrop.width, height: fullCrop.height }, { x: 0, y: 0, width: w, height: h });

  // 2. Cream margin around painted interior -> trimmed on all 4 sides while leaving generous breathing margins
  const creamMargin = makeBuffer(w, h, [246, 239, 224]);
  paintRect(creamMargin, w, 18, 12, 180, 136, [95, 135, 78], true);
  const marginCrop = detectSmartCropRect(creamMargin, w, h);
  assert.equal(marginCrop.wasCropped, true);
  assert.ok(marginCrop.x >= 7 && marginCrop.x <= 12, `x=${marginCrop.x}`);
  assert.ok(marginCrop.y >= 4 && marginCrop.y <= 9, `y=${marginCrop.y}`);
  assert.ok(marginCrop.x + marginCrop.width >= 186 && marginCrop.x + marginCrop.width <= 193);
  assert.ok(marginCrop.y + marginCrop.height >= 140 && marginCrop.y + marginCrop.height <= 146);

  // 3. Thin decorative ink frame surrounded by matching cream paper -> bridges frame line with a generous allowance
  const framed = makeBuffer(w, h, [248, 242, 228]);
  // 2px dark ink frame around [10..190, 8..142]
  paintRect(framed, w, 10, 8, 190, 10, [68, 52, 42]);
  paintRect(framed, w, 10, 140, 190, 142, [68, 52, 42]);
  paintRect(framed, w, 10, 8, 12, 142, [68, 52, 42]);
  paintRect(framed, w, 188, 8, 190, 142, [68, 52, 42]);
  // Inner painting starts after 4px matching cream gap
  paintRect(framed, w, 18, 16, 182, 134, [112, 92, 64], true);
  const framedCrop = detectSmartCropRect(framed, w, h);
  assert.equal(framedCrop.wasCropped, true);
  assert.ok(framedCrop.x >= 7 && framedCrop.x <= 12, `framed x=${framedCrop.x}`);
  assert.ok(framedCrop.y >= 6 && framedCrop.y <= 11, `framed y=${framedCrop.y}`);

  // 3b. Scroll-like top ink lip enclosing noticeably warmer/darker parchment inside -> stops before the lip, never slices the scroll top
  const scrollMap = makeBuffer(w, h, [249, 244, 232]);
  paintRect(scrollMap, w, 16, 12, 184, 14, [110, 88, 66]); // top scroll lip
  paintRect(scrollMap, w, 16, 14, 184, 28, [224, 208, 178]); // warmer parchment sky inside scroll (dist > 45 from outer cream)
  paintRect(scrollMap, w, 16, 28, 184, 132, [82, 140, 152], true); // painted map body
  const scrollCrop = detectSmartCropRect(scrollMap, w, h);
  assert.equal(scrollCrop.wasCropped, true);
  assert.ok(scrollCrop.y <= 9, `scroll top over-cropped: y=${scrollCrop.y}`);

  // 4. Top/bottom-only cream bands with pale cool blue sky right below -> preserves sky, full left/right, and generous top/bottom allowance
  const topBottom = makeBuffer(w, h, [246, 239, 224]);
  paintRect(topBottom, w, 0, 22, w, 75, [202, 224, 244]); // pale cool blue sky (b - r = 42 > 12)
  paintRect(topBottom, w, 0, 75, w, 126, [88, 142, 74], true); // meadow to left/right edges
  const tbCrop = detectSmartCropRect(topBottom, w, h);
  assert.equal(tbCrop.wasCropped, true);
  assert.equal(tbCrop.x, 0);
  assert.equal(tbCrop.width, w);
  assert.ok(tbCrop.y >= 12 && tbCrop.y <= 17, `tb y=${tbCrop.y}`);
  assert.ok(tbCrop.y + tbCrop.height >= 131 && tbCrop.y + tbCrop.height <= 137);

  // 5. scaleCropRect maps coordinates proportionally back to native image dimensions
  const scaled = scaleCropRect({ x: 20, y: 15, width: 160, height: 120, wasCropped: true }, 200, 150, 1200, 900);
  assert.deepEqual(scaled, { x: 120, y: 90, width: 960, height: 720, wasCropped: true });
  const untouched = scaleCropRect(fullCrop, w, h, 1200, 896);
  assert.deepEqual(untouched, { x: 0, y: 0, width: 1200, height: 896, wasCropped: false });
});

test('findTopPieceAtPoint checks top-to-bottom order, tab margins, and passes cutouts through to pieces underneath', () => {
  const cellW = 100;
  const cellH = 100;
  const pieceGeoms = [
    { origX: 0, origY: 0 },
    { origX: 100, origY: 0 },
    { origX: 200, origY: 0 },
  ];
  const positions = [
    { x: 50, y: 50 }, // piece 0 (bottom)
    { x: 60, y: 50 }, // piece 1 (middle, overlapping piece 0)
    { x: 220, y: 50 }, // piece 2 (top, far right)
  ];
  const groupedPieces = new Map<number, number[]>([
    [0, [0]],
    [1, [1]],
    [2, [2]],
  ]);
  const groupOrder = [0, 1, 2];

  // Piece 1 has a cutout along its left edge (localX in [100..120], localY in [35..65]);
  // piece 0 is solid everywhere including its right tab protruding to localX = 118.
  const hit = (px: number, py: number) =>
    findTopPieceAtPoint(
      px,
      py,
      groupOrder,
      groupedPieces,
      positions,
      pieceGeoms,
      cellW,
      cellH,
      (id, localX, localY) => {
        if (id === 0) return localX >= 0 && localX <= 118 && localY >= 0 && localY <= 100;
        if (id === 1) {
          const inCutout = localX >= 100 && localX <= 125 && localY >= 35 && localY <= 65;
          return localX >= 100 && localX <= 200 && localY >= 0 && localY <= 100 && !inCutout;
        }
        return localX >= 200 && localX <= 300 && localY >= 0 && localY <= 100;
      }
    );

  // Inside piece 1's cutout -> passes right through to piece 0 underneath!
  assert.equal(hit(75, 100), 0);
  // Solid region of piece 1 -> hits topmost piece 1
  assert.equal(hit(120, 100), 1);
  // Piece 0's protruding right tab (beyond both its own cellW box and piece 1's right edge) -> hits piece 0
  assert.equal(hit(162, 100), 0);
  // Also when piece 0 sits directly above piece 1, its right tab is still grabbable
  const hitTop0 = findTopPieceAtPoint(
    162,
    100,
    [1, 0, 2],
    groupedPieces,
    positions,
    pieceGeoms,
    cellW,
    cellH,
    (id, localX, localY) => {
      if (id === 0) return localX >= 0 && localX <= 118 && localY >= 0 && localY <= 100;
      return localX >= 100 && localX <= 200 && localY >= 0 && localY <= 100;
    }
  );
  assert.equal(hitTop0, 0);
  // Empty space -> null
  assert.equal(hit(10, 10), null);
});

test('keepLastSinglePiecesOnTop keeps the last 1-3 unattached pieces in the top layers above assembled clusters', () => {
  // 1 assembled cluster (group 0: 3 pieces) + 3 loose singles (3, 4, 5)
  const threeLeftIds = [0, 0, 0, 3, 4, 5];
  assert.deepEqual(
    keepLastSinglePiecesOnTop([3, 4, 5, 0], threeLeftIds, 3),
    [0, 3, 4, 5]
  );

  // 2 assembled clusters (groups 0 and 2) + 2 loose singles (4, 5) preserving relative order
  const twoLeftIds = [0, 0, 2, 2, 4, 5];
  assert.deepEqual(
    keepLastSinglePiecesOnTop([5, 0, 4, 2], twoLeftIds, 3),
    [0, 2, 5, 4]
  );

  // 1 last loose single buried beneath a big assembled cluster
  const oneLeftIds = [0, 0, 0, 0, 0, 5];
  assert.deepEqual(
    keepLastSinglePiecesOnTop([5, 0], oneLeftIds, 3),
    [0, 5]
  );

  // 4 loose singles remain -> normal resting order is preserved untouched
  const fourLeftIds = [0, 0, 2, 3, 4, 5];
  assert.deepEqual(
    keepLastSinglePiecesOnTop([2, 3, 4, 5, 0], fourLeftIds, 3),
    [2, 3, 4, 5, 0]
  );

  // All pieces still unattached -> unchanged
  assert.deepEqual(
    keepLastSinglePiecesOnTop([0, 1, 2, 3], [0, 1, 2, 3], 3),
    [0, 1, 2, 3]
  );
});

test('sessionStorage validates app session, visit draft, and puzzle drafts safely', () => {
  const progress = createInitialProgress('toddler', () => 0.42);
  const sampleMission = createVisitMission(
    progress.unlockedAnimals[0]!,
    progress.unlockedAnimals[1]!,
    'toddler',
    0,
    () => 0.3
  );

  // normalizeAppSession normalizes paused -> playing, rejects unknown puzzle IDs, and fixes duplicate guest/host
  const normalized = normalizeAppSession(
    {
      screen: 'paused',
      selectedGuestId: progress.unlockedAnimals[0],
      selectedHostId: progress.unlockedAnimals[0],
      activeMission: sampleMission,
      newlyUnlockedAnimalId: 'nonexistent',
      showGallery: true,
      activePuzzleId: 'missing-puzzle-id',
    },
    progress
  );
  assert.ok(normalized);
  assert.equal(normalized.screen, 'playing');
  assert.notEqual(normalized.selectedGuestId, normalized.selectedHostId);
  assert.equal(normalized.activeMission?.id, sampleMission.id);
  assert.equal(normalized.newlyUnlockedAnimalId, null);
  assert.equal(normalized.showGallery, true);
  assert.equal(normalized.activePuzzleId, null);

  // Mock window.localStorage in Node test runtime
  const store = new Map<string, string>();
  const prevWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
    },
  };

  try {
    // Visit draft round-trip and mission mismatch guard
    const tray = createPackingTrayState(sampleMission.trayTotalCount);
    tray.traySlots[0] = false;
    tray.basketSlots[0] = 0;
    saveVisitDraft({
      missionId: sampleMission.id,
      step: 'pack_letter',
      packingTray: tray,
      selectedPictureIds: ['opt-1'],
      letterChallengeDone: true,
      hostPrepIds: [],
      hostPrepDone: false,
      placedSyllableIds: [],
      syllablesDone: false,
      knockCount: 0,
      doorOpened: false,
      mistakesCount: 1,
      chosenStoryId: null,
      celebrated: false,
    });
    const loadedDraft = loadVisitDraft(sampleMission);
    assert.ok(loadedDraft);
    assert.equal(loadedDraft.step, 'pack_letter');
    assert.equal(loadedDraft.letterChallengeDone, true);
    assert.deepEqual(loadedDraft.packingTray, tray);
    assert.deepEqual(loadedDraft.selectedPictureIds, ['opt-1']);
    assert.equal(loadVisitDraft({ ...sampleMission, id: 'other-mission' }), null);
    clearVisitDraft();
    assert.equal(loadVisitDraft(sampleMission), null);

    // Puzzle draft round-trip, validation, clearing, and cap at 10
    savePuzzleDraft({
      puzzleId: 'puz-1',
      tableW: 800,
      tableH: 600,
      cellW: 120,
      cellH: 100,
      positions: [
        { x: 10, y: 20 },
        { x: 150, y: 40 },
        { x: 20, y: 180 },
        { x: 200, y: 200 },
      ],
      groupIds: [0, 0, 2, 3],
      groupOrder: [2, 3, 0, 1],
      showHint: true,
      updatedAt: 100,
    });
    const loadedPuzzle = loadPuzzleDraft('puz-1', 4);
    assert.ok(loadedPuzzle);
    assert.equal(loadedPuzzle.showHint, true);
    assert.deepEqual(loadedPuzzle.groupIds, [0, 0, 2, 3]);
    assert.deepEqual(loadedPuzzle.groupOrder, [2, 3, 0]);
    assert.equal(loadPuzzleDraft('puz-1', 6), null);

    // Merged draft where groupOrder already shrunk (matches real PuzzleGameModal behavior)
    savePuzzleDraft({
      puzzleId: 'puz-merged',
      tableW: 800,
      tableH: 600,
      cellW: 120,
      cellH: 100,
      positions: [
        { x: 10, y: 20 },
        { x: 130, y: 20 },
        { x: 20, y: 180 },
        { x: 200, y: 200 },
      ],
      groupIds: [0, 0, 2, 2],
      groupOrder: [2, 0],
      showHint: false,
      updatedAt: 200,
    });
    const loadedMerged = loadPuzzleDraft('puz-merged', 4);
    assert.ok(loadedMerged);
    assert.deepEqual(loadedMerged.groupOrder, [2, 0]);
    assert.deepEqual(loadedMerged.groupIds, [0, 0, 2, 2]);
    clearPuzzleDraft('puz-merged');

    clearPuzzleDraft('puz-1');
    assert.equal(loadPuzzleDraft('puz-1', 4), null);

    for (let i = 0; i < 12; i++) {
      savePuzzleDraft({
        puzzleId: `puz-${i}`,
        tableW: 800,
        tableH: 600,
        cellW: 100,
        cellH: 100,
        positions: [{ x: i, y: i }],
        groupIds: [0],
        groupOrder: [0],
        showHint: false,
        updatedAt: i,
      });
    }
    const storedDrafts = JSON.parse(store.get('zviryata_v_gosti_puzzle_drafts_v1') ?? '{}');
    assert.equal(Object.keys(storedDrafts).length, 10);

    clearAllPuzzleDrafts();
    assert.equal(loadPuzzleDraft('puz-11', 1), null);
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = prevWindow;
    }
  }
});

test('Ostap TTS manifest and catalog stay complete and normalizeTtsKey strips stress marks and commas', () => {
  assert.equal(
    normalizeTtsKey('  Мо\u0301хова,   завіта\u0301ймо  до  лісу  '),
    'Мохова завітаймо до лісу'
  );
  assert.equal(normalizeTtsKey('Цуке\u0301рка,   Топти\u0301жко'), 'Цукерка Топтижко');
  assert.equal(normalizeTtsKey('Це число 1!'), normalizeTtsKey('Це число 1.'));
  assert.equal(normalizeTtsKey('Супер!'), normalizeTtsKey('Супер'));
  assert.notEqual(normalizeTtsKey('Хто там?'), normalizeTtsKey('Хто там!'));

  const manifestPath = path.join(process.cwd(), 'public/assets/audio/tts/manifest.json');
  const catalogPath = path.join(process.cwd(), 'public/assets/audio/tts/catalog.json');
  assert.ok(fs.existsSync(manifestPath), 'Missing public/assets/audio/tts/manifest.json');
  assert.ok(fs.existsSync(catalogPath), 'Missing public/assets/audio/tts/catalog.json');

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as TtsManifest;
  const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8')) as TtsCatalog;
  assert.equal(manifest.voice, 'uk-UA-OstapNeural');
  assert.equal(catalog.voice, 'uk-UA-OstapNeural');
  const expectedPhrases = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'scripts/tts-phrases.json'), 'utf8')
  ) as Array<{ key: string }>;
  assert.equal(Object.keys(manifest.entries).length, expectedPhrases.length);
  assert.equal(catalog.items.length, expectedPhrases.length);
  for (const p of expectedPhrases) {
    const entry = manifest.entries[p.key];
    assert.ok(entry, `Missing TTS audio for phrase key: ${p.key}`);
    const files = typeof entry === 'string' ? [entry] : entry.map((part) => part.file);
    assert.ok(files.length > 0, `Empty TTS parts for phrase key: ${p.key}`);
    for (const rel of files) {
      const abs = path.join(process.cwd(), 'public/assets/audio/tts', rel.split('?')[0]);
      assert.ok(fs.existsSync(abs), `Missing TTS file on disk for "${p.key}": ${rel}`);
    }
  }
  assert.ok(
    catalog.items.every((item) => !/на літеру (И|М’який знак)/.test(item.displayText)),
    'Contains-mode letters (И, Ь) must not have "на літеру" hints'
  );
  for (const phrase of [
    'Яка літера сховалася у слові?',
    'Збери всі пари великих і малих літер відповідно!',
    'Збери всі пари малих і великих літер відповідно!',
    'Знайди малу сестричку для цієї великої літери!',
    'Знайди велику сестричку для цієї малої літери!',
    'Усі пари знайдено!',
    'Послухай слово і знайди потрібну картинку!',
    'Послухай і знайди потрібну літеру!',
    ...UKRAINIAN_ALPHABET.map((entry) => spokenLetterLabel(entry.letter)),
  ]) {
    assert.ok(resolveTtsAudioUrl(manifest, phrase), `Missing A1/A2/A9 TTS entry: ${phrase}`);
  }

  // B1 compare prompts and feedback chunks must resolve cleanly without animal/treat names
  for (const mode of ['tap_plate', 'signs'] as const) {
    for (const questionKind of ['more', 'less'] as const) {
      for (const allowEqual of [false, true]) {
        const ch = createCompareChallenge('bunny', 'bear', () => 0.1, {
          minNumber: 1,
          maxNumber: 10,
          mode,
          questionKind,
          allowEqual,
          treatId: 'apple',
        });
        assert.ok(
          resolveTtsAudioUrl(manifest, ch.spokenPrompt),
          `Missing B1 TTS prompt: ${ch.spokenPrompt}`
        );
        const rightRes = evaluateCompareChoice(
          ch,
          ch.correctRelation === 'equal'
            ? 'equal'
            : mode === 'signs'
              ? ch.correctRelation === 'left_more'
                ? 'left'
                : 'right'
              : questionKind === 'more'
                ? ch.correctRelation === 'left_more'
                  ? 'left'
                  : 'right'
                : ch.correctRelation === 'left_more'
                  ? 'right'
                  : 'left'
        );
        for (const chunk of rightRes.spokenChunks) {
          assert.ok(resolveTtsAudioUrl(manifest, chunk), `Missing B1 TTS chunk: ${chunk}`);
        }
        const wrongRes = evaluateCompareChoice(ch, ch.correctRelation === 'left_more' ? 'right' : 'left');
        if (!wrongRes.correct) {
          for (const chunk of wrongRes.spokenChunks) {
            assert.ok(resolveTtsAudioUrl(manifest, chunk), `Missing B1 TTS wrong chunk: ${chunk}`);
          }
        }
      }
    }
  }
  const eqCompare = {
    leftCount: 4,
    rightCount: 4,
    treatId: 'apple' as const,
    mode: 'signs' as const,
    questionKind: 'more' as const,
    allowEqual: true,
    correctRelation: 'equal' as const,
    spokenPrompt: 'Порівняй кількість смаколиків! Обери потрібний знак!',
  };
  for (const chunk of evaluateCompareChoice(eqCompare, 'equal').spokenChunks) {
    assert.ok(resolveTtsAudioUrl(manifest, chunk), `Missing B1 equal TTS chunk: ${chunk}`);
  }

  // B2 missing_number prompts and feedback chunks must resolve cleanly
  for (const step of [1, 2] as const) {
    for (const position of ['left', 'middle', 'right'] as const) {
      const ch = createMissingNumberChallenge(() => 0.3, {
        minNumber: 1,
        maxNumber: 10,
        step,
        position,
        choiceCount: 3,
      });
      assert.ok(
        resolveTtsAudioUrl(manifest, ch.spokenPrompt),
        `Missing B2 TTS prompt: ${ch.spokenPrompt}`
      );
      for (const chunk of evaluateMissingNumberChoice(ch, ch.answer).spokenChunks) {
        assert.ok(resolveTtsAudioUrl(manifest, chunk), `Missing B2 TTS right chunk: ${chunk}`);
      }
      const wrongChoice = ch.choices.find((n) => n !== ch.answer) ?? (ch.answer === 1 ? 2 : 1);
      for (const chunk of evaluateMissingNumberChoice(ch, wrongChoice).spokenChunks) {
        assert.ok(resolveTtsAudioUrl(manifest, chunk), `Missing B2 TTS wrong chunk: ${chunk}`);
      }
    }
  }

  // B3 fair_share prompts and feedback chunks must resolve cleanly
  for (const plateCount of [2, 3] as const) {
    for (const allowRemainder of [false, true]) {
      const ch = createFairShareChallenge('bunny', 'bear', () => 0.2, {
        plateCount,
        maxTotal: 12,
        allowRemainder,
      });
      assert.ok(
        resolveTtsAudioUrl(manifest, ch.spokenPrompt),
        `Missing B3 TTS prompt: ${ch.spokenPrompt}`
      );
      // Correct share state
      const solvedState = {
        itemLocations: Array.from({ length: ch.totalCount }, (_, i) =>
          i < ch.perPlate * ch.plateCount ? i % ch.plateCount : ('table' as const)
        ),
      };
      for (const chunk of evaluateFairShare(ch, solvedState).spokenChunks) {
        assert.ok(resolveTtsAudioUrl(manifest, chunk), `Missing B3 TTS right chunk: ${chunk}`);
      }
      // Incomplete share state (all on table)
      for (const chunk of evaluateFairShare(ch, createFairShareState(ch.totalCount)).spokenChunks) {
        assert.ok(resolveTtsAudioUrl(manifest, chunk), `Missing B3 TTS incomplete chunk: ${chunk}`);
      }
    }
  }

  // A5 vowel_consonant prompts and feedback chunks
  for (const mode of ['letter', 'word'] as const) {
    const ch = createVowelConsonantChallenge(() => 0.2, {
      mode,
      cardCount: 4,
      showColorHint: true,
    });
    assert.ok(resolveTtsAudioUrl(manifest, ch.spokenPrompt), `Missing A5 TTS prompt: ${ch.spokenPrompt}`);
    let sorted: string[] = [];
    for (const card of ch.cards) {
      const wrongRes = evaluateVowelConsonantPlacement(
        ch,
        card.id,
        card.kind === 'vowel' ? 'consonant' : 'vowel',
        sorted
      );
      for (const chunk of wrongRes.spokenChunks) {
        assert.ok(resolveTtsAudioUrl(manifest, chunk), `Missing A5 wrong TTS chunk: ${chunk}`);
      }
      const rightRes = evaluateVowelConsonantPlacement(ch, card.id, card.kind, sorted);
      sorted = rightRes.nextSortedIds;
      for (const chunk of rightRes.spokenChunks) {
        assert.ok(resolveTtsAudioUrl(manifest, chunk), `Missing A5 right TTS chunk: ${chunk}`);
      }
    }
  }

  // B4 add_subtract prompts and feedback chunks
  for (const operation of ['add', 'sub'] as const) {
    for (let maxResult = 3; maxResult <= 10; maxResult++) {
      const ch = createAddSubtractChallenge(() => 0.5, {
        operation,
        maxResult,
        showEquation: true,
        choiceCount: 4,
      });
      assert.ok(resolveTtsAudioUrl(manifest, ch.spokenPrompt), `Missing B4 TTS prompt: ${ch.spokenPrompt}`);
      for (const chunk of evaluateAddSubtractChoice(ch, ch.answer).spokenChunks) {
        assert.ok(resolveTtsAudioUrl(manifest, chunk), `Missing B4 right TTS chunk: ${chunk}`);
      }
      const wrong = ch.choices.find((n) => n !== ch.answer) ?? ch.answer + 1;
      for (const chunk of evaluateAddSubtractChoice(ch, wrong).spokenChunks) {
        assert.ok(resolveTtsAudioUrl(manifest, chunk), `Missing B4 wrong TTS chunk: ${chunk}`);
      }
    }
  }

  // V1 odd_one_out prompts and all category explanations
  const knownWords = new Set<string>();
  for (const info of UKRAINIAN_ALPHABET) {
    for (const v of getLetterVariants(info)) {
      if (v.imageUrl) knownWords.add(v.word);
    }
  }
  assert.ok(
    resolveTtsAudioUrl(manifest, 'Що тут зайве? Знайди картинку, яка не підходить до інших!'),
    'Missing V1 TTS prompt'
  );
  assert.ok(
    resolveTtsAudioUrl(manifest, 'Ця картинка підходить до інших!'),
    'Missing V1 wrong TTS chunk'
  );
  for (const cat of ODD_ONE_OUT_CATEGORIES) {
    for (const w of cat.intruderWords) {
      if (!knownWords.has(w)) continue;
      const expl = cat.explanationFor(w);
      assert.ok(resolveTtsAudioUrl(manifest, expl), `Missing V1 TTS explanation: ${expl}`);
    }
  }

  const sampleItem = catalog.items[0];
  assert.ok(sampleItem);
  assert.equal(
    resolveTtsAudioUrl(manifest, sampleItem.displayText),
    `/assets/audio/tts/${sampleItem.file}`
  );
  assert.equal(
    resolveTtsAudioUrl(manifest, `${sampleItem.displayText.replace(' ', ', ')}`),
    `/assets/audio/tts/${sampleItem.file}`
  );
  assert.equal(resolveTtsAudioUrl(null, sampleItem.displayText), null);
  assert.equal(resolveTtsAudioUrl(manifest, 'неіснуюча тестова фраза 99999'), null);
});

test('ttsMarkup extracts single Ukrainian words and merges [stress] and {weaken} marks cleanly in comments', () => {
  const phrase = 'Це лісовий компас!';
  const kom = extractWordSelection(phrase, 11, 14);
  assert.deepEqual(kom, { word: 'компас', relStart: 0, relEnd: 3, fragment: 'ком' });

  const pas = extractWordSelection(phrase, 14, 17);
  assert.deepEqual(pas, { word: 'компас', relStart: 3, relEnd: 6, fragment: 'пас' });

  // Cross-word selection or punctuation-only selection is rejected
  assert.equal(extractWordSelection(phrase, 8, 13), null);
  assert.equal(extractWordSelection(phrase, 17, 18), null);

  let note = applyWordMarkToComment('', kom!, 'stress');
  assert.equal(note, '[ком]пас');

  // Merging weaken onto same word combines cleanly without duplicating the word
  note = applyWordMarkToComment(note, pas!, 'weaken');
  assert.equal(note, '[ком]{пас}');

  // Adding a second word keeps both marked words
  const lis = extractWordSelection(phrase, 3, 6)!;
  note = applyWordMarkToComment(note, lis, 'stress');
  assert.equal(note, '[ком]{пас} [ліс]овий');

  // Existing free-text note is preserved after separator
  const withText = applyWordMarkToComment('дивне звучання', kom!, 'stress');
  assert.equal(withText, '[ком]пас · дивне звучання');
  const mergedWithText = applyWordMarkToComment(withText, pas!, 'weaken');
  assert.equal(mergedWithText, '[ком]{пас} · дивне звучання');
});

test('taskSettings normalizes invalid bounds, persists across resetProgress, and guards empty configs', () => {
  const normalized = normalizeTaskSettings({
    letter: { chooseLetterEnabled: false, pickPicturesEnabled: false, choiceCount: 99, pictureTargetCount: 5, pool: 'bad' },
    packCount: { enabled: false, minNumber: 8, maxNumber: 3, extraTreats: 9 },
    hostPrep: {
      clearExtrasEnabled: false,
      setTableEnabled: false,
      availability: 'invalid',
      topics: { letter: false, number: false },
      totalCards: 99,
    },
    syllables: {
      enabled: false,
      availability: 'always',
      kinds: { house: false, guest: false, host: false, treat: false, return_gift: false },
      distractorCount: 12,
    },
    compare: { enabled: false },
    missingNumber: { enabled: false },
    fairShare: { enabled: false },
    syllableCount: { enabled: false },
    wordAnagram: { enabled: false },
    readMatch: { enabled: false },
    missingLetter: { enabled: false },
    letterCase: { enabled: false },
    hearLetter: { enabled: false },
    addSubtract: { enabled: false },
    vowelConsonant: { enabled: false },
    oddOneOut: { enabled: false },
    door: { knocksEnabled: false, numberMatchEnabled: false, numberChoiceCount: 1 },
  });

  // Clamped defaults and safe fallbacks
  assert.equal(normalized.letter.choiceCount, 'auto');
  assert.equal(normalized.letter.pictureTargetCount, 'auto');
  assert.equal(normalized.letter.pool, 'auto');
  assert.ok(
    (normalized.packCount.minNumber as number) <= (normalized.packCount.maxNumber as number)
  );
  assert.equal(normalized.packCount.extraTreats, 2);
  assert.equal(normalized.hostPrep.availability, 'explorer_only');
  assert.equal(normalized.hostPrep.topics.letter, true);
  assert.equal(normalized.hostPrep.totalCards, 6);
  assert.equal(normalized.syllables.kinds.house, true);
  assert.equal(normalized.syllables.distractorCount, 'auto');
  assert.equal(normalized.door.numberChoiceCount, 'auto');
  // Never allows zero active tasks overall
  assert.equal(normalized.packCount.enabled, true);
  assert.ok(countActiveTasksForDifficulty(normalized, 'toddler') >= 1);

  // Mock window.localStorage to verify persistence across resetProgress
  const store = new Map<string, string>();
  const prevWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
    },
  };
  try {
    const custom = createDefaultTaskSettings();
    custom.packCount.minNumber = 4;
    custom.packCount.maxNumber = 7;
    custom.letter.choiceCount = 5;
    saveProgress({
      ...loadProgress(),
      taskSettings: custom,
    });
    const loaded = loadProgress();
    assert.equal(loaded.taskSettings.packCount.minNumber, 4);
    assert.equal(loaded.taskSettings.packCount.maxNumber, 7);
    assert.equal(loaded.taskSettings.letter.choiceCount, 5);

    const afterReset = resetProgress('explorer');
    assert.equal(afterReset.taskSettings.packCount.minNumber, 4);
    assert.equal(afterReset.taskSettings.packCount.maxNumber, 7);
    assert.equal(afterReset.taskSettings.letter.choiceCount, 5);
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = prevWindow;
    }
  }
});

test('createVisitMission honors custom taskSettings including ranges, counts, pools, step 4 availability, and skipped stages', () => {
  const custom = createDefaultTaskSettings();
  custom.letter.chooseLetterEnabled = false;
  custom.letter.pickPicturesEnabled = true;
  custom.letter.choiceCount = 6;
  custom.letter.pictureTargetCount = 3;
  custom.letter.pool = 'all';
  custom.packCount.minNumber = 6;
  custom.packCount.maxNumber = 8;
  custom.packCount.extraTreats = 1;
  custom.hostPrep.availability = 'always';
  custom.hostPrep.clearExtrasEnabled = false;
  custom.hostPrep.setTableEnabled = true;
  custom.hostPrep.topics = { letter: false, number: true };
  custom.hostPrep.totalCards = 4;
  custom.syllables.enabled = false;
  custom.door.knocksEnabled = false;
  custom.door.numberMatchEnabled = true;
  custom.door.numberChoiceCount = 5;

  const mission = createVisitMission(
    'bunny',
    'bear',
    'toddler',
    0,
    () => 0.5,
    0,
    0,
    [],
    custom
  );

  assert.equal(mission.skipLetterStep, undefined);
  assert.equal(mission.letterChallengeType, 'pick_pictures');
  assert.equal(mission.letterChoices.length, 6);
  assert.equal(mission.letterPictureTargetCount, 3);
  assert.ok(mission.targetCount >= 6 && mission.targetCount <= 8);
  assert.equal(mission.trayTotalCount, mission.targetCount + 1);
  assert.equal(mission.explorerStep4Type, 'host_prep');
  assert.ok(mission.hostPrep);
  assert.equal(mission.hostPrep.mode, 'set_table');
  assert.equal(mission.hostPrep.topic, 'number');
  assert.equal(mission.hostPrep.items.length, 4);
  assert.equal(mission.syllableChallenge, null);
  assert.equal(mission.doorChallengeType, 'number_match');
  assert.equal(mission.doorNumberChoices.length, 5);
  assert.ok(mission.doorNumberChoices.includes(mission.targetCount));

  // Verify syllables-only mode skips letter, pack_count, and door cleanly
  const syllablesOnly = createDefaultTaskSettings();
  syllablesOnly.letter.chooseLetterEnabled = false;
  syllablesOnly.letter.pickPicturesEnabled = false;
  syllablesOnly.packCount.enabled = false;
  syllablesOnly.hostPrep.clearExtrasEnabled = false;
  syllablesOnly.hostPrep.setTableEnabled = false;
  syllablesOnly.syllables.enabled = true;
  syllablesOnly.syllables.availability = 'always';
  syllablesOnly.syllables.kinds = {
    house: false,
    guest: true,
    host: false,
    treat: false,
    return_gift: false,
  };
  syllablesOnly.syllables.distractorCount = 3;
  syllablesOnly.door.knocksEnabled = false;
  syllablesOnly.door.numberMatchEnabled = false;

  const sylMission = createVisitMission(
    'bunny',
    'bear',
    'toddler',
    0,
    () => 0.4,
    0,
    0,
    [],
    syllablesOnly
  );
  assert.equal(sylMission.skipLetterStep, true);
  assert.equal(sylMission.skipPackCountStep, true);
  assert.equal(sylMission.skipDoorStep, true);
  assert.equal(sylMission.explorerStep4Type, 'syllables');
  assert.ok(sylMission.syllableChallenge);
  assert.equal(sylMission.syllableChallenge.kind, 'guest');
  assert.equal(
    sylMission.syllableChallenge.tiles.length,
    sylMission.syllableChallenge.flatSyllables.length + 3
  );
});

test('B1 compare challenge handles tap_plate, signs, more/less, and equal relations', () => {
  const lessChallenge = createCompareChallenge('bunny', 'bear', () => 0.1, {
    minNumber: 1,
    maxNumber: 6,
    mode: 'tap_plate',
    allowEqual: false,
    questionKind: 'less',
    treatId: 'apple',
  });
  assert.equal(lessChallenge.mode, 'tap_plate');
  assert.equal(lessChallenge.questionKind, 'less');
  assert.notEqual(lessChallenge.leftCount, lessChallenge.rightCount);
  const lessExpected =
    lessChallenge.leftCount < lessChallenge.rightCount ? 'left' : 'right';
  const lessWrong = lessExpected === 'left' ? 'right' : 'left';
  assert.equal(evaluateCompareChoice(lessChallenge, lessExpected).correct, true);
  assert.equal(evaluateCompareChoice(lessChallenge, lessWrong).correct, false);

  const moreChallenge = createCompareChallenge('fox', 'owl', () => 0.7, {
    minNumber: 2,
    maxNumber: 8,
    mode: 'tap_plate',
    allowEqual: false,
    questionKind: 'more',
    treatId: 'pear',
  });
  const moreExpected =
    moreChallenge.leftCount > moreChallenge.rightCount ? 'left' : 'right';
  assert.equal(evaluateCompareChoice(moreChallenge, moreExpected).correct, true);
  assert.equal(evaluateCompareChoice(moreChallenge, 'equal').correct, false);

  // Force equal branch (rng < 0.25)
  const equalChallenge = createCompareChallenge('bunny', 'hedgehog', () => 0.05, {
    minNumber: 2,
    maxNumber: 5,
    mode: 'signs',
    allowEqual: true,
    treatId: 'berry',
  });
  assert.equal(equalChallenge.correctRelation, 'equal');
  assert.equal(equalChallenge.leftCount, equalChallenge.rightCount);
  assert.equal(evaluateCompareChoice(equalChallenge, 'equal').correct, true);
  assert.equal(evaluateCompareChoice(equalChallenge, 'left').correct, false);
  assert.equal(evaluateCompareChoice(equalChallenge, 'right').correct, false);

  // Non-equal in signs mode
  const signChallenge = createCompareChallenge('bunny', 'bear', () => 0.6, {
    minNumber: 1,
    maxNumber: 10,
    mode: 'signs',
    allowEqual: false,
    treatId: 'honey',
  });
  const signExpected =
    signChallenge.correctRelation === 'left_more' ? 'left' : 'right';
  assert.equal(evaluateCompareChoice(signChallenge, signExpected).correct, true);
  assert.equal(
    evaluateCompareChoice(signChallenge, signExpected === 'left' ? 'right' : 'left').correct,
    false
  );
});

test('B2 missing number challenge supports positions, step 1/2, narrow-range fallback, and evaluation', () => {
  for (const pos of ['left', 'middle', 'right'] as const) {
    const ch = createMissingNumberChallenge(() => 0.3, {
      minNumber: 2,
      maxNumber: 9,
      step: 1,
      position: pos,
      choiceCount: 4,
    });
    assert.equal(ch.position, pos);
    assert.equal(ch.sequence.length, 3);
    assert.equal(ch.sequence.filter((v) => v === null).length, 1);
    const expectedIdx = pos === 'left' ? 0 : pos === 'middle' ? 1 : 2;
    assert.equal(ch.missingIndex, expectedIdx);
    assert.equal(ch.sequence[expectedIdx], null);
    assert.equal(ch.choices.length, 4);
    assert.equal(new Set(ch.choices).size, 4);
    assert.ok(ch.choices.includes(ch.answer));
    assert.equal(evaluateMissingNumberChoice(ch, ch.answer).correct, true);
    const wrong = ch.choices.find((n) => n !== ch.answer)!;
    assert.equal(evaluateMissingNumberChoice(ch, wrong).correct, false);
    if (pos === 'left') {
      assert.ok(ch.spokenPrompt.includes(`перед числом ${ch.sequence[1]}`));
    } else if (pos === 'middle') {
      assert.ok(ch.spokenPrompt.includes(`між числами ${ch.sequence[0]} і ${ch.sequence[2]}`));
    } else {
      assert.ok(ch.spokenPrompt.includes(`після числа ${ch.sequence[1]}`));
    }
  }

  // Step 2 produces arithmetic progression of step 2
  const step2 = createMissingNumberChallenge(() => 0.2, {
    minNumber: 1,
    maxNumber: 10,
    step: 2,
    position: 'middle',
    choiceCount: 5,
  });
  assert.equal(step2.step, 2);
  assert.equal(step2.sequence[2]! - step2.sequence[0]!, 4);
  assert.equal(step2.answer, step2.sequence[0]! + 2);
  assert.equal(step2.choices.length, 5);

  // Narrow range where step=2 cannot fit falls back safely to step=1
  const narrow = createMissingNumberChallenge(() => 0.5, {
    minNumber: 3,
    maxNumber: 5,
    step: 2,
    position: 'left',
    choiceCount: 4,
  });
  assert.equal(narrow.step, 1);
  assert.equal(narrow.sequence[1], 4);
  assert.equal(narrow.sequence[2], 5);
  assert.equal(narrow.answer, 3);
  assert.equal(narrow.choices.length, 4);
});

test('B3 fair share challenge manages state transitions, exact division, and remainders', () => {
  // Check accusative forms for animals used on the invitation card
  assert.equal(getAnimalById('fox').accusativeName, 'Лисичку');
  assert.equal(getAnimalById('squirrel').accusativeName, 'Білочку');
  assert.equal(getAnimalById('mouse').accusativeName, 'Мишку');
  assert.equal(getAnimalById('owl').accusativeName, 'Совеня');
  assert.equal(getAnimalById('deer').accusativeName, 'Оленятко');
  assert.equal(getAnimalById('bunny').accusativeName, 'Зайчика');
  assert.equal(getAnimalById('bear').accusativeName, 'Ведмедика');
  assert.equal(getAnimalById('hedgehog').accusativeName, 'Їжачка');
  assert.equal(getAnimalById('badger').accusativeName, 'Борсучка');

  const exact = createFairShareChallenge('bunny', 'bear', () => 0.5, {
    plateCount: 2,
    maxTotal: 8,
    allowRemainder: false,
    treatId: 'cookie',
  });
  assert.equal(exact.plateCount, 2);
  assert.equal(exact.expectedRemainder, 0);
  assert.equal(exact.totalCount % 2, 0);
  assert.equal(exact.helperAnimalIds.length, 2);
  assert.ok(exact.spokenPrompt.includes('Поділи смаколики порівну на дві тарілки'));
  assert.ok(!exact.spokenPrompt.includes('на 2 тарілки'));
  assert.ok(!exact.spokenPrompt.includes(getTreatById('cookie').giftTitle));
  assert.ok(!EDIBLE_TREAT_IDS.includes('book'));
  assert.ok(!EDIBLE_TREAT_IDS.includes('bell'));
  assert.ok(!EDIBLE_TREAT_IDS.includes('sled'));

  // Sweep rng values to confirm random B1/B3 treats are always edible
  for (let i = 0; i < 20; i++) {
    const r = i / 20;
    const sampledFair = createFairShareChallenge('bunny', 'bear', () => r, {
      plateCount: 2,
      maxTotal: 6,
      allowRemainder: false,
    });
    assert.ok(EDIBLE_TREAT_IDS.includes(sampledFair.treatId));
    const sampledCmp = createCompareChallenge('bunny', 'bear', () => r, {
      minNumber: 1,
      maxNumber: 5,
      mode: 'tap_plate',
      allowEqual: false,
    });
    assert.ok(EDIBLE_TREAT_IDS.includes(sampledCmp.treatId));
  }

  // Explicitly passing an inedible treat (like Owl's book) still picks an edible treat
  const owlFair = createFairShareChallenge('owl', 'bear', () => 0.25, {
    plateCount: 2,
    maxTotal: 6,
    allowRemainder: false,
    treatId: 'book',
  });
  assert.ok(EDIBLE_TREAT_IDS.includes(owlFair.treatId));
  const owlCompare = createCompareChallenge('owl', 'bear', () => 0.4, {
    minNumber: 1,
    maxNumber: 5,
    mode: 'tap_plate',
    allowEqual: false,
    treatId: 'book',
  });
  assert.ok(EDIBLE_TREAT_IDS.includes(owlCompare.treatId));

  let state = createFairShareState(exact.totalCount);
  assert.equal(evaluateFairShare(exact, state).correct, false);

  for (let i = 0; i < exact.perPlate; i++) {
    state = moveNextTableTreatToPlate(state, 0, 2).nextState;
    state = moveNextTableTreatToPlate(state, 1, 2).nextState;
  }
  assert.deepEqual(getFairSharePlateCounts(state, 2), {
    plateCounts: [exact.perPlate, exact.perPlate],
    tableCount: 0,
  });
  assert.equal(evaluateFairShare(exact, state).correct, true);

  // Moving one from plate 1 to plate 0 makes it uneven
  state = returnOnePlateTreatToTable(state, 1).nextState;
  state = moveNextTableTreatToPlate(state, 0, 2).nextState;
  assert.equal(evaluateFairShare(exact, state).correct, false);

  // Remainder case with 3 plates (2 animals + "Лишити на потім")
  const withRem = createFairShareChallenge('bunny', 'bear', () => 0.1, {
    plateCount: 3,
    maxTotal: 10,
    allowRemainder: true,
    treatId: 'apple',
  });
  assert.equal(withRem.plateCount, 3);
  assert.deepEqual(withRem.helperAnimalIds, ['bunny', 'bear']);
  assert.ok(withRem.spokenPrompt.includes('Поділи смаколики порівну на три тарілки для друзів!'));
  assert.ok(!withRem.spokenPrompt.includes('лишити на потім'));

  let remState = createFairShareState(withRem.totalCount);
  for (let p = 0; p < 3; p++) {
    for (let k = 0; k < withRem.perPlate; k++) {
      remState = moveNextTableTreatToPlate(remState, p, 3).nextState;
    }
  }
  assert.deepEqual(getFairSharePlateCounts(remState, 3), {
    plateCounts: [withRem.perPlate, withRem.perPlate, withRem.perPlate],
    tableCount: withRem.expectedRemainder,
  });
  assert.equal(evaluateFairShare(withRem, remState).correct, true);

  if (withRem.expectedRemainder > 0) {
    const extraOnFirst = moveNextTableTreatToPlate(remState, 0, 3).nextState;
    assert.equal(evaluateFairShare(withRem, extraOnFirst).correct, false);
  }
});

test('createVisitMission supports running B1, B2, and B3 solo and normalizes math settings', () => {
  const disableAll = () => {
    const s = createDefaultTaskSettings();
    s.letter.chooseLetterEnabled = false;
    s.letter.pickPicturesEnabled = false;
    s.packCount.enabled = false;
    s.hostPrep.clearExtrasEnabled = false;
    s.hostPrep.setTableEnabled = false;
    s.syllables.enabled = false;
    s.door.knocksEnabled = false;
    s.door.numberMatchEnabled = false;
    s.compare.enabled = false;
    s.missingNumber.enabled = false;
    s.fairShare.enabled = false;
    s.syllableCount.enabled = false;
    s.wordAnagram.enabled = false;
    s.readMatch.enabled = false;
    s.missingLetter.enabled = false;
    s.letterCase.enabled = false;
    s.hearLetter.enabled = false;
    s.addSubtract.enabled = false;
    s.vowelConsonant.enabled = false;
    s.oddOneOut.enabled = false;
    return s;
  };

  const compareOnly = disableAll();
  compareOnly.compare.enabled = true;
  compareOnly.compare.availability = 'always';
  compareOnly.compare.mode = 'signs';
  compareOnly.compare.minNumber = 2;
  compareOnly.compare.maxNumber = 6;
  const mCompare = createVisitMission('bunny', 'bear', 'toddler', 0, () => 0.4, 0, 0, [], compareOnly);
  assert.equal(mCompare.skipLetterStep, true);
  assert.equal(mCompare.skipPackCountStep, true);
  assert.equal(mCompare.skipDoorStep, true);
  assert.equal(mCompare.mathTaskType, 'compare');
  assert.ok(mCompare.compareChallenge);
  assert.equal(mCompare.compareChallenge.mode, 'signs');
  assert.ok(mCompare.compareChallenge.leftCount >= 2 && mCompare.compareChallenge.leftCount <= 6);

  const missingOnly = disableAll();
  missingOnly.missingNumber.enabled = true;
  missingOnly.missingNumber.availability = 'always';
  missingOnly.missingNumber.step = 2;
  missingOnly.missingNumber.position = 'right';
  missingOnly.missingNumber.choiceCount = 4;
  const mMissing = createVisitMission('bunny', 'bear', 'explorer', 0, () => 0.3, 0, 0, [], missingOnly);
  assert.equal(mMissing.skipLetterStep, true);
  assert.equal(mMissing.skipPackCountStep, true);
  assert.equal(mMissing.skipDoorStep, true);
  assert.equal(mMissing.mathTaskType, 'missing_number');
  assert.ok(mMissing.missingNumberChallenge);
  assert.equal(mMissing.missingNumberChallenge.step, 2);
  assert.equal(mMissing.missingNumberChallenge.position, 'right');
  assert.equal(mMissing.missingNumberChallenge.choices.length, 4);

  const fairOnly = disableAll();
  fairOnly.fairShare.enabled = true;
  fairOnly.fairShare.availability = 'always';
  fairOnly.fairShare.plateCount = 3;
  fairOnly.fairShare.maxTotal = 9;
  fairOnly.fairShare.allowRemainder = false;
  const mFair = createVisitMission('bunny', 'bear', 'explorer', 0, () => 0.5, 0, 0, [], fairOnly);
  assert.equal(mFair.skipLetterStep, true);
  assert.equal(mFair.skipPackCountStep, true);
  assert.equal(mFair.skipDoorStep, true);
  assert.equal(mFair.mathTaskType, 'fair_share');
  assert.ok(mFair.fairShareChallenge);
  assert.equal(mFair.fairShareChallenge.plateCount, 3);
  assert.equal(mFair.fairShareChallenge.expectedRemainder, 0);

  // Verify math task settings clamping in normalizeTaskSettings
  const clamped = normalizeTaskSettings({
    compare: { enabled: true, minNumber: 9, maxNumber: 2, mode: 'bogus', allowEqual: 'yes' },
    missingNumber: { enabled: true, minNumber: 8, maxNumber: 5, step: 5, position: 'top', choiceCount: 99 },
    fairShare: { enabled: true, plateCount: 7, maxTotal: 7, allowRemainder: true },
  });
  assert.ok((clamped.compare.minNumber as number) < (clamped.compare.maxNumber as number));
  assert.equal(clamped.compare.mode, 'auto');
  assert.equal(clamped.compare.allowEqual, true);
  assert.ok((clamped.missingNumber.minNumber as number) + 2 <= (clamped.missingNumber.maxNumber as number));
  assert.equal(clamped.missingNumber.step, 1);
  assert.equal(clamped.missingNumber.position, 'random');
  assert.equal(clamped.missingNumber.choiceCount, 'auto');
  assert.equal(clamped.fairShare.plateCount, 'auto');
  assert.equal(clamped.fairShare.maxTotal, 'auto');
  assert.equal(clamped.fairShare.allowRemainder, true);

  // Out-of-range missingNumber.minNumber falls back to 'auto'
  const outOfRange = normalizeTaskSettings({
    missingNumber: { enabled: true, minNumber: 9, maxNumber: 5 },
  });
  assert.equal(outOfRange.missingNumber.minNumber, 'auto');
  assert.equal(outOfRange.missingNumber.maxNumber, 5);

  // Verify draft persistence for new visit steps
  const store = new Map<string, string>();
  const prevWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
    },
  };
  try {
    const fsState = createFairShareState(mFair.fairShareChallenge.totalCount);
    saveVisitDraft({
      missionId: mFair.id,
      step: 'fair_share',
      packingTray: createPackingTrayState(mFair.trayTotalCount),
      selectedPictureIds: [],
      letterChallengeDone: true,
      mathTaskDone: false,
      fairShareState: fsState,
      hostPrepIds: [],
      hostPrepDone: true,
      placedSyllableIds: [],
      syllablesDone: true,
      knockCount: 0,
      doorOpened: true,
      mistakesCount: 0,
      chosenStoryId: null,
      celebrated: false,
    });
    const loadedDraft = loadVisitDraft(mFair);
    assert.ok(loadedDraft);
    assert.equal(loadedDraft.step, 'fair_share');
    assert.equal(loadedDraft.mathTaskDone, false);
    assert.deepEqual(loadedDraft.fairShareState, fsState);
    clearVisitDraft();
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = prevWindow;
    }
  }
});

test('stagesPerVisit creates randomized stagePlan keeping door last and preventing identical back-to-back repeats', () => {
  const makeRng = (seed = 123456) => {
    let state = seed >>> 0;
    return () => {
      state = (1664525 * state + 1013904223) >>> 0;
      return state / 0x100000000;
    };
  };

  const disableAll = () => {
    const s = createDefaultTaskSettings();
    s.letter.chooseLetterEnabled = false;
    s.letter.pickPicturesEnabled = false;
    s.packCount.enabled = false;
    s.hostPrep.clearExtrasEnabled = false;
    s.hostPrep.setTableEnabled = false;
    s.syllables.enabled = false;
    s.door.knocksEnabled = false;
    s.door.numberMatchEnabled = false;
    s.compare.enabled = false;
    s.missingNumber.enabled = false;
    s.fairShare.enabled = false;
    s.syllableCount.enabled = false;
    s.wordAnagram.enabled = false;
    s.readMatch.enabled = false;
    s.missingLetter.enabled = false;
    s.letterCase.enabled = false;
    s.hearLetter.enabled = false;
    s.addSubtract.enabled = false;
    s.vowelConsonant.enabled = false;
    s.oddOneOut.enabled = false;
    return s;
  };

  // 1. Multiple tasks with stagesPerVisit: 4 -> exactly 4 stages with knock_door strictly last
  const fourStages = createDefaultTaskSettings();
  fourStages.stagesPerVisit = 4;
  fourStages.compare.availability = 'always';
  fourStages.missingNumber.availability = 'always';
  fourStages.fairShare.availability = 'always';
  const m4 = createVisitMission('bunny', 'bear', 'explorer', 0, makeRng(42), 0, 0, [], fourStages);
  assert.ok(m4.stagePlan);
  assert.equal(m4.stagePlan.length, 4);
  assert.equal(m4.stagePlan[m4.stagePlan.length - 1]!.kind, 'knock_door');
  assert.equal(m4.stagePlan.filter((s) => s.kind === 'knock_door').length, 1);

  // 2. Fewer non-door task kinds than slots (2 non-door + door, stagesPerVisit: 6) -> never repeats same kind consecutively
  const twoKinds = disableAll();
  twoKinds.stagesPerVisit = 6;
  twoKinds.packCount.enabled = true;
  twoKinds.compare.enabled = true;
  twoKinds.compare.availability = 'always';
  twoKinds.door.knocksEnabled = true;
  for (let seed = 1; seed <= 10; seed++) {
    const m = createVisitMission('bunny', 'bear', 'toddler', 0, makeRng(seed * 997), 0, 0, [], twoKinds);
    assert.ok(m.stagePlan);
    assert.equal(m.stagePlan.length, 6);
    assert.equal(m.stagePlan[5]!.kind, 'knock_door');
    for (let i = 1; i < m.stagePlan.length; i++) {
      assert.notEqual(
        m.stagePlan[i]!.kind,
        m.stagePlan[i - 1]!.kind,
        `Consecutive duplicate stage kind at index ${i}: ${m.stagePlan[i]!.kind}`
      );
    }
  }

  // 3. Door-only with stagesPerVisit: 3 -> single knock_door stage (no triple knocking)
  const doorOnly = disableAll();
  doorOnly.stagesPerVisit = 3;
  doorOnly.door.knocksEnabled = true;
  const mDoorOnly = createVisitMission('bunny', 'bear', 'toddler', 0, makeRng(7), 0, 0, [], doorOnly);
  assert.ok(mDoorOnly.stagePlan);
  assert.equal(mDoorOnly.stagePlan.length, 1);
  assert.equal(mDoorOnly.stagePlan[0]!.kind, 'knock_door');

  // 4. Single randomizable task (missingNumber only, door off) with stagesPerVisit: 3 -> 3 distinct consecutive challenges
  const missingOnly = disableAll();
  missingOnly.stagesPerVisit = 3;
  missingOnly.missingNumber.enabled = true;
  missingOnly.missingNumber.availability = 'always';
  missingOnly.missingNumber.minNumber = 1;
  missingOnly.missingNumber.maxNumber = 10;
  const mMissing3 = createVisitMission('bunny', 'bear', 'explorer', 0, makeRng(313), 0, 0, [], missingOnly);
  assert.ok(mMissing3.stagePlan);
  assert.equal(mMissing3.stagePlan.length, 3);
  assert.ok(mMissing3.stagePlan.every((s) => s.kind === 'missing_number' && s.missingNumberChallenge));
  for (let i = 1; i < mMissing3.stagePlan.length; i++) {
    const prev = mMissing3.stagePlan[i - 1]!.missingNumberChallenge!;
    const curr = mMissing3.stagePlan[i]!.missingNumberChallenge!;
    assert.notDeepEqual(
      { seq: curr.sequence, pos: curr.position },
      { seq: prev.sequence, pos: prev.position }
    );
  }

  // 5. Single fixed task (packCount only, door off) with stagesPerVisit: 3 -> capped to 1 stage
  const countOnly = disableAll();
  countOnly.stagesPerVisit = 3;
  countOnly.packCount.enabled = true;
  const mCountOnly = createVisitMission('bunny', 'bear', 'toddler', 0, makeRng(11), 0, 0, [], countOnly);
  assert.ok(mCountOnly.stagePlan);
  assert.equal(mCountOnly.stagePlan.length, 1);
  assert.equal(mCountOnly.stagePlan[0]!.kind, 'pack_count');

  // 6. normalizeTaskSettings clamps invalid stagesPerVisit to 'auto' and preserves 1..6
  assert.equal(normalizeTaskSettings({ stagesPerVisit: 99 }).stagesPerVisit, 'auto');
  assert.equal(normalizeTaskSettings({ stagesPerVisit: 0 }).stagesPerVisit, 'auto');
  assert.equal(normalizeTaskSettings({ stagesPerVisit: 5 }).stagesPerVisit, 5);
  assert.equal(normalizeTaskSettings({ stagesPerVisit: 'auto' }).stagesPerVisit, 'auto');

  // 7. Draft persistence restores activeStageIndex and completedStageIds
  const store = new Map<string, string>();
  const prevWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
    },
  };
  try {
    saveVisitDraft({
      missionId: m4.id,
      step: m4.stagePlan[2]!.kind,
      packingTray: createPackingTrayState(m4.trayTotalCount),
      selectedPictureIds: [],
      letterChallengeDone: false,
      mathTaskDone: false,
      hostPrepIds: [],
      hostPrepDone: false,
      placedSyllableIds: [],
      syllablesDone: false,
      knockCount: 0,
      doorOpened: false,
      mistakesCount: 0,
      chosenStoryId: null,
      celebrated: false,
      activeStageIndex: 2,
      completedStageIds: [m4.stagePlan[0]!.id, m4.stagePlan[1]!.id],
    });
    const loaded = loadVisitDraft(m4);
    assert.ok(loaded);
    assert.equal(loaded.activeStageIndex, 2);
    assert.deepEqual(loaded.completedStageIds, [m4.stagePlan[0]!.id, m4.stagePlan[1]!.id]);
    clearVisitDraft();
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = prevWindow;
    }
  }
});

test('Literacy syllable dictionaries satisfy Ukrainian vowel-count invariant and word coverage', () => {
  const checkSyllableMap = (word: string, syllables: string[], label: string) => {
    const joined = syllables.join('').toLocaleLowerCase('uk');
    const expected = word.replace(/-/g, '').toLocaleLowerCase('uk');
    assert.equal(joined, expected, `${label} «${word}» joined mismatch: ${syllables.join('-')}`);
    assert.equal(
      syllables.length,
      countUkrainianVowels(word),
      `${label} «${word}» syllable count mismatch: ${syllables.join('-')} (${syllables.length} vs ${countUkrainianVowels(word)} vowels)`
    );
    for (const syl of syllables) {
      assert.equal(
        countUkrainianVowels(syl),
        1,
        `${label} «${word}» syllable «${syl}» must contain strictly 1 vowel`
      );
    }
  };

  for (const [word, syls] of Object.entries(ALPHABET_WORD_SYLLABLES)) {
    checkSyllableMap(word, syls, 'ALPHABET');
  }
  for (const entry of getAllSingleAlphabetWords()) {
    assert.ok(
      ALPHABET_WORD_SYLLABLES[entry.word],
      `Missing ALPHABET_WORD_SYLLABLES entry for single word «${entry.word}»`
    );
  }
  for (const animal of ANIMALS) {
    const syls = ANIMAL_SHORT_SYLLABLES[animal.id];
    assert.ok(syls, `Missing ANIMAL_SHORT_SYLLABLES entry for ${animal.id}`);
    checkSyllableMap(animal.shortName, syls, `ANIMAL(${animal.id})`);
  }
  for (const treat of TREATS) {
    const syls = TREAT_WORD_SYLLABLES[treat.id];
    if (syls) {
      checkSyllableMap(treat.treatWord, syls, `TREAT(${treat.id})`);
    }
  }
});

test('A3 createSyllableCountChallenge and evaluateSyllableCountAnswer respect mode, maxSyllables, and themes', () => {
  const makeRng = (seed = 101) => {
    let state = seed >>> 0;
    return () => {
      state = (1664525 * state + 1013904223) >>> 0;
      return state / 0x100000000;
    };
  };

  const rng = makeRng(2025);
  for (let i = 0; i < 25; i++) {
    const c = createSyllableCountChallenge(rng, {
      mode: i % 2 === 0 ? 'choose_number' : 'clap',
      maxSyllables: 3,
      themes: { alphabet: false, animal: true, treat: false },
    });
    assert.equal(c.theme, 'animal');
    assert.ok(c.animalId);
    assert.ok(c.syllableCount >= 1 && c.syllableCount <= 3);
    assert.equal(c.syllables.length, c.syllableCount);
    assert.ok(c.choices.includes(c.syllableCount));
    assert.equal(evaluateSyllableCountAnswer(c, c.syllableCount).correct, true);
    const wrong = c.syllableCount === 1 ? 2 : c.syllableCount - 1;
    assert.equal(evaluateSyllableCountAnswer(c, wrong).correct, false);
  }

  const treatChallenge = createSyllableCountChallenge(makeRng(77), {
    mode: 'clap',
    maxSyllables: 4,
    themes: { alphabet: false, animal: false, treat: true },
  });
  assert.equal(treatChallenge.theme, 'treat');
  assert.ok(treatChallenge.treatId);
  assert.equal(treatChallenge.mode, 'clap');
  assert.ok(treatChallenge.syllableCount <= 4);
  assert.equal(evaluateSyllableCountAnswer(treatChallenge, treatChallenge.syllableCount).correct, true);
  assert.match(evaluateSyllableCountAnswer(treatChallenge, treatChallenge.syllableCount + 1).message, /плеск/i);
});

test('A6 createWordAnagramChallenge and evaluateWordAnagramTap filter words, avoid solved order, and handle taps', () => {
  const makeRng = (seed = 303) => {
    let state = seed >>> 0;
    return () => {
      state = (1664525 * state + 1013904223) >>> 0;
      return state / 0x100000000;
    };
  };

  const rng = makeRng(555);
  for (let i = 0; i < 30; i++) {
    const distractors = i % 3;
    const c = createWordAnagramChallenge(rng, {
      maxWordLength: 5,
      distractorCount: distractors,
      showHintOutline: i % 2 === 0,
    });
    assert.ok(c.letters.length >= 3 && c.letters.length <= 5, `Word too long: ${c.word}`);
    assert.equal(c.word.includes('-'), false);
    assert.equal(c.word.includes(' '), false);
    assert.equal(c.tiles.length, c.letters.length + distractors);
    if (distractors === 0) {
      assert.notDeepEqual(
        c.tiles.map((t) => t.letter),
        c.letters,
        `Anagram for «${c.word}» must not start solved`
      );
    }
  }

  // Step-by-step evaluation
  const sample = createWordAnagramChallenge(makeRng(999), {
    maxWordLength: 4,
    distractorCount: 1,
    showHintOutline: true,
  });
  let placed: string[] = [];
  // Wrong first tile check
  const wrongTile = sample.tiles.find((t) => t.letter !== sample.letters[0]);
  assert.ok(wrongTile);
  const wrongRes = evaluateWordAnagramTap(sample, placed, wrongTile.id);
  assert.equal(wrongRes.accepted, false);
  assert.equal(wrongRes.completed, false);
  assert.deepEqual(wrongRes.nextPlacedIds, []);

  // Solve in exact order
  for (let idx = 0; idx < sample.letters.length; idx++) {
    const expected = sample.letters[idx]!;
    const tile = sample.tiles.find((t) => t.letter === expected && !placed.includes(t.id));
    assert.ok(tile, `Missing tile for letter ${expected}`);
    const res = evaluateWordAnagramTap(sample, placed, tile.id);
    assert.equal(res.accepted, true);
    placed = res.nextPlacedIds;
    if (idx === sample.letters.length - 1) {
      assert.equal(res.completed, true);
    } else {
      assert.equal(res.completed, false);
    }
  }
  // Re-tapping already placed tile is ignored
  const dupRes = evaluateWordAnagramTap(sample, placed, placed[0]!);
  assert.equal(dupRes.accepted, false);
});

test('A7 createReadMatchChallenge and evaluateReadMatchChoice ensure distinct options and syllable split display', () => {
  const makeRng = (seed = 404) => {
    let state = seed >>> 0;
    return () => {
      state = (1664525 * state + 1013904223) >>> 0;
      return state / 0x100000000;
    };
  };

  const rng = makeRng(808);
  for (let choiceCount = 3; choiceCount <= 6; choiceCount++) {
    const c = createReadMatchChallenge(rng, {
      maxWordLength: 6,
      choiceCount,
      allowHintAudio: false,
      showSyllableSplit: true,
    });
    assert.equal(c.options.length, choiceCount);
    assert.equal(c.options.filter((o) => o.isTarget).length, 1);
    assert.equal(new Set(c.options.map((o) => o.word.toLocaleLowerCase('uk'))).size, choiceCount);
    assert.equal(new Set(c.options.map((o) => o.imageUrl)).size, choiceCount);
    assert.equal(c.allowHintAudio, false);
    assert.equal(c.showSyllableSplit, true);
    const expectedSyl = ALPHABET_WORD_SYLLABLES[c.targetWord]?.map((s) => s.toLocaleUpperCase('uk')).join('·');
    assert.equal(c.syllableDisplay, expectedSyl);

    const target = c.options.find((o) => o.isTarget)!;
    const distractor = c.options.find((o) => !o.isTarget)!;
    assert.equal(evaluateReadMatchChoice(c, target.id).correct, true);
    assert.equal(evaluateReadMatchChoice(c, distractor.id).correct, false);
  }
});

test('createVisitMission supports running A3, A6, and A7 solo and normalizes literacy settings', () => {
  const disableAll = () => {
    const s = createDefaultTaskSettings();
    s.letter.chooseLetterEnabled = false;
    s.letter.pickPicturesEnabled = false;
    s.packCount.enabled = false;
    s.hostPrep.clearExtrasEnabled = false;
    s.hostPrep.setTableEnabled = false;
    s.syllables.enabled = false;
    s.door.knocksEnabled = false;
    s.door.numberMatchEnabled = false;
    s.compare.enabled = false;
    s.missingNumber.enabled = false;
    s.fairShare.enabled = false;
    s.syllableCount.enabled = false;
    s.wordAnagram.enabled = false;
    s.readMatch.enabled = false;
    s.missingLetter.enabled = false;
    s.letterCase.enabled = false;
    s.hearLetter.enabled = false;
    s.addSubtract.enabled = false;
    s.vowelConsonant.enabled = false;
    s.oddOneOut.enabled = false;
    return s;
  };

  const a3Only = disableAll();
  a3Only.syllableCount.enabled = true;
  a3Only.syllableCount.availability = 'always';
  a3Only.syllableCount.mode = 'clap';
  a3Only.syllableCount.maxSyllables = 3;
  const mA3 = createVisitMission('bunny', 'bear', 'toddler', 0, () => 0.4, 0, 0, [], a3Only);
  assert.equal(mA3.literacyTaskType, 'syllable_count');
  assert.ok(mA3.syllableCountChallenge);
  assert.equal(mA3.syllableCountChallenge.mode, 'clap');
  assert.ok(mA3.syllableCountChallenge.syllableCount <= 3);

  const a6Only = disableAll();
  a6Only.wordAnagram.enabled = true;
  a6Only.wordAnagram.availability = 'always';
  a6Only.wordAnagram.maxWordLength = 4;
  a6Only.wordAnagram.distractorCount = 2;
  a6Only.wordAnagram.showHintOutline = false;
  const mA6 = createVisitMission('bunny', 'bear', 'explorer', 0, () => 0.3, 0, 0, [], a6Only);
  assert.equal(mA6.literacyTaskType, 'word_anagram');
  assert.ok(mA6.wordAnagramChallenge);
  assert.ok(mA6.wordAnagramChallenge.letters.length <= 4);
  assert.equal(mA6.wordAnagramChallenge.showHintOutline, false);
  assert.equal(mA6.wordAnagramChallenge.tiles.length, mA6.wordAnagramChallenge.letters.length + 2);

  const a7Only = disableAll();
  a7Only.readMatch.enabled = true;
  a7Only.readMatch.availability = 'always';
  a7Only.readMatch.maxWordLength = 6;
  a7Only.readMatch.choiceCount = 4;
  a7Only.readMatch.allowHintAudio = false;
  a7Only.readMatch.showSyllableSplit = true;
  const mA7 = createVisitMission('bunny', 'bear', 'explorer', 0, () => 0.5, 0, 0, [], a7Only);
  assert.equal(mA7.literacyTaskType, 'read_match');
  assert.ok(mA7.readMatchChallenge);
  assert.equal(mA7.readMatchChallenge.options.length, 4);
  assert.equal(mA7.readMatchChallenge.allowHintAudio, false);
  assert.equal(mA7.readMatchChallenge.showSyllableSplit, true);

  const normalized = normalizeTaskSettings({
    syllableCount: {
      enabled: true,
      availability: 'invalid',
      mode: 'drum',
      maxSyllables: 99,
      themes: { alphabet: false, animal: false, treat: false },
    },
    wordAnagram: {
      enabled: true,
      maxWordLength: 2,
      distractorCount: 9,
      showHintOutline: 'nope',
    },
    readMatch: {
      enabled: true,
      maxWordLength: 99,
      choiceCount: 1,
      allowHintAudio: 'yes',
      showSyllableSplit: false,
    },
  });
  assert.equal(normalized.syllableCount.availability, 'explorer_only');
  assert.equal(normalized.syllableCount.mode, 'auto');
  assert.equal(normalized.syllableCount.maxSyllables, 'auto');
  // At least one theme stays enabled as fallback
  assert.equal(
    normalized.syllableCount.themes.alphabet ||
      normalized.syllableCount.themes.animal ||
      normalized.syllableCount.themes.treat,
    true
  );
  assert.equal(normalized.wordAnagram.maxWordLength, 'auto');
  assert.equal(normalized.wordAnagram.distractorCount, 0);
  assert.equal(normalized.wordAnagram.showHintOutline, true);
  assert.equal(normalized.readMatch.maxWordLength, 'auto');
  assert.equal(normalized.readMatch.choiceCount, 'auto');
  assert.equal(normalized.readMatch.allowHintAudio, true);
  assert.equal(normalized.readMatch.showSyllableSplit, false);
});

test('A1 createMissingLetterChallenge and evaluateMissingLetterChoice respect position, length, pool, and choiceCount', () => {
  const makeRng = (seed = 123) => {
    let state = seed >>> 0;
    return () => {
      state = (1664525 * state + 1013904223) >>> 0;
      return state / 0x100000000;
    };
  };

  for (const position of ['start', 'middle', 'end', 'random'] as const) {
    const ch = createMissingLetterChallenge(makeRng(position.length * 77 + 1), {
      position,
      choiceCount: 5,
      maxWordLength: 6,
      pool: 'basic',
    });
    assert.ok(ch.letters.length <= 6);
    assert.equal(ch.choices.length, 5);
    assert.equal(new Set(ch.choices).size, 5);
    assert.ok(ch.choices.includes(ch.missingLetter));
    assert.equal(ch.letters[ch.missingIndex], ch.missingLetter);
    if (position === 'start') {
      assert.equal(ch.missingIndex, 0);
      assert.equal(ch.position, 'start');
    } else if (position === 'end') {
      assert.equal(ch.missingIndex, ch.letters.length - 1);
      assert.equal(ch.position, 'end');
    } else if (position === 'middle') {
      assert.ok(ch.missingIndex > 0 && ch.missingIndex < ch.letters.length - 1);
      assert.equal(ch.position, 'middle');
    }
    assert.equal(evaluateMissingLetterChoice(ch, ch.missingLetter).correct, true);
    assert.equal(
      evaluateMissingLetterChoice(ch, ch.missingLetter.toLocaleLowerCase('uk')).correct,
      true
    );
    const wrong = ch.choices.find((l) => l !== ch.missingLetter)!;
    assert.equal(evaluateMissingLetterChoice(ch, wrong).correct, false);
  }
});

test('A2 createLetterCaseChallenge supports single/pairs, directions, varied fonts, and italic only on italic-capable fonts', () => {
  const makeRng = (seed = 777) => {
    let state = seed >>> 0;
    return () => {
      state = (1664525 * state + 1013904223) >>> 0;
      return state / 0x100000000;
    };
  };

  const italicCapable = new Set(['serif', 'textbook', 'sans']);
  const seenFonts = new Set<string>();
  let sawItalic = false;

  const rng = makeRng(4242);
  for (let i = 0; i < 40; i++) {
    const direction = i % 2 === 0 ? 'upper_to_lower' : 'lower_to_upper';
    const ch = createLetterCaseChallenge(rng, {
      direction,
      mode: 'single',
      choiceCount: 4,
      pool: 'all',
      variedFonts: true,
      allowItalic: true,
    });
    assert.equal(ch.options.length, 4);
    assert.equal(ch.options.filter((o) => o.isTarget).length, 1);
    const target = ch.options.find((o) => o.isTarget)!;
    assert.notDeepEqual(target.style, ch.promptStyle);
    seenFonts.add(ch.promptStyle.fontId);
    seenFonts.add(target.style.fontId);
    for (const style of [ch.promptStyle, ...ch.options.map((o) => o.style)]) {
      assert.ok(LETTER_SPECIMEN_FONTS.includes(style.fontId));
      if (style.isItalic) {
        sawItalic = true;
        assert.ok(italicCapable.has(style.fontId), `Unexpected italic on ${style.fontId}`);
        assert.ok(getSpecimenFontClass(style).includes('italic'));
      }
    }
    if (direction === 'upper_to_lower') {
      assert.equal(ch.promptDisplay, ch.targetLetter.toLocaleUpperCase('uk'));
      assert.equal(target.display, ch.targetLetter.toLocaleLowerCase('uk'));
    } else {
      assert.equal(ch.promptDisplay, ch.targetLetter.toLocaleLowerCase('uk'));
      assert.equal(target.display, ch.targetLetter.toLocaleUpperCase('uk'));
    }
    assert.equal(evaluateLetterCaseSingle(ch, target.id).correct, true);
    const wrong = ch.options.find((o) => !o.isTarget)!;
    assert.equal(evaluateLetterCaseSingle(ch, wrong.id).correct, false);
  }
  assert.ok(seenFonts.size >= 4, `Expected varied fonts across trials, saw ${[...seenFonts].join(',')}`);
  assert.equal(sawItalic, true, 'Expected at least one italic specimen across 40 trials');

  // Pairs mode with variedFonts=false and allowItalic=false stays strictly rounded upright
  const pairCh = createLetterCaseChallenge(makeRng(909), {
    direction: 'upper_to_lower',
    mode: 'pairs',
    choiceCount: 6, // clamped to 4 in pairs mode
    pool: 'basic',
    variedFonts: false,
    allowItalic: false,
  });
  assert.equal(pairCh.mode, 'pairs');
  assert.equal(pairCh.pairs.length, 4);
  assert.equal(pairCh.pairTargetsOrder.length, 4);
  for (const p of pairCh.pairs) {
    assert.equal(p.promptStyle.fontId, 'rounded');
    assert.equal(p.promptStyle.isItalic, false);
    assert.equal(p.targetStyle.fontId, 'rounded');
    assert.equal(p.targetStyle.isItalic, false);
  }
  const wrongMatch = evaluateLetterCasePairMatch(pairCh.pairs[0]!.id, pairCh.pairs[1]!.id, [], 4);
  assert.equal(wrongMatch.accepted, false);
  let matched: string[] = [];
  for (let i = 0; i < pairCh.pairs.length; i++) {
    const id = pairCh.pairs[i]!.id;
    const res = evaluateLetterCasePairMatch(id, id, matched, 4);
    assert.equal(res.accepted, true);
    matched = res.nextMatchedIds;
    assert.equal(res.completed, i === pairCh.pairs.length - 1);
  }
});

test('A9 createHearLetterChallenge and evaluateHearLetterChoice handle letter and word modes', () => {
  const makeRng = (seed = 515) => {
    let state = seed >>> 0;
    return () => {
      state = (1664525 * state + 1013904223) >>> 0;
      return state / 0x100000000;
    };
  };

  const letterCh = createHearLetterChallenge(makeRng(1), {
    mode: 'letter',
    choiceCount: 5,
    pool: 'all',
  });
  assert.equal(letterCh.mode, 'letter');
  assert.equal(letterCh.options.length, 5);
  assert.equal(letterCh.spokenAudioLabel, spokenLetterLabel(letterCh.targetLetter));
  const lTarget = letterCh.options.find((o) => o.isTarget)!;
  const lWrong = letterCh.options.find((o) => !o.isTarget)!;
  assert.equal(evaluateHearLetterChoice(letterCh, lTarget.id).correct, true);
  assert.equal(evaluateHearLetterChoice(letterCh, lWrong.id).correct, false);

  for (let i = 0; i < 20; i++) {
    const wordCh = createHearLetterChallenge(makeRng(100 + i), {
      mode: 'word',
      choiceCount: 4,
      pool: 'all',
    });
    assert.equal(wordCh.mode, 'word');
    assert.equal(wordCh.options.length, 4);
    assert.ok(wordCh.targetLetter !== 'И' && wordCh.targetLetter !== 'Ь');
    assert.ok(wordCh.options.every((o) => o.imageUrl && o.letter !== 'И' && o.letter !== 'Ь'));
    const wTarget = wordCh.options.find((o) => o.isTarget)!;
    assert.equal(wordCh.spokenAudioLabel, wTarget.label);
    assert.equal(evaluateHearLetterChoice(wordCh, wTarget.id).correct, true);
  }
});

test('createVisitMission supports running A1, A2, and A9 solo and normalizes their settings', () => {
  const disableAll = () => {
    const s = createDefaultTaskSettings();
    s.letter.chooseLetterEnabled = false;
    s.letter.pickPicturesEnabled = false;
    s.packCount.enabled = false;
    s.hostPrep.clearExtrasEnabled = false;
    s.hostPrep.setTableEnabled = false;
    s.syllables.enabled = false;
    s.door.knocksEnabled = false;
    s.door.numberMatchEnabled = false;
    s.compare.enabled = false;
    s.missingNumber.enabled = false;
    s.fairShare.enabled = false;
    s.syllableCount.enabled = false;
    s.wordAnagram.enabled = false;
    s.readMatch.enabled = false;
    s.missingLetter.enabled = false;
    s.letterCase.enabled = false;
    s.hearLetter.enabled = false;
    s.addSubtract.enabled = false;
    s.vowelConsonant.enabled = false;
    s.oddOneOut.enabled = false;
    return s;
  };

  const a1Only = disableAll();
  a1Only.missingLetter.enabled = true;
  a1Only.missingLetter.availability = 'always';
  a1Only.missingLetter.position = 'end';
  a1Only.missingLetter.choiceCount = 4;
  a1Only.missingLetter.maxWordLength = 5;
  const mA1 = createVisitMission('bunny', 'bear', 'toddler', 0, () => 0.4, 0, 0, [], a1Only);
  assert.equal(mA1.literacyTaskType, 'missing_letter');
  assert.ok(mA1.missingLetterChallenge);
  assert.equal(mA1.missingLetterChallenge.position, 'end');
  assert.equal(mA1.missingLetterChallenge.choices.length, 4);

  const a2Only = disableAll();
  a2Only.letterCase.enabled = true;
  a2Only.letterCase.availability = 'always';
  a2Only.letterCase.mode = 'pairs';
  a2Only.letterCase.direction = 'lower_to_upper';
  a2Only.letterCase.variedFonts = true;
  a2Only.letterCase.allowItalic = true;
  const mA2 = createVisitMission('bunny', 'bear', 'explorer', 0, () => 0.3, 0, 0, [], a2Only);
  assert.equal(mA2.literacyTaskType, 'letter_case');
  assert.ok(mA2.letterCaseChallenge);
  assert.equal(mA2.letterCaseChallenge.mode, 'pairs');
  assert.equal(mA2.letterCaseChallenge.direction, 'lower_to_upper');
  assert.equal(mA2.letterCaseChallenge.variedFonts, true);
  assert.equal(mA2.letterCaseChallenge.allowItalic, true);

  const a9Only = disableAll();
  a9Only.hearLetter.enabled = true;
  a9Only.hearLetter.availability = 'always';
  a9Only.hearLetter.mode = 'word';
  a9Only.hearLetter.choiceCount = 5;
  const mA9 = createVisitMission('bunny', 'bear', 'toddler', 0, () => 0.5, 0, 0, [], a9Only);
  assert.equal(mA9.literacyTaskType, 'hear_letter');
  assert.ok(mA9.hearLetterChallenge);
  assert.equal(mA9.hearLetterChallenge.mode, 'word');
  assert.equal(mA9.hearLetterChallenge.options.length, 5);

  const normalized = normalizeTaskSettings({
    missingLetter: {
      enabled: true,
      availability: 'nope',
      position: 'diagonal',
      choiceCount: 99,
      maxWordLength: 2,
      pool: 'bad',
    },
    letterCase: {
      enabled: true,
      direction: 'sideways',
      mode: 'triple',
      choiceCount: 1,
      pool: 'weird',
      variedFonts: 'yes',
      allowItalic: false,
    },
    hearLetter: {
      enabled: true,
      mode: 'shout',
      choiceCount: 12,
      pool: 'invalid',
    },
  });
  assert.equal(normalized.missingLetter.availability, 'explorer_only');
  assert.equal(normalized.missingLetter.position, 'random');
  assert.equal(normalized.missingLetter.choiceCount, 'auto');
  assert.equal(normalized.missingLetter.maxWordLength, 'auto');
  assert.equal(normalized.missingLetter.pool, 'auto');
  assert.equal(normalized.letterCase.direction, 'auto');
  assert.equal(normalized.letterCase.mode, 'auto');
  assert.equal(normalized.letterCase.choiceCount, 'auto');
  assert.equal(normalized.letterCase.pool, 'auto');
  assert.equal(normalized.letterCase.variedFonts, true);
  assert.equal(normalized.letterCase.allowItalic, false);
  assert.equal(normalized.hearLetter.mode, 'auto');
  assert.equal(normalized.hearLetter.choiceCount, 'auto');
  assert.equal(normalized.hearLetter.pool, 'auto');
});

test('introductions cover 36 canonical pairs, have valid WebP assets, inflect genders, and respect seen/legacy state', () => {
  assert.equal(ALL_INTRODUCTION_PAIR_KEYS.length, 36);
  assert.equal(new Set(ALL_INTRODUCTION_PAIR_KEYS).size, 36);
  for (const key of ALL_INTRODUCTION_PAIR_KEYS) {
    const [a, b] = key.split('_');
    assert.ok(a < b, `Pair key not canonically sorted: ${key}`);
    assert.equal(makeIntroductionPairKey(a as AnimalId, b as AnimalId), key);
    assert.equal(makeIntroductionPairKey(b as AnimalId, a as AnimalId), key);
  }

  for (const [key, url] of Object.entries(MEETING_ILLUSTRATION_URLS)) {
    assert.ok(ALL_INTRODUCTION_PAIR_KEYS.includes(key), `Unknown meeting pair key: ${key}`);
    assert.ok(url.endsWith('.webp'), `Meeting illustration must be WebP: ${url}`);
    const diskPath = path.resolve(process.cwd(), url.replace(/^\//, ''));
    assert.ok(fs.existsSync(diskPath), `Missing meeting illustration on disk: ${diskPath}`);
    assert.ok(getMemoryItemById(makeMeetingMemoryId(key)), `Missing gallery memory for ${key}`);
  }

  const nextBatch = getNextUnillustratedMeetingBatch(6);
  assert.ok(nextBatch.length <= 6);
  for (const k of nextBatch) {
    assert.equal(MEETING_ILLUSTRATION_URLS[k], undefined);
  }

  // Gender inflection across m, f, n & natural multi-turn structure without colon artifacts
  const dialogF = buildIntroductionDialogue('fox', 'owl');
  assert.ok(dialogF.lines.length >= 6);
  assert.ok(dialogF.lines[0].text.includes('зустрілася'));
  assert.ok(dialogF.lines[2].text.includes('раде'));
  const recN = buildRecommendationDialogue('deer', 'bunny', 'fox');
  assert.equal(recN.lines.length, 1);
  assert.equal(recN.lines[0].speaker, 'a');
  assert.ok(recN.lines[0].text.includes('Чекай, Зайчику'));
  assert.ok(recN.lines[0].text.includes('хотіло познайомити'));
  assert.ok(recN.lines[0].text.includes('однією своєю давньою подругою'));
  assert.ok(recN.lines[0].text.includes('із «Ягідної галявини»'));
  assert.ok(recN.meadowText.includes('Вітайте мою давню подругу'));
  assert.ok(recN.meadowText.includes('із «Ягідної галявини»'));

  const recM = buildRecommendationMonologues('fox', 'mouse', 'deer');
  assert.ok(recM.departureText.includes('Чекай, Мишко'));
  assert.ok(recM.departureText.includes('хотіла познайомити'));
  assert.ok(recM.departureText.includes('одним своїм давнім другом'));
  assert.ok(recM.departureText.includes('зі «Світлої поляни»'));
  assert.ok(recM.meadowText.includes('Вітайте мого давнього друга'));
  assert.ok(recM.meadowText.includes('зі «Світлої поляни»'));

  const recMale = buildRecommendationMonologues('bear', 'owl', 'hedgehog');
  assert.ok(recMale.departureText.includes('хотів познайомити'));
  assert.ok(recMale.departureText.includes('одним своїм давнім другом'));
  assert.ok(recMale.departureText.includes('із «Яблучного пенька»'));

  for (const key of ALL_INTRODUCTION_PAIR_KEYS) {
    const [a, b] = key.split('_') as [AnimalId, AnimalId];
    const d = buildIntroductionDialogue(a, b);
    for (const line of d.lines) {
      assert.ok(!line.text.includes('почастую тебе:'), `Awkward colon phrase in ${key}: ${line.text}`);
    }
  }

  // Opening event always uses first two animals in animalOrder
  const opening = createInitialIntroductionEvent(['bear', 'bunny', 'fox']);
  assert.equal(opening.kind, 'opening');
  assert.equal(opening.pairKey, 'bear_bunny');
  assert.equal(opening.imageUrl, MEETING_ILLUSTRATION_URLS.bear_bunny);

  // Unlock event uses 67% nature_meeting / 33% recommendation split and falls back to recommendation when all pairs seen
  const baseProgress = createInitialProgress('toddler');
  baseProgress.unlockedAnimals = ['bunny', 'bear', 'fox'];
  baseProgress.seenIntroductionKeys = [];
  const mission = createVisitMission('bunny', 'bear', 'toddler', 1, () => 0.5);

  const natureEvent = createUnlockIntroductionEvent(baseProgress, mission, 'fox', () => 0.66);
  assert.equal(natureEvent.kind, 'nature_meeting');
  assert.ok(natureEvent.imageUrl);
  assert.ok(MEETING_ILLUSTRATION_URLS[natureEvent.pairKey]);

  const recEvent = createUnlockIntroductionEvent(baseProgress, mission, 'fox', () => 0.68);
  assert.equal(recEvent.kind, 'recommendation');
  assert.equal(recEvent.imageUrl, null);
  assert.equal(recEvent.lines.length, 1);
  assert.ok(recEvent.recommendationMeadowText);

  const seenAllProgress = {
    ...baseProgress,
    seenIntroductionKeys: ['bear_fox', 'bunny_fox'],
  };
  const fallbackRec = createUnlockIntroductionEvent(seenAllProgress, mission, 'fox', () => 0.1);
  assert.equal(fallbackRec.kind, 'recommendation');
  assert.equal(fallbackRec.imageUrl, null);

  // Pending introduction validation & persistence
  assert.equal(normalizePendingIntroduction(null), null);
  assert.equal(normalizePendingIntroduction(opening), null); // opening is never persisted as pending unlock
  assert.equal(normalizePendingIntroduction({ kind: 'recommendation', animalAId: 'dragon' }), null);
  assert.deepEqual(normalizePendingIntroduction(recEvent), recEvent);
  const normalizedNature = normalizePendingIntroduction({
    ...natureEvent,
    imageUrl: '/stale-hash.webp',
  });
  assert.ok(normalizedNature);
  assert.equal(normalizedNature.imageUrl, MEETING_ILLUSTRATION_URLS[natureEvent.pairKey]);

  // Legacy saves with visitsCompleted > 0 default hasSeenOpeningIntro to true
  const store = new Map<string, string>();
  const prevWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
    },
  };
  try {
    const legacy = { ...createInitialProgress('toddler'), visitsCompleted: 2 };
    delete (legacy as { hasSeenOpeningIntro?: boolean }).hasSeenOpeningIntro;
    saveProgress(legacy);
    assert.equal(loadProgress().hasSeenOpeningIntro, true);
    assert.equal(loadProgress().pendingIntroduction, null);

    const withPending = { ...legacy, pendingIntroduction: recEvent };
    saveProgress(withPending);
    assert.deepEqual(loadProgress().pendingIntroduction, recEvent);

    const fresh = { ...createInitialProgress('toddler'), visitsCompleted: 0 };
    delete (fresh as { hasSeenOpeningIntro?: boolean }).hasSeenOpeningIntro;
    saveProgress(fresh);
    assert.equal(loadProgress().hasSeenOpeningIntro, false);
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = prevWindow;
    }
  }
});

test('prepareSpeechText fixes "між числами 1 і 3" declension and stress on "Запашний сирок"', () => {
  assert.equal(
    prepareSpeechText('Яке число стоїть між числами 1 і 3?'),
    'Яке число стоїть між числами один і три?'
  );
  assert.equal(prepareSpeechText('Запашний сирок'), 'Запашний сиро\u0301к');
  assert.equal(prepareSpeechText('запашний сирок!'), 'запашний сиро\u0301к!');
  assert.equal(prepareSpeechText('Це дракончик!'), 'Це драко\u0301нчик!');
  assert.equal(prepareSpeechText('Для дракончика'), 'Для драко\u0301нчика');
  assert.equal(prepareSpeechText('редиска'), 'реди\u0301ска');
  assert.equal(prepareSpeechText('Редиска та редиски!'), 'Реди\u0301ска та реди\u0301ски!');
  assert.equal(prepareSpeechText('срібляста'), 'срібля\u0301ста');
  assert.equal(prepareSpeechText('Срібляста зірка і сріблястий дзвінок'), 'Срібля\u0301ста зірка і срібля\u0301стий дзвінок');
});

test('evaluateDoorKnock supports strict mode waiting, too_few, opened, and too_many', () => {
  const mission = createVisitMission('bunny', 'bear', 'toddler', 0, () => 0.25, 0, 0, [], {
    ...createDefaultTaskSettings(),
    door: {
      knocksEnabled: true,
      numberMatchEnabled: false,
      numberChoiceCount: 'auto',
      strictKnockCount: true,
    },
  });
  const target = mission.targetCount;
  assert.equal(mission.strictDoorKnocks, true);
  assert.equal(evaluateDoorKnock(mission, 1, { strict: true, settled: false }).status, 'waiting');
  assert.equal(evaluateDoorKnock(mission, target, { strict: true, settled: false }).status, 'waiting');
  assert.equal(evaluateDoorKnock(mission, target, { strict: true, settled: true }).status, 'opened');
  if (target > 1) {
    assert.equal(evaluateDoorKnock(mission, target - 1, { strict: true, settled: true }).status, 'too_few');
  }
  assert.equal(evaluateDoorKnock(mission, target + 1, { strict: true, settled: false }).status, 'too_many');
});

test('generateCirclePuzzleLayout creates deterministic min-area pieces with shared seams and snapping', () => {
  const a = generateCirclePuzzleLayout(600, 600, 9, 'seed-circle-1');
  const b = generateCirclePuzzleLayout(600, 600, 9, 'seed-circle-1');
  assert.deepEqual(a, b);
  assert.ok(a.pieces.length >= 4 && a.pieces.length <= 16, `unexpected piece count ${a.pieces.length}`);

  const totalArea = a.pieces.reduce((sum, p) => sum + p.areaRatio, 0);
  assert.ok(Math.abs(totalArea - 1) < 0.001, `expected full area coverage, got ${totalArea}`);
  for (const p of a.pieces) {
    assert.ok(p.areaRatio >= a.minAreaRatio - 0.005, `piece ${p.id} area ${p.areaRatio} below min ${a.minAreaRatio}`);
    assert.ok(p.path.startsWith('M '), `piece ${p.id} should have valid SVG path`);
    for (const nb of p.neighbors) {
      assert.ok(a.pieces[nb].neighbors.includes(p.id), 'neighbor graph must be symmetric');
    }
  }
  assert.ok(a.seamPaths.length > 0, 'circle layout must expose shared interior seams');

  // Verify snapping & merging connects adjacent circle pieces into one group
  const positions = a.pieces.map((p) => ({ x: p.origX, y: p.origY }));
  const groupIds = a.pieces.map((p) => p.id);
  const res = snapAndMergeGroupByNeighbors(positions, groupIds, 0, a.pieces, 24);
  assert.equal(res.snapped, true);
  assert.equal(new Set(res.groupIds).size, 1);

  // Verify purchasing & normalizing a circles puzzle preserves cutStyle & unique ID
  const cottageId = makeCottageMemoryId('bunny');
  const classic = tryPurchasePuzzle(10, [], cottageId, 9, 100, 's1', 'classic');
  const circles = tryPurchasePuzzle(classic.nextStars, classic.nextPurchasedPuzzles, cottageId, 9, 200, 's2', 'circles');
  assert.equal(classic.ok, true);
  assert.equal(circles.ok, true);
  assert.notEqual(classic.puzzle!.id, circles.puzzle!.id);
  assert.equal(circles.puzzle!.cutStyle, 'circles');
  const normalized = normalizePurchasedPuzzles(circles.nextPurchasedPuzzles);
  assert.equal(normalized.length, 2);
  assert.equal(normalized.find((p) => p.cutStyle === 'circles')?.id, circles.puzzle!.id);
});

test('generateTrianglePuzzleLayout creates deterministic mirrored equilateral triangle strips with min-area merging and snapping', () => {
  assert.equal(getTriangleLineCountForPieces(4), 1);
  assert.equal(getTriangleLineCountForPieces(9), 2);
  assert.equal(getTriangleLineCountForPieces(16), 3);
  assert.equal(getTriangleLineCountForPieces(25), 4);
  assert.equal(getTriangleLineCountForPieces(36), 5);
  assert.equal(getTriangleLineCountForPieces(48), 5);

  for (const lines of [1, 2, 3, 4, 5]) {
    const a = generateTrianglePuzzleLayout(600, 600, lines, `tri-seed-${lines}`);
    const b = generateTrianglePuzzleLayout(600, 600, lines, `tri-seed-${lines}`);
    assert.deepEqual(a, b);
    assert.ok(a.pieces.length >= 2, `expected >= 2 pieces for ${lines} lines`);

    const totalArea = a.pieces.reduce((sum, p) => sum + p.areaRatio, 0);
    assert.ok(Math.abs(totalArea - 1) < 0.001, `area sum ${totalArea} != 1 for ${lines} lines`);

    for (const p of a.pieces) {
      assert.ok(
        p.areaRatio >= a.minAreaRatio - 1e-6,
        `piece ${p.id} area ${p.areaRatio} below min ${a.minAreaRatio} for ${lines} lines`
      );
      assert.ok(p.path.startsWith('M ') && p.path.endsWith(' Z'));
      for (const nb of p.neighbors) {
        assert.ok(a.pieces[nb].neighbors.includes(p.id), 'neighbor graph must be symmetric');
      }
    }
    assert.ok(a.seamPaths.length > 0);

    const positions = a.pieces.map((p) => ({ x: p.origX, y: p.origY }));
    const groupIds = a.pieces.map((p) => p.id);
    const snapped = snapAndMergeGroupByNeighbors(positions, groupIds, 0, a.pieces, 24);
    assert.equal(snapped.snapped, true);
    assert.equal(new Set(snapped.groupIds).size, 1);
  }

  const cottageId = makeCottageMemoryId('bunny');
  const tri = tryPurchasePuzzle(10, [], cottageId, 16, 300, 't1', 'triangles');
  assert.equal(tri.ok, true);
  assert.equal(tri.puzzle!.cutStyle, 'triangles');
  const norm = normalizePurchasedPuzzles(tri.nextPurchasedPuzzles);
  assert.equal(norm[0].cutStyle, 'triangles');
  assert.equal(norm[0].id, tri.puzzle!.id);
});

test('blitzEveryNVisits creates doubled single-kind non-recall blitz visits without duplicate tasks', () => {
  assert.equal(createDefaultTaskSettings().blitzEveryNVisits, 5);
  assert.equal(normalizeTaskSettings({ blitzEveryNVisits: 0 }).blitzEveryNVisits, 0);
  assert.equal(normalizeTaskSettings({ blitzEveryNVisits: 99 }).blitzEveryNVisits, 5);
  assert.equal(normalizeTaskSettings({ blitzEveryNVisits: 4 }).blitzEveryNVisits, 4);

  let seed = 42;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0x100000000;
  };

  // Off -> never blitz even on 5th visit
  const disabledSettings = createDefaultTaskSettings();
  disabledSettings.blitzEveryNVisits = 0;
  const normalOnFifth = createVisitMission('bunny', 'bear', 'explorer', 4, rng, 0, 0, [], disabledSettings);
  assert.equal(normalOnFifth.isBlitz, undefined);

  // Explicit stagesPerVisit = 3 & blitzEveryNVisits = 5 -> 5th visit (visitsCompleted = 4) has 6 stages of ONE non-recall kind
  const blitzSettings = createDefaultTaskSettings();
  blitzSettings.stagesPerVisit = 3;
  blitzSettings.blitzEveryNVisits = 5;

  const nonBlitz = createVisitMission('bunny', 'bear', 'explorer', 3, rng, 0, 0, [], blitzSettings);
  assert.equal(nonBlitz.isBlitz, undefined);
  assert.equal(nonBlitz.stagePlan?.length, 3);

  const blitz = createVisitMission('bunny', 'bear', 'explorer', 4, rng, 0, 0, [], blitzSettings);
  assert.equal(blitz.isBlitz, true);
  assert.ok(blitz.stagePlan && blitz.stagePlan.length === 6, `expected 6 blitz stages, got ${blitz.stagePlan?.length}`);
  const uniqueKinds = new Set(blitz.stagePlan.map((s) => s.kind));
  assert.equal(uniqueKinds.size, 1, 'all blitz stages must share one task kind');
  const kind = blitz.stagePlan[0].kind;
  assert.equal(
    ['pack_letter', 'pack_count', 'knock_door', 'host_prep', 'syllables'].includes(kind),
    false,
    `blitz must exclude recall/fixed kind ${kind}`
  );

  // Auto mode -> explorer defaults to 4*2 = 8, toddler defaults to 3*2 = 6
  const autoBlitz = createDefaultTaskSettings();
  autoBlitz.blitzEveryNVisits = 3;
  const explorerAutoBlitz = createVisitMission('bunny', 'bear', 'explorer', 2, rng, 0, 0, [], autoBlitz);
  assert.equal(explorerAutoBlitz.isBlitz, true);
  assert.equal(explorerAutoBlitz.stagePlan?.length, 8);
  const toddlerAutoBlitz = createVisitMission('bunny', 'bear', 'toddler', 2, rng, 0, 0, [], autoBlitz);
  assert.equal(toddlerAutoBlitz.isBlitz, true);
  assert.equal(toddlerAutoBlitz.stagePlan?.length, 6);

  // Exhaustive uniqueness check on a constrained pool (missingLetter -> verify distinct (word, missingIndex))
  const mlOnly = createDefaultTaskSettings();
  mlOnly.stagesPerVisit = 4;
  mlOnly.blitzEveryNVisits = 3;
  mlOnly.compare.enabled = false;
  mlOnly.missingNumber.enabled = false;
  mlOnly.fairShare.enabled = false;
  mlOnly.letterCase.enabled = false;
  mlOnly.hearLetter.enabled = false;
  mlOnly.syllableCount.enabled = false;
  mlOnly.wordAnagram.enabled = false;
  mlOnly.readMatch.enabled = false;
  mlOnly.missingLetter.enabled = true;
  mlOnly.missingLetter.availability = 'always';
  const mlBlitz = createVisitMission('bunny', 'bear', 'explorer', 2, rng, 0, 0, [], mlOnly);
  assert.equal(mlBlitz.isBlitz, true);
  assert.equal(mlBlitz.blitzKind, 'missing_letter');
  assert.equal(mlBlitz.stagePlan?.length, 8);
  const mlSigs = new Set(
    mlBlitz.stagePlan!.map((s) => `${s.missingLetterChallenge!.word}:${s.missingLetterChallenge!.missingIndex}`)
  );
  assert.equal(mlSigs.size, mlBlitz.stagePlan!.length, 'blitz tasks must not repeat identical data');
});

test('COLORING_PAGES covers all 9 animals with unique fillable regions and valid assets', () => {
  assert.equal(COLORING_PAGES.length, ANIMALS.length);
  const animalIds = new Set(ANIMALS.map((a) => a.id));
  const covered = new Set<AnimalId>();

  for (const page of COLORING_PAGES) {
    assert.ok(animalIds.has(page.animalId), `unexpected coloring animal ${page.animalId}`);
    assert.ok(!covered.has(page.animalId), `duplicate coloring page ${page.animalId}`);
    covered.add(page.animalId);
    assert.ok(page.regions.length >= 16, `${page.animalId} should have rich fillable regions`);
    const ids = new Set(page.regions.map((r) => r.id));
    assert.equal(ids.size, page.regions.length, `duplicate region id in ${page.animalId}`);
    const refDisk = path.join(process.cwd(), page.referenceImageUrl.replace(/^\//, ''));
    assert.ok(fs.existsSync(refDisk), `missing reference image ${refDisk}`);
    assert.ok(!ids.has(COLORING_CANVAS_ID), `canvas id collides with region in ${page.animalId}`);
    assert.equal(countColoredRegions(page, { [page.regions[0].id]: '#D94B43' }), 1);
    assert.equal(countColoredRegions(page, { [COLORING_CANVAS_ID]: '#86BFE0' }), 0);
    assert.equal(countColoredRegions(page, { [page.regions[0].id]: '#FFFFFF' }), 0);
  }
});

test('App URL routing parses, formats, and falls back unavailable targets to /village', () => {
  // Basic static routes & trailing slash normalization
  assert.deepEqual(parseAppRoute('/'), { type: 'title' });
  assert.deepEqual(parseAppRoute('/village'), { type: 'village' });
  assert.deepEqual(parseAppRoute('/village/'), { type: 'village' });
  assert.deepEqual(parseAppRoute('/music'), { type: 'music' });
  assert.deepEqual(parseAppRoute('/visit'), { type: 'visit' });
  assert.deepEqual(parseAppRoute('/coloring'), { type: 'coloring', pageKey: null });
  assert.deepEqual(parseAppRoute('/coloring/cottage-deer'), {
    type: 'coloring',
    pageKey: 'cottage-deer',
  });
  assert.equal(parseAppRoute('/unknown/route'), null);
  assert.equal(parseAppRoute('/coloring/a/b'), null);

  // Gallery query-param parsing & formatting round-trips
  assert.deepEqual(parseAppRoute('/gallery', ''), {
    type: 'gallery',
    puzzles: false,
    cats: [...INITIAL_GALLERY_CATEGORIES],
  });
  assert.equal(
    formatAppRoute({ type: 'gallery', puzzles: false, cats: [...INITIAL_GALLERY_CATEGORIES] }),
    '/gallery'
  );
  assert.deepEqual(parseAppRoute('/gallery', '?puzzles=1'), {
    type: 'gallery',
    puzzles: true,
    cats: [],
  });
  assert.equal(formatAppRoute({ type: 'gallery', puzzles: true, cats: [] }), '/gallery?puzzles=1');
  assert.deepEqual(parseAppRoute('/gallery', '?cats=story,cottage,invalid'), {
    type: 'gallery',
    puzzles: false,
    cats: ['cottage', 'story'],
  });
  assert.equal(
    formatAppRoute({ type: 'gallery', puzzles: false, cats: ['story', 'cottage'] }),
    '/gallery?cats=cottage%2Cstory'
  );
  assert.deepEqual(parseAppRoute('/gallery', '?cats='), {
    type: 'gallery',
    puzzles: false,
    cats: [],
  });

  // Album & alphabet params
  assert.deepEqual(parseAppRoute('/album', '?filter=received&author=bunny'), {
    type: 'album',
    filter: 'received',
    authorId: 'bunny',
  });
  assert.equal(
    formatAppRoute({ type: 'album', filter: 'received', authorId: 'bunny' }),
    '/album?filter=received&author=bunny'
  );
  assert.deepEqual(parseAppRoute('/alphabet', '?tab=numbers'), {
    type: 'alphabet',
    tab: 'numbers',
  });
  assert.equal(formatAppRoute({ type: 'alphabet', tab: 'numbers' }), '/alphabet?tab=numbers');
  assert.equal(formatAppRoute({ type: 'alphabet', tab: 'letters' }), '/alphabet');

  // Puzzle & story encoded IDs
  const sampleStoryId = ANIMAL_STORIES[0].id;
  assert.deepEqual(parseAppRoute(`/story/${sampleStoryId}`), {
    type: 'story',
    storyId: sampleStoryId,
  });
  assert.equal(formatAppRoute({ type: 'story', storyId: sampleStoryId }), `/story/${sampleStoryId}`);

  // Progress-aware resolution and fallbacks to /village
  const baseProgress = createInitialProgress('toddler', () => 0.42);
  const firstMemoryId = getAllMemoryItems()[0].id;
  const purchasedRes = tryPurchasePuzzle(20, [], firstMemoryId, 4, 1000, 'seed-123', 'classic');
  assert.ok(purchasedRes.ok && purchasedRes.puzzle);
  const samplePuzzle = purchasedRes.puzzle;
  const unlockedProgress = {
    ...baseProgress,
    unlockedAnimals: ['bunny', 'bear'] as AnimalId[],
    readStoryIds: [sampleStoryId],
    purchasedPuzzles: [samplePuzzle],
    purchasedColoringKeys: ['cottage-deer'],
  };

  // Valid deep links resolve directly
  const okColoring = resolveInitialRoute(
    parseAppRoute('/coloring/cottage-deer'),
    unlockedProgress,
    null
  );
  assert.equal(okColoring.didFallback, false);
  assert.equal(okColoring.showColoring, true);
  assert.equal(okColoring.coloringPageKey, 'cottage-deer');

  const unpurchasedColoring = resolveInitialRoute(
    parseAppRoute('/coloring/bunny'),
    unlockedProgress,
    null
  );
  assert.equal(unpurchasedColoring.didFallback, true);
  assert.equal(unpurchasedColoring.showColoring, false);

  const okStory = resolveInitialRoute(
    parseAppRoute(`/story/${sampleStoryId}`),
    unlockedProgress,
    null
  );
  assert.equal(okStory.didFallback, false);
  assert.equal(okStory.standaloneStory?.id, sampleStoryId);

  const okPuzzle = resolveInitialRoute(
    parseAppRoute(`/puzzle/${encodeURIComponent(samplePuzzle.id)}`),
    unlockedProgress,
    null
  );
  assert.equal(okPuzzle.didFallback, false);
  assert.equal(okPuzzle.activePuzzle?.id, samplePuzzle.id);

  // Unavailable / locked / unknown targets redirect cleanly to /village
  const lockedStory = resolveInitialRoute(
    parseAppRoute(`/story/${ANIMAL_STORIES[1].id}`),
    unlockedProgress,
    null
  );
  assert.equal(lockedStory.didFallback, true);
  assert.equal(lockedStory.screen, 'playing');
  assert.equal(lockedStory.standaloneStory, null);

  const missingColoring = resolveInitialRoute(
    parseAppRoute('/coloring/nonexistent-page'),
    unlockedProgress,
    null
  );
  assert.equal(missingColoring.didFallback, true);
  assert.equal(missingColoring.showColoring, false);

  const unownedPuzzle = resolveInitialRoute(
    parseAppRoute('/puzzle/not-owned-123'),
    unlockedProgress,
    null
  );
  assert.equal(unownedPuzzle.didFallback, true);
  assert.equal(unownedPuzzle.activePuzzle, null);

  const lockedAlbumAuthor = resolveInitialRoute(
    parseAppRoute('/album', '?author=deer'),
    unlockedProgress,
    null
  );
  assert.equal(lockedAlbumAuthor.didFallback, true);
  assert.equal(lockedAlbumAuthor.showGiftAlbum, false);

  const visitNoMission = resolveInitialRoute(parseAppRoute('/visit'), unlockedProgress, null);
  assert.equal(visitNoMission.didFallback, true);
  assert.equal(visitNoMission.activeMission, null);

  const mission = createVisitMission('bunny', 'bear', 'toddler', 0, () => 0.5);
  const visitWithMission = resolveInitialRoute(
    parseAppRoute('/visit'),
    unlockedProgress,
    mission
  );
  assert.equal(visitWithMission.didFallback, false);
  assert.equal(visitWithMission.activeMission?.id, mission.id);
});

test('Coloring purchases, display labels, and doubled dark-preserving palette extraction work cleanly', () => {
  // Pricing: animals 2 stars, cottages 3 stars
  assert.equal(ANIMAL_COLORING_STAR_COST, 2);
  assert.equal(COTTAGE_COLORING_STAR_COST, 3);
  const hedgehog = getColoringPageByKey('hedgehog')!;
  const squirrelCottage = getColoringPageByKey('cottage-squirrel')!;
  assert.ok(hedgehog && squirrelCottage);
  assert.equal(getColoringStarCost(hedgehog), 2);
  assert.equal(getColoringStarCost(squirrelCottage), 3);

  // Full animal names and house names
  assert.equal(getColoringPageDisplayTitle(hedgehog), 'Їжачок Колючка');
  assert.equal(getColoringPageDisplayTitle(squirrelCottage), 'Дупло на дубі');

  // Purchase guards and idempotency
  const tooPoorAnimal = tryPurchaseColoringPage(1, [], 'hedgehog');
  assert.equal(tooPoorAnimal.ok, false);
  assert.equal(tooPoorAnimal.reason, 'not_enough_stars');

  const boughtAnimal = tryPurchaseColoringPage(2, [], 'hedgehog');
  assert.equal(boughtAnimal.ok, true);
  assert.equal(boughtAnimal.nextStars, 0);
  assert.deepEqual(boughtAnimal.nextPurchasedColoringKeys, ['hedgehog']);

  const rebuyAnimal = tryPurchaseColoringPage(5, boughtAnimal.nextPurchasedColoringKeys, 'hedgehog');
  assert.equal(rebuyAnimal.ok, true);
  assert.equal(rebuyAnimal.nextStars, 5);

  const tooPoorCottage = tryPurchaseColoringPage(2, [], 'cottage-squirrel');
  assert.equal(tooPoorCottage.ok, false);
  assert.equal(tooPoorCottage.reason, 'not_enough_stars');

  const boughtCottage = tryPurchaseColoringPage(3, [], 'cottage-squirrel');
  assert.equal(boughtCottage.ok, true);
  assert.equal(boughtCottage.nextStars, 0);
  assert.deepEqual(boughtCottage.nextPurchasedColoringKeys, ['cottage-squirrel']);

  assert.equal(tryPurchaseColoringPage(10, [], 'missing').reason, 'not_found');
  assert.deepEqual(
    normalizePurchasedColoringKeys(['hedgehog', 'hedgehog', 'invalid', 'cottage-squirrel', 42]),
    ['hedgehog', 'cottage-squirrel']
  );

  // Color extractor: supports >48 colors and retains rare black/very dark shades
  const pixels: number[] = [];
  // 70 distinct bright/mid color patches (12 pixels each)
  for (let i = 0; i < 70; i++) {
    const r = (i * 37) % 210 + 40;
    const g = (i * 73) % 210 + 40;
    const b = (i * 113) % 210 + 40;
    for (let k = 0; k < 12; k++) pixels.push(r, g, b, 255);
  }
  // Tiny pure black eye/outline detail (only 4 pixels!)
  for (let k = 0; k < 4; k++) pixels.push(6, 6, 8, 255);
  const extracted = extractColorsFromRgba(new Uint8ClampedArray(pixels));
  assert.ok(extracted.colors.length > 48, `Expected >48 colors, got ${extracted.colors.length}`);
  assert.ok(
    extracted.colors.some((hex) => {
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      return r < 24 && g < 24 && b < 24;
    }),
    'Expected near-black color to be preserved in extracted palette'
  );
  // Sanity: all 9 animals and 9 cottages exist
  assert.equal(COLORING_PAGES.length, 9);
  assert.equal(COTTAGE_COLORING_PAGES.length, 9);
});

test('Purchased non-classic puzzles record and compute exact piece counts and recover drafts', () => {
  const memory = getAllMemoryItems().find((m) => m.aspect === 'landscape') ?? getAllMemoryItems()[0];
  const opts = getPuzzleOptionsForMemory(memory);
  const opt = opts[0];
  const w = 400;
  const h = memory.aspect === 'landscape' ? 300 : 400;

  const classicBuy = tryPurchasePuzzle(20, [], memory.id, opt.pieces, 1000, 'seed-classic', 'classic');
  assert.equal(classicBuy.ok, true);
  assert.equal(classicBuy.puzzle?.actualPieces, undefined);
  assert.equal(getExactPuzzlePieceCount(classicBuy.puzzle!), opt.pieces);

  const circleBuy = tryPurchasePuzzle(20, [], memory.id, opt.pieces, 1000, 'seed-circle', 'circles');
  assert.equal(circleBuy.ok, true);
  const expectedCircles = generateCirclePuzzleLayout(w, h, opt.pieces, 'seed-circle').pieces.length;
  assert.equal(circleBuy.puzzle?.actualPieces, expectedCircles);
  assert.equal(getExactPuzzlePieceCount(circleBuy.puzzle!), expectedCircles);

  // Older saved puzzle without actualPieces still computes the exact count deterministically
  const { actualPieces: _omitted, ...legacyCircle } = circleBuy.puzzle!;
  assert.equal(getExactPuzzlePieceCount(legacyCircle), expectedCircles);

  const triBuy = tryPurchasePuzzle(20, [], memory.id, opt.pieces, 1000, 'seed-tri', 'triangles');
  assert.equal(triBuy.ok, true);
  const expectedTri = generateTrianglePuzzleLayout(
    w,
    h,
    getTriangleLineCountForPieces(opt.pieces),
    'seed-tri'
  ).pieces.length;
  assert.equal(triBuy.puzzle?.actualPieces, expectedTri);
  assert.equal(getExactPuzzlePieceCount(triBuy.puzzle!), expectedTri);

  // Normalization preserves valid actualPieces and drops invalid values
  const normalized = normalizePurchasedPuzzles([
    circleBuy.puzzle!,
    { ...triBuy.puzzle!, actualPieces: -3 },
  ]);
  assert.equal(normalized[0].actualPieces, expectedCircles);
  assert.equal(normalized[1].actualPieces, undefined);

  // setPuzzleActualPieces returns same array reference when unchanged, updates when changed
  const unchanged = setPuzzleActualPieces(normalized, circleBuy.puzzle!.id, expectedCircles);
  assert.equal(unchanged, normalized);
  const updated = setPuzzleActualPieces(normalized, circleBuy.puzzle!.id, expectedCircles + 1);
  assert.notEqual(updated, normalized);
  assert.equal(updated[0].actualPieces, expectedCircles + 1);

  // loadAnyPuzzleDraft finds drafts regardless of nominal target piece count
  const store = new Map<string, string>();
  const prevWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
    },
  };
  try {
    savePuzzleDraft({
      puzzleId: circleBuy.puzzle!.id,
      tableW: 800,
      tableH: 600,
      cellW: 100,
      cellH: 100,
      positions: [
        { x: 10, y: 10 },
        { x: 20, y: 20 },
        { x: 30, y: 30 },
      ],
      groupIds: [0, 1, 2],
      groupOrder: [0, 1, 2],
      showHint: false,
      updatedAt: 1234,
    });
    assert.equal(loadPuzzleDraft(circleBuy.puzzle!.id, 99), null);
    const recovered = loadAnyPuzzleDraft(circleBuy.puzzle!.id);
    assert.ok(recovered);
    assert.equal(recovered.positions.length, 3);
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = prevWindow;
    }
  }
});

test('Knowledge Collection matrix, portrait highlights, role stories, legacy migration, and /knowledge route', () => {
  // Route support
  assert.deepEqual(parseAppRoute('/knowledge'), { type: 'knowledge' });
  assert.equal(formatAppRoute({ type: 'knowledge' }), '/knowledge');
  const fresh = createInitialProgress('toddler', () => 0.1);
  const resolved = resolveInitialRoute(parseAppRoute('/knowledge'), fresh, null);
  assert.equal(resolved.showKnowledge, true);
  assert.equal(resolved.didFallback, false);

  // Use exactly 3 unlocked animals to test highlights cleanly
  const [a, b, c] = fresh.animalOrder.slice(0, 3);
  let prog: PlayerProgress = {
    ...fresh,
    unlockedAnimals: [a, b, c],
    completedVisitPairs: [],
    readStoryIds: [],
  };

  let matrix = buildKnowledgeMatrix(prog);
  assert.equal(matrix.animals.length, 3);
  assert.equal(matrix.totalPossibleVisits, 6);
  assert.equal(matrix.completedVisitsCount, 0);
  assert.equal(matrix.guestSummaries[a].highlight, 'none');
  assert.equal(matrix.hostSummaries[b].highlight, 'none');

  // Visit a -> b and a -> c (guest row `a` should turn green, host column `b` not yet)
  const missionAB = createVisitMission(a, b, 'toddler', 0, () => 0.2);
  const missionAC = createVisitMission(a, c, 'toddler', 1, () => 0.2);
  prog = {
    ...applyVisitCompletion(prog, missionAB).nextProgress,
    unlockedAnimals: [a, b, c],
  };
  prog = {
    ...applyVisitCompletion(prog, missionAC).nextProgress,
    unlockedAnimals: [a, b, c],
  };
  // Duplicate completion does not duplicate pair key
  const duped = applyVisitCompletion(prog, missionAB).nextProgress;
  assert.equal(duped.completedVisitPairs?.length, 2);

  matrix = buildKnowledgeMatrix(prog);
  assert.equal(matrix.completedVisitsCount, 2);
  assert.equal(matrix.guestSummaries[a].highlight, 'green');
  assert.equal(matrix.hostSummaries[b].highlight, 'none');
  assert.equal(matrix.rows[0][1].isVisited, true);
  assert.equal(matrix.rows[0][1].isGuestStoryRead, false);
  assert.equal(matrix.rows[0][1].isHostStoryRead, false);

  // Read both guest stories for row `a` -> guest highlight becomes gold!
  const abGuestStory = getStoryForVisit(a, b, 'guest')!;
  const acGuestStory = getStoryForVisit(a, c, 'guest')!;
  prog = { ...prog, readStoryIds: [abGuestStory.id, acGuestStory.id] };
  matrix = buildKnowledgeMatrix(prog);
  assert.equal(matrix.guestSummaries[a].highlight, 'gold');
  assert.equal(matrix.rows[0][1].isGuestStoryRead, true);
  assert.equal(matrix.rows[0][1].isHostStoryRead, false);

  // Role-perspective story queries: guest perspective for `a` includes both told & heard (2 partners * 2 = 4)
  const aAsGuest = getStoriesForRolePerspective(prog, a, 'guest');
  assert.equal(aAsGuest.length, 4);
  assert.ok(aAsGuest.every((e) => e.story.guestId === a));
  assert.equal(aAsGuest.filter((e) => e.isNarrator).length, 2);
  assert.equal(aAsGuest.filter((e) => !e.isNarrator).length, 2);
  assert.equal(aAsGuest.filter((e) => e.isRead).length, 2);

  // Host perspective for `b` includes both told & heard (2 partners * 2 = 4)
  const bAsHost = getStoriesForRolePerspective(prog, b, 'host');
  assert.equal(bAsHost.length, 4);
  assert.ok(bAsHost.every((e) => e.story.hostId === b));

  // Complete host column `b` (add c -> b) -> host `b` turns green
  const missionCB = createVisitMission(c, b, 'toddler', 2, () => 0.2);
  prog = {
    ...applyVisitCompletion(prog, missionCB).nextProgress,
    unlockedAnimals: [a, b, c],
  };
  matrix = buildKnowledgeMatrix(prog);
  assert.equal(matrix.hostSummaries[b].highlight, 'green');

  // Read both host stories for column `b` -> host `b` turns gold
  const abHostStory = getStoryForVisit(a, b, 'host')!;
  const cbHostStory = getStoryForVisit(c, b, 'host')!;
  prog = { ...prog, readStoryIds: [...prog.readStoryIds, abHostStory.id, cbHostStory.id] };
  matrix = buildKnowledgeMatrix(prog);
  assert.equal(matrix.hostSummaries[b].highlight, 'gold');

  // unlockAllAnimalsAndStories unlocks all 72 directional pairs
  const allUnlocked = unlockAllAnimalsAndStories(fresh, ANIMAL_STORIES.map((s) => s.id));
  assert.equal(allUnlocked.completedVisitPairs?.length, 72);
  const fullMatrix = buildKnowledgeMatrix(allUnlocked);
  assert.equal(fullMatrix.completedVisitsCount, 72);
  assert.equal(fullMatrix.readStoriesCount, 144);
  assert.ok(fullMatrix.animals.every((id) => fullMatrix.guestSummaries[id].highlight === 'gold'));
  assert.ok(fullMatrix.animals.every((id) => fullMatrix.hostSummaries[id].highlight === 'gold'));

  // Legacy save migration infers completedVisitPairs from visit: memories and readStoryIds
  const store = new Map<string, string>();
  const prevWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
    },
  };
  try {
    const sampleStory = getStoryForVisit('fox', 'owl', 'host')!;
    store.set(
      'zviryata_v_gosti_progress_v1',
      JSON.stringify({
        difficulty: 'toddler',
        visitsCompleted: 2,
        stars: 2,
        animalOrder: fresh.animalOrder,
        giftShelf: [],
        readStoryIds: [sampleStory.id],
        unlockedMemoryIds: [makeVisitMemoryId('bunny', 'bear')],
      })
    );
    const loaded = loadProgress();
    assert.ok(loaded.completedVisitPairs?.includes(makeVisitPairKey('bunny', 'bear')));
    assert.ok(loaded.completedVisitPairs?.includes(makeVisitPairKey('fox', 'owl')));
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = prevWindow;
    }
  }
});

test('buildProgressExportPayload exports all player progress keys and excludes TTS audit and internal build ID', () => {
  const store = new Map<string, string>([
    ['zviryata_v_gosti_progress_v1', JSON.stringify({ stars: 42, visitsCompleted: 7 })],
    ['friendly_visits_coloring_v1', JSON.stringify({ bunny: { '1': '#ff0000' } })],
    ['friendly_visits_coloring_custom_colors_v1', JSON.stringify(['#123456'])],
    ['zviryata_v_gosti_session_v1', JSON.stringify({ screen: 'village' })],
    ['zviryata_v_gosti_visit_draft_v1', JSON.stringify({ stage: 'pack' })],
    ['zviryata_v_gosti_puzzle_drafts_v1', JSON.stringify({ p1: { pieces: [] } })],
    ['zviryata_v_gosti_audio_settings_v1', JSON.stringify({ musicEnabled: true })],
    ['zviryata_v_gosti_recent_music_v1', JSON.stringify(['village'])],
    // Must be excluded:
    ['friendly_visits_tts_review_v1', JSON.stringify({ reviewed: { a: true } })],
    ['zviryata_app_build_id_v1', 'build-999'],
  ]);

  const fixedNow = new Date('2026-05-09T10:20:30.000Z');
  const payload = buildProgressExportPayload(
    { getItem: (k: string) => store.get(k) ?? null },
    fixedNow
  );

  assert.equal(payload.version, 1);
  assert.equal(payload.app, 'friendly-visits');
  assert.equal(payload.exportedAt, '2026-05-09T10:20:30.000Z');
  assert.deepEqual(
    Object.keys(payload.storage).sort(),
    [...PROGRESS_EXPORT_STORAGE_KEYS].sort()
  );
  assert.equal((payload.storage as Record<string, unknown>)['friendly_visits_tts_review_v1'], undefined);
  assert.equal((payload.storage as Record<string, unknown>)['zviryata_app_build_id_v1'], undefined);
  assert.deepEqual(payload.storage.zviryata_v_gosti_progress_v1, { stars: 42, visitsCompleted: 7 });
  assert.equal(buildProgressExportFilename(fixedNow), 'friendly-visits-2026-05-09.json');

  // Missing keys are omitted gracefully
  const emptyPayload = buildProgressExportPayload({ getItem: () => null }, fixedNow);
  assert.deepEqual(emptyPayload.storage, {});
});

test('parseAndValidateProgressImport and applyProgressImportToStorage validate strictly and preserve TTS audit data', () => {
  // Invalid JSON / format / empty / invalid progress
  assert.deepEqual(parseAndValidateProgressImport('{bad json'), {
    ok: false,
    reason: 'invalid_json',
  });
  assert.deepEqual(parseAndValidateProgressImport('[]'), {
    ok: false,
    reason: 'invalid_format',
  });
  assert.deepEqual(
    parseAndValidateProgressImport(JSON.stringify({ app: 'other-app', version: 1, storage: {} })),
    { ok: false, reason: 'invalid_format' }
  );
  assert.deepEqual(
    parseAndValidateProgressImport(JSON.stringify({ app: 'friendly-visits', version: 99, storage: {} })),
    { ok: false, reason: 'invalid_format' }
  );
  assert.deepEqual(
    parseAndValidateProgressImport(
      JSON.stringify({
        app: 'friendly-visits',
        version: 1,
        storage: { friendly_visits_tts_review_v1: { reviewed: {} } },
      })
    ),
    { ok: false, reason: 'empty_storage' }
  );
  assert.deepEqual(
    parseAndValidateProgressImport(
      JSON.stringify({
        app: 'friendly-visits',
        version: 1,
        storage: { zviryata_v_gosti_progress_v1: 'not-an-object' },
      })
    ),
    { ok: false, reason: 'invalid_progress' }
  );

  // Valid import ignores excluded/unknown keys, cleans stale allowed keys, preserves TTS audit & build ID
  const validRaw = JSON.stringify({
    version: 1,
    app: 'friendly-visits',
    storage: {
      zviryata_v_gosti_progress_v1: { stars: 15, visitsCompleted: 3 },
      friendly_visits_coloring_v1: { bunny: { '2': '#00ff00' } },
      friendly_visits_tts_review_v1: { hacked: true },
      zviryata_app_build_id_v1: 'evil-build',
      unknown_extra_key: { foo: 'bar' },
    },
  });
  const parsed = parseAndValidateProgressImport(validRaw);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.deepEqual(Object.keys(parsed.data).sort(), [
    'friendly_visits_coloring_v1',
    'zviryata_v_gosti_progress_v1',
  ]);

  const targetStore = new Map<string, string>([
    ['friendly_visits_tts_review_v1', JSON.stringify({ keep: 'tts-audit' })],
    ['zviryata_app_build_id_v1', 'current-build'],
    ['zviryata_v_gosti_visit_draft_v1', JSON.stringify({ stale: true })],
  ]);
  applyProgressImportToStorage(parsed.data, {
    setItem: (k, v) => {
      targetStore.set(k, v);
    },
    removeItem: (k) => {
      targetStore.delete(k);
    },
  });

  assert.deepEqual(JSON.parse(targetStore.get('zviryata_v_gosti_progress_v1')!), {
    stars: 15,
    visitsCompleted: 3,
  });
  assert.deepEqual(JSON.parse(targetStore.get('friendly_visits_coloring_v1')!), {
    bunny: { '2': '#00ff00' },
  });
  // Stale allowed key removed
  assert.equal(targetStore.has('zviryata_v_gosti_visit_draft_v1'), false);
  // Excluded keys untouched
  assert.deepEqual(JSON.parse(targetStore.get('friendly_visits_tts_review_v1')!), {
    keep: 'tts-audit',
  });
  assert.equal(targetStore.get('zviryata_app_build_id_v1'), 'current-build');
  assert.equal(targetStore.has('unknown_extra_key'), false);
});

test('TTS stress hints cover сестричку, пухнастка, and соковита and ANIMAL_HEAD_CENTERS stay edge-safe for all 9 animals', () => {
  assert.equal(prepareSpeechText('Знайди малу сестричку!'), 'Знайди малу сестри\u0301чку!');
  assert.equal(prepareSpeechText('Велика і мала сестрички'), 'Велика і мала сестри\u0301чки');
  assert.equal(prepareSpeechText('сестричкою'), 'сестри\u0301чкою');
  assert.equal(prepareSpeechText('сестричці'), 'сестри\u0301чці');
  assert.equal(prepareSpeechText('Пухнастка усміхнулася'), 'Пухна\u0301стка усміхнулася');
  assert.equal(prepareSpeechText('для пухнастки'), 'для пухна\u0301стки');
  assert.equal(prepareSpeechText('Пухнастку'), 'Пухна\u0301стку');
  // Unrelated adjective stays untouched
  assert.equal(prepareSpeechText('пухнастий хвостик'), 'пухнастий хвостик');
  assert.equal(prepareSpeechText('соковита груша'), 'сокови\u0301та груша');
  assert.equal(prepareSpeechText('Соковитий персик'), 'Сокови\u0301тий персик');
  assert.equal(prepareSpeechText('соковиті ягоди'), 'сокови\u0301ті ягоди');
  assert.equal(prepareSpeechText('соковиту сливку'), 'сокови\u0301ту сливку');

  assert.equal(Object.keys(ANIMAL_HEAD_CENTERS).length, ANIMALS.length);
  for (const animal of ANIMALS) {
    const center = ANIMAL_HEAD_CENTERS[animal.id];
    assert.ok(center, `Missing head center for ${animal.id}`);
    assert.ok(center.xPct >= 0 && center.xPct <= 100);
    assert.ok(center.yPct >= 0 && center.yPct <= 100);
    assert.ok(center.scale >= 1.5 && center.scale <= 2.6);

    const t = computeHeadAvatarTransform(animal.id);
    const minTranslate = 100 - 100 * t.scale;
    assert.ok(t.txPct <= 0 && t.txPct >= minTranslate - 0.01, `tx out of bounds for ${animal.id}: ${t.txPct}`);
    assert.ok(t.tyPct <= 0 && t.tyPct >= minTranslate - 0.01, `ty out of bounds for ${animal.id}: ${t.tyPct}`);
  }
  // Directional sanity: deer and hedgehog faces sit to the right of image center
  assert.ok(ANIMAL_HEAD_CENTERS.deer.xPct > 55);
  assert.ok(ANIMAL_HEAD_CENTERS.hedgehog.xPct > 55);
});

test('applyVisitCompletion awards 1 star for normal visits and 2 stars for blitz visits', () => {
  const initial = createInitialProgress('toddler', () => 0.25);
  const startStars = initial.stars;
  const normalMission = createVisitMission(
    initial.unlockedAnimals[0],
    initial.unlockedAnimals[1],
    initial.difficulty,
    initial.visitsCompleted,
    () => 0.3
  );
  const regularResult = applyVisitCompletion(initial, { ...normalMission, isBlitz: false }, 1000);
  assert.equal(regularResult.starsEarned, 1);
  assert.equal(regularResult.nextProgress.stars, startStars + 1);

  const blitzResult = applyVisitCompletion(
    regularResult.nextProgress,
    { ...normalMission, id: `${normalMission.id}-blitz`, isBlitz: true },
    2000
  );
  assert.equal(blitzResult.starsEarned, 2);
  assert.equal(blitzResult.nextProgress.stars, startStars + 3);
});

test('storyReadingTasks covers all 144 stories for letter, vowel combo, and word family tasks without overlaps', () => {
  const vowelRe = /[аеєиіїоуюя]/i;

  // Apostrophe words stay intact as single word tokens
  const apTokens = tokenizeStoryParagraph('Це дерев’яний комп’ютер!', 0).filter((t) => t.isWord);
  assert.deepEqual(
    apTokens.map((t) => t.text),
    ['Це', 'дерев’яний', 'комп’ютер']
  );

  for (const story of ANIMAL_STORIES) {
    const avail = getAvailableStoryTaskKinds(story);
    assert.equal(avail.letter, true, `Missing letter task for ${story.id}`);
    assert.equal(avail.combo, true, `Missing combo task for ${story.id}`);
    assert.equal(avail.family, true, `Missing family task for ${story.id}`);

    const paragraphs = getStoryParagraphTurns(story).map((t) => t.text);
    for (const kind of ['letter', 'combo', 'family'] as const) {
      const task = buildStorySearchTask(story, kind, undefined, () => 0.37);
      assert.ok(task, `Expected ${kind} task for ${story.id}`);
      assert.equal(task.totalCount, task.occurrences.length);
      assert.ok(task.totalCount >= 2, `Expected >=2 matches for ${kind} in ${story.id}`);

      if (kind === 'combo') {
        assert.ok(
          task.targetDisplay.length === 2 || task.targetDisplay.length === 3,
          `Combo must be 2-3 chars: ${task.targetDisplay}`
        );
        assert.ok(
          vowelRe.test(task.targetDisplay),
          `Combo must contain a vowel: ${task.targetDisplay}`
        );
      }

      // Check spans are in-bounds, exact, and non-overlapping within every paragraph
      const totalWordRefs = Object.values(task.wordKeysWithMatch).reduce(
        (sum, list) => sum + list.length,
        0
      );
      assert.equal(totalWordRefs, task.totalCount);

      for (const [pIdxStr, list] of Object.entries(task.occurrencesByParagraph)) {
        const pText = paragraphs[Number(pIdxStr)];
        let prevEnd = -1;
        for (const occ of list) {
          assert.ok(occ.start >= prevEnd, `Overlapping match in ${story.id} (${kind})`);
          assert.ok(occ.end <= pText.length && occ.end > occ.start);
          assert.equal(pText.slice(occ.start, occ.end), occ.text);
          prevEnd = occ.end;
        }
      }
    }
  }

  // Excluding previously seen IDs prevents repeats across rerolls
  const sampleStory = ANIMAL_STORIES[0];
  const seen = new Set<string>();
  const pickedIds: string[] = [];
  for (let i = 0; i < 6; i++) {
    const task = buildStorySearchTask(sampleStory, 'letter', seen, () => 0);
    assert.ok(task);
    assert.equal(seen.has(task.id), false, `Task ${task.id} repeated before pool exhausted`);
    seen.add(task.id);
    pickedIds.push(task.id);
  }
  assert.equal(new Set(pickedIds).size, 6);
});

test('disableAllTasksExceptDoorKnocks leaves only door knocks active and enableAllTasks restores all toggles while keeping custom preferences', () => {
  const base = createDefaultTaskSettings();
  const custom = {
    ...base,
    stagesPerVisit: 4 as const,
    letter: { ...base.letter, choiceCount: 6 as const },
    door: { ...base.door, strictKnockCount: true, numberChoiceCount: 5 as const },
  };

  assert.equal(areAllTasksEnabled(custom), true);
  assert.equal(areOnlyDoorKnocksEnabled(custom), false);

  const doorOnly = disableAllTasksExceptDoorKnocks(custom);
  assert.equal(areOnlyDoorKnocksEnabled(doorOnly), true);
  assert.equal(areAllTasksEnabled(doorOnly), false);
  assert.equal(doorOnly.door.knocksEnabled, true);
  assert.equal(doorOnly.door.numberMatchEnabled, false);
  assert.equal(countActiveTasksForDifficulty(doorOnly, 'toddler'), 1);
  assert.equal(countActiveTasksForDifficulty(doorOnly, 'explorer'), 1);
  // Preserves custom preferences
  assert.equal(doorOnly.stagesPerVisit, 4);
  assert.equal(doorOnly.letter.choiceCount, 6);
  assert.equal(doorOnly.door.strictKnockCount, true);
  assert.equal(doorOnly.door.numberChoiceCount, 5);

  const restored = enableAllTasks(doorOnly);
  assert.equal(areAllTasksEnabled(restored), true);
  assert.equal(areOnlyDoorKnocksEnabled(restored), false);
  assert.equal(restored.stagesPerVisit, 4);
  assert.equal(restored.letter.choiceCount, 6);
  assert.equal(restored.door.strictKnockCount, true);
  assert.equal(restored.door.numberChoiceCount, 5);
});

test('A5 vowelConsonant classifies letters, excludes Ь and И in word mode, and evaluates placements', () => {
  assert.equal(classifyUkrainianLetter('А'), 'vowel');
  assert.equal(classifyUkrainianLetter('Ї'), 'vowel');
  assert.equal(classifyUkrainianLetter('Б'), 'consonant');
  assert.equal(classifyUkrainianLetter('Щ'), 'consonant');
  assert.equal(classifyUkrainianLetter('Ь'), null);

  for (const cardCount of [4, 6, 8] as const) {
    const chLetter = createVowelConsonantChallenge(() => 0.37, {
      mode: 'letter',
      cardCount,
      showColorHint: true,
    });
    assert.equal(chLetter.cards.length, cardCount);
    assert.equal(chLetter.cards.filter((c) => c.kind === 'vowel').length, cardCount / 2);
    assert.equal(chLetter.cards.filter((c) => c.kind === 'consonant').length, cardCount / 2);
    assert.equal(chLetter.cards.some((c) => c.letter === 'Ь'), false);

    const chWord = createVowelConsonantChallenge(() => 0.42, {
      mode: 'word',
      cardCount,
      showColorHint: false,
    });
    assert.equal(chWord.cards.length, cardCount);
    assert.equal(chWord.cards.some((c) => c.letter === 'Ь' || c.letter === 'И'), false);
    for (const card of chWord.cards) {
      assert.ok(card.imageUrl);
      assert.ok(card.label.toLocaleUpperCase('uk').startsWith(card.letter));
    }
  }

  const ch = createVowelConsonantChallenge(() => 0.25, {
    mode: 'letter',
    cardCount: 4,
    showColorHint: true,
  });
  let sorted: string[] = [];
  for (let i = 0; i < ch.cards.length; i++) {
    const card = ch.cards[i]!;
    const wrongBasket = card.kind === 'vowel' ? 'consonant' : 'vowel';
    const badRes = evaluateVowelConsonantPlacement(ch, card.id, wrongBasket, sorted);
    assert.equal(badRes.correct, false);
    assert.equal(badRes.allDone, false);
    assert.deepEqual(badRes.nextSortedIds, sorted);

    const goodRes = evaluateVowelConsonantPlacement(ch, card.id, card.kind, sorted);
    assert.equal(goodRes.correct, true);
    assert.equal(goodRes.allDone, i === ch.cards.length - 1);
    sorted = goodRes.nextSortedIds;
  }
});

test('B4 addSubtract generates valid addition/subtraction challenges and evaluates answers', () => {
  const addCh = createAddSubtractChallenge(() => 0.6, {
    operation: 'add',
    maxResult: 8,
    showEquation: true,
    choiceCount: 5,
  });
  assert.equal(addCh.operation, 'add');
  assert.equal(addCh.firstCount + addCh.secondCount, addCh.answer);
  assert.ok(addCh.answer >= 2 && addCh.answer <= 8);
  assert.equal(addCh.choices.length, 5);
  assert.equal(new Set(addCh.choices).size, 5);
  assert.ok(addCh.choices.includes(addCh.answer));
  assert.equal(evaluateAddSubtractChoice(addCh, addCh.answer).correct, true);
  assert.equal(evaluateAddSubtractChoice(addCh, addCh.answer + 10).correct, false);

  const subCh = createAddSubtractChallenge(() => 0.4, {
    operation: 'sub',
    maxResult: 6,
    showEquation: false,
    choiceCount: 4,
  });
  assert.equal(subCh.operation, 'sub');
  assert.equal(subCh.firstCount - subCh.secondCount, subCh.answer);
  assert.ok(subCh.answer >= 1 && subCh.firstCount <= 6);
  assert.equal(subCh.choices.length, 4);
  assert.ok(subCh.choices.includes(subCh.answer));
  assert.equal(evaluateAddSubtractChoice(subCh, subCh.answer).correct, true);
  assert.equal(evaluateAddSubtractChoice(subCh, 0).correct, false);
});

test('V1 oddOneOut uses only existing alphabet illustrations and evaluates choices', () => {
  const allWords = new Set<string>();
  for (const entry of UKRAINIAN_ALPHABET) {
    for (const v of getLetterVariants(entry)) {
      allWords.add(v.word);
    }
  }

  for (const cat of ODD_ONE_OUT_CATEGORIES) {
    for (const word of [...cat.groupWords, ...cat.intruderWords]) {
      assert.ok(allWords.has(word), `Word "${word}" in category "${cat.id}" missing from UKRAINIAN_ALPHABET`);
    }
  }

  for (const difficulty of ['simple', 'property'] as const) {
    for (const cardCount of [3, 4, 5] as const) {
      const ch = createOddOneOutChallenge(() => 0.35, { cardCount, difficulty });
      assert.equal(ch.difficulty, difficulty);
      assert.equal(ch.cards.length, cardCount);
      assert.equal(ch.cards.filter((c) => c.isOdd).length, 1);
      const oddCard = ch.cards.find((c) => c.isOdd)!;
      const regularCard = ch.cards.find((c) => !c.isOdd)!;
      assert.equal(evaluateOddOneOutChoice(ch, oddCard.id).correct, true);
      assert.equal(evaluateOddOneOutChoice(ch, regularCard.id).correct, false);
    }
  }
});

test('createVisitMission supports running A5, B4, and V1 solo and normalizes their settings', () => {
  const b4Only = disableAllTasksExceptDoorKnocks(createDefaultTaskSettings());
  b4Only.door.knocksEnabled = false;
  b4Only.addSubtract.enabled = true;
  b4Only.addSubtract.availability = 'always';
  b4Only.addSubtract.operation = 'sub';
  b4Only.addSubtract.maxResult = 7;
  b4Only.addSubtract.choiceCount = 5;
  b4Only.addSubtract.showEquation = false;

  const mB4 = createVisitMission('bunny', 'bear', 'toddler', 0, () => 0.4, 0, 0, [], b4Only);
  assert.equal(mB4.skipLetterStep, true);
  assert.equal(mB4.skipPackCountStep, true);
  assert.equal(mB4.skipDoorStep, true);
  assert.equal(mB4.mathTaskType, 'add_subtract');
  assert.ok(mB4.addSubtractChallenge);
  assert.equal(mB4.addSubtractChallenge.operation, 'sub');
  assert.equal(mB4.addSubtractChallenge.choices.length, 5);
  assert.equal(mB4.addSubtractChallenge.showEquation, false);

  const a5Only = disableAllTasksExceptDoorKnocks(createDefaultTaskSettings());
  a5Only.door.knocksEnabled = false;
  a5Only.vowelConsonant.enabled = true;
  a5Only.vowelConsonant.availability = 'always';
  a5Only.vowelConsonant.mode = 'word';
  a5Only.vowelConsonant.cardCount = 8;
  a5Only.vowelConsonant.showColorHint = false;

  const mA5 = createVisitMission('bunny', 'bear', 'toddler', 0, () => 0.3, 0, 0, [], a5Only);
  assert.equal(mA5.literacyTaskType, 'vowel_consonant');
  assert.ok(mA5.vowelConsonantChallenge);
  assert.equal(mA5.vowelConsonantChallenge.mode, 'word');
  assert.equal(mA5.vowelConsonantChallenge.cards.length, 8);
  assert.equal(mA5.vowelConsonantChallenge.showColorHint, false);

  const v1Only = disableAllTasksExceptDoorKnocks(createDefaultTaskSettings());
  v1Only.door.knocksEnabled = false;
  v1Only.oddOneOut.enabled = true;
  v1Only.oddOneOut.availability = 'always';
  v1Only.oddOneOut.cardCount = 5;
  v1Only.oddOneOut.difficulty = 'property';

  const mV1 = createVisitMission('bunny', 'bear', 'toddler', 0, () => 0.5, 0, 0, [], v1Only);
  assert.equal(mV1.logicTaskType, 'odd_one_out');
  assert.ok(mV1.oddOneOutChallenge);
  assert.equal(mV1.oddOneOutChallenge.cards.length, 5);
  assert.equal(mV1.oddOneOutChallenge.difficulty, 'property');

  const normalized = normalizeTaskSettings({
    addSubtract: { operation: 'bad', maxResult: 99, choiceCount: 2, showEquation: 'yes' },
    vowelConsonant: { mode: 'bad', cardCount: 7, showColorHint: 'no' },
    oddOneOut: { cardCount: 9, difficulty: 'bad' },
  });
  assert.equal(normalized.addSubtract.operation, 'auto');
  assert.equal(normalized.addSubtract.maxResult, 'auto');
  assert.equal(normalized.addSubtract.choiceCount, 'auto');
  assert.equal(normalized.addSubtract.showEquation, true);
  assert.equal(normalized.vowelConsonant.mode, 'auto');
  assert.equal(normalized.vowelConsonant.cardCount, 6);
  assert.equal(normalized.vowelConsonant.showColorHint, true);
  assert.equal(normalized.oddOneOut.cardCount, 'auto');
  assert.equal(normalized.oddOneOut.difficulty, 'auto');
});

test('foreignNodeCleanup preserves #root, app-owned portals, and same-origin scripts while removing foreign elements', () => {
  assert.equal(FOREIGN_CLEANUP_DELAY_MS, 20_000);

  const makeEl = (tagName: string, id = '', attrs: Record<string, string> = {}) => {
    let removed = false;
    return {
      tagName,
      id,
      getAttribute: (name: string) => attrs[name] ?? null,
      remove: () => {
        removed = true;
      },
      wasRemoved: () => removed,
    };
  };

  const origin = 'https://example.org';
  const rootEl = makeEl('DIV', 'root');
  const storyPortal = makeEl('DIV', '', { [APP_OWNED_ATTR]: 'true' });
  const zoomPortal = makeEl('DIV', '', { [APP_OWNED_ATTR]: 'true' });
  const appModuleScript = makeEl('SCRIPT', '', { src: '/assets/index-abc.js' });
  const sameOriginScript = makeEl('SCRIPT', '', { src: 'https://example.org/app.js' });
  const pwaScript = makeEl('SCRIPT', 'vite-plugin-pwa:register-sw', { src: '/registerSW.js' });

  const adBanner = makeEl('DIV', 'host-ad-banner');
  const adIframe = makeEl('IFRAME', '', { src: 'https://ads.example.net/frame' });
  const adStyle = makeEl('STYLE');
  const adCrossOriginScript = makeEl('SCRIPT', '', { src: 'https://ads.example.net/script.js' });
  const adProtoRelativeScript = makeEl('SCRIPT', '', { src: '//ads.example.net/script.js' });
  const adInlineScript = makeEl('SCRIPT');

  const children = [
    rootEl,
    storyPortal,
    zoomPortal,
    appModuleScript,
    sameOriginScript,
    pwaScript,
    adBanner,
    adIframe,
    adStyle,
    adCrossOriginScript,
    adProtoRelativeScript,
    adInlineScript,
  ];

  assert.equal(isAppOwnedBodyElement(rootEl, origin), true);
  assert.equal(isAppOwnedBodyElement(storyPortal, origin), true);
  assert.equal(isAppOwnedBodyElement(appModuleScript, origin), true);
  assert.equal(isAppOwnedBodyElement(adBanner, origin), false);
  assert.equal(isAppOwnedBodyElement(adProtoRelativeScript, origin), false);
  assert.equal(isAppOwnedBodyElement(adInlineScript, origin), false);

  const removedCount = removeForeignBodyElements({ children }, origin);
  assert.equal(removedCount, 6);

  for (const keep of [rootEl, storyPortal, zoomPortal, appModuleScript, sameOriginScript, pwaScript]) {
    assert.equal(keep.wasRemoved(), false);
  }
  for (const drop of [adBanner, adIframe, adStyle, adCrossOriginScript, adProtoRelativeScript, adInlineScript]) {
    assert.equal(drop.wasRemoved(), true);
  }
});

test('prepareSpeechText stresses final "и" in "склади" and "веселий" story family matches inflected forms', () => {
  assert.equal(prepareSpeechText('Порахуй склади!'), 'Порахуй склади\u0301!');
  assert.equal(prepareSpeechText('Склади слово з літер!'), 'Склади\u0301 слово з літер!');
  assert.equal(prepareSpeechText('склади'), 'склади\u0301');

  const veselyi = STORY_WORD_FAMILIES.find((f) => f.id === 'kolysk');
  assert.ok(veselyi, 'Expected kolysk (веселий) word family');
  for (const word of ['веселий', 'веселим', 'веселими', 'веселих', 'веселу', 'веселою', 'веселій']) {
    assert.ok(veselyi.pattern.test(word), `Expected "веселий" family to match "${word}"`);
  }
  assert.equal(veselyi.pattern.test('веселка'), false);
  assert.equal(veselyi.pattern.test('веселковою'), false);
});

test('A7 readMatch and A9 hearLetter never pair generic "Ягода" with specific berries', () => {
  const specificBerries = new Set(['Суниці', 'Малинка', 'Вишенька', 'Журавлина', 'Ожина', 'Чорниця']);
  let seed = 1234567;
  const rng = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  let sawGenericBerry = false;

  for (let i = 0; i < 400; i++) {
    const hl = createHearLetterChallenge(rng, { mode: 'word', choiceCount: 6, pool: 'all' });
    const hlTarget = hl.targetWord ?? '';
    if (hlTarget === 'Ягода') {
      sawGenericBerry = true;
      for (const opt of hl.options) {
        if (!opt.isTarget) {
          assert.equal(specificBerries.has(opt.label), false, `A9 paired Ягода with ${opt.label}`);
        }
      }
    } else if (specificBerries.has(hlTarget)) {
      for (const opt of hl.options) {
        if (!opt.isTarget) {
          assert.notEqual(opt.label, 'Ягода', `A9 paired ${hlTarget} with Ягода`);
        }
      }
    }

    const rm = createReadMatchChallenge(rng, {
      maxWordLength: 10,
      choiceCount: 6,
      allowHintAudio: true,
      showSyllableSplit: false,
    });
    if (rm.targetWord === 'Ягода') {
      sawGenericBerry = true;
      for (const opt of rm.options) {
        if (!opt.isTarget) {
          assert.equal(specificBerries.has(opt.word), false, `A7 paired Ягода with ${opt.word}`);
        }
      }
    } else if (specificBerries.has(rm.targetWord)) {
      for (const opt of rm.options) {
        if (!opt.isTarget) {
          assert.notEqual(opt.word, 'Ягода', `A7 paired ${rm.targetWord} with Ягода`);
        }
      }
    }
  }
  assert.ok(sawGenericBerry, 'Expected to sample target word "Ягода" during stress test');
});

test('generateCirclePuzzleLayout handles sparse and dense counts with full coverage and valid seams', () => {
  for (const pieces of [4, 9, 20, 36]) {
    const layout = generateCirclePuzzleLayout(640, 480, pieces, `circle-grid-${pieces}`);
    const totalArea = layout.pieces.reduce((sum, p) => sum + p.areaRatio, 0);
    assert.ok(Math.abs(totalArea - 1) < 0.001, `pieces=${pieces} area=${totalArea}`);
    assert.ok(layout.pieces.length >= 2, `pieces=${pieces} got ${layout.pieces.length}`);
    assert.ok(layout.seamPaths.length > 0, `pieces=${pieces} missing seams`);
  }
});

test('Music Room presets, scale helpers, step editing, randomizer, and /music-room route work cleanly', () => {
  assert.ok(MUSIC_ROOM_PRESETS.length >= 10);
  assert.equal(MUSIC_ROOM_LONG_PRESETS.length, 8);
  assert.equal(ALL_MUSIC_ROOM_PRESETS.length, MUSIC_ROOM_PRESETS.length + MUSIC_ROOM_LONG_PRESETS.length);
  const presetIds = new Set<string>();
  const validScaleIds = new Set(ROOM_SCALES.map((sc) => sc.id));
  for (const preset of ALL_MUSIC_ROOM_PRESETS) {
    assert.ok(!presetIds.has(preset.id), `Duplicate preset id ${preset.id}`);
    presetIds.add(preset.id);
    assert.ok(preset.bpm >= 60 && preset.bpm <= 160, `BPM out of range for ${preset.id}`);
    assert.ok(preset.stepCount >= 8 && preset.stepCount <= MAX_STEPS, `Invalid stepCount for ${preset.id}`);
    assert.ok(validScaleIds.has(preset.scaleId), `Unknown scaleId ${preset.scaleId} for ${preset.id}`);
    if (preset.group === 'long') {
      assert.ok(preset.stepCount >= 64, `Expected long preset ${preset.id} to have >=64 steps`);
    }
    assert.ok(preset.tracks.length >= 1);
    for (const track of preset.tracks) {
      assert.ok(track.instrument in ROOM_INSTRUMENT_MAP, `Unknown instrument ${track.instrument}`);
      assert.equal(track.steps.length, MAX_STEPS);
      for (const cell of track.steps) {
        for (const note of cell) {
          const freq = noteToFreq(note);
          assert.ok(Number.isFinite(freq) && freq > 40 && freq < 5000, `Bad freq for ${note} in ${preset.id}`);
        }
      }
    }
  }
  // Confirm 3/4 waltz metadata on hearth & attic
  const hearth = MUSIC_ROOM_LONG_PRESETS.find((p) => p.sourceSampleId === 'puzzle_ambient_hearth')!;
  assert.equal(hearth.stepsPerBar, 6);
  assert.equal(hearth.stepCount, 72);
  const attic = MUSIC_ROOM_LONG_PRESETS.find((p) => p.sourceSampleId === 'puzzle_ambient_sims_attic')!;
  assert.equal(attic.stepsPerBar, 6);
  assert.equal(attic.stepCount, 96);

  assert.equal(noteToSolfegeUk('C5'), 'До');
  assert.equal(noteToSolfegeUk('F#4'), 'Фа♯');
  assert.equal(noteToSolfegeUk('Bb3'), 'Сі♭');
  assert.deepEqual(buildScaleNotes('pentatonic', 4, 5), ['C4', 'D4', 'E4', 'G4', 'A4']);

  // toggleStepNote & setStepNote
  const empty = Array.from({ length: MAX_STEPS }, () => [] as string[]);
  const added = toggleStepNote(empty, 0, 'E5', 'toggle_cell');
  assert.deepEqual(added[0], ['E5']);
  assert.deepEqual(toggleStepNote(added, 0, 'E5', 'toggle_cell')[0], []);
  const chord = toggleStepNote(added, 0, 'G5', 'toggle_note');
  assert.deepEqual(chord[0], ['E5', 'G5']);
  assert.deepEqual(toggleStepNote(chord, 0, 'E5', 'toggle_note')[0], ['G5']);
  const stamped = setStepNote(empty, 2, 'C4');
  assert.deepEqual(stamped[2], ['C4']);
  assert.deepEqual(setStepNote(stamped, 2, 'C4')[2], ['C4']);

  // randomizeComposition preserves tracks and keeps melodic notes in scale
  const base = cloneComposition(MUSIC_ROOM_PRESETS[0]);
  let s = 424242;
  const rng = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const randomized = randomizeComposition(base, rng);
  assert.equal(randomized.tracks.length, base.tracks.length);
  const scale = ROOM_SCALES.find((sc) => sc.id === base.scaleId)!;
  const allowedPcs = new Set(scale.pitchClasses);
  for (const track of randomized.tracks) {
    assert.equal(track.steps.length, MAX_STEPS);
    if (!ROOM_INSTRUMENT_MAP[track.instrument].percussive) {
      for (const cell of track.steps) {
        for (const note of cell) {
          const pc = note.replace(/-?\d$/, '');
          assert.ok(allowedPcs.has(pc), `Note ${note} not in scale ${base.scaleId}`);
        }
      }
    }
  }

  // Deep link routing for /music-room
  assert.deepEqual(parseAppRoute('/music-room'), { type: 'music_room' });
  assert.equal(formatAppRoute({ type: 'music_room' }), '/music-room');
  const progress = createInitialProgress('toddler', () => 0.42);
  const resolved = resolveInitialRoute({ type: 'music_room' }, progress, null);
  assert.equal(resolved.showMusicRoom, true);
  assert.equal(resolved.didFallback, false);
});
