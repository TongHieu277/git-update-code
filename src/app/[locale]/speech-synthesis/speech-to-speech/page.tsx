import type { NextPage } from 'next';

import { FeatureSpeechSynthesis } from '@/config/enum';

import { SpeechSynthesisView } from '@/views/SoundModule/SpeechSynthesis';

const SpeechToSpeech: NextPage = () => {
  return <SpeechSynthesisView featureSpeechSynthesis={FeatureSpeechSynthesis.SpeechToSpeech} />;
};

export default SpeechToSpeech;
