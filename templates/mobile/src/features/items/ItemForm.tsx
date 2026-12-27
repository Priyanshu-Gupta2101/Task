import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';

import { Button, SegmentedControl, Text, TextField } from '@/components';
import { errorMessage } from '@/lib/format';
import { itemInputSchema, type ItemInput } from '@/lib/schemas';
import { createStyles } from '@/theme';
import { statusOptions } from './status';

type Props = {
  defaultValues?: Partial<ItemInput>;
  submitLabel: string;
  onSubmit: (values: ItemInput) => Promise<unknown>;
  onCancel?: () => void;
};

/** Create/Edit form: react-hook-form + zod schema shared with the API layer. */
export function ItemForm({ defaultValues, submitLabel, onSubmit, onCancel }: Props) {
  const styles = useStyles();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ItemInput>({
    resolver: zodResolver(itemInputSchema),
    defaultValues: { title: '', description: '', status: 'todo', ...defaultValues },
  });

  const submit = handleSubmit(async (values) => {
    setSubmitError(null);
    try {
      await onSubmit(values);
    } catch (err) {
      setSubmitError(errorMessage(err));
    }
  });

  return (
    <View style={styles.root}>
      <Controller
        control={control}
        name="title"
        render={({ field: { value, onChange, onBlur } }) => (
          <TextField
            label="Title"
            placeholder="e.g. Prepare release notes"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.title?.message}
            returnKeyType="next"
            maxLength={80}
          />
        )}
      />
      <Controller
        control={control}
        name="description"
        render={({ field: { value, onChange, onBlur } }) => (
          <TextField
            label="Description"
            placeholder="Optional details"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.description?.message}
            hint={`${value.length}/500`}
            multiline
          />
        )}
      />
      <View style={styles.field}>
        <Text variant="label">Status</Text>
        <Controller
          control={control}
          name="status"
          render={({ field: { value, onChange } }) => (
            <SegmentedControl
              accessibilityLabel="Status"
              options={statusOptions}
              value={value}
              onChange={onChange}
            />
          )}
        />
      </View>

      {submitError ? (
        <Text color="danger" variant="caption" accessibilityLiveRegion="assertive">
          {submitError}
        </Text>
      ) : null}

      <View style={styles.actions}>
        {onCancel ? (
          <Button title="Cancel" variant="secondary" onPress={onCancel} style={styles.action} />
        ) : null}
        <Button
          title={submitLabel}
          onPress={() => void submit()}
          loading={isSubmitting}
          disabled={!!defaultValues && !isDirty}
          style={styles.action}
        />
      </View>
    </View>
  );
}

const useStyles = createStyles((t) => ({
  root: { gap: t.spacing.lg },
  field: { gap: 6 },
  actions: { flexDirection: 'row', gap: t.spacing.md, marginTop: t.spacing.sm },
  action: { flex: 1 },
}));
