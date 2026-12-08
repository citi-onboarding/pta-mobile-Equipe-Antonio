import { type ReactNode, useContext } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import Animated, { ZoomIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

import { ThemeSchemeContext } from "@/styles/theme";
import { colors } from "@/styles/tokens";

import { DECORATIVE } from "./decorative";
import { ThemedModal } from "./themed-modal";

export const BOX_WIDTH = 310;
export const BOX_GAP = 12;

function BoxTitle({ title }: { title: string }) {
  return (
    <Text
      accessibilityRole="header"
      className="shrink font-display text-[17px] text-ink"
    >
      {title}
    </Text>
  );
}

/** A box on the rail: a preview that fades out under the "Ver tudo" button. */
export function ClosedBox({
  title,
  onOpen,
  children,
}: {
  title: string;
  onOpen: () => void;
  children: ReactNode;
}) {
  const scheme = useContext(ThemeSchemeContext) ?? "light";
  const surface = colors[scheme].surfaceRaised;

  return (
    <View
      testID="week-box"
      className="h-[340px] gap-3 overflow-hidden rounded-lg border border-line bg-surface-raised p-4"
      style={{ width: BOX_WIDTH }}
    >
      <BoxTitle title={title} />
      {/* The open box reads the content; here it is only a picture of it. */}
      <View
        {...DECORATIVE}
        pointerEvents="none"
        className="flex-1 overflow-hidden"
      >
        <View>{children}</View>
      </View>
      <View pointerEvents="none" className="absolute inset-x-0 bottom-0 h-36">
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id="box-fade" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={surface} stopOpacity="0" />
              <Stop offset="0.75" stopColor={surface} stopOpacity="1" />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#box-fade)" />
        </Svg>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Abrir ${title}`}
        onPress={onOpen}
        className="absolute inset-0 items-center justify-end pb-3.5"
      >
        <View className="min-h-9 justify-center rounded-full bg-azul px-4">
          <Text className="font-display text-[13px] text-on-azul">
            Ver tudo
          </Text>
        </View>
      </Pressable>
    </View>
  );
}

/** The whole content of a box, over the screen. */
export function OpenBox({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const { top, bottom } = useSafeAreaInsets();

  return (
    <ThemedModal
      testID="open-box"
      accessibilityViewIsModal
      onClose={onClose}
      className="flex-1 px-3"
      style={{ paddingTop: top + 12, paddingBottom: bottom + 12 }}
    >
      <Animated.View entering={ZoomIn.duration(350)} style={{ flex: 1 }}>
        <View className="flex-1 overflow-hidden rounded-lg border border-line bg-surface-raised">
          <View className="flex-row items-center justify-between gap-2 px-4 py-2.5">
            <BoxTitle title={title} />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Fechar ${title}`}
              onPress={onClose}
              className="h-11 w-11 items-center justify-center rounded-full border border-line-forte"
            >
              <Text className="font-sans text-lg text-ink">✕</Text>
            </Pressable>
          </View>
          <ScrollView contentContainerClassName="px-4 pb-6">
            {children}
          </ScrollView>
        </View>
      </Animated.View>
    </ThemedModal>
  );
}
