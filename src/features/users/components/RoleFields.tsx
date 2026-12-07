import type { UseFormRegisterReturn } from 'react-hook-form';
import { FormField } from '@/components/shared/FormField';
import { Select } from '@/components/ui/select';
import { ASSIGNABLE_ROLES, ROLE_LABELS } from '../schemas';

interface RoleFieldsProps {
  roleField: UseFormRegisterReturn;
  dispatchField: UseFormRegisterReturn;
  /** Izin dispatch manual hanya berlaku untuk ADMIN. */
  showDispatch: boolean;
}

export function RoleFields({ roleField, dispatchField, showDispatch }: RoleFieldsProps) {
  return (
    <>
      <FormField id="role" label="Peran">
        <Select id="role" {...roleField}>
          {ASSIGNABLE_ROLES.map((role) => (
            <option key={role} value={role}>
              {ROLE_LABELS[role]}
            </option>
          ))}
        </Select>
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
