'use client';
import { createContext } from 'react';

/** The open guide's id, so blocks deep inside (checklists) can keep their state with it. */
export const GuideIdContext = createContext<string | null>(null);
