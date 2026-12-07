import type { UseFormRegisterReturn } from 'react-hook-form';
import { FormField } from '@/components/shared/FormField';
import type { PickerProps } from '@/components/ui/picker';
import { Select } from '@/components/ui/select';
import { ASSIGNABLE_ROLES, ROLE_LABELS } from '../schemas';

const ROLE_OPTIONS = ASSIGNABLE_ROLES.map((role) => ({ value: role, label: ROLE_LABELS[role] }));

interface RoleFieldsProps {
  roleField: Omit<PickerProps, 'options'>;
  dispatchField: UseFormRegisterReturn;
  /** Izin dispatch manual hanya berlaku untuk ADMIN. */
  showDispatch: boolean;
}

export function RoleFields({ roleField, dispatchField, showDispatch }: RoleFieldsProps) {
  return (
    <>
      <FormField id="role" label="Peran">
        <Select id="role" {...roleField} options={ROLE_OPTIONS} />
      </FormField>
      {showDispatch && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" {...dispatchField} />
          Boleh dispatch manual
        </label>
      )}
    </>
  );
}
