import type { NextPage } from 'next';

import { KEYS_TAB } from '@/views/SoundModule/SoundEffects/SoundEffects';

import { SoundEffectsView } from '@/views/SoundModule/SoundEffects';
import { ExploreTabView } from '@/views/SoundModule/SoundEffects/components/ExploreTab';

const SoundEffectsExplorePage: NextPage = () => {
  return <SoundEffectsView childrenTab={<ExploreTabView />} activeKeyTab={KEYS_TAB.KEY_EXPLORE} />;
};

export default SoundEffectsExplorePage;
