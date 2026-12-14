'use client';

import AdminFilterDropdown from './AdminFilterDropdown';

export type SearchField = 'name' | 'slug' | 'id';

const DEFAULT_LABELS: Record<SearchField, string> = {
  name: '名稱',
  slug: 'Slug',
  id: 'ID',
};

const FIELDS: SearchField[] = ['name', 'slug', 'id'];

interface SearchFieldDropdownProps {
  value: SearchField;
  onChange: (v: SearchField) => void;
  labels?: Partial<Record<SearchField, string>>;
}

export default function SearchFieldDropdown({ value, onChange, labels }: SearchFieldDropdownProps) {
  const resolvedLabels = { ...DEFAULT_LABELS, ...labels };

  return (
    <AdminFilterDropdown
      variant="field"
      value={value}
      onChange={(v) => onChange(v as SearchField)}
      triggerLabel={resolvedLabels[value]}
      options={FIELDS.map((field) => ({ value: field, label: resolvedLabels[field] }))}
    />
  );
}
