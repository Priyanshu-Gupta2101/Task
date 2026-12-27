import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { View, type TextInputInstance } from 'react-native';

import { Button, Card, Icon, Screen, Text, TextField } from '@/components';
import { useSession } from '@/features/auth/SessionProvider';
import { isMockApi } from '@/lib/api';
import { appConfig } from '@/lib/config';
import { errorMessage } from '@/lib/format';
import { signInSchema, type SignInInput } from '@/lib/schemas';
import { createStyles } from '@/theme';

const DEMO: SignInInput = { email: 'alex.morgan@example.com', password: 'demo1234' };

export default function SignInScreen() {
  const styles = useStyles();
  const { signIn } = useSession();
  const passwordRef = useRef<TextInputInstance>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await signIn(values);
      // No navigation needed: the root layout's Stack.Protected swaps to (app).
    } catch (err) {
      setFormError(errorMessage(err));
    }
  });

  const signInWithDemo = () => {
    setValue('email', DEMO.email, { shouldValidate: true });
    setValue('password', DEMO.password, { shouldValidate: true });
    void onSubmit();
  };

  return (
    <Screen edges={['top', 'bottom']} contentStyle={styles.content}>
      <View style={styles.brand}>
        <View style={styles.logo}>
          <Icon name="planet" size={32} color="primaryText" />
        </View>
        <Text variant="title" align="center" accessibilityRole="header">
          Welcome to {appConfig.name}
        </Text>
        <Text color="textMuted" align="center">
          Sign in to keep track of your work.
        </Text>
      </View>

      <Card style={styles.card}>
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              label="Email"
              placeholder="you@example.com"
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              textContentType="emailAddress"
              returnKeyType="next"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              onSubmitEditing={() => passwordRef.current?.focus()}
              error={errors.email?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              ref={passwordRef}
              label="Password"
              placeholder="Your password"
              secureTextEntry
              autoComplete="password"
              textContentType="password"
              returnKeyType="go"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              onSubmitEditing={() => void onSubmit()}
              error={errors.password?.message}
            />
          )}
        />
        {formError ? (
          <Text color="danger" variant="caption" accessibilityLiveRegion="assertive">
            {formError}
          </Text>
        ) : null}
        <Button title="Sign in" onPress={() => void onSubmit()} loading={isSubmitting} fullWidth />
        {isMockApi ? (
          <Button
            title="Use demo account"
            variant="ghost"
            onPress={signInWithDemo}
            disabled={isSubmitting}
            fullWidth
          />
        ) : null}
      </Card>

      {isMockApi ? (
        <Text variant="caption" color="textMuted" align="center">
          Demo mode: any email and password will work.
        </Text>
      ) : null}
    </Screen>
  );
}

const useStyles = createStyles((t) => ({
  content: { justifyContent: 'center', maxWidth: 440, gap: t.spacing.xl },
  brand: { alignItems: 'center', gap: t.spacing.sm },
  logo: {
    width: 64,
    height: 64,
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: t.spacing.sm,
  },
  card: { gap: t.spacing.lg },
}));
