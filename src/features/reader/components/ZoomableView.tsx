import { useCallback, type ReactNode } from 'react';
import { StyleSheet, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import {
  GestureDetector,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
  useTapGesture,
} from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

interface Props {
  children: ReactNode;
  /** 'both' for a single page, 'x' when wrapping a vertically scrolling list. */
  panAxis?: 'both' | 'x';
  maxScale?: number;
  doubleTapScale?: number;
  onZoomChange?: (zoomed: boolean) => void;
  /** Single tap, with its position relative to the view. */
  onTap?: (x: number, y: number) => void;
  style?: StyleProp<ViewStyle>;
}

const clampWorklet = (value: number, min: number, max: number) => {
  'worklet';
  return Math.min(Math.max(value, min), max);
};

export function ZoomableView({
  children,
  panAxis = 'both',
  maxScale = 4,
  doubleTapScale = 2.5,
  onZoomChange,
  onTap,
  style,
}: Props) {
  const width = useSharedValue(0);
  const height = useSharedValue(0);
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const savedTx = useSharedValue(0);
  const savedTy = useSharedValue(0);
  const zoomed = useSharedValue(false);

  const notifyZoom = useCallback((value: boolean) => onZoomChange?.(value), [onZoomChange]);
  const notifyTap = useCallback((x: number, y: number) => onTap?.(x, y), [onTap]);

  const setZoomed = (value: boolean) => {
    'worklet';
    if (zoomed.value !== value) {
      zoomed.value = value;
      scheduleOnRN(notifyZoom, value);
    }
  };

  const clampTranslation = (nextScale: number) => {
    'worklet';
    const maxX = (width.value * (nextScale - 1)) / 2;
    const maxY = panAxis === 'both' ? (height.value * (nextScale - 1)) / 2 : 0;
    tx.value = clampWorklet(tx.value, -maxX, maxX);
    ty.value = clampWorklet(ty.value, -maxY, maxY);
  };

  const reset = () => {
    'worklet';
    scale.value = withTiming(1);
    tx.value = withTiming(0);
    ty.value = withTiming(0);
    savedScale.value = 1;
    savedTx.value = 0;
    savedTy.value = 0;
    setZoomed(false);
  };

  const pinch = usePinchGesture({
    onUpdate: (event) => {
      'worklet';
      scale.value = clampWorklet(savedScale.value * event.scale, 1, maxScale);
      clampTranslation(scale.value);
    },
    onDeactivate: () => {
      'worklet';
      if (scale.value <= 1.02) {
        reset();
        return;
      }
      savedScale.value = scale.value;
      savedTx.value = tx.value;
      savedTy.value = ty.value;
      setZoomed(true);
    },
  });

  const pan = usePanGesture({
    enabled: zoomed,
    minPointers: 1,
    // In list mode, vertical drags stay with the list.
    failOffsetY: panAxis === 'x' ? [-12, 12] : undefined,
    onUpdate: (event) => {
      'worklet';
      tx.value = savedTx.value + event.translationX;
      if (panAxis === 'both') ty.value = savedTy.value + event.translationY;
      clampTranslation(scale.value);
    },
    onDeactivate: () => {
      'worklet';
      savedTx.value = tx.value;
      savedTy.value = ty.value;
    },
  });

  const doubleTap = useTapGesture({
    numberOfTaps: 2,
    onActivate: () => {
      'worklet';
      if (zoomed.value) {
        reset();
      } else {
        scale.value = withTiming(doubleTapScale);
        savedScale.value = doubleTapScale;
        setZoomed(true);
      }
    },
  });

  const singleTap = useTapGesture({
    numberOfTaps: 1,
    requireToFail: doubleTap,
    onActivate: (event) => {
      'worklet';
      scheduleOnRN(notifyTap, event.x, event.y);
    },
  });

  const gesture = useSimultaneousGestures(pinch, pan, doubleTap, singleTap);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.value }, { translateY: ty.value }, { scale: scale.value }],
  }));

  const onLayout = (event: LayoutChangeEvent) => {
    width.value = event.nativeEvent.layout.width;
    height.value = event.nativeEvent.layout.height;
  };

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View onLayout={onLayout} style={[styles.container, style, animatedStyle]}>
        {children}
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, overflow: 'hidden' },
});
