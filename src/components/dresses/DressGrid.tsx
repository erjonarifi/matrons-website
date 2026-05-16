import DressCard from './DressCard';
import type { Dress } from '@/types';

interface DressGridProps {
  dresses: Dress[];
  savedIds?: Set<string>;
  isLoggedIn?: boolean;
}

export default function DressGrid({ dresses, savedIds = new Set(), isLoggedIn = false }: DressGridProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
      {dresses.map((dress) => (
        <DressCard
          key={dress.id}
          dress={dress}
          isSaved={savedIds.has(dress.id)}
          isLoggedIn={isLoggedIn}
        />
      ))}
    </div>
  );
}
