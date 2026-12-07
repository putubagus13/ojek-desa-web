import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

/** Memilih di `Select` atau `Combobox`: buka tombolnya, lalu klik pilihan menurut teksnya. */
export async function choose(trigger: HTMLElement, option: string): Promise<void> {
  await userEvent.click(trigger);
  await userEvent.click(await screen.findByRole('option', { name: option }));
}
