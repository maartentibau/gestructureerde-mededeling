import { Injectable } from '@angular/core';

export const OGM_EMPTY = '+++   /    /     +++';

@Injectable({
  providedIn: 'root',
})
export class OgmService {
  init(): string {
    return OGM_EMPTY;
  }

  generate(start: string = '', format: boolean = false): string {
    let ogm = start ? start.padEnd(10, '0') : this.generateRandomOgm();

    const modulo: number = Number(ogm) % 97;

    if (modulo === 0) {
      ogm = `${ogm}97`;
    } else {
      ogm = ogm + modulo.toString().padStart(2, '0');
    }

    return format ? this.format(ogm) : ogm;
  }

  format(ogm: string): string {
    return `+++${ogm.substring(0, 3)}/${ogm.substring(3, 7)}/${ogm.substring(7)}+++`;
  }

  validate(ogm: string): boolean {
    const parsedOgm = ogm.replace(/[^0-9]/gu, '');

    return this.generate(parsedOgm.substring(0, 10)) === parsedOgm;
  }

  clean(ogm: string): string {
    return ogm ? ogm.replace(/[^0-9]/gu, '') : '';
  }

  generateRandomOgm(): string {
    return Array.from({ length: 10 }, () => this.generateRandomNumber()).join('');
  }

  generateRandomNumber(min: number = 0, max: number = 9): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
}
