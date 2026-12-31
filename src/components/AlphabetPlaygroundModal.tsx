import React from 'react';
import { Volume2, X } from 'lucide-react';
import { UKRAINIAN_ALPHABET, getLetterVariant, getLetterVariants } from '../game/data';
import {
  createNumberIllustration,
  getNextAlphabetVariantMap,
  NumberIllustration,
  shouldSpeakNumberSelection,
  splitIntoBalancedRows,
} from '../game/engine';
import { soundEngine, spokenLetterLabel, spokenNumberLabel } from '../utils/sound';
import { useMinWidth } from '../utils/useMinWidth';
import { AlphabetIllustration, CountingObjectThumb } from './StoryIcons';

interface AlphabetPlaygroundModalProps {
  initialTab?: 'letters' | 'numbers';
  onTabChange?: (tab: 'letters' | 'numbers') => void;
  onClose: () => void;
}

const NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const NUMBER_WORDS: Record<number, string> = {
  1: 'Один',
  2: 'Два',
  3: 'Три',
  4: 'Чотири',
  5: 'П’ять',
  6: 'Шість',
  7: 'Сім',
  8: 'Вісім',
  9: 'Дев’ять',
  10: 'Десять',
};

const ILLUSTRATION_SIZE_TIERS = [
  { rem: 18, className: 'w-72 h-72' },
  { rem: 16, className: 'w-64 h-64' },
  { rem: 14, className: 'w-56 h-56' },
  { rem: 12, className: 'w-48 h-48' },
  { rem: 10, className: 'w-40 h-40' },
  { rem: 8, className: 'w-32 h-32' },
  { rem: 6, className: 'w-24 h-24' },
  { rem: 5, className: 'w-20 h-20' },
] as const;

function pickIllustrationSizeClass(
  availableWidth: number,
  availableHeight: number,
  remPx: number
): string {
  const limit = Math.min(availableWidth, availableHeight);
  const match = ILLUSTRATION_SIZE_TIERS.find((tier) => tier.rem * remPx <= limit);
  return match ? match.className : 'w-20 h-20';
}

const NUMBER_THUMB_TIERS = [
  { px: 80, className: 'w-20 h-20' },
  { px: 72, className: 'w-[4.5rem] h-[4.5rem]' },
  { px: 64, className: 'w-16 h-16' },
  { px: 56, className: 'w-14 h-14' },
  { px: 48, className: 'w-12 h-12' },
] as const;

interface NumberVisualLayout {
  thumbClassName: string;
  singleGroupMaxPerRow: number;
  additionGroupMaxPerRow: number;
  additionSingleRow: boolean;
}

function computeNumberVisualLayout(
  availableWidth: number,
  isWide: boolean,
  variant: NumberIllustration['variant'],
  firstCount: number,
  secondCount: number
): NumberVisualLayout {
  const totalItems =
    variant === 'simple' ? Math.max(1, firstCount) : Math.max(1, firstCount + secondCount);

  if (!isWide) {
    return {
      thumbClassName: 'w-10 h-10',
      singleGroupMaxPerRow: 5,
      additionGroupMaxPerRow: 4,
      additionSingleRow: false,
    };
  }

  if (availableWidth <= 0) {
    return {
      thumbClassName: 'w-12 h-12',
      singleGroupMaxPerRow: 6,
      additionGroupMaxPerRow: 5,
      additionSingleRow: false,
    };
  }

  const gapPx = 8;
  const plusExtraPx = variant === 'addition' ? 52 : 0;
  const usableWidth = Math.max(0, availableWidth - 8);
  const gapsCount =
    variant === 'addition' ? Math.max(0, totalItems - 2) : Math.max(0, totalItems - 1);

  for (const tier of NUMBER_THUMB_TIERS) {
    const neededWidth = totalItems * tier.px + gapsCount * gapPx + plusExtraPx;
    if (neededWidth <= usableWidth) {
      return {
        thumbClassName: tier.className,
        singleGroupMaxPerRow: totalItems,
        additionGroupMaxPerRow: Math.max(firstCount, secondCount, 1),
        additionSingleRow: true,
      };
    }
  }

  const fallbackThumbPx = 48;
  const fitCount = Math.max(4, Math.floor((usableWidth + gapPx) / (fallbackThumbPx + gapPx)));
  return {
    thumbClassName: 'w-12 h-12',
    singleGroupMaxPerRow: Math.min(totalItems, fitCount),
    additionGroupMaxPerRow: Math.max(3, Math.floor((fitCount - 1) / 2)),
    additionSingleRow: false,
  };
}

export function AlphabetPlaygroundModal({
  initialTab = 'letters',
  onTabChange,
  onClose,
}: AlphabetPlaygroundModalProps) {
  const [tab, setTab] = React.useState<'letters' | 'numbers'>(initialTab);
  const [selectedLetter, setSelectedLetter] = React.useState(UKRAINIAN_ALPHABET[0]);
  const [variantByLetter, setVariantByLetter] = React.useState<Record<string, number>>(() => ({
    [UKRAINIAN_ALPHABET[0].letter]: 0,
  }));
  const [selectedNumber, setSelectedNumber] = React.useState<number>(3);
  const [numberVisual, setNumberVisual] = React.useState<NumberIllustration>(() =>
    createNumberIllustration(3)
  );
  const isWide = useMinWidth(640);

  const overlayRef = React.useRef<HTMLDivElement | null>(null);
  const dialogRef = React.useRef<HTMLDivElement | null>(null);
  const headerRef = React.useRef<HTMLDivElement | null>(null);
  const spotlightWrapperRef = React.useRef<HTMLDivElement | null>(null);
  const spotlightCardRef = React.useRef<HTMLDivElement | null>(null);
  const letterBadgeRef = React.useRef<HTMLDivElement | null>(null);
  const listenButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const lettersScrollRef = React.useRef<HTMLDivElement | null>(null);
  const lettersGridRef = React.useRef<HTMLDivElement | null>(null);
  const numberVisualAreaRef = React.useRef<HTMLDivElement | null>(null);
  const [letterImageClass, setLetterImageClass] = React.useState('w-20 h-20');
  const [numberVisualWidth, setNumberVisualWidth] = React.useState<number>(0);

  React.useLayoutEffect(() => {
    if (tab !== 'numbers') return;
    const el = numberVisualAreaRef.current;
    if (!el) return;
    const updateWidth = () => {
      setNumberVisualWidth(el.clientWidth);
    };
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    window.addEventListener('resize', updateWidth);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateWidth);
    };
  }, [tab]);

  const numberLayout = React.useMemo(
    () =>
      computeNumberVisualLayout(
        numberVisualWidth,
        isWide,
        numberVisual.variant,
        numberVisual.firstGroupCount,
        numberVisual.secondGroupCount
      ),
    [
      numberVisualWidth,
      isWide,
      numberVisual.variant,
      numberVisual.firstGroupCount,
      numberVisual.secondGroupCount,
    ]
  );

  React.useLayoutEffect(() => {
    if (tab !== 'letters' || !isWide) {
      setLetterImageClass('w-14 h-14');
      return;
    }

    const updateSize = () => {
      const overlayEl = overlayRef.current;
      const dialogEl = dialogRef.current;
      const headerEl = headerRef.current;
      const wrapperEl = spotlightWrapperRef.current;
      const cardEl = spotlightCardRef.current;
      const badgeEl = letterBadgeRef.current;
      const listenEl = listenButtonRef.current;
      const scrollEl = lettersScrollRef.current;
      const gridEl = lettersGridRef.current;
      if (!overlayEl || !dialogEl || !headerEl || !wrapperEl || !cardEl || !scrollEl || !gridEl) {
        return;
      }

      const remPx = parseFloat(window.getComputedStyle(document.documentElement).fontSize) || 16;

      // Measure true maximum container height allowed by the full-screen viewport.
      const overlayStyle = window.getComputedStyle(overlayEl);
      const overlayPadY =
        (parseFloat(overlayStyle.paddingTop) || 0) + (parseFloat(overlayStyle.paddingBottom) || 0);
      const dialogStyle = window.getComputedStyle(dialogEl);
      const rawMaxH = parseFloat(dialogStyle.maxHeight);
      const dialogMaxH = Number.isFinite(rawMaxH) ? rawMaxH : overlayEl.clientHeight;
      const dialogBorderY =
        (parseFloat(dialogStyle.borderTopWidth) || 0) +
        (parseFloat(dialogStyle.borderBottomWidth) || 0);
      const maxDialogH = Math.min(overlayEl.clientHeight - overlayPadY, dialogMaxH);
      const maxBodyH = maxDialogH - headerEl.offsetHeight - dialogBorderY;

      const scrollStyle = window.getComputedStyle(scrollEl);
      const scrollPadY =
        (parseFloat(scrollStyle.paddingTop) || 0) + (parseFloat(scrollStyle.paddingBottom) || 0);
      const gridNeededH = gridEl.offsetHeight + scrollPadY;

      const wrapperStyle = window.getComputedStyle(wrapperEl);
      const wrapperPadY =
        (parseFloat(wrapperStyle.paddingTop) || 0) + (parseFloat(wrapperStyle.paddingBottom) || 0);
      const cardStyle = window.getComputedStyle(cardEl);
      const cardPadY =
        (parseFloat(cardStyle.paddingTop) || 0) + (parseFloat(cardStyle.paddingBottom) || 0);
      const cardBorderY =
        (parseFloat(cardStyle.borderTopWidth) || 0) + (parseFloat(cardStyle.borderBottomWidth) || 0);
      const cardPadX =
        (parseFloat(cardStyle.paddingLeft) || 0) + (parseFloat(cardStyle.paddingRight) || 0);

      // Vertical space left for the spotlight image while every letter row stays visible without scrolling.
      const availableH = maxBodyH - gridNeededH - wrapperPadY - cardPadY - cardBorderY - 4;

      // Horizontal space left for the illustration while preserving comfortable room for the badge, word, and button.
      const badgeW = badgeEl?.offsetWidth ?? 5 * remPx;
      const listenW = listenEl?.offsetWidth ?? 9 * remPx;
      const minTextAreaW = 14.5 * remPx;
      const horizontalGaps = 3.75 * remPx;
      const cardInnerW = cardEl.clientWidth - cardPadX;
      const availableW = cardInnerW - badgeW - minTextAreaW - listenW - horizontalGaps;

      setLetterImageClass(pickIllustrationSizeClass(availableW, availableH, remPx));
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    if (overlayRef.current) observer.observe(overlayRef.current);
    if (spotlightCardRef.current) observer.observe(spotlightCardRef.current);
    if (lettersGridRef.current) observer.observe(lettersGridRef.current);
    window.addEventListener('resize', updateSize);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, [tab, isWide]);

  const activeVariantIndex = variantByLetter[selectedLetter.letter] ?? 0;
  const activeVariant = getLetterVariant(selectedLetter, activeVariantIndex);

  const speakLetterCard = (info: (typeof UKRAINIAN_ALPHABET)[number], word: string) => {
    if (info.letter === 'Ь') {
      soundEngine.speakUk(['М’який знак.', `У слові ${word}.`], 420);
    } else if (info.letter === 'И') {
      soundEngine.speakUk(['Літера И.', `У слові ${word}.`], 420);
    } else {
      soundEngine.speakUk([`Літера ${spokenLetterLabel(info.letter)}.`, word], 420);
    }
  };

  const handleSelectLetter = (idx: number) => {
    const info = UKRAINIAN_ALPHABET[idx];
    const variantCount = getLetterVariants(info).length;
    const { nextMap, variantIndex } = getNextAlphabetVariantMap(
      variantByLetter,
      info.letter,
      variantCount
    );
    const chosenVariant = getLetterVariant(info, variantIndex);
    setSelectedLetter(info);
    setVariantByLetter(nextMap);
    soundEngine.playCountNote((idx % 10) + 1);
    speakLetterCard(info, chosenVariant.word);
  };

  const handleSelectNumber = (num: number) => {
    const shouldSpeak = shouldSpeakNumberSelection(selectedNumber, num);
    setSelectedNumber(num);
    setNumberVisual(createNumberIllustration(num));
    soundEngine.playCountNote(num);
    if (shouldSpeak) {
      soundEngine.speakUk([spokenNumberLabel(num)]);
    }
  };

  const handleSwitchToLetters = () => {
    setTab('letters');
    onTabChange?.('letters');
  };

  const handleSwitchToNumbers = () => {
    setTab('numbers');
    setNumberVisual(createNumberIllustration(selectedNumber));
    onTabChange?.('numbers');
  };

  const visualDescription = numberVisual.expression
    ? `Число ${selectedNumber}: ${numberVisual.expression}`
    : `${selectedNumber} предметів`;

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="alphabet-title"
      className="fixed inset-0 z-50 h-[100dvh] w-full flex flex-col bg-[#FFF9EE] overflow-hidden"
    >
      <div
        ref={dialogRef}
        className="w-full h-full flex flex-col overflow-hidden bg-[#FFF9EE]"
      >
        {/* Header */}
        <div
          ref={headerRef}
          className="shrink-0 border-b-2 border-[#3B281E]/15 bg-[#F8EEDB] px-4 py-2.5 sm:px-6 sm:py-3.5"
        >
          <div className="max-w-6xl w-full mx-auto flex flex-wrap items-center justify-between gap-2 sm:gap-3">
            <h2 id="alphabet-title" className="font-display text-lg sm:text-2xl lg:text-3xl font-bold text-[#3B281E]">
              Дзвінка Абетка та Цифри
            </h2>

            <div className="flex items-center gap-2 sm:gap-3">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EFE6D2]">
                <button
                  type="button"
                  onClick={handleSwitchToLetters}
                  className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-xs sm:text-base font-extrabold cursor-pointer ${
                    tab === 'letters' ? 'bg-[#2D6A4F] text-white shadow-sm' : 'text-[#3B281E]'
                  }`}
                >
                  Літери (33)
                </button>
                <button
                  type="button"
                  onClick={handleSwitchToNumbers}
                  className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-xs sm:text-base font-extrabold cursor-pointer ${
                    tab === 'numbers' ? 'bg-[#2D6A4F] text-white shadow-sm' : 'text-[#3B281E]'
                  }`}
                >
                  Цифри (1–10)
                </button>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Закрити абетку"
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white border-2 border-[#3B281E]/20 flex items-center justify-center text-[#3B281E] hover:bg-[#FCEEE9] cursor-pointer"
              >
                <X className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            </div>
          </div>
        </div>

        {/* Body: pinned preview spotlight + independently scrollable grid */}
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          {tab === 'letters' ? (
            <>
              {/* Pinned Active Letter Spotlight */}
              <div
                ref={spotlightWrapperRef}
                className="shrink-0 px-3.5 py-2.5 sm:px-6 sm:py-4 border-b border-[#3B281E]/12 bg-[#FFF9EE]"
              >
                <div
                  ref={spotlightCardRef}
                  data-testid="letter-spotlight"
                  className="max-w-6xl w-full mx-auto rounded-2xl bg-white border-2 border-[#3B281E]/15 p-3 sm:p-4 flex items-center justify-between gap-2.5 sm:gap-6"
                >
                  <div className="flex items-center gap-3 sm:gap-5 min-w-0 flex-1">
                    <div
                      ref={letterBadgeRef}
                      className="w-14 h-14 sm:w-20 sm:h-20 shrink-0 rounded-2xl bg-[#FDF4E3] border-2 border-[#E9961A] flex items-center justify-center font-display text-3xl sm:text-5xl font-bold text-[#3B281E]"
                    >
                      {selectedLetter.letter}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div
                        data-testid="letter-active-word"
                        className="font-display text-lg sm:text-2xl lg:text-3xl font-bold text-[#3B281E] truncate"
                      >
                        {activeVariant.word}
                      </div>
                      <p className="text-xs sm:text-base font-bold text-[#6E5849] mt-0.5 truncate">
                        {activeVariant.spokenHint}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:gap-4 shrink-0">
                    <AlphabetIllustration
                      info={{
                        ...selectedLetter,
                        word: activeVariant.word,
                        spokenHint: activeVariant.spokenHint,
                        visual: activeVariant.visual,
                        imageUrl: activeVariant.imageUrl,
                      }}
                      className={`${letterImageClass} transition-[width,height] duration-200`}
                    />
                    <button
                      ref={listenButtonRef}
                      type="button"
                      onClick={() => speakLetterCard(selectedLetter, activeVariant.word)}
                      aria-label={`Послухати літеру ${selectedLetter.letter}`}
                      className="flex items-center justify-center gap-2 w-11 h-11 sm:w-auto sm:h-auto sm:px-4 sm:py-3 rounded-xl bg-[#2D6A4F] text-white font-extrabold text-base hover:bg-[#23563F] cursor-pointer"
                    >
                      <Volume2 className="w-5 h-5" />
                      <span className="hidden sm:inline">Послухати</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Scrollable 33-Letter Ukrainian Grid */}
              <div
                ref={lettersScrollRef}
                data-testid="alphabet-letters-scroll"
                className="flex-1 min-h-0 overflow-y-auto px-3.5 py-3.5 sm:px-6 sm:py-5"
              >
                <div ref={lettersGridRef} className="max-w-6xl w-full mx-auto grid grid-cols-5 sm:grid-cols-7 md:grid-cols-9 gap-2.5">
                  {UKRAINIAN_ALPHABET.map((item, idx) => {
                    const isActive = item.letter === selectedLetter.letter;
                    return (
                      <button
                        key={item.letter}
                        type="button"
                        onClick={() => handleSelectLetter(idx)}
                        aria-label={`Літера ${item.letter} — ${getLetterVariants(item).map((v) => v.word).join(', ')}`}
                        className={`h-14 sm:h-16 rounded-2xl font-display text-2xl sm:text-3xl font-bold border-2 transition-transform active:scale-95 cursor-pointer ${
                          isActive
                            ? 'bg-[#2D6A4F] text-white border-[#1B4332] shadow-md scale-[1.03]'
                            : 'bg-white text-[#3B281E] border-[#3B281E]/20 hover:bg-[#FDF4E3]'
                        }`}
                      >
                        {item.letter}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Pinned Active Number Spotlight */}
              <div className="shrink-0 max-h-[34dvh] overflow-y-auto px-3.5 py-2.5 sm:px-6 sm:py-4 border-b border-[#3B281E]/12 bg-[#FFF9EE]">
                <div className="max-w-6xl w-full mx-auto rounded-2xl bg-white border-2 border-[#3B281E]/15 p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
                  <div className="flex items-start sm:items-center gap-3.5 sm:gap-5 flex-1 min-w-[13.75rem]">
                    <div className="w-14 h-14 sm:w-20 sm:h-20 shrink-0 rounded-2xl bg-[#EBF6FA] border-2 border-[#3A86A8] flex items-center justify-center font-display text-3xl sm:text-5xl font-bold text-[#3B281E] tabular-nums">
                      {selectedNumber}
                    </div>
                    <div ref={numberVisualAreaRef} className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-baseline gap-2.5">
                        <div className="font-display text-xl sm:text-3xl font-bold text-[#3B281E]">
                          {NUMBER_WORDS[selectedNumber]}
                        </div>
                        {numberVisual.expression && (
                          <span
                            data-testid="number-expression"
                            className="px-2.5 py-0.5 rounded-lg bg-[#FDF4E3] border border-[#E9961A]/50 font-display text-sm sm:text-base font-bold text-[#6E5849] tabular-nums"
                          >
                            {numberVisual.expression}
                          </span>
                        )}
                      </div>

                      <div
                        data-testid="number-visual-items"
                        data-variant={numberVisual.variant}
                        className="flex flex-wrap items-center gap-2 mt-2"
                        aria-label={visualDescription}
                      >
                        {numberVisual.variant === 'simple' && (
                          <div className="flex flex-col items-center gap-2">
                            {splitIntoBalancedRows(
                              Array.from({ length: numberVisual.firstGroupCount }, (_, i) => i),
                              numberLayout.singleGroupMaxPerRow
                            ).map((row, rowIdx) => (
                              <div key={`sr-${rowIdx}`} data-row-index={rowIdx} className="flex items-center justify-center gap-2">
                                {row.map((i) => (
                                  <CountingObjectThumb
                                    key={`s-${i}`}
                                    item={numberVisual.firstItem}
                                    className={numberLayout.thumbClassName}
                                  />
                                ))}
                              </div>
                            ))}
                          </div>
                        )}

                        {numberVisual.variant === 'addition' && numberVisual.secondItem && (
                          <div
                            className={`flex items-center gap-2 ${
                              numberLayout.additionSingleRow ? 'flex-nowrap' : 'flex-wrap'
                            }`}
                          >
                            <div className="flex flex-col items-center gap-1.5">
                              {splitIntoBalancedRows(
                                Array.from({ length: numberVisual.firstGroupCount }, (_, i) => i),
                                numberLayout.additionGroupMaxPerRow
                              ).map((row, rowIdx) => (
                                <div
                                  key={`a1r-${rowIdx}`}
                                  className={`flex items-center justify-center ${
                                    numberLayout.additionSingleRow ? 'gap-2' : 'gap-1.5'
                                  }`}
                                >
                                  {row.map((i) => (
                                    <CountingObjectThumb
                                      key={`a1-${i}`}
                                      item={numberVisual.firstItem}
                                      className={numberLayout.thumbClassName}
                                    />
                                  ))}
                                </div>
                              ))}
                            </div>
                            <span className="font-display text-2xl sm:text-3xl font-bold text-[#2D6A4F] px-1 select-none shrink-0">
                              +
                            </span>
                            <div className="flex flex-col items-center gap-1.5">
                              {splitIntoBalancedRows(
                                Array.from({ length: numberVisual.secondGroupCount }, (_, i) => i),
                                numberLayout.additionGroupMaxPerRow
                              ).map((row, rowIdx) => (
                                <div
                                  key={`a2r-${rowIdx}`}
                                  className={`flex items-center justify-center ${
                                    numberLayout.additionSingleRow ? 'gap-2' : 'gap-1.5'
                                  }`}
                                >
                                  {row.map((i) => (
                                    <CountingObjectThumb
                                      key={`a2-${i}`}
                                      item={numberVisual.secondItem!}
                                      className={numberLayout.thumbClassName}
                                    />
                                  ))}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {numberVisual.variant === 'subtraction' && (
                          <div className="flex flex-col items-center gap-2">
                            {splitIntoBalancedRows(
                              [
                                ...Array.from({ length: numberVisual.firstGroupCount }, (_, i) => ({
                                  kind: 'keep' as const,
                                  i,
                                })),
                                ...Array.from({ length: numberVisual.secondGroupCount }, (_, i) => ({
                                  kind: 'cross' as const,
                                  i,
                                })),
                              ],
                              numberLayout.singleGroupMaxPerRow
                            ).map((row, rowIdx) => (
                              <div key={`subr-${rowIdx}`} data-row-index={rowIdx} className="flex items-center justify-center gap-2">
                                {row.map((entry) =>
                                  entry.kind === 'keep' ? (
                                    <CountingObjectThumb
                                      key={`sub-keep-${entry.i}`}
                                      item={numberVisual.firstItem}
                                      className={numberLayout.thumbClassName}
                                    />
                                  ) : (
                                    <span
                                      key={`sub-cross-${entry.i}`}
                                      data-crossed="true"
                                      className="relative inline-flex items-center justify-center"
                                    >
                                      <CountingObjectThumb
                                        item={numberVisual.firstItem}
                                        dimmed
                                        className={numberLayout.thumbClassName}
                                      />
                                      <svg
                                        viewBox="0 0 40 40"
                                        className="absolute inset-0 w-full h-full pointer-events-none"
                                        aria-hidden="true"
                                      >
                                        <line
                                          x1="6"
                                          y1="6"
                                          x2="34"
                                          y2="34"
                                          stroke="#D95D39"
                                          strokeWidth="3.8"
                                          strokeLinecap="round"
                                        />
                                        <line
                                          x1="34"
                                          y1="6"
                                          x2="6"
                                          y2="34"
                                          stroke="#D95D39"
                                          strokeWidth="3.8"
                                          strokeLinecap="round"
                                        />
                                      </svg>
                                    </span>
                                  )
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playCountNote(selectedNumber);
                      soundEngine.speakUk([spokenNumberLabel(selectedNumber)]);
                    }}
                    aria-label={`Послухати число ${selectedNumber}`}
                    className="shrink-0 flex items-center gap-2 px-4 py-2.5 sm:px-5 sm:py-3.5 rounded-xl bg-[#2D6A4F] text-white font-extrabold text-sm sm:text-base hover:bg-[#23563F] cursor-pointer"
                  >
                    <Volume2 className="w-5 h-5" />
                    <span>Послухати</span>
                  </button>
                </div>
              </div>

              {/* Scrollable Numbers 1–10 Grid */}
              <div className="flex-1 min-h-0 overflow-y-auto px-3.5 py-3.5 sm:px-6 sm:py-5">
                <div className="max-w-6xl w-full mx-auto grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {NUMBERS.map((num) => {
                    const isActive = num === selectedNumber;
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => handleSelectNumber(num)}
                        aria-label={`Число ${num} — ${NUMBER_WORDS[num]}`}
                        className={`py-4 px-3 rounded-2xl border-2 flex flex-col items-center gap-1 transition-transform active:scale-95 cursor-pointer ${
                          isActive
                            ? 'bg-[#2D6A4F] text-white border-[#1B4332] shadow-md'
                            : 'bg-white text-[#3B281E] border-[#3B281E]/20 hover:bg-[#EBF6FA]'
                        }`}
                      >
                        <span className="font-display text-4xl font-bold tabular-nums">{num}</span>
                        <span className="text-sm font-extrabold">{NUMBER_WORDS[num]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
