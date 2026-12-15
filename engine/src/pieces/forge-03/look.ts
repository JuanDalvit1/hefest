// forge-03 look: flat 2D graphic cinema. No glow, no faux-3D, no gradients pretending to be light.
// Exposure rule: bone is the brightest value (never pure white), ember is the only accent.
import {loadFont as inter} from '@remotion/google-fonts/InterTight';
import {loadFont as serif} from '@remotion/google-fonts/InstrumentSerif';
import {loadFont as mono} from '@remotion/google-fonts/JetBrainsMono';

export const P = {
  black: '#0B0B0D',
  graphite: '#1C1C20',
  bone: '#E9E2D4', // brightest value in the piece (luma ~0.89)
  ash: '#8A867E',
  ember: '#F2541B', // the single accent; also the "bridge" colour
} as const;

export const DISPLAY = inter('normal', {weights: ['900'], subsets: ['latin']}).fontFamily;
export const SERIF = serif('italic', {weights: ['400'], subsets: ['latin']}).fontFamily;
export const MONO = mono('normal', {weights: ['500'], subsets: ['latin']}).fontFamily;
