/**
 * CaptureSheet - Source Selection Sheet
 * 4 input pathways: Camera, Gallery, Screenshots, Paste (US-01, US-02)
 * From docs/04-information-architecture.md
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  useColorScheme,
} from 'react-native';
import { colors, typography, spacing, radii } from '../../design-system/tokens';

export interface CaptureSheetProps {
  visible: boolean;
  onClose: () => void;
  onSelectSource: (source: 'camera' | 'gallery' | 'screenshot' | 'paste') => void;
}

export const CaptureSheet: React.FC<CaptureSheetProps> = ({
  visible,
  onClose,
  onSelectSource,
}) => {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? colors.dark : colors.light;

  const sources = [
    { id: 'camera', title: 'Point Camera', subtitle: 'Peel live subject instantly' },
    { id: 'gallery', title: 'Choose Photo', subtitle: 'Pick from your phone gallery' },
    { id: 'screenshot', title: 'Recent Screenshots', subtitle: 'Auto-detect latest capture' },
    { id: 'paste', title: 'Paste from Clipboard', subtitle: 'Copied images or URLs' },
  ] as const;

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
            {sources.map(src => (
              <TouchableOpacity
                key={src.id}
                style={[
                  styles.option,
                  { borderColor: theme.linerDeep, backgroundColor: theme.liner },
                ]}
                activeOpacity={0.7}
                onPress={() => {
                  onClose();
                  onSelectSource(src.id);
                }}
              >
                <View style={styles.optionContent}>
                  <Text style={[styles.optionTitle, { color: theme.press }]}>
                    {src.title}
                  </Text>
                  <Text style={[styles.optionSubtitle, { color: theme.press }]}>
                    {src.subtitle}
                  </Text>
                </View>
                <View style={[styles.arrowContainer, { borderColor: theme.linerDeep }]}>
                  <Text style={{ color: theme.press, fontSize: 16 }}>→</Text>
                </View>
              </TouchableOpacity>
            ))}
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
