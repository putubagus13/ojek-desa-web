import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import type { AccountFilter } from '../api';
import { ACCOUNT_STATUS_LABEL } from '../driver.rules';

const MAX_SEARCH_LENGTH = 50;

interface DriverSearchProps {
  filter: AccountFilter;
  onChange: (filter: AccountFilter) => void;
}

export function DriverSearch({ filter, onChange }: DriverSearchProps) {
  const [text, setText] = useState(filter.q);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onChange({ ...filter, page: 1, q: text.trim() });
  };

  return (
    <form role="search" onSubmit={submit} className="flex flex-wrap gap-2">
      <Input
        aria-label="Cari nama, nomor, atau plat"
        placeholder="Cari nama, nomor, atau plat"
        maxLength={MAX_SEARCH_LENGTH}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="sm:w-72"
      />
      <Button type="submit" variant="outline">
        Cari
      </Button>
      <Select
        aria-label="Status akun"
        value={filter.accountStatus}
        onChange={(event) => onChange({ ...filter, page: 1, accountStatus: event.target.value })}
        className="sm:w-52"
      >
        <option value="">Semua status akun</option>
        {Object.entries(ACCOUNT_STATUS_LABEL).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>
    </form>
  );
}
