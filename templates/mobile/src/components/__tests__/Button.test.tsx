import { fireEvent, render, screen } from '@testing-library/react-native';

import { ThemeProvider } from '@/theme';
import { Button } from '../Button';

describe('<Button />', () => {
  it('renders its title and handles presses', async () => {
    const onPress = jest.fn();
    await render(
      <ThemeProvider>
        <Button title="Save" onPress={onPress} />
      </ThemeProvider>,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not fire when disabled', async () => {
    const onPress = jest.fn();
    await render(
      <ThemeProvider>
        <Button title="Save" onPress={onPress} disabled />
      </ThemeProvider>,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    expect(onPress).not.toHaveBeenCalled();
  });
});
