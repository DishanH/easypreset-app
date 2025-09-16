/**
 * Photo Editor Types and Interfaces
 */

export interface PhotoAdjustments {
  brightness: number;     // -100 to 100
  contrast: number;       // -100 to 100
  saturation: number;     // -100 to 100
  hue: number;           // -180 to 180
  temperature: number;    // -100 to 100
}

export interface FilterPreset {
  id: string;
  name: string;
  icon: string;
  adjustments: PhotoAdjustments;
  description?: string;
}

export interface PhotoState {
  originalUri: string | null;
  editedUri: string | null;
  adjustments: PhotoAdjustments;
  activePreset: string | null;
  isProcessing: boolean;
}

export interface SliderConfig {
  key: keyof PhotoAdjustments;
  label: string;
  min: number;
  max: number;
  step: number;
  icon: string;
}

export const DEFAULT_ADJUSTMENTS: PhotoAdjustments = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
  hue: 0,
  temperature: 0,
};

export const SLIDER_CONFIGS: SliderConfig[] = [
  {
    key: 'brightness',
    label: 'Brightness',
    min: -100,
    max: 100,
    step: 1,
    icon: 'sunny-outline',
  },
  {
    key: 'contrast',
    label: 'Contrast',
    min: -100,
    max: 100,
    step: 1,
    icon: 'contrast-outline',
  },
  {
    key: 'saturation',
    label: 'Saturation',
    min: -100,
    max: 100,
    step: 1,
    icon: 'water-outline',
  },
  {
    key: 'hue',
    label: 'Hue',
    min: -180,
    max: 180,
    step: 1,
    icon: 'color-palette-outline',
  },
  {
    key: 'temperature',
    label: 'Temperature',
    min: -100,
    max: 100,
    step: 1,
    icon: 'thermometer-outline',
  },
];