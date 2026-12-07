import { useState } from 'react';

/** Preferensi tampilan per perangkat, bukan data sesi; karena itu cukup di localStorage. */
const KEY = 'ojek.menu-collapsed';

export function useCollapsedMenu(): [boolean, () => void] {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(KEY) === 'true');
  const toggle = () => {
    localStorage.setItem(KEY, String(!collapsed));
    setCollapsed(!collapsed);
  };
  return [collapsed, toggle];
}
