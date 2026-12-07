import { render, screen } from '@testing-library/react';
import { useState } from 'react';
import { choose } from '@/test/choose';
import { Select } from './select';

const OPTIONS = [
  { value: '', label: 'Semua status' },
  { value: 'READY', label: 'Siap' },
  { value: 'BUSY', label: 'Mengantar' },
];

function Harness({ initial = '', seen }: { initial?: string; seen: string[] }) {
  const [value, setValue] = useState(initial);
  return (
    <form>
      <label htmlFor="status">Status</label>
      <Select
        id="status"
        value={value}
        options={OPTIONS}
        onChange={(next) => {
          seen.push(next);
          setValue(next);
        }}
      />
    </form>
  );
}

describe('Select', () => {
  it('menampilkan pilihan yang sedang berlaku, terhubung ke labelnya', () => {
    render(<Harness initial="BUSY" seen={[]} />);

    expect(screen.getByLabelText('Status')).toHaveTextContent('Mengantar');
  });

  it('mengirim nilai pilihan, termasuk kembali ke pilihan kosong', async () => {
    const seen: string[] = [];
    render(<Harness seen={seen} />);

    await choose(screen.getByLabelText('Status'), 'Siap');
    await choose(screen.getByLabelText('Status'), 'Semua status');

    expect(seen).toEqual(['READY', '']);
    expect(screen.getByLabelText('Status')).toHaveTextContent('Semua status');
  });
});
