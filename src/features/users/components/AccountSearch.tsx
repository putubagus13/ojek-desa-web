import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const MAX_SEARCH_LENGTH = 50;

export function AccountSearch({ onSearch }: { onSearch: (q: string) => void }) {
  const [text, setText] = useState('');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSearch(text.trim());
  };

  return (
    <form role="search" onSubmit={submit} className="flex gap-2">
      <Input
        aria-label="Cari username atau nama"
        placeholder="Cari username atau nama"
        maxLength={MAX_SEARCH_LENGTH}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <Button type="submit" variant="outline">
        Cari
      </Button>
    </form>
  );
}
