import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import { TAB_CLASS, TAB_LIST_CLASS } from './tab-styles';

export interface Tab {
  id: string;
  label: string;
  content: ReactNode;
}

const ARROW_STEP: Partial<Record<string, number>> = { ArrowRight: 1, ArrowLeft: -1 };

interface TabButtonProps {
  ids: { key: string; tab: string; panel: string };
  selected: boolean;
  onSelect: (key: string) => void;
  children: ReactNode;
}

function TabButton({ ids, selected, onSelect, children }: TabButtonProps) {
  return (
    <button
      id={ids.tab}
      type="button"
      role="tab"
      aria-selected={selected}
      aria-controls={ids.panel}
      tabIndex={selected ? 0 : -1}
      onClick={() => onSelect(ids.key)}
      className={TAB_CLASS}
    >
      {children}
    </button>
  );
}

type TabPanelProps = Pick<TabButtonProps, 'ids' | 'selected' | 'children'>;

function TabPanel({ ids, selected, children }: TabPanelProps) {
  return (
    <div id={ids.panel} role="tabpanel" aria-labelledby={ids.tab} hidden={!selected}>
      <div className="flex flex-col gap-6">{children}</div>
    </div>
  );
}

/** Tab di sebelah kiri atau kanan, berputar di ujung; `undefined` untuk tombol lain. */
function neighbourOf(tabs: Tab[], active: string | undefined, key: string): Tab | undefined {
  const step = ARROW_STEP[key];
  if (!step) return undefined;
  const index = tabs.findIndex((tab) => tab.id === active);
  return tabs[(index + step + tabs.length) % tabs.length];
}

interface TabsProps {
  label: string;
  tabs: Tab[];
  /** Hanya pasang isi tab yang dipilih; isinya tidak boleh menyimpan state sendiri. */
  activeOnly?: boolean;
}

/**
 * Tab di dalam satu halaman. Secara bawaan panel yang tidak dipilih hanya disembunyikan, supaya
 * isian yang belum disimpan tidak hilang saat berpindah tab.
 */
export function Tabs({ label, tabs, activeOnly = false }: TabsProps) {
  const [active, setActive] = useState(tabs[0]?.id);
  const base = useId();
  const idsOf = (tab: Tab) => ({
    key: tab.id,
    tab: `${base}tab-${tab.id}`,
    panel: `${base}panel-${tab.id}`,
  });
  const move = (event: KeyboardEvent) => {
    const next = neighbourOf(tabs, active, event.key);
    if (!next) return;
    setActive(next.id);
    document.getElementById(idsOf(next).tab)?.focus();
  };

  return (
    <>
      <div role="tablist" aria-label={label} onKeyDown={move} className={TAB_LIST_CLASS}>
        {tabs.map((tab) => (
          <TabButton
            key={tab.id}
            ids={idsOf(tab)}
            selected={tab.id === active}
            onSelect={setActive}
          >
            {tab.label}
          </TabButton>
        ))}
      </div>
      {tabs.map((tab) => (
        <TabPanel key={tab.id} ids={idsOf(tab)} selected={tab.id === active}>
          {activeOnly && tab.id !== active ? null : tab.content}
        </TabPanel>
      ))}
    </>
  );
}
