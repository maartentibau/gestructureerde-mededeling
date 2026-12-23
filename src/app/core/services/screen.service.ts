import { BreakpointObserver, Breakpoints, type BreakpointState } from '@angular/cdk/layout';
import { inject, Injectable } from '@angular/core';
import { type Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ScreenService {
  readonly #breakpointObserver = inject(BreakpointObserver);

  observerBreakpoints(): Observable<Record<string, boolean>> {
    return this.#breakpointObserver
      .observe([Breakpoints.XSmall, Breakpoints.Small, Breakpoints.Medium])
      .pipe(map((result: BreakpointState) => result.breakpoints));
  }
}
