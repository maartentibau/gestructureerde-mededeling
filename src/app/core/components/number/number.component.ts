import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { StringToArrayPipe } from '../../string-to-array.pipe';

@Component({
  selector: 'ogm-number',
  imports: [NgClass, StringToArrayPipe],
  templateUrl: './number.component.html',
  styleUrl: './number.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NumberComponent {
  readonly ogm = input<string | null>(null);
  readonly isValid = input<boolean | null>(null);
}
