import React from 'react';
import { getStoryIllustration } from '../game/storyIllustrations';
import { getStoryDisplayMemoryId } from '../game/puzzles';
import { useLongPressZoom } from './ImageZoomModal';
import { useRecordMemoryShown } from './MemoryTrackerContext';

export function StoryIllustrationFrame({ storyId }: { storyId: string }) {
  const spec = getStoryIllustration(storyId);
  const [imgFailed, setImgFailed] = React.useState(false);

  React.useEffect(() => {
    setImgFailed(false);
  }, [storyId]);

  useRecordMemoryShown(spec && !imgFailed ? getStoryDisplayMemoryId(storyId) : null);

  const zoomProps = useLongPressZoom({
    title: spec?.caption ?? 'Ілюстрація до історії',
    imageUrl: spec && !imgFailed ? spec.imageUrl : undefined,
    alt: spec?.alt ?? '',
    softBgHex: '#FFF9EE',
    isLarge: true,
  });

  if (!spec || imgFailed) return null;

  return (
    <figure
      data-testid="story-illustration"
      data-illustration-kind="image"
      className="my-2 sm:my-3 mx-auto w-full max-w-md sm:max-w-lg rounded-3xl bg-[#FFFDF8] border-2 border-[#3B281E]/15 p-3 sm:p-4 shadow-sm flex flex-col items-center gap-2.5"
    >
      <div
        {...zoomProps}
        data-zoomable="true"
        className="rounded-2xl overflow-hidden bg-[#FCF4E3] inline-flex items-center justify-center touch-callout-none select-none cursor-pointer"
      >
        <img
          src={spec.imageUrl}
          alt={spec.alt}
          draggable={false}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-auto max-w-full max-h-60 sm:max-h-72 object-contain mix-blend-multiply select-none pointer-events-none"
        />
      </div>
      <figcaption className="text-sm sm:text-base font-bold text-[#5D473A] text-center leading-snug px-2">
        {spec.caption}
      </figcaption>
    </figure>
  );
}
