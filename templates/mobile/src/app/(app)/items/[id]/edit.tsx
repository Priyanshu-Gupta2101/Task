import { router, useLocalSearchParams } from 'expo-router';

import { EmptyState, LoadingState, Screen } from '@/components';
import { ItemForm } from '@/features/items/ItemForm';
import { useItem, useSaveItem } from '@/features/items/queries';

export default function EditItemScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = useItem(id);
  const save = useSaveItem(id);

  if (item.isLoading) return <LoadingState />;
  if (!item.data) {
    return (
      <EmptyState
        tone="danger"
        title="Item not found"
        actionLabel="Go back"
        onAction={() => router.back()}
      />
    );
  }

  const { title, description, status } = item.data;
  return (
    <Screen edges={['bottom']}>
      <ItemForm
        defaultValues={{ title, description, status }}
        submitLabel="Save changes"
        onCancel={() => router.back()}
        onSubmit={async (values) => {
          await save.mutateAsync(values);
          router.back();
        }}
      />
    </Screen>
  );
}
