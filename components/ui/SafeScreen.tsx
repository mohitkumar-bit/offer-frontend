import React, { ReactNode } from 'react';
import { StyleProp, StyleSheet, ViewStyle } from 'react-native';
import {
  Edge,
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

type SafeScreenProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** AppHeader already applies top inset */
  withHeader?: boolean;
  /** Bottom tab bar is visible — skip bottom inset on container */
  withTabBar?: boolean;
  edges?: Edge[];
};

export function SafeScreen({
  children,
  style,
  withHeader = false,
  withTabBar = false,
  edges,
}: SafeScreenProps) {
  const resolvedEdges: Edge[] =
    edges ??
    (withTabBar
      ? ['left', 'right']
      : withHeader
        ? ['left', 'right', 'bottom']
        : ['left', 'right', 'top', 'bottom']);

  return (
    <SafeAreaView style={[styles.screen, style]} edges={resolvedEdges}>
      {children}
    </SafeAreaView>
  );
}

/** Bottom padding for ScrollView / FlatList content */
export function useScrollBottomPadding(extra = 24, withTabBar = false) {
  const insets = useSafeAreaInsets();
  if (withTabBar) {
    return Math.max(extra, 16);
  }
  return Math.max(extra, insets.bottom + 16);
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
});
