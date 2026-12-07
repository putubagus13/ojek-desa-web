import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { choose } from '@/test/choose';
import { Combobox } from './combobox';

const OPTIONS = [
  { value: 'l-pasar', label: 'Pasar Desa' },
  { value: 'l-sd', label: 'SD Negeri 1' },
  { value: 'l-balai', label: 'Balai Banjar' },
];

function Harness({ seen }: { seen: string[] }) {
  const [value, setValue] = useState('');
  return (
    <>
      <label htmlFor="pickup">Jemput</label>
      <Combobox
        id="pickup"
        value={value}
        options={OPTIONS}
        footer={{ value: 'FREE', label: 'Titik bebas' }}
        placeholder="Pilih patokan"
        searchPlaceholder="Cari patokan"
        onChange={(next) => {
          seen.push(next);
          setValue(next);
        }}
      />
    </>
  );
}

const open = () => userEvent.click(screen.getByLabelText('Jemput'));
const search = (text: string) => userEvent.type(screen.getByPlaceholderText('Cari patokan'), text);
const shown = () => screen.getAllByRole('option').map((option) => option.textContent);

describe('Combobox', () => {
  it('menampilkan petunjuk sebelum dipilih, lalu nama pilihannya', async () => {
    render(<Harness seen={[]} />);
    expect(screen.getByLabelText('Jemput')).toHaveTextContent('Pilih patokan');

    await choose(screen.getByLabelText('Jemput'), 'Balai Banjar');

    expect(screen.getByLabelText('Jemput')).toHaveTextContent('Balai Banjar');
    expect(screen.queryByRole('option')).toBeNull();
  });

  it('menyaring sambil diketik; Enter memilih hasil pertama', async () => {
    const seen: string[] = [];
    render(<Harness seen={seen} />);
    await open();

    await search('negeri');
    expect(shown()).toEqual(['SD Negeri 1', 'Titik bebas']);
    await userEvent.keyboard('{Enter}');

    expect(seen).toEqual(['l-sd']);
  });

  it('hanya mencari di nama, bukan di id; pilihan bawah tetap ada', async () => {
    const seen: string[] = [];
    render(<Harness seen={seen} />);
    await open();

    await search('l-');

    expect(screen.getByText('Tidak ada yang cocok.')).toBeInTheDocument();
    expect(shown()).toEqual(['Titik bebas']);
    await userEvent.click(screen.getByRole('option', { name: 'Titik bebas' }));
    expect(seen).toEqual(['FREE']);
  });
});
