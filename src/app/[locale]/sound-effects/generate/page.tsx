import type { NextPage } from 'next';

import { KEYS_TAB } from '@/views/SoundModule/SoundEffects/SoundEffects';

import { SoundEffectsView } from '@/views/SoundModule/SoundEffects';
import { GenerateTabView } from '@/views/SoundModule/SoundEffects/components/GenerateTab';

const SoundEffectsGeneratePage: NextPage = () => {
  return <SoundEffectsView childrenTab={<GenerateTabView />} activeKeyTab={KEYS_TAB.KEY_GENERATE} />;
};

export default SoundEffectsGeneratePage;
