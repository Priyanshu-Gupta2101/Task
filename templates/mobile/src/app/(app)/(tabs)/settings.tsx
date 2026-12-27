import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Button, Card, Divider, ListItem, Screen, SegmentedControl, Text } from '@/components';
import { useSession } from '@/features/auth/SessionProvider';
import { isMockApi } from '@/lib/api';
import { appConfig } from '@/lib/config';
import { confirm } from '@/lib/confirm';
import { createStyles, useThemePreference, type ThemePreference } from '@/theme';

const themeOptions = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
] as const satisfies readonly { value: ThemePreference; label: string }[];

export default function SettingsScreen() {
  const styles = useStyles();
  const { session, signOut } = useSession();
  const { preference, setPreference } = useThemePreference();
  const user = session?.user;
  const initials =
    user?.name
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() ?? '?';

  const onSignOut = async () => {
    if (await confirm('Sign out?', 'You will need to sign in again.', 'Sign out')) await signOut();
  };

  return (
    <Screen>
      <Card style={styles.profile}>
        <View style={styles.avatar} accessible={false}>
          <Text variant="heading" color="primaryText">
            {initials}
          </Text>
        </View>
        <View style={styles.profileText}>
          <Text variant="subheading">{user?.name}</Text>
          <Text variant="caption" color="textMuted">
            {user?.email}
          </Text>
        </View>
      </Card>

      <Section title="Appearance">
        <Card>
          <SegmentedControl
            accessibilityLabel="Theme"
            options={themeOptions}
            value={preference}
            onChange={setPreference}
          />
        </Card>
      </Section>

      <Section title="About">
        <Card padded={false}>
          <ListItem
            icon="information-circle-outline"
            title="Version"
            trailing={<Text color="textMuted">{appConfig.version}</Text>}
          />
          <Divider inset={62} />
          <ListItem
            icon="server-outline"
            title="Data source"
            subtitle={isMockApi ? 'In-memory mock API' : (appConfig.apiUrl ?? undefined)}
          />
        </Card>
      </Section>

      <Button
        title="Sign out"
        icon="log-out-outline"
        variant="danger"
        onPress={() => void onSignOut()}
      />
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.section}>
      <Text
        variant="caption"
        color="textMuted"
        style={styles.sectionTitle}
        accessibilityRole="header">
        {title.toUpperCase()}
      </Text>
      {children}
    </View>
  );
}

const useStyles = createStyles((t) => ({
  profile: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.md },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: t.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileText: { flex: 1, gap: 2 },
  section: { gap: t.spacing.sm },
  sectionTitle: { marginLeft: t.spacing.xs, letterSpacing: 0.6 },
}));
