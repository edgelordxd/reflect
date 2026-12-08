'use client';
import { useEffect, useState } from 'react';
import { useStrings } from '@/lib/i18n';
import { loadProfile } from '@/lib/profile';
import type { Profile } from '@/types/profile';

/** The saved "About you" answers, read once the screen is in the browser. */
export function useLogic() {
  const strings = useStrings();
  const [profile, setProfile] = useState<Profile>({});

  useEffect(() => {
    setProfile(loadProfile()); // eslint-disable-line react-hooks/set-state-in-effect -- localStorage exists only in the browser
  }, []);

  return { strings, profile };
}
