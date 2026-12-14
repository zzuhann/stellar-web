'use client';

import AdminFilterDropdown, { type FilterOption } from './AdminFilterDropdown';

const STATUS_OPTIONS: FilterOption[] = [
  { value: '', label: '全部狀態' },
  { value: 'pending', label: '待審核' },
  { value: 'approved', label: '已通過' },
  { value: 'rejected', label: '已拒絕' },
];

interface StatusDropdownProps {
  value: string;
  onChange: (v: string) => void;
  options?: FilterOption[];
}

export default function StatusDropdown({ value, onChange, options }: StatusDropdownProps) {
  return (
    <AdminFilterDropdown
      variant="status"
      value={value}
      onChange={onChange}
      options={options ?? STATUS_OPTIONS}
    />
  );
}
