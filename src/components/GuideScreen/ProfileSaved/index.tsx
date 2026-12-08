'use client';
import { useStrings } from '@/lib/i18n';
import { Icon } from '../../Icon';

/** Back from "About you": a short confirmation in place of the offer. */
export function ProfileSaved() {
  const strings = useStrings();

  return (
    <p className="cap profile-saved m-enter" role="status">
      <Icon name="check-bold" size={18} /> {strings.profileSaved}
    </p>
  );
}
