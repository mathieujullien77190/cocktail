export type Tab = { id: string; label: string }
export type TabsProps = { tabs: Tab[]; value: string; onChange: (id: string) => void }
