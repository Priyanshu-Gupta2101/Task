import { router } from 'expo-router';

import { Screen } from '@/components';
import { ItemForm } from '@/features/items/ItemForm';
import { useSaveItem } from '@/features/items/queries';

export default function NewItemScreen() {
  const save = useSaveItem();
  return (
    <Screen edges={['bottom']}>
      <ItemForm
        submitLabel="Create item"
        onCancel={() => router.back()}
        onSubmit={async (values) => {
          const item = await save.mutateAsync(values);
          router.replace({ pathname: '/items/[id]', params: { id: item.id } });
        }}
      />
    </Screen>
  );
}
