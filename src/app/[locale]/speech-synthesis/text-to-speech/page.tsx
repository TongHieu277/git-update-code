import type { NextPage } from 'next';

import { FeatureSpeechSynthesis } from '@/config/enum';

import { SpeechSynthesisView } from '@/views/SoundModule/SpeechSynthesis';

const TextToSpeech: NextPage = () => {
  return <SpeechSynthesisView featureSpeechSynthesis={FeatureSpeechSynthesis.TextToSpeech} />;
};

export default TextToSpeech;
