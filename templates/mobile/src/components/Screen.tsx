import type { ReactElement, ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type RefreshControlProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

type Props = {
  children: ReactNode;
  /** Wrap content in a ScrollView (default true). Use false for screens that render a FlatList. */
  scroll?: boolean;
  /** Horizontal + vertical padding (default true). */
  padded?: boolean;
  /** Safe-area edges to inset. Screens under a header/tab bar usually only need none or 'top'. */
  edges?: Edge[];
  refreshControl?: ReactElement<RefreshControlProps>;
  contentStyle?: StyleProp<ViewStyle>;
};

/** Safe-area aware page wrapper with theme background and keyboard avoidance. */
export function Screen({
  children,
  scroll = true,
  padded = true,
  edges = [],
  refreshControl,
  contentStyle,
}: Props) {
  const t = useTheme();
  const padding = padded ? { padding: t.spacing.lg, gap: t.spacing.lg } : null;

  return (
    <SafeAreaView edges={edges} style={[styles.flex, { backgroundColor: t.colors.background }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {scroll ? (
          <ScrollView
            style={styles.flex}
            contentContainerStyle={[styles.content, padding, contentStyle]}
            keyboardShouldPersistTaps="handled"
            refreshControl={refreshControl}>
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.flex, padding, contentStyle]}>{children}</View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flexGrow: 1, width: '100%', maxWidth: 720, alignSelf: 'center' },
});
