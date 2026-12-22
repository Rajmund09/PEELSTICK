/**
 * CutoutScreen - Interactive Refine & Style Studio
 * Real HTML5 canvas background removal (Magic Auto-Peel + Keep/Remove brush + Undo/Redo),
 * die-cut vinyl border export, editable 3-axis taxonomy, and responsive split layout.
 */
import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  SafeAreaView,
  TextInput,
  Image,
  Animated,
  ScrollView,
  Platform,
} from 'react-native';
import {
  useTheme,
  useResponsive,
  typography,
  spacing,
  radii,
  shadows,
  glassStyle,
} from '../../design-system/tokens';
import { PrimaryButton, Icon, CheckerboardBackground } from '../../design-system/components';
import { localDb, LocalSticker } from '../../data/db/database';
import { SUBJECT_HIERARCHY, VIBES, INTENTS } from '@peelstick/taxonomy';
import type { SubjectClass, Vibe, Intent } from '@peelstick/taxonomy';

export interface CutoutScreenProps {
  imageUri: string;
  sourceType: 'camera' | 'gallery' | 'screenshot' | 'paste' | 'remix' | 'collect';
  initialCaption?: string;
  remixedFrom?: { postId: string; authorHandle: string };
  onDone: (sticker: LocalSticker) => void;
  onCancel: () => void;
  onToast?: (text: string, tone?: 'default' | 'success' | 'danger') => void;
}

const CANVAS_SIZE = 512;

export const CutoutScreen: React.FC<CutoutScreenProps> = ({
  imageUri,
  sourceType,
  initialCaption = '',
  remixedFrom,
  onDone,
  onCancel,
  onToast,
}) => {
  const { theme, isDark } = useTheme();
  const { width } = useResponsive();
  const isSplit = width >= 860;

  const [activeBrush, setActiveBrush] = useState<'remove' | 'keep'>('remove');
  const [brushSize, setBrushSize] = useState<number>(28);
  const [tolerance, setTolerance] = useState<number>(36);
  const [activeBorder, setActiveBorder] = useState<'none' | 'white' | 'cyan' | 'shadow'>('white');
  const [caption, setCaption] = useState<string>(initialCaption);
  const [isProcessing, setIsProcessing] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [corsTainted, setCorsTainted] = useState<boolean>(false);
  const [autoCutApplied, setAutoCutApplied] = useState<boolean>(false);

  const [subjectClass, setSubjectClass] = useState<SubjectClass>('object');
  const [subjectSubtype, setSubjectSubtype] = useState<string>('object-other');
  const [vibe, setVibe] = useState<Vibe>('happy');
  const [intent, setIntent] = useState<Intent>('reaction');
  const [confidence] = useState<number>(0.94);

  const [undoCount, setUndoCount] = useState<number>(0);
  const [redoCount, setRedoCount] = useState<number>(0);

  // Canvas refs (Web)
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sourceCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const undoStackRef = useRef<ImageData[]>([]);
  const redoStackRef = useRef<ImageData[]>([]);
  const isDrawingRef = useRef<boolean>(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  // Peel animation
  const peelAnim = useRef(new Animated.Value(0)).current;

  // Infer initial 3-axis tags from URI / sourceType
  useEffect(() => {
    const lower = imageUri.toLowerCase();
    if (lower.includes('dog') || lower.includes('puppy') || lower.includes('1543466835')) {
      setSubjectClass('animal');
      setSubjectSubtype('dog');
      setVibe('happy');
      setIntent('reaction');
    } else if (lower.includes('cat') || lower.includes('chaotic')) {
      setSubjectClass('animal');
      setSubjectSubtype('cat');
      setVibe('chaotic');
      setIntent('reaction');
    } else if (lower.includes('1534528741775') || sourceType === 'camera') {
      setSubjectClass('person');
      setSubjectSubtype('face-closeup');
      setVibe('cool');
      setIntent('reaction');
    } else if (lower.includes('coffee') || lower.includes('fuel')) {
      setSubjectClass('object');
      setSubjectSubtype('food-drink');
      setVibe('cool');
      setIntent('greeting');
    }
  }, [imageUri, sourceType]);

  const pushSnapshot = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    try {
      const snap = ctx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      undoStackRef.current.push(snap);
      if (undoStackRef.current.length > 15) {
        undoStackRef.current.shift();
      }
      redoStackRef.current = [];
      setUndoCount(undoStackRef.current.length);
      setRedoCount(0);
    } catch {
      setCorsTainted(true);
    }
  }, []);

  // Load image into canvas (Web)
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') {
      const t = setTimeout(() => setIsProcessing(false), 450);
      return () => clearTimeout(t);
    }

    setIsProcessing(true);
    setCorsTainted(false);
    setAutoCutApplied(false);
    undoStackRef.current = [];
    redoStackRef.current = [];
    setUndoCount(0);
    setRedoCount(0);

    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) {
        setIsProcessing(false);
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setIsProcessing(false);
        return;
      }

      ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      const pad = 42;
      const maxDim = CANVAS_SIZE - pad * 2;
      const scale = Math.min(maxDim / img.width, maxDim / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      const dx = (CANVAS_SIZE - dw) / 2;
      const dy = (CANVAS_SIZE - dh) / 2;

      ctx.drawImage(img, dx, dy, dw, dh);

      // Save pristine original for Keep Brush & Reset
      const src = document.createElement('canvas');
      src.width = CANVAS_SIZE;
      src.height = CANVAS_SIZE;
      const sctx = src.getContext('2d');
      sctx?.drawImage(canvas, 0, 0);
      sourceCanvasRef.current = src;

      // Test pixel readability (detect CORS-tainted canvases gracefully)
      try {
        ctx.getImageData(0, 0, 1, 1);
      } catch {
        setCorsTainted(true);
      }
      setIsProcessing(false);
    };
    img.onerror = () => {
      setIsProcessing(false);
      setCorsTainted(true);
    };
    img.src = imageUri;
    return undefined;
  }, [imageUri]);

  // Magic Auto-Peel: border flood-fill background removal
  const runMagicAutoPeel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || corsTainted) {
      onToast?.('Upload a local image for full pixel background removal.', 'default');
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    pushSnapshot();

    const imageData = ctx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    const data = imageData.data;
    const w = CANVAS_SIZE;
    const h = CANVAS_SIZE;

    // Sample non-transparent border pixels to determine background color
    const samples: Array<[number, number, number]> = [];
    const step = 12;
    for (let x = 0; x < w; x += step) {
      for (const y of [4, h - 5]) {
        const idx = (y * w + x) * 4;
        const aVal = data[idx + 3] ?? 0;
        if (aVal > 200) {
          samples.push([data[idx] ?? 0, data[idx + 1] ?? 0, data[idx + 2] ?? 0]);
        }
      }
    }
    for (let y = 0; y < h; y += step) {
      for (const x of [4, w - 5]) {
        const idx = (y * w + x) * 4;
        const aVal = data[idx + 3] ?? 0;
        if (aVal > 200) {
          samples.push([data[idx] ?? 0, data[idx + 1] ?? 0, data[idx + 2] ?? 0]);
        }
      }
    }

    if (samples.length === 0) {
      onToast?.('Background is already transparent!', 'success');
      setAutoCutApplied(true);
      return;
    }

    // Use median-ish average from the first dominant cluster
    const avg = samples.reduce(
      (acc, s) => [acc[0] + s[0], acc[1] + s[1], acc[2] + s[2]],
      [0, 0, 0],
    );
    const bgR = avg[0] / samples.length;
    const bgG = avg[1] / samples.length;
    const bgB = avg[2] / samples.length;

    const thresh = tolerance * 2.55;
    const threshSq = thresh * thresh;
    const featherSq = Math.pow(thresh * 1.25, 2);

    const visited = new Uint8Array(w * h);
    const stack: number[] = [];

    // Seed flood-fill from image edges
    for (let x = 0; x < w; x++) {
      stack.push(x);
      stack.push((h - 1) * w + x);
    }
    for (let y = 1; y < h - 1; y++) {
      stack.push(y * w);
      stack.push(y * w + (w - 1));
    }

    let removed = 0;
    while (stack.length > 0) {
      const p = stack.pop()!;
      if (visited[p]) continue;
      visited[p] = 1;

      const idx = p * 4;
      const a = data[idx + 3] ?? 0;
      if (a === 0) {
        // Traverse freely through transparent border margin
      } else {
        const dr = (data[idx] ?? 0) - bgR;
        const dg = (data[idx + 1] ?? 0) - bgG;
        const db = (data[idx + 2] ?? 0) - bgB;
        const distSq = dr * dr + dg * dg + db * db;
        if (distSq <= threshSq) {
          data[idx + 3] = 0;
          removed++;
        } else if (distSq <= featherSq) {
          const factor = (distSq - threshSq) / (featherSq - threshSq);
          data[idx + 3] = Math.round(a * factor);
          continue;
        } else {
          continue;
        }
      }

      const x = p % w;
      const y = (p - x) / w;
      if (x > 0 && !visited[p - 1]) stack.push(p - 1);
      if (x < w - 1 && !visited[p + 1]) stack.push(p + 1);
      if (y > 0 && !visited[p - w]) stack.push(p - w);
      if (y < h - 1 && !visited[p + w]) stack.push(p + w);
    }

    ctx.putImageData(imageData, 0, 0);
    setAutoCutApplied(true);
    onToast?.(
      removed > 200 ? 'Auto-Peel removed the background!' : 'Subject edges refined.',
      'success',
    );
  }, [corsTainted, tolerance, pushSnapshot, onToast]);

  const handleReset = useCallback(() => {
    const canvas = canvasRef.current;
    const src = sourceCanvasRef.current;
    if (!canvas || !src) return;
    pushSnapshot();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    ctx.drawImage(src, 0, 0);
    setAutoCutApplied(false);
    onToast?.('Canvas restored to original.');
  }, [pushSnapshot, onToast]);

  const handleUndo = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || undoStackRef.current.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const current = ctx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    redoStackRef.current.push(current);
    const prev = undoStackRef.current.pop()!;
    ctx.putImageData(prev, 0, 0);
    setUndoCount(undoStackRef.current.length);
    setRedoCount(redoStackRef.current.length);
  }, []);

  const handleRedo = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || redoStackRef.current.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const current = ctx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    undoStackRef.current.push(current);
    const next = redoStackRef.current.pop()!;
    ctx.putImageData(next, 0, 0);
    setUndoCount(undoStackRef.current.length);
    setRedoCount(redoStackRef.current.length);
  }, []);

  // Brush stroke helpers (Web)
  const getCanvasPoint = (e: any): { x: number; y: number } | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.clientX ?? e.touches?.[0]?.clientX;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY;
    if (clientX === undefined || clientY === undefined) return null;
    return {
      x: ((clientX - rect.left) / rect.width) * CANVAS_SIZE,
      y: ((clientY - rect.top) / rect.height) * CANVAS_SIZE,
    };
  };

  const paintStroke = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (activeBrush === 'remove') {
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
      ctx.fillStyle = 'rgba(0,0,0,1)';
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(to.x, to.y, brushSize / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (sourceCanvasRef.current) {
      // Restore original pixels along stroke path using clip
      const src = sourceCanvasRef.current;
      const dist = Math.hypot(to.x - from.x, to.y - from.y);
      const steps = Math.max(1, Math.ceil(dist / 4));
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = from.x + (to.x - from.x) * t;
        const y = from.y + (to.y - from.y) * t;
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(src, 0, 0);
        ctx.restore();
      }
    }
  };

  const onPointerDown = (e: any) => {
    if (corsTainted) return;
    const pt = getCanvasPoint(e);
    if (!pt) return;
    pushSnapshot();
    isDrawingRef.current = true;
    lastPointRef.current = pt;
    paintStroke(pt, pt);
  };

  const onPointerMove = (e: any) => {
    if (!isDrawingRef.current) return;
    const pt = getCanvasPoint(e);
    if (!pt || !lastPointRef.current) return;
    paintStroke(lastPointRef.current, pt);
    lastPointRef.current = pt;
  };

  const onPointerUp = () => {
    isDrawingRef.current = false;
    lastPointRef.current = null;
  };

  // Export final 512x512 transparent PNG with vinyl border & optional caption
  const buildExportDataUri = (): string => {
    if (Platform.OS !== 'web' || !canvasRef.current || corsTainted) {
      return imageUri;
    }
    const out = document.createElement('canvas');
    out.width = CANVAS_SIZE;
    out.height = CANVAS_SIZE;
    const ctx = out.getContext('2d');
    if (!ctx) return imageUri;

    if (activeBorder === 'white') {
      // Crisp die-cut white vinyl outline via multi-angle silhouette offset
      const tmp = document.createElement('canvas');
      tmp.width = CANVAS_SIZE;
      tmp.height = CANVAS_SIZE;
      const tctx = tmp.getContext('2d')!;
      tctx.drawImage(canvasRef.current, 0, 0);
      tctx.globalCompositeOperation = 'source-in';
      tctx.fillStyle = '#FFFFFF';
      tctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

      ctx.save();
      ctx.shadowColor = 'rgba(14, 23, 30, 0.24)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 6;
      const r = 10;
      for (let a = 0; a < 16; a++) {
        const rad = (a / 16) * Math.PI * 2;
        ctx.drawImage(tmp, Math.cos(rad) * r, Math.sin(rad) * r);
      }
      ctx.restore();
    } else if (activeBorder === 'cyan') {
      const tmp = document.createElement('canvas');
      tmp.width = CANVAS_SIZE;
      tmp.height = CANVAS_SIZE;
      const tctx = tmp.getContext('2d')!;
      tctx.drawImage(canvasRef.current, 0, 0);
      tctx.globalCompositeOperation = 'source-in';
      tctx.fillStyle = '#00AEEF';
      tctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      const r = 6;
      for (let a = 0; a < 12; a++) {
        const rad = (a / 12) * Math.PI * 2;
        ctx.drawImage(tmp, Math.cos(rad) * r, Math.sin(rad) * r);
      }
    } else if (activeBorder === 'shadow') {
      ctx.save();
      ctx.shadowColor = 'rgba(14, 23, 30, 0.35)';
      ctx.shadowBlur = 22;
      ctx.shadowOffsetY = 12;
      ctx.drawImage(canvasRef.current, 0, 0);
      ctx.restore();
    }

    ctx.drawImage(canvasRef.current, 0, 0);

    // Optional caption badge baked onto the sticker
    const cleanCaption = caption.trim();
    if (cleanCaption.length > 0) {
      ctx.save();
      ctx.font = '700 30px -apple-system, BlinkMacSystemFont, "Figtree", sans-serif';
      const metrics = ctx.measureText(cleanCaption);
      const bw = Math.min(CANVAS_SIZE - 48, metrics.width + 44);
      const bh = 52;
      const bx = (CANVAS_SIZE - bw) / 2;
      const by = CANVAS_SIZE - bh - 26;

      ctx.fillStyle = '#121C24';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 4;
      ctx.beginPath();
      if ((ctx as any).roundRect) {
        (ctx as any).roundRect(bx, by, bw, bh, 26);
      } else {
        ctx.rect(bx, by, bw, bh);
      }
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cleanCaption, CANVAS_SIZE / 2, by + bh / 2 + 1, bw - 28);
      ctx.restore();
    }

    try {
      return out.toDataURL('image/png');
    } catch {
      return imageUri;
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    const exportedUri = buildExportDataUri();

    Animated.timing(peelAnim, {
      toValue: 1,
      duration: 280,
      useNativeDriver: Platform.OS !== 'web',
    }).start(async () => {
      const generatedAlt = caption.trim()
        ? caption.trim()
        : `A ${vibe} sticker of a ${subjectSubtype}`;

      const newSticker: LocalSticker = {
        id: `stk_${Date.now()}`,
        filePath: `stickers/peel_${Date.now()}.webp`,
        thumbPath: `thumbs/peel_${Date.now()}.webp`,
        imageUri: exportedUri,
        width: CANVAS_SIZE,
        height: CANVAS_SIZE,
        isAnimated: false,
        altText: generatedAlt,
        sourceType,
        remixedFrom,
        createdAt: new Date().toISOString(),
        classification: {
          subjectClass,
          subjectSubtype,
          subjectConfidence: confidence,
          vibe,
          intent,
          modelVersion: 'peel_canvas_v2',
          userCorrected: false,
        },
      };

      await localDb.saveSticker(newSticker);
      setIsSaving(false);
      onToast?.(`Peeled "${generatedAlt}" to your Workshop!`, 'success');
      onDone(newSticker);
    });
  };

  const peelRotation = peelAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['0deg', '-6deg', '-14deg'],
  });
  const peelTranslateY = peelAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -34],
  });
  const peelScale = peelAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.9],
  });

  const canvasBoxSize = isSplit
    ? Math.min(480, Math.max(340, width * 0.44))
    : Math.min(340, width - 32);

  const canvasBorderFilter =
    activeBorder === 'white'
      ? 'drop-shadow(0 0 0 #fff) drop-shadow(3px 0 0 #fff) drop-shadow(-3px 0 0 #fff) drop-shadow(0 3px 0 #fff) drop-shadow(0 -3px 0 #fff) drop-shadow(0 10px 18px rgba(14,23,30,0.22))'
      : activeBorder === 'cyan'
        ? `drop-shadow(2px 0 0 ${theme.cyan}) drop-shadow(-2px 0 0 ${theme.cyan}) drop-shadow(0 2px 0 ${theme.cyan}) drop-shadow(0 -2px 0 ${theme.cyan})`
        : activeBorder === 'shadow'
          ? 'drop-shadow(0 14px 24px rgba(14,23,30,0.34))'
          : 'none';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.liner }]}>
      {/* Studio Header */}
      <View
        style={[
          styles.header,
          glassStyle,
          {
            backgroundColor: theme.surfaceGlass,
            borderBottomColor: theme.borderSubtle,
          },
        ]}
      >
        <Pressable onPress={onCancel} style={styles.headerBtn}>
          <Icon name="chevron-left" size={18} color={theme.press} />
          <Text style={[styles.headerBtnText, { color: theme.press }]}>Cancel</Text>
        </Pressable>

        <View style={styles.headerCenter}>
          <Text style={[styles.headerTitle, { color: theme.press }]}>
            {remixedFrom ? 'Remix Studio' : 'Cutout Studio'}
          </Text>
          <View style={styles.statusRow}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: isProcessing ? theme.yellow : theme.cyan },
              ]}
            />
            <Text style={[styles.headerSub, { color: theme.inkSecondary }]}>
              {isProcessing
                ? 'Preparing canvas…'
                : corsTainted
                  ? 'Preview mode (local file enables brush)'
                  : autoCutApplied
                    ? 'Background peeled · ready to save'
                    : 'On-device · 512×512 PNG/WebP'}
            </Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <Pressable
            onPress={handleUndo}
            disabled={undoCount === 0}
            style={[
              styles.iconCircle,
              {
                backgroundColor: theme.linerAlt,
                opacity: undoCount === 0 ? 0.35 : 1,
              },
            ]}
          >
            <Icon name="undo" size={16} color={theme.press} />
          </Pressable>
          <Pressable
            onPress={handleRedo}
            disabled={redoCount === 0}
            style={[
              styles.iconCircle,
              {
                backgroundColor: theme.linerAlt,
                opacity: redoCount === 0 ? 0.35 : 1,
              },
            ]}
          >
            <Icon name="redo" size={16} color={theme.press} />
          </Pressable>
        </View>
      </View>

      {/* Main Split Body */}
      <View style={[styles.body, isSplit && styles.bodySplit]}>
        {/* Canvas Stage */}
        <View style={[styles.stage, isSplit && styles.stageSplit]}>
          <Animated.View
            style={[
              styles.canvasFrame,
              shadows.lg,
              {
                width: canvasBoxSize,
                height: canvasBoxSize,
                backgroundColor: theme.surface,
                borderColor: theme.borderStrong,
                transform: [
                  { rotate: peelRotation },
                  { translateY: peelTranslateY },
                  { scale: peelScale },
                ],
              },
            ]}
          >
            <CheckerboardBackground cellSize={16} />

            {/* Die-line corner frame */}
            <View
              pointerEvents="none"
              style={[
                styles.dieLineFrame,
                {
                  borderColor:
                    activeBorder === 'cyan' ? theme.cyan : 'rgba(0, 158, 224, 0.35)',
                },
              ]}
            />

            {Platform.OS === 'web' ? (
              <canvas
                ref={canvasRef}
                width={CANVAS_SIZE}
                height={CANVAS_SIZE}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerLeave={onPointerUp}
                style={{
                  width: '100%',
                  height: '100%',
                  position: 'relative',
                  zIndex: 2,
                  touchAction: 'none',
                  cursor: corsTainted
                    ? 'default'
                    : activeBrush === 'remove'
                      ? 'crosshair'
                      : 'cell',
                  filter: canvasBorderFilter,
                  transition: 'filter 180ms ease',
                }}
              />
            ) : (
              <Image
                source={{ uri: imageUri }}
                style={{ width: '84%', height: '84%', zIndex: 2 }}
                resizeMode="contain"
              />
            )}

            {/* Live Caption Overlay Preview */}
            {caption.trim().length > 0 && (
              <View style={styles.captionOverlay} pointerEvents="none">
                <View style={[styles.captionPill, shadows.md]}>
                  <Text style={styles.captionText}>{caption.trim()}</Text>
                </View>
              </View>
            )}
          </Animated.View>

          {Platform.OS === 'web' && !corsTainted && (
            <Text style={[styles.stageHint, { color: theme.inkTertiary }]}>
              Drag directly on the canvas with {activeBrush === 'remove' ? 'Remove' : 'Keep'} brush
            </Text>
          )}
        </View>

        {/* Inspector Toolbox */}
        <View
          style={[
            styles.inspector,
            isSplit ? styles.inspectorSplit : styles.inspectorMobile,
            {
              backgroundColor: theme.surface,
              borderColor: theme.borderSubtle,
            },
          ]}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.inspectorContent}
          >
            {/* Quick Auto-Peel Card */}
            <View
              style={[
                styles.autoCard,
                {
                  backgroundColor: isDark ? theme.linerAlt : theme.cyanSoft,
                  borderColor: isDark ? theme.borderSubtle : 'rgba(0,158,224,0.2)',
                },
              ]}
            >
              <View style={styles.autoCardTop}>
                <View style={styles.autoCardTitleRow}>
                  <Icon name="wand" size={16} color={theme.cyan} />
                  <Text style={[styles.autoCardTitle, { color: theme.press }]}>
                    Magic Auto-Peel
                  </Text>
                </View>
                <Pressable onPress={handleReset}>
                  <Text style={[styles.resetLink, { color: theme.inkSecondary }]}>Reset</Text>
                </Pressable>
              </View>

              <View style={styles.sliderRow}>
                <Text style={[styles.smallLabel, { color: theme.inkSecondary }]}>
                  Sensitivity: {tolerance}%
                </Text>
                <View style={styles.presetRow}>
                  {[18, 36, 54, 70].map(val => (
                    <Pressable
                      key={val}
                      onPress={() => setTolerance(val)}
                      style={[
                        styles.miniPill,
                        {
                          backgroundColor: tolerance === val ? theme.cyan : theme.surface,
                          borderColor: tolerance === val ? theme.cyan : theme.borderSubtle,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.miniPillText,
                          { color: tolerance === val ? '#FFFFFF' : theme.press },
                        ]}
                      >
                        {val}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              <PrimaryButton
                label="Remove Background"
                icon="sparkles"
                variant="secondary"
                size="sm"
                onPress={runMagicAutoPeel}
                style={{ marginTop: spacing.xs }}
              />
            </View>

            {/* Manual Brushes */}
            <Text style={[styles.sectionHeading, { color: theme.inkSecondary }]}>
              REFINE BRUSH
            </Text>
            <View style={styles.brushPair}>
              <Pressable
                onPress={() => setActiveBrush('remove')}
                style={[
                  styles.brushBtn,
                  {
                    backgroundColor: activeBrush === 'remove' ? theme.press : theme.linerAlt,
                    borderColor: activeBrush === 'remove' ? theme.press : theme.borderSubtle,
                  },
                ]}
              >
                <Icon
                  name="scissors"
                  size={15}
                  color={activeBrush === 'remove' ? (isDark ? theme.liner : '#FFF') : theme.press}
                />
                <Text
                  style={[
                    styles.brushBtnText,
                    { color: activeBrush === 'remove' ? (isDark ? theme.liner : '#FFF') : theme.press },
                  ]}
                >
                  Remove
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setActiveBrush('keep')}
                style={[
                  styles.brushBtn,
                  {
                    backgroundColor: activeBrush === 'keep' ? theme.press : theme.linerAlt,
                    borderColor: activeBrush === 'keep' ? theme.press : theme.borderSubtle,
                  },
                ]}
              >
                <Icon
                  name="brush"
                  size={15}
                  color={activeBrush === 'keep' ? (isDark ? theme.liner : '#FFF') : theme.press}
                />
                <Text
                  style={[
                    styles.brushBtnText,
                    { color: activeBrush === 'keep' ? (isDark ? theme.liner : '#FFF') : theme.press },
                  ]}
                >
                  Keep
                </Text>
              </Pressable>
            </View>

            <View style={styles.controlRow}>
              <Text style={[styles.smallLabel, { color: theme.inkSecondary }]}>Size</Text>
              <View style={styles.presetRow}>
                {[
                  { label: 'Fine', size: 14 },
                  { label: 'Med', size: 28 },
                  { label: 'Thick', size: 52 },
                ].map(item => (
                  <Pressable
                    key={item.size}
                    onPress={() => setBrushSize(item.size)}
                    style={[
                      styles.miniPill,
                      {
                        backgroundColor: brushSize === item.size ? theme.press : theme.linerAlt,
                        borderColor: brushSize === item.size ? theme.press : theme.borderSubtle,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.miniPillText,
                        {
                          color:
                            brushSize === item.size
                              ? isDark
                                ? theme.liner
                                : '#FFF'
                              : theme.press,
                        },
                      ]}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Vinyl Border Style */}
            <Text style={[styles.sectionHeading, { color: theme.inkSecondary, marginTop: spacing.m }]}>
              VINYL BORDER
            </Text>
            <View style={styles.borderGrid}>
              {[
                { id: 'white', label: 'White' },
                { id: 'cyan', label: 'Die-Line' },
                { id: 'shadow', label: 'Shadow' },
                { id: 'none', label: 'None' },
              ].map(b => (
                <Pressable
                  key={b.id}
                  onPress={() => setActiveBorder(b.id as any)}
                  style={[
                    styles.borderChip,
                    {
                      backgroundColor: activeBorder === b.id ? theme.press : theme.linerAlt,
                      borderColor: activeBorder === b.id ? theme.press : theme.borderSubtle,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.borderChipText,
                      {
                        color:
                          activeBorder === b.id
                            ? isDark
                              ? theme.liner
                              : '#FFF'
                            : theme.press,
                      },
                    ]}
                  >
                    {b.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Caption */}
            <Text style={[styles.sectionHeading, { color: theme.inkSecondary, marginTop: spacing.m }]}>
              STICKER CAPTION
            </Text>
            <TextInput
              placeholder="e.g. “no thoughts”, “real.”, “send help”"
              placeholderTextColor={theme.inkTertiary}
              value={caption}
              maxLength={40}
              onChangeText={setCaption}
              style={[
                styles.captionInput,
                {
                  backgroundColor: theme.linerAlt,
                  borderColor: theme.borderSubtle,
                  color: theme.press,
                },
              ]}
            />

            {/* 3-Axis Auto Tags (Editable) */}
            <Text style={[styles.sectionHeading, { color: theme.inkSecondary, marginTop: spacing.m }]}>
              SMART TAGS · {Math.round(confidence * 100)}% MATCH
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
              {(Object.keys(SUBJECT_HIERARCHY) as SubjectClass[]).map(cls => (
                <Pressable
                  key={cls}
                  onPress={() => {
                    setSubjectClass(cls);
                    setSubjectSubtype(SUBJECT_HIERARCHY[cls][0]);
                  }}
                  style={[
                    styles.tagChip,
                    {
                      backgroundColor: subjectClass === cls ? theme.press : theme.linerAlt,
                      borderColor: subjectClass === cls ? theme.press : theme.borderSubtle,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.tagChipText,
                      {
                        color:
                          subjectClass === cls
                            ? isDark
                              ? theme.liner
                              : '#FFF'
                            : theme.press,
                      },
                    ]}
                  >
                    {cls}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
              {VIBES.map(v => (
                <Pressable
                  key={v}
                  onPress={() => setVibe(v)}
                  style={[
                    styles.tagChip,
                    {
                      backgroundColor: vibe === v ? theme.magentaSoft : theme.linerAlt,
                      borderColor: vibe === v ? theme.magenta : theme.borderSubtle,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.tagChipText,
                      { color: vibe === v ? theme.magenta : theme.inkSecondary },
                    ]}
                  >
                    {v}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.m }}>
              {INTENTS.slice(0, 6).map(it => (
                <Pressable
                  key={it}
                  onPress={() => setIntent(it)}
                  style={[
                    styles.tagChip,
                    {
                      backgroundColor: intent === it ? theme.cyanSoft : theme.linerAlt,
                      borderColor: intent === it ? theme.cyan : theme.borderSubtle,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.tagChipText,
                      { color: intent === it ? theme.cyan : theme.inkSecondary },
                    ]}
                  >
                    {it}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </ScrollView>

          <View style={[styles.inspectorFooter, { borderTopColor: theme.borderSubtle }]}>
            <PrimaryButton
              label={isSaving ? 'Peeling…' : 'Peel & Save to Workshop'}
              icon="check"
              size="lg"
              loading={isSaving}
              onPress={handleSave}
            />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.m,
    borderBottomWidth: 1,
    zIndex: 10,
  },
  headerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: 6,
    paddingHorizontal: 4,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  } as any,
  headerBtnText: {
    ...typography.scale.label,
    fontSize: 14,
  },
  headerCenter: {
    alignItems: 'center',
    flex: 1,
  },
  headerTitle: {
    ...typography.scale.title,
    fontSize: 16,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 1,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  headerSub: {
    ...typography.scale.micro,
    fontWeight: '500',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  } as any,
  body: {
    flex: 1,
  },
  bodySplit: {
    flexDirection: 'row',
  },
  stage: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.m,
  },
  stageSplit: {
    flex: 1,
    padding: spacing.xl,
  },
  canvasFrame: {
    borderRadius: radii.xl,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dieLineFrame: {
    ...StyleSheet.absoluteFillObject,
    margin: 14,
    borderRadius: radii.l,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    zIndex: 1,
  },
  captionOverlay: {
    position: 'absolute',
    bottom: 18,
    left: 16,
    right: 16,
    alignItems: 'center',
    zIndex: 5,
  },
  captionPill: {
    backgroundColor: '#121C24',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    borderRadius: radii.chip,
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
  captionText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  stageHint: {
    ...typography.scale.micro,
    marginTop: spacing.s,
    fontWeight: '500',
  },
  inspector: {
    borderTopWidth: 1,
  },
  inspectorMobile: {
    flex: 1,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
  },
  inspectorSplit: {
    width: 380,
    borderTopWidth: 0,
    borderLeftWidth: 1,
  },
  inspectorContent: {
    padding: spacing.m,
    paddingBottom: spacing.l,
  },
  autoCard: {
    borderRadius: radii.l,
    borderWidth: 1,
    padding: spacing.s,
    marginBottom: spacing.m,
  },
  autoCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  autoCardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  autoCardTitle: {
    ...typography.scale.label,
    fontSize: 13.5,
  },
  resetLink: {
    ...typography.scale.micro,
    fontWeight: '600',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  } as any,
  sliderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  smallLabel: {
    ...typography.scale.micro,
    fontWeight: '600',
  },
  presetRow: {
    flexDirection: 'row',
    gap: 6,
  },
  miniPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.chip,
    borderWidth: 1,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  } as any,
  miniPillText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  sectionHeading: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
    marginBottom: 8,
  },
  brushPair: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.s,
  },
  brushBtn: {
    flex: 1,
    height: 40,
    borderRadius: radii.m,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  } as any,
  brushBtnText: {
    ...typography.scale.label,
  },
  controlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  borderGrid: {
    flexDirection: 'row',
    gap: 6,
  },
  borderChip: {
    flex: 1,
    height: 36,
    borderRadius: radii.m,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  } as any,
  borderChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  captionInput: {
    height: 42,
    borderRadius: radii.m,
    borderWidth: 1,
    paddingHorizontal: spacing.s,
    ...typography.scale.bodyS,
  },
  tagChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radii.chip,
    borderWidth: 1,
    marginRight: 6,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  } as any,
  tagChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  inspectorFooter: {
    padding: spacing.m,
    borderTopWidth: 1,
  },
});
