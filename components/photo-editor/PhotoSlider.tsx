/**
 * Custom Slider Component for Photo Editor
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts';

interface PhotoSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  icon: string;
  onValueChange: (value: number) => void;
  onSlidingComplete?: (value: number) => void;
  style?: ViewStyle;
}

const PhotoSlider: React.FC<PhotoSliderProps> = ({
  label,
  value,
  min,
  max,
  step,
  icon,
  onValueChange,
  onSlidingComplete,
  style,
}) => {
  const { colors } = useTheme();

  const normalizedValue = ((value - min) / (max - min)) * 100;
  const displayValue = Math.round(value);

  return (
    <View style={[styles.container, style]}>
      <View style={styles.header}>
        <View style={styles.labelContainer}>
          <Ionicons 
            name={icon as any} 
            size={16} 
            color={colors.textSecondary} 
            style={styles.icon}
          />
          <Text style={[styles.label, { color: colors.text }]}>
            {label}
          </Text>
        </View>
        <View style={[styles.valueContainer, { backgroundColor: colors.surfaceVariant }]}>
          <Text style={[styles.value, { color: colors.text }]}>
            {displayValue > 0 ? '+' : ''}{displayValue}
          </Text>
        </View>
      </View>

      <View style={styles.sliderContainer}>
        <Slider
          style={styles.slider}
          minimumValue={min}
          maximumValue={max}
          step={step}
          value={value}
          onValueChange={onValueChange}
          onSlidingComplete={onSlidingComplete}
          minimumTrackTintColor={colors.primary}
          maximumTrackTintColor={colors.border}
        />
        
        {/* Progress indicator */}
        <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
          <View 
            style={[
              styles.progressFill,
              { 
                backgroundColor: colors.primary + '20',
                width: `${Math.abs(normalizedValue - 50)}%`,
                left: `${Math.min(50, normalizedValue)}%`,
              }
            ]} 
          />
          <View 
            style={[
              styles.centerLine,
              { backgroundColor: colors.textSecondary + '40' }
            ]} 
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
    paddingHorizontal: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    marginRight: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
  },
  valueContainer: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    minWidth: 40,
    alignItems: 'center',
  },
  value: {
    fontSize: 12,
    fontWeight: '600',
  },
  sliderContainer: {
    position: 'relative',
    height: 40,
    justifyContent: 'center',
  },
  slider: {
    width: '100%',
    height: 40,
  },
  progressTrack: {
    position: 'absolute',
    height: 2,
    width: '100%',
    borderRadius: 1,
    top: '50%',
    marginTop: -1,
    zIndex: -1,
  },
  progressFill: {
    position: 'absolute',
    height: '100%',
    borderRadius: 1,
  },
  centerLine: {
    position: 'absolute',
    left: '50%',
    width: 1,
    height: 8,
    marginLeft: -0.5,
    top: -3,
  },
});

export default PhotoSlider;