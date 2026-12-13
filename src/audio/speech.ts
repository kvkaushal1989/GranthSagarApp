import * as Speech from 'expo-speech';

export const SPEED_OPTIONS = [0.7, 0.85, 1, 1.2] as const;
export type SpeechSpeed = (typeof SPEED_OPTIONS)[number];

export interface VoiceOption {
  identifier: string;
  name: string;
  language: string;
}

export interface SpeakVerseOptions {
  rate: SpeechSpeed;
  voice?: VoiceOption | null;
  onDone: () => void;
  onError: () => void;
  onStopped?: () => void;
}

function getLanguagePriority(language: string): number {
  const lower = language.toLowerCase();
  if (lower.startsWith('sa')) return 0;
  if (lower.startsWith('hi')) return 1;
  if (lower.startsWith('en-in')) return 2;
  return 3;
}

export async function getPreferredVoices(): Promise<{
  voices: VoiceOption[];
  available: boolean;
}> {
  try {
    const rawVoices = await Speech.getAvailableVoicesAsync();
    const mapped: VoiceOption[] = rawVoices
      .map((voice) => ({
        identifier: voice.identifier,
        name: voice.name || voice.identifier,
        language: voice.language || 'unknown',
      }))
      .sort((a, b) => {
        const diff = getLanguagePriority(a.language) - getLanguagePriority(b.language);
        if (diff !== 0) return diff;
        return a.name.localeCompare(b.name);
      });

    return { voices: mapped, available: true };
  } catch {
    return { voices: [], available: false };
  }
}

export async function stopSpeech(): Promise<void> {
  try {
    await Speech.stop();
  } catch {
    // Ignore stop errors if speech engine is unavailable or already idle.
  }
}

export function speakVerse(text: string, options: SpeakVerseOptions): void {
  const normalizedText = text.replace(/\n+/g, ' ').trim();
  if (!normalizedText) {
    options.onDone();
    return;
  }

  const speakWithLanguage = (
    language: string,
    voiceIdentifier: string | undefined,
    allowFallback: boolean
  ): void => {
    try {
      Speech.speak(normalizedText, {
        language,
        rate: options.rate,
        voice: voiceIdentifier,
        onDone: options.onDone,
        onStopped: options.onStopped,
        onError: () => {
          if (allowFallback && language !== 'hi-IN') {
            speakWithLanguage('hi-IN', undefined, false);
            return;
          }
          options.onError();
        },
      });
    } catch {
      if (allowFallback && language !== 'hi-IN') {
        speakWithLanguage('hi-IN', undefined, false);
        return;
      }
      options.onError();
    }
  };

  const selectedVoice = options.voice;
  if (selectedVoice) {
    const lowerLang = selectedVoice.language.toLowerCase();
    const initialLang = lowerLang.startsWith('sa')
      ? selectedVoice.language
      : lowerLang.startsWith('hi')
        ? selectedVoice.language
        : 'sa-IN';
    const voiceId =
      lowerLang.startsWith('sa') || lowerLang.startsWith('hi')
        ? selectedVoice.identifier
        : undefined;
    speakWithLanguage(initialLang, voiceId, initialLang !== 'hi-IN');
    return;
  }

  speakWithLanguage('sa-IN', undefined, true);
}
