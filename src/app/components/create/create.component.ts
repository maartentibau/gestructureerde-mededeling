import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Title } from '@angular/platform-browser';

import { ControlsComponent } from '../../core/components/controls/controls.component';
import { InputComponent, type Ogm } from '../../core/components/input/input.component';
import { NumberComponent } from '../../core/components/number/number.component';
import { DEFAULT_TITLE } from '../../core/core.constants';
import { type OgmData } from '../../core/ogm.model';
import { OgmService } from '../../core/services/ogm.service';

@Component({
  selector: 'ogm-create',
  imports: [NumberComponent, InputComponent, ControlsComponent, MatSnackBarModule, FormsModule],
  templateUrl: './create.component.html',
  styleUrl: './create.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateComponent {
  readonly #ogmService: OgmService = inject(OgmService);
  readonly #snackBar: MatSnackBar = inject(MatSnackBar);
  readonly #title: Title = inject(Title);

  readonly ogm = signal<OgmData | null>({ number: null, numberFormat: this.#ogmService.init() });

  constructor() {
    this.#title.setTitle(`${DEFAULT_TITLE} - Zelf een gestructureerde mededeling maken`);
  }

  handleOgmChange({ ogm }: Ogm): void {
    const cleanOgm = this.#ogmService.clean(ogm ?? '');

    this.ogm.set(
      cleanOgm === ''
        ? { number: null, numberFormat: this.#ogmService.init() }
        : { number: cleanOgm, numberFormat: ogm },
    );
  }

  copyNumberClickHandler(message: string): void {
    this.showSnackbarMessage(message);
  }

  copyOgmClickHandler(message: string): void {
    this.showSnackbarMessage(message);
  }

  showSnackbarMessage(message?: string): void {
    if (message !== undefined && message !== '') {
      this.#snackBar.open(message, '', {
        panelClass: 'center-clipboard-text',
        verticalPosition: 'top',
        duration: 750,
      });
    }
  }
}
