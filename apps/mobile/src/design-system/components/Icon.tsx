/**
 * Icon - Razor-sharp native Ionicons across iOS, Android, and Web via @expo/vector-icons.
 * Zero Unicode fallback symbols.
 */
import React from 'react';
import { Ionicons } from '@expo/vector-icons';

export type IconName =
  | 'grid'
  | 'wall'
  | 'plus'
  | 'camera'
  | 'image'
  | 'clipboard'
  | 'sparkles'
  | 'search'
  | 'heart'
  | 'heart-filled'
  | 'bookmark'
  | 'bookmark-filled'
  | 'message'
  | 'share'
  | 'download'
  | 'trash'
  | 'scissors'
  | 'brush'
  | 'undo'
  | 'redo'
  | 'close'
  | 'check'
  | 'chevron-right'
  | 'chevron-left'
  | 'pack'
  | 'trophy'
  | 'remix'
  | 'settings'
  | 'sun'
  | 'moon'
  | 'laptop'
  | 'upload'
  | 'tag'
  | 'flame'
  | 'clock'
  | 'user'
  | 'send'
  | 'wand'
  | 'copy';

const IONICON_MAP: Record<IconName, keyof typeof Ionicons.glyphMap> = {
  grid: 'grid-outline',
  wall: 'sparkles-outline',
  plus: 'add',
  camera: 'camera-outline',
  image: 'image-outline',
  clipboard: 'clipboard-outline',
  sparkles: 'sparkles',
  search: 'search-outline',
  heart: 'heart-outline',
  'heart-filled': 'heart',
  bookmark: 'bookmark-outline',
  'bookmark-filled': 'bookmark',
  message: 'chatbubble-outline',
  share: 'share-outline',
  download: 'download-outline',
  trash: 'trash-outline',
  scissors: 'cut-outline',
  brush: 'brush-outline',
  undo: 'arrow-undo-outline',
  redo: 'arrow-redo-outline',
  close: 'close',
  check: 'checkmark',
  'chevron-right': 'chevron-forward',
  'chevron-left': 'chevron-back',
  pack: 'albums-outline',
  trophy: 'trophy-outline',
  remix: 'repeat-outline',
  settings: 'settings-outline',
  sun: 'sunny-outline',
  moon: 'moon-outline',
  laptop: 'phone-portrait-outline',
  upload: 'cloud-upload-outline',
  tag: 'pricetag-outline',
  flame: 'flame-outline',
  clock: 'time-outline',
  user: 'person-outline',
  send: 'paper-plane-outline',
  wand: 'color-wand-outline',
  copy: 'copy-outline',
};

export interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export const Icon: React.FC<IconProps> = ({
  name,
  size = 20,
  color = '#121C24',
}) => {
  return <Ionicons name={IONICON_MAP[name]} size={size} color={color} />;
};
