import { Pipe, type PipeTransform } from '@angular/core';

@Pipe({
  name: 'stringToArray',
  standalone: true,
})
export class StringToArrayPipe implements PipeTransform {
  transform(value: number | string | null | undefined): string[] {
    if ((value && typeof value === 'string') || typeof value === 'number') {
      return Array.from(String(value));
    }

    return [];
  }
}
