/**
 * Photo Editor Screen
 */

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActionSheetIOS,
  Platform,
  Dimensions,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import Toast from 'react-native-toast-message';

import { useTheme } from '../contexts';
import { PhotoAdjustments, PhotoState, DEFAULT_ADJUSTMENTS, SLIDER_CONFIGS } from '../types/photo-editor';
import { FILTER_PRESETS } from '../config/photo-presets';
import FilterPresetButtons from '../components/photo-editor/FilterPresetButtons';
import PhotoSlider from '../components/photo-editor/PhotoSlider';
import {
  pickImageFromLibrary,
  takePhoto,
  processImage,
  saveImageToLibrary,
  adjustmentsToCSSFilters,
} from '../utils/photo-manipulation';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const IMAGE_CONTAINER_HEIGHT = SCREEN_HEIGHT * 0.4;

const PhotoEditorScreen = () => {
  const { colors } = useTheme();

  const [photoState, setPhotoState] = useState<PhotoState>({
    originalUri: null,
    editedUri: null,
    adjustments: { ...DEFAULT_ADJUSTMENTS },
    activePreset: 'original',
    isProcessing: false,
  });

  const [showSliders, setShowSliders] = useState(false);

  /**
   * Handle image selection options
   */
  const handleSelectImage = useCallback(() => {
    const options = ['Photo Library', 'Camera', 'Cancel'];
    const cancelButtonIndex = 2;

    const selectFromLibrary = async () => {
      setPhotoState((prev: PhotoState) => ({ ...prev, isProcessing: true }));
      
      const result = await pickImageFromLibrary();
      
      if (result.success && result.uri) {
        setPhotoState((prev: PhotoState) => ({
          ...prev,
          originalUri: result.uri!,
          adjustments: { ...DEFAULT_ADJUSTMENTS },
          activePreset: 'original',
          isProcessing: false,
        }));
      } else {
        setPhotoState((prev: PhotoState) => ({ ...prev, isProcessing: false }));
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: result.error || 'Failed to select image',
        });
      }
    };

    const takePhotoWithCamera = async () => {
      setPhotoState((prev: PhotoState) => ({ ...prev, isProcessing: true }));
      
      const result = await takePhoto();
      
      if (result.success && result.uri) {
        setPhotoState((prev: PhotoState) => ({
          ...prev,
          originalUri: result.uri!,
          adjustments: { ...DEFAULT_ADJUSTMENTS },
          activePreset: 'original',
          isProcessing: false,
        }));
      } else {
        setPhotoState((prev: PhotoState) => ({ ...prev, isProcessing: false }));
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: result.error || 'Failed to take photo',
        });
      }
    };

    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options,
          cancelButtonIndex,
          title: 'Select Photo',
        },
        (buttonIndex) => {
          if (buttonIndex === 0) {
            selectFromLibrary();
          } else if (buttonIndex === 1) {
            takePhotoWithCamera();
          }
        }
      );
    } else {
      // For Android, show Alert
      Alert.alert(
        'Select Photo',
        'Choose an option',
        [
          { text: 'Photo Library', onPress: selectFromLibrary },
          { text: 'Camera', onPress: takePhotoWithCamera },
          { text: 'Cancel', style: 'cancel' },
        ]
      );
    }
  }, []);

  /**
   * Apply preset filter
   */
  const applyPreset = useCallback(async (preset: typeof FILTER_PRESETS[0]) => {
    if (!photoState.originalUri) return;

    setPhotoState((prev: PhotoState) => ({
      ...prev,
      activePreset: preset.id,
      adjustments: { ...preset.adjustments },
    }));
  }, [photoState.originalUri]);

  /**
   * Handle slider adjustment
   */
  const handleSliderChange = useCallback(async (key: keyof PhotoAdjustments, value: number) => {
    if (!photoState.originalUri) return;

    const newAdjustments = {
      ...photoState.adjustments,
      [key]: value,
    };

    setPhotoState(prev => ({
      ...prev,
      adjustments: newAdjustments,
      activePreset: null, // Clear active preset when manually adjusting
    }));
  }, [photoState.originalUri, photoState.adjustments]);

  /**
   * Reset all adjustments
   */
  const resetAdjustments = useCallback(() => {
    if (!photoState.originalUri) return;

    setPhotoState(prev => ({
      ...prev,
      adjustments: { ...DEFAULT_ADJUSTMENTS },
      activePreset: 'original',
    }));
  }, [photoState.originalUri]);

  /**
   * Save edited image
   */
  const saveImage = useCallback(async () => {
    if (!photoState.originalUri) return;

    setPhotoState(prev => ({ ...prev, isProcessing: true }));

    try {
      // Process the image with current adjustments for saving
      const result = await processImage(photoState.originalUri, photoState.adjustments);
      
      if (result.success && result.uri) {
        const saveResult = await saveImageToLibrary(result.uri);
        
        if (saveResult.success) {
          Toast.show({
            type: 'success',
            text1: 'Success',
            text2: 'Image saved to your photo library',
          });
        } else {
          Toast.show({
            type: 'error',
            text1: 'Error',
            text2: saveResult.error || 'Failed to save image',
          });
        }
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: result.error || 'Failed to process image',
        });
      }
    } finally {
      setPhotoState(prev => ({ ...prev, isProcessing: false }));
    }
  }, [photoState.originalUri, photoState.adjustments]);

  /**
   * Check if adjustments have been made
   */
  const hasAdjustments = useMemo(() => {
    return Object.values(photoState.adjustments).some(value => value !== 0);
  }, [photoState.adjustments]);

  /**
   * Get computed style for image with filters (real-time preview)
   */
  const imageStyle = useMemo(() => {
    const baseStyle = styles.image;
    
    // For web platform, apply CSS filters for real-time preview
    if (Platform.OS === 'web') {
      const filterString = adjustmentsToCSSFilters(photoState.adjustments);
      if (filterString) {
        return {
          ...baseStyle,
          // @ts-ignore: CSS filter property is not typed but works on web
          filter: filterString,
        };
      }
    }
    
    return baseStyle;
  }, [photoState.adjustments]);

  /**
   * Apply adjustments in real-time for preview (mobile platforms)
   */
  const applyAdjustmentsForPreview = useCallback(async () => {
    if (!photoState.originalUri || Platform.OS === 'web') return;

    const hasAdjustments = Object.values(photoState.adjustments).some(value => value !== 0);
    if (!hasAdjustments) {
      setPhotoState(prev => ({ ...prev, editedUri: null }));
      return;
    }

    setPhotoState(prev => ({ ...prev, isProcessing: true }));

    try {
      const result = await processImage(photoState.originalUri, photoState.adjustments);
      if (result.success && result.uri) {
        setPhotoState(prev => ({ 
          ...prev, 
          editedUri: result.uri || null,
          isProcessing: false 
        }));
      }
    } catch {
      setPhotoState(prev => ({ ...prev, isProcessing: false }));
    }
  }, [photoState.originalUri, photoState.adjustments]);

  /**
   * Debounce preview updates to avoid too many processing calls
   */
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      applyAdjustmentsForPreview();
    }, 500); // Wait 500ms after last adjustment change

    return () => clearTimeout(timeoutId);
  }, [applyAdjustmentsForPreview]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} />
      
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
          <Ionicons name="arrow-back" size={24} color={colors.background} />
        </TouchableOpacity>
        
        <Text style={[styles.headerTitle, { color: colors.background }]}>
          Photo Editor
        </Text>
        
        {photoState.originalUri && (
          <TouchableOpacity onPress={saveImage} style={styles.headerButton}>
            <Ionicons name="download-outline" size={24} color={colors.background} />
          </TouchableOpacity>
        )}
      </View>

      {/* Image Preview */}
      <View style={[styles.imageContainer, { backgroundColor: colors.surfaceVariant }]}>
        {photoState.originalUri ? (
          <Image
            source={{ uri: photoState.editedUri || photoState.originalUri }}
            style={imageStyle}
            contentFit="contain"
          />
        ) : (
          <TouchableOpacity
            style={[styles.imagePlaceholder, { borderColor: colors.border }]}
            onPress={handleSelectImage}
          >
            <Ionicons
              name="camera-outline"
              size={64}
              color={colors.textSecondary}
            />
            <Text style={[styles.placeholderText, { color: colors.textSecondary }]}>
              Tap to select a photo
            </Text>
          </TouchableOpacity>
        )}

        {/* Processing overlay */}
        {photoState.isProcessing && (
          <View style={styles.processingOverlay}>
            <View style={[styles.processingIndicator, { backgroundColor: colors.background }]}>
              <Text style={[styles.processingText, { color: colors.text }]}>
                Processing...
              </Text>
            </View>
          </View>
        )}
      </View>

      {/* Controls */}
      {photoState.originalUri && (
        <ScrollView style={styles.controls} showsVerticalScrollIndicator={false}>
          {/* Filter Presets */}
          <FilterPresetButtons
            presets={FILTER_PRESETS}
            activePresetId={photoState.activePreset}
            onPresetSelect={applyPreset}
          />

          {/* Adjustment Controls */}
          <View style={styles.adjustmentControls}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Adjustments
              </Text>
              
              <View style={styles.headerButtons}>
                <TouchableOpacity
                  onPress={() => setShowSliders(!showSliders)}
                  style={[styles.controlButton, { backgroundColor: colors.surfaceVariant }]}
                >
                  <Ionicons
                    name={showSliders ? "chevron-up" : "chevron-down"}
                    size={20}
                    color={colors.text}
                  />
                </TouchableOpacity>
                
                {hasAdjustments && (
                  <TouchableOpacity
                    onPress={resetAdjustments}
                    style={[styles.controlButton, { backgroundColor: colors.surfaceVariant }]}
                  >
                    <Ionicons name="refresh" size={20} color={colors.text} />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Sliders */}
            {showSliders && (
              <View style={styles.slidersContainer}>
                {SLIDER_CONFIGS.map((config) => (
                  <PhotoSlider
                    key={config.key}
                    label={config.label}
                    value={photoState.adjustments[config.key]}
                    min={config.min}
                    max={config.max}
                    step={config.step}
                    icon={config.icon}
                    onValueChange={(value) => handleSliderChange(config.key, value)}
                  />
                ))}
              </View>
            )}
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              onPress={handleSelectImage}
              style={[styles.actionButton, { backgroundColor: colors.surfaceVariant }]}
            >
              <Ionicons name="image-outline" size={24} color={colors.text} />
              <Text style={[styles.actionButtonText, { color: colors.text }]}>
                Select New
              </Text>
            </TouchableOpacity>

            {photoState.originalUri && (
              <TouchableOpacity
                onPress={saveImage}
                style={[styles.actionButton, styles.primaryButton, { backgroundColor: colors.primary }]}
              >
                <Ionicons name="save-outline" size={24} color={colors.background} />
                <Text style={[styles.actionButtonText, { color: colors.background }]}>
                  Save Image
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  imageContainer: {
    height: IMAGE_CONTAINER_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  image: {
    width: SCREEN_WIDTH - 40,
    height: IMAGE_CONTAINER_HEIGHT - 40,
    borderRadius: 12,
  },
  imagePlaceholder: {
    width: SCREEN_WIDTH - 40,
    height: IMAGE_CONTAINER_HEIGHT - 40,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '500',
  },
  processingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  processingIndicator: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
  },
  processingText: {
    fontSize: 16,
    fontWeight: '500',
  },
  controls: {
    flex: 1,
    paddingTop: 16,
  },
  adjustmentControls: {
    marginHorizontal: 20,
    marginVertical: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  controlButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  slidersContainer: {
    gap: 8,
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 24,
    gap: 16,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  primaryButton: {
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default PhotoEditorScreen;