import { Breakpoints } from '@angular/cdk/layout';
import { AsyncPipe } from '@angular/common';
import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faCheckCircle, faCog, faStar } from '@fortawesome/free-solid-svg-icons';
import { type Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { DEFAULT_TITLE } from '../../core/core.constants';
import { ScreenService } from '../../core/services/screen.service';

@Component({
  selector: 'ogm-main',
  imports: [AsyncPipe, MatButtonModule, FontAwesomeModule, RouterLink],
  templateUrl: './main.component.html',
  styleUrl: './main.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class MainComponent {
  readonly #screenService: ScreenService = inject(ScreenService);
  readonly #faIconLibrary: FaIconLibrary = inject(FaIconLibrary);
  readonly #title: Title = inject(Title);

  readonly isSmallScreen$: Observable<boolean>;

  constructor() {
    this.#title.setTitle(DEFAULT_TITLE);

    this.isSmallScreen$ = this.#screenService
      .observerBreakpoints()
      .pipe(
        map(
          (breakpoints: Partial<Record<string, boolean>>) =>
            breakpoints[Breakpoints.XSmall] === true || breakpoints[Breakpoints.Small] === true,
        ),
      );

    this.#faIconLibrary.addIcons(faCheckCircle, faCog, faStar);
  }
}
