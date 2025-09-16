/**
 * Filter Preset Buttons Component
 */

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../../contexts';
import { FilterPreset } from '../../types/photo-editor';

interface FilterPresetButtonsProps {
  presets: FilterPreset[];
  activePresetId: string | null;
  onPresetSelect: (preset: FilterPreset) => void;
  style?: ViewStyle;
}

interface PresetButtonProps {
  preset: FilterPreset;
  isActive: boolean;
  onPress: () => void;
  colors: any;
}

const PresetButton: React.FC<PresetButtonProps> = ({ preset, isActive, onPress, colors }) => {
  return (
    <TouchableOpacity
      style={[
        styles.presetButton,
        {
          backgroundColor: isActive ? colors.primary : colors.surfaceVariant,
          borderColor: isActive ? colors.primary : colors.border,
          transform: [{ scale: isActive ? 1.05 : 1 }],
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={styles.presetIcon}>{preset.icon}</Text>
      <Text
        style={[
          styles.presetName,
          {
            color: isActive ? colors.background : colors.text,
            fontWeight: isActive ? '600' : '500',
          },
        ]}
      >
        {preset.name}
      </Text>
    </TouchableOpacity>
  );
};

const FilterPresetButtons: React.FC<FilterPresetButtonsProps> = ({
  presets,
  activePresetId,
  onPresetSelect,
  style,
}) => {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, style]}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        Presets
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        style={styles.scrollView}
      >
        {presets.map((preset) => (
          <PresetButton
            key={preset.id}
            preset={preset}
            isActive={activePresetId === preset.id}
            onPress={() => onPresetSelect(preset)}
            colors={colors}
          />
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  scrollView: {
    paddingLeft: 20,
  },
  scrollContent: {
    paddingRight: 20,
    gap: 12,
  },
  presetButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 2,
    minWidth: 80,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
  },
  presetIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  presetName: {
    fontSize: 12,
    textAlign: 'center',
  },
});

export default FilterPresetButtons;