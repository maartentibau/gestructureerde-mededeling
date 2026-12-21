import { Pipe, type PipeTransform } from '@angular/core';

@Pipe({
  name: 'stringToArray',
  standalone: true,
})
export class StringToArrayPipe implements PipeTransform {
  transform(value: number | string | null | undefined): string[] {
    if ((typeof value === 'string' && value !== '') || typeof value === 'number') {
      return Array.from(String(value));
    }

    return [];
  }
}
