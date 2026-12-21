import { Breakpoints } from '@angular/cdk/layout';
import { AsyncPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  type OnDestroy,
  output,
  type Signal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faCommentDots, faMoneyCheck, faSyncAlt } from '@fortawesome/free-solid-svg-icons';
import ClipboardJS from 'clipboard';
import { type Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { type OgmData } from '../../ogm.model';
import { ScreenService } from '../../services/screen.service';

export type ControlButton = {
  id: 'refresh' | 'copy-number' | 'copy-ogm';
  label: string;
  icon: IconProp;
  /** A copy button carries the ogm-copy class that ClipboardJS listens to. */
  copy: boolean;
  clipboardText: string | null;
  click: () => void;
};

@Component({
  selector: 'ogm-controls',
  imports: [AsyncPipe, MatButtonModule, FontAwesomeModule],
  templateUrl: './controls.component.html',
  styleUrl: './controls.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ControlsComponent implements OnDestroy {
  readonly #screenService: ScreenService = inject(ScreenService);
  readonly #faIconLibrary: FaIconLibrary = inject(FaIconLibrary);

  readonly refresh = input<boolean>(false);
  readonly copyNumber = input<boolean>(false);
  readonly copyOgm = input<boolean>(false);
  readonly ogm = input<OgmData | null>(null);

  readonly refreshClick = output();
  readonly copyNumberClick = output<string>();
  readonly copyOgmClick = output<string>();

  readonly buttons: Signal<ControlButton[]> = computed(() => {
    const buttons: ControlButton[] = [];

    if (this.refresh()) {
      buttons.push({
        id: 'refresh',
        label: 'Vernieuwen',
        icon: ['fas', 'sync-alt'],
        copy: false,
        clipboardText: null,
        click: (): void => {
          this.refreshClickHandler();
        },
      });
    }

    if (this.copyNumber()) {
      buttons.push({
        id: 'copy-number',
        label: 'Kopieer nummer',
        icon: ['fas', 'comment-dots'],
        copy: true,
        clipboardText: this.ogm()?.number ?? null,
        click: (): void => {
          this.copyNumberClickHandler();
        },
      });
    }

    if (this.copyOgm()) {
      buttons.push({
        id: 'copy-ogm',
        label: 'Kopieer mededeling',
        icon: ['fas', 'money-check'],
        copy: true,
        clipboardText: this.ogm()?.numberFormat ?? null,
        click: (): void => {
          this.copyOgmClickHandler();
        },
      });
    }

    return buttons;
  });

  readonly isSmallScreen$: Observable<boolean>;
  readonly clipboard: ClipboardJS;

  constructor() {
    this.isSmallScreen$ = this.#screenService
      .observerBreakpoints()
      .pipe(map((breakpoints: Record<string, boolean>) => breakpoints[Breakpoints.XSmall]));

    this.clipboard = new ClipboardJS('.ogm-copy');

    this.#faIconLibrary.addIcons(faSyncAlt, faCommentDots, faMoneyCheck);
  }

  ngOnDestroy(): void {
    this.clipboard.destroy();
  }

  refreshClickHandler(): void {
    this.refreshClick.emit();
  }

  copyNumberClickHandler(): void {
    this.copyNumberClick.emit('Nummer gekopieerd naar klembord');
  }

  copyOgmClickHandler(): void {
    this.copyOgmClick.emit('Mededeling gekopieerd naar klembord');
  }
}
