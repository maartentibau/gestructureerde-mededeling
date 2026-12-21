import { Breakpoints } from '@angular/cdk/layout';
import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faCheckCircle, faCog, faStar } from '@fortawesome/free-solid-svg-icons';
import { type Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { ScreenService } from '../../services/screen.service';
import { type MainNavigation, type NavigationEntity, NavigationLabel } from './navigation.model';

export const APP_NAVIGATION: NavigationEntity[] = [
  {
    path: ['/create'],
    label: { long: 'Zelf mededeling maken', short: 'Zelf maken' },
    icon: ['fas', 'star'],
    title: 'Maak uw eigen gestructureerde mededeling',
  },
  {
    path: ['/generate'],
    label: { long: 'Genereer mededeling', short: 'Genereren' },
    icon: ['fas', 'cog'],
    title: 'Genereer een willekeurige gestructureerde mededeling',
  },
  {
    path: ['/validate'],
    label: { long: 'Controleer mededeling', short: 'Controleren' },
    icon: ['fas', 'check-circle'],
    title: 'Controleer een willekeurige',
  },
];

@Component({
  selector: 'ogm-navigation',
  imports: [
    MatToolbarModule,
    MatButtonModule,
    AsyncPipe,
    FontAwesomeModule,
    MatButtonModule,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './navigation.component.html',
  styleUrl: './navigation.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavigationComponent {
  readonly navigation$: Observable<MainNavigation>;
  readonly isSmallScreen$: Observable<boolean>;
  readonly appTitle$: Observable<string>;

  readonly #screenService: ScreenService = inject(ScreenService);
  readonly #faIconLibrary: FaIconLibrary = inject(FaIconLibrary);

  constructor() {
    this.isSmallScreen$ = this.#screenService
      .observerBreakpoints()
      .pipe(
        map((breakpoints: Record<string, boolean>) =>
          Boolean(breakpoints[Breakpoints.XSmall] || breakpoints[Breakpoints.Small]),
        ),
      );

    this.navigation$ = this.#screenService.observerBreakpoints().pipe(
      map((breakpoints: Record<string, boolean>) => {
        const labelSize: NavigationLabel =
          breakpoints[Breakpoints.XSmall] || breakpoints[Breakpoints.Small] || breakpoints[Breakpoints.Medium]
            ? NavigationLabel.Short
            : NavigationLabel.Long;

        return APP_NAVIGATION.map((navigation: NavigationEntity) => ({
          ...navigation,
          label: navigation.label[labelSize],
        }));
      }),
    );

    this.appTitle$ = this.#screenService
      .observerBreakpoints()
      .pipe(
        map((breakpoints: Record<string, boolean>) =>
          breakpoints[Breakpoints.XSmall] ? 'OGM' : 'Gestructureerde Mededeling - OGM',
        ),
      );

    this.#faIconLibrary.addIcons(faCheckCircle, faCog, faStar);
  }
}
