import { ChangeDetectionStrategy, Component, inject, type OnInit, signal } from '@angular/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Title } from '@angular/platform-browser';

import { ControlsComponent } from '../../core/components/controls/controls.component';
import { NumberComponent } from '../../core/components/number/number.component';
import { DEFAULT_TITLE } from '../../core/core.constants';
import { type OgmData } from '../../core/ogm.model';
import { OgmService } from '../../core/services/ogm.service';

@Component({
  selector: 'ogm-generate',
  imports: [NumberComponent, ControlsComponent, MatSnackBarModule],
  templateUrl: './generate.component.html',
  styleUrl: './generate.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GenerateComponent implements OnInit {
  readonly #ogmService: OgmService = inject(OgmService);
  readonly #snackBar: MatSnackBar = inject(MatSnackBar);
  readonly #title: Title = inject(Title);

  readonly ogm = signal<OgmData | null>(null);

  constructor() {
    this.#title.setTitle(`${DEFAULT_TITLE} - Genereer een willekeurig gestructureerde mededeling`);
  }

  ngOnInit(): void {
    this.refreshClickHandler();
  }

  refreshClickHandler(): void {
    const ogmNumber = this.#ogmService.generate();
    const ogmNumberFormat = this.#ogmService.format(ogmNumber);

    this.ogm.set({ number: ogmNumber, numberFormat: ogmNumberFormat });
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
