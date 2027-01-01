import React from 'react';
import { splitIntoBalancedRows } from '../game/engine';

export function TaskChoiceDivider({ maxWidthClass = 'max-w-xl' }: { maxWidthClass?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`w-full ${maxWidthClass} border-t border-[#3B281E]/15`}
    />
  );
}

interface BalancedChoiceGridProps<T> {
  items: readonly T[];
  getKey: (item: T) => React.Key;
  renderItem: (item: T) => React.ReactNode;
  gapClass?: string;
  maxWidthClass?: string;
  /** Stretch items equally inside fixed-width cells (used for big cards in VisitFlow). */
  stretch?: boolean;
  /** Custom cell width class when rendering centered rows with stretch enabled. */
  stretchedCellClass?: string;
}

/**
 * Renders option buttons in balanced rows:
 * - 2 -> 2
 * - 3 -> 3
 * - 4 -> 2+2 on narrow phones, 4 on tablet+
 * - 5 -> 3+2 centered
 * - 6 -> 3+3 centered (never 5+1)
 */
export function BalancedChoiceGrid<T>({
  items,
  getKey,
  renderItem,
  gapClass = 'gap-3 sm:gap-3.5',
  maxWidthClass = 'max-w-xl',
  stretch = false,
  stretchedCellClass = 'w-[5.25rem] sm:w-40 md:w-44',
}: BalancedChoiceGridProps<T>) {
  if (items.length === 4) {
    return (
      <div
        className={`${
          stretch ? `w-full ${maxWidthClass}` : ''
        } grid grid-cols-2 sm:grid-cols-4 ${gapClass} ${
          stretch ? '' : 'justify-items-center'
        }`}
      >
        {items.map((item) => (
          <React.Fragment key={getKey(item)}>{renderItem(item)}</React.Fragment>
        ))}
      </div>
    );
  }

  if (stretch && (items.length === 2 || items.length === 3 || items.length === 6)) {
    const colsClass = items.length === 2 ? 'grid-cols-2' : 'grid-cols-3';
    return (
      <div className={`w-full ${maxWidthClass} grid ${colsClass} ${gapClass}`}>
        {items.map((item) => (
          <React.Fragment key={getKey(item)}>{renderItem(item)}</React.Fragment>
        ))}
      </div>
    );
  }

  const rows = splitIntoBalancedRows(items, 4);
  return (
    <div className={`w-full ${maxWidthClass} flex flex-col items-center ${gapClass}`}>
      {rows.map((row, rowIdx) => (
        <div
          key={rowIdx}
          className={`flex flex-wrap items-center justify-center ${gapClass}`}
        >
          {row.map((item) =>
            stretch ? (
              <div key={getKey(item)} className={stretchedCellClass}>
                {renderItem(item)}
              </div>
            ) : (
              <React.Fragment key={getKey(item)}>{renderItem(item)}</React.Fragment>
            )
          )}
        </div>
      ))}
    </div>
  );
}
