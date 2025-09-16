import React, { useState, useCallback, useMemo } from 'react';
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
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';

import { useTheme, useHeader } from '../../contexts';
import { PhotoAdjustments, PhotoState, DEFAULT_ADJUSTMENTS, SLIDER_CONFIGS } from '../../types/photo-editor';
import { FILTER_PRESETS } from '../../config/photo-presets';
import FilterPresetButtons from '../../components/photo-editor/FilterPresetButtons';
import PhotoSlider from '../../components/photo-editor/PhotoSlider';
import {
  pickImageFromLibrary,
  takePhoto,
  processImage,
  saveImageToLibrary,
} from '../../utils/photo-manipulation';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function DashboardTabScreen() {
  const { colors } = useTheme();
  const { headerHeight, handleScroll } = useHeader();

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
    const options = ['Photo Library', 'Camera', 'Use Sample Photo', 'Cancel'];
    const cancelButtonIndex = 3;

    const selectFromLibrary = async () => {
      setPhotoState((prev: PhotoState) => ({ ...prev, isProcessing: true }));
      
      const result = await pickImageFromLibrary();
      
      if (result.success && result.uri) {
        setPhotoState((prev: PhotoState) => ({
          ...prev,
          originalUri: result.uri!,
          editedUri: result.uri!,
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
          editedUri: result.uri!,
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

    const loadSamplePhoto = () => {
      setPhotoState((prev: PhotoState) => ({ ...prev, isProcessing: true }));
      
      // Use the react logo as a sample photo
      const sampleUri = null;
      
      setPhotoState((prev: PhotoState) => ({
        ...prev,
        originalUri: sampleUri,
        editedUri: sampleUri,
        adjustments: { ...DEFAULT_ADJUSTMENTS },
        activePreset: 'original',
        isProcessing: false,
      }));

      Toast.show({
        type: 'success',
        text1: 'Sample Photo Loaded',
        text2: 'You can now test the photo editing features',
      });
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
          } else if (buttonIndex === 2) {
            loadSamplePhoto();
          }
        }
      );
    } else {
      // For Android and Web, show Alert
      Alert.alert(
        'Select Photo',
        'Choose an option',
        [
          { text: 'Photo Library', onPress: selectFromLibrary },
          { text: 'Camera', onPress: takePhotoWithCamera },
          { text: 'Use Sample Photo', onPress: loadSamplePhoto },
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
      isProcessing: true,
      activePreset: preset.id,
      adjustments: { ...preset.adjustments },
    }));

    // Process the image with the preset adjustments
    const result = await processImage(photoState.originalUri, preset.adjustments);
    
    if (result.success && result.uri) {
      setPhotoState((prev: PhotoState) => ({
        ...prev,
        editedUri: result.uri!,
        isProcessing: false,
      }));
    } else {
      setPhotoState((prev: PhotoState) => ({ ...prev, isProcessing: false }));
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: result.error || 'Failed to apply preset',
      });
    }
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

    // Debounce the image processing for performance
    // In a real app, you'd want to implement proper debouncing
    const result = await processImage(photoState.originalUri, newAdjustments);
    
    if (result.success && result.uri) {
      setPhotoState(prev => ({
        ...prev,
        editedUri: result.uri!,
      }));
    }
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
      editedUri: prev.originalUri,
    }));
  }, [photoState.originalUri]);

  /**
   * Save edited image
   */
  const saveImage = useCallback(async () => {
    if (!photoState.editedUri) return;

    setPhotoState(prev => ({ ...prev, isProcessing: true }));

    const result = await saveImageToLibrary(photoState.editedUri);

    setPhotoState(prev => ({ ...prev, isProcessing: false }));

    if (result.success) {
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Image saved to your photo library',
      });
    } else {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: result.error || 'Failed to save image',
      });
    }
  }, [photoState.editedUri]);

  /**
   * Check if adjustments have been made
   */
  const hasAdjustments = useMemo(() => {
    return Object.values(photoState.adjustments).some(value => value !== 0);
  }, [photoState.adjustments]);

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: headerHeight + 20 }]}
      onScroll={handleScroll}
      scrollEventThrottle={16}
      showsVerticalScrollIndicator={false}
    >
      {/* Photo Editor Header */}
      <View style={[styles.headerCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>Photo Editor</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Select or capture a photo to start editing
        </Text>
      </View>

      {/* Image Preview */}
      <View style={[styles.imageContainer, { backgroundColor: colors.surfaceVariant }]}>
        {photoState.editedUri ? (
          <Image
            source={{ uri: photoState.editedUri }}
            style={styles.image}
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
              Choose a photo to get started with editing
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

      {/* Photo Selection Buttons */}
      {!photoState.originalUri && (
        <View style={styles.photoSelectionButtons}>
          <TouchableOpacity
            style={[styles.selectionButton, { backgroundColor: colors.primary }]}
            onPress={async () => {
              setPhotoState((prev: PhotoState) => ({ ...prev, isProcessing: true }));
              const result = await pickImageFromLibrary();
              if (result.success && result.uri) {
                setPhotoState((prev: PhotoState) => ({
                  ...prev,
                  originalUri: result.uri!,
                  editedUri: result.uri!,
                  adjustments: { ...DEFAULT_ADJUSTMENTS },
                  activePreset: 'original',
                  isProcessing: false,
                }));
              } else {
                setPhotoState((prev: PhotoState) => ({ ...prev, isProcessing: false }));
                if (result.error) {
                  Toast.show({ type: 'error', text1: 'Error', text2: result.error });
                }
              }
            }}
            activeOpacity={0.8}
          >
            <FontAwesome5 name="folder-open" size={18} color="white" />
            <Text style={styles.selectionButtonText}>Choose Photo</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.selectionButton, { backgroundColor: colors.secondary }]}
            onPress={async () => {
              setPhotoState((prev: PhotoState) => ({ ...prev, isProcessing: true }));
              const result = await takePhoto();
              if (result.success && result.uri) {
                setPhotoState((prev: PhotoState) => ({
                  ...prev,
                  originalUri: result.uri!,
                  editedUri: result.uri!,
                  adjustments: { ...DEFAULT_ADJUSTMENTS },
                  activePreset: 'original',
                  isProcessing: false,
                }));
              } else {
                setPhotoState((prev: PhotoState) => ({ ...prev, isProcessing: false }));
                if (result.error) {
                  Toast.show({ type: 'error', text1: 'Error', text2: result.error });
                }
              }
            }}
            activeOpacity={0.8}
          >
            <FontAwesome5 name="camera" size={18} color="white" />
            <Text style={styles.selectionButtonText}>Take Photo</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.selectionButton, { backgroundColor: colors.accent }]}
            onPress={() => {
              setPhotoState((prev: PhotoState) => ({ ...prev, isProcessing: true }));
              const sampleUri = null;
              setPhotoState((prev: PhotoState) => ({
                ...prev,
                originalUri: sampleUri,
                editedUri: sampleUri,
                adjustments: { ...DEFAULT_ADJUSTMENTS },
                activePreset: 'original',
                isProcessing: false,
              }));
              Toast.show({
                type: 'success',
                text1: 'Sample Photo Loaded',
                text2: 'You can now test the photo editing features',
              });
            }}
            activeOpacity={0.8}
          >
            <FontAwesome5 name="image" size={18} color="white" />
            <Text style={styles.selectionButtonText}>Use Sample</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Change Photo Button (when photo is loaded) */}
      {photoState.originalUri && (
        <View style={styles.changePhotoSection}>
          <TouchableOpacity
            style={[styles.changePhotoButton, { backgroundColor: colors.surfaceVariant, borderColor: colors.border }]}
            onPress={handleSelectImage}
            activeOpacity={0.8}
          >
            <FontAwesome5 name="exchange-alt" size={16} color={colors.text} />
            <Text style={[styles.changePhotoText, { color: colors.text }]}>Change Photo</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Controls */}
      {photoState.originalUri && (
        <View style={styles.controls}>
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

            {photoState.editedUri && (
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
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  headerCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    marginBottom: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
  imageContainer: {
    height: SCREEN_HEIGHT * 0.4,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginBottom: 24,
    borderRadius: 16,
  },
  image: {
    width: SCREEN_WIDTH - 40,
    height: SCREEN_HEIGHT * 0.4 - 40,
    borderRadius: 12,
  },
  imagePlaceholder: {
    width: SCREEN_WIDTH - 40,
    height: SCREEN_HEIGHT * 0.4 - 40,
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
  photoSelectionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  selectionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 6,
    minHeight: 44,
  },
  selectionButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  changePhotoSection: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    alignItems: 'center',
  },
  changePhotoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  changePhotoText: {
    fontSize: 12,
    fontWeight: '500',
  },
}); 