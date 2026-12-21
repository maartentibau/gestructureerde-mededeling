import { type IconProp } from '@fortawesome/fontawesome-svg-core';

export type NavigationLabel = 'long' | 'short';

export type NavigationEntity = {
  path: string[];
  label: Record<NavigationLabel, string>;
  icon: IconProp;
  title: string;
};

export type MainNavigation = {
  path: string[];
  label: string;
  icon: IconProp;
  title: string;
}[];
