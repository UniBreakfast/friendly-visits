import React from 'react';

type UnlockMemoryFn = (memoryId: string) => void;

const MemoryTrackerContext = React.createContext<UnlockMemoryFn | null>(null);

export function MemoryTrackerProvider({
  onUnlockMemory,
  children,
}: {
  onUnlockMemory: UnlockMemoryFn;
  children: React.ReactNode;
}) {
  return (
    <MemoryTrackerContext.Provider value={onUnlockMemory}>
      {children}
    </MemoryTrackerContext.Provider>
  );
}

export function useRecordMemoryShown(memoryId: string | null | undefined): void {
  const onUnlockMemory = React.useContext(MemoryTrackerContext);
  React.useEffect(() => {
    if (memoryId && onUnlockMemory) {
      onUnlockMemory(memoryId);
    }
  }, [memoryId, onUnlockMemory]);
}
