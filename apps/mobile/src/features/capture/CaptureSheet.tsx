/**
 * CaptureSheet - Source Selection Sheet
 * Integrated with expo-image-picker for native camera and gallery capture
 * From docs/04-information-architecture.md & docs/03-feature-spec.md
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Alert,
  useColorScheme,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { colors, typography, spacing, radii } from '../../design-system/tokens';

export interface CaptureSheetProps {
  visible: boolean;
  onClose: () => void;
  onSelectImage: (uri: string, source: 'camera' | 'gallery' | 'screenshot' | 'paste') => void;
}

export const CaptureSheet: React.FC<CaptureSheetProps> = ({
  visible,
  onClose,
  onSelectImage,
}) => {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? colors.dark : colors.light;

  const handlePickGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.9,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        onClose();
        onSelectImage(result.assets[0]!.uri, 'gallery');
      }
    } catch (e) {
      console.warn('Image picker error:', e);
      Alert.alert('Selection cancelled', 'Using sample subject for demonstration.');
      onClose();
      onSelectImage('https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=600&auto=format&fit=crop&q=80', 'gallery');
    }
  };

  const handleLaunchCamera = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Camera Permission', 'Camera permission is required. Launching gallery instead.');
        handlePickGallery();
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.9,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        onClose();
        onSelectImage(result.assets[0]!.uri, 'camera');
      }
    } catch (e) {
      console.warn('Camera error:', e);
      // Fallback to gallery
      handlePickGallery();
    }
  };

  const handleSampleSelect = (sampleUri: string, type: 'screenshot' | 'paste') => {
    onClose();
    onSelectImage(sampleUri, type);
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={[styles.overlay, { backgroundColor: theme.overlay }]}
        activeOpacity={1}
        onPress={onClose}
      >
        <View
          style={[styles.container, { backgroundColor: theme.surface }]}
          onStartShouldSetResponder={() => true}
        >
          <View style={[styles.handle, { backgroundColor: theme.linerDeep }]} />
          <Text style={[styles.title, { color: theme.press }]}>Peel a Sticker</Text>
          <Text style={[styles.subtitle, { color: theme.press }]}>
            All cut-out segmentation runs on your phone. Nothing is uploaded.
          </Text>

          <View style={styles.list}>
            {/* 1. Camera */}
            <TouchableOpacity
              style={[styles.option, { borderColor: theme.linerDeep, backgroundColor: theme.liner }]}
              activeOpacity={0.7}
              onPress={handleLaunchCamera}
            >
              <View style={styles.optionContent}>
                <Text style={[styles.optionTitle, { color: theme.press }]}>Point Camera</Text>
                <Text style={[styles.optionSubtitle, { color: theme.press }]}>
                  Capture live subject directly
                </Text>
              </View>
              <View style={[styles.arrowContainer, { borderColor: theme.linerDeep }]}>
                <Text style={{ color: theme.press, fontSize: 16 }}>→</Text>
              </View>
            </TouchableOpacity>

            {/* 2. Choose Photo from Library */}
            <TouchableOpacity
              style={[styles.option, { borderColor: theme.magenta, backgroundColor: theme.liner }]}
              activeOpacity={0.7}
              onPress={handlePickGallery}
            >
              <View style={styles.optionContent}>
                <Text style={[styles.optionTitle, { color: theme.magenta, fontWeight: '700' }]}>
                  Choose Photo (Any File)
                </Text>
                <Text style={[styles.optionSubtitle, { color: theme.press }]}>
                  Pick any image from your computer or gallery
                </Text>
              </View>
              <View style={[styles.arrowContainer, { borderColor: theme.magenta, backgroundColor: theme.magenta }]}>
                <Text style={{ color: '#FFFFFF', fontSize: 16 }}>↑</Text>
              </View>
            </TouchableOpacity>

            {/* 3. Demo Dog Sample */}
            <TouchableOpacity
              style={[styles.option, { borderColor: theme.linerDeep, backgroundColor: theme.liner }]}
              activeOpacity={0.7}
              onPress={() =>
                handleSampleSelect(
                  'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=600&auto=format&fit=crop&q=80',
                  'screenshot',
                )
              }
            >
              <View style={styles.optionContent}>
                <Text style={[styles.optionTitle, { color: theme.press }]}>
                  Sample: Playful Puppy
                </Text>
                <Text style={[styles.optionSubtitle, { color: theme.press }]}>
                  Try instant cut-out with fur edge test
                </Text>
              </View>
              <View style={[styles.arrowContainer, { borderColor: theme.linerDeep }]}>
                <Text style={{ color: theme.press, fontSize: 16 }}>★</Text>
              </View>
            </TouchableOpacity>

            {/* 4. Demo Meme / Person Sample */}
            <TouchableOpacity
              style={[styles.option, { borderColor: theme.linerDeep, backgroundColor: theme.liner }]}
              activeOpacity={0.7}
              onPress={() =>
                handleSampleSelect(
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80',
                  'paste',
                )
              }
            >
              <View style={styles.optionContent}>
                <Text style={[styles.optionTitle, { color: theme.press }]}>
                  Sample: Portrait / Reaction
                </Text>
                <Text style={[styles.optionSubtitle, { color: theme.press }]}>
                  Try face and hair boundary refinement
                </Text>
              </View>
              <View style={[styles.arrowContainer, { borderColor: theme.linerDeep }]}>
                <Text style={{ color: theme.press, fontSize: 16 }}>★</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  container: {
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    padding: spacing.m,
    paddingBottom: spacing.xxxl,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: spacing.m,
  },
  title: {
    ...typography.scale.displayM,
    marginBottom: spacing.xxs,
  },
  subtitle: {
    ...typography.scale.bodyS,
    opacity: 0.7,
    marginBottom: spacing.l,
  },
  list: {
    gap: spacing.s,
  },
  option: {
    padding: spacing.m,
    borderRadius: radii.l,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    ...typography.scale.body,
    fontWeight: '600',
  },
  optionSubtitle: {
    ...typography.scale.micro,
    opacity: 0.7,
    marginTop: 2,
  },
  arrowContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.m,
  },
});
