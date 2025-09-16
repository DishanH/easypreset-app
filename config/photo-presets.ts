/**
 * Photo Editor Filter Presets
 */

import { FilterPreset, DEFAULT_ADJUSTMENTS } from '../types/photo-editor';

export const FILTER_PRESETS: FilterPreset[] = [
  {
    id: 'original',
    name: 'Original',
    icon: '📸',
    adjustments: { ...DEFAULT_ADJUSTMENTS },
    description: 'No adjustments applied',
  },
  {
    id: 'vivid',
    name: 'Vivid',
    icon: '🌈',
    adjustments: {
      brightness: 15,
      contrast: 25,
      saturation: 40,
      hue: 0,
      temperature: 5,
    },
    description: 'Bright and vibrant colors',
  },
  {
    id: 'warm',
    name: 'Warm',
    icon: '🔥',
    adjustments: {
      brightness: 10,
      contrast: 15,
      saturation: 20,
      hue: 10,
      temperature: 35,
    },
    description: 'Cozy warm tones',
  },
  {
    id: 'cool',
    name: 'Cool',
    icon: '❄️',
    adjustments: {
      brightness: 5,
      contrast: 20,
      saturation: 15,
      hue: -10,
      temperature: -30,
    },
    description: 'Cool blue tones',
  },
  {
    id: 'vintage',
    name: 'Vintage',
    icon: '📷',
    adjustments: {
      brightness: -5,
      contrast: -10,
      saturation: -20,
      hue: 15,
      temperature: 20,
    },
    description: 'Retro film look',
  },
  {
    id: 'blackwhite',
    name: 'B&W',
    icon: '⚫',
    adjustments: {
      brightness: 0,
      contrast: 30,
      saturation: -100,
      hue: 0,
      temperature: 0,
    },
    description: 'Classic black and white',
  },
];

export const getPresetById = (id: string): FilterPreset | undefined => {
  return FILTER_PRESETS.find(preset => preset.id === id);
};

export const isOriginalPreset = (presetId: string): boolean => {
  return presetId === 'original';
};