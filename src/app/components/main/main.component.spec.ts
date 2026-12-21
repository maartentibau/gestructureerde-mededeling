import { JsonPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { type ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { render, type RenderResult } from '@testing-library/angular';

import { ScreenService } from '../../core/services/screen.service';
import { MainComponent } from './main.component';

@Component({
  selector: 'fa-icon',
  imports: [JsonPipe],
  template: ` <div>{{ icon() | json }}</div> `,
})
class MockFaIconComponent {
  readonly icon = input<string | string[] | undefined>();
}

describe('MainComponent', () => {
  let component: MainComponent;
  let fixture: ComponentFixture<MainComponent>;

  beforeEach(async () => {
    ({ component, fixture } = await setup());
  });

  describe('create & render', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it.skip('should render', () => {
      // act
      fixture.detectChanges();

      // check
      expect(fixture.nativeElement).toMatchSnapshot();
    });
  });
});

async function setup(): Promise<RenderResult<MainComponent> & { component: MainComponent }> {
  const renderResult = await render(MainComponent, {
    importOverrides: [{ replace: FontAwesomeModule, with: MockFaIconComponent }],
    providers: [
      { provide: ScreenService, useValue: { observerBreakpoints: (): unknown => ({ pipe: vi.fn() }) } },
      { provide: FaIconLibrary, useValue: { addIcons: vi.fn() } },
      provideRouter([]),
    ],
  });

  return {
    ...renderResult,
    component: renderResult.fixture.componentInstance,
  };
}
