import type { NextPage } from 'next';

import { KEYS_TAB } from '@/views/SoundModule/SoundEffects/SoundEffects';

import { SoundEffectsView } from '@/views/SoundModule/SoundEffects';
import { HistoryTabView } from '@/views/SoundModule/SoundEffects/components/HistoryTab';

const SoundEffectsHistoryPage: NextPage = () => {
  return <SoundEffectsView childrenTab={<HistoryTabView />} activeKeyTab={KEYS_TAB.KEY_HISTORY} />;
};

export default SoundEffectsHistoryPage;
