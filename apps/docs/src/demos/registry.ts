import type * as React from 'react';

export interface Demo {
  id: string;
  title: string;
  group: 'Layout' | 'Inputs' | 'Data display' | 'Feedback' | 'Surfaces' | 'Navigation' | 'WoW';
  /** MUI component(s) this mirrors, for the docs header */
  mui?: string;
  Component: React.ComponentType;
}

const modules = import.meta.glob<{ default: Demo }>('./*.demo.tsx', { eager: true });

const ORDER: Demo['group'][] = ['Layout', 'Inputs', 'Data display', 'Feedback', 'Surfaces', 'Navigation', 'WoW'];

export const demos: Demo[] = Object.values(modules)
  .map((m) => m.default)
  .sort((a, b) => ORDER.indexOf(a.group) - ORDER.indexOf(b.group) || a.title.localeCompare(b.title));
