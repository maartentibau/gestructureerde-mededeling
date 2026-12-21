import { JsonPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { render, type RenderResult } from '@testing-library/angular';

import { ScreenService } from '../../services/screen.service';
import { ControlsComponent } from './controls.component';

@Component({
  selector: 'fa-icon',
  imports: [JsonPipe],
  template: ` <div>{{ icon() | json }}</div> `,
})
class MockFaIconComponent {
  readonly icon = input<string | string[] | undefined>();
}

describe('ControlsComponent', () => {
  let component: ControlsComponent;
  let fixture: ComponentFixture<ControlsComponent>;

  beforeEach(async () => {
    ({ component, fixture } = await setup());
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe.skip('rendering component', () => {
    it('should match snapshot', () => {
      // act
      fixture.detectChanges();

      // check
      expect(fixture.nativeElement).toMatchSnapshot();
    });
  });

  describe('buttons', () => {
    it('should have no buttons when no input is set', () => {
      expect(component.buttons()).toEqual([]);
    });

    it('should list the enabled buttons in a fixed order', () => {
      // prepare
      fixture.componentRef.setInput('copyOgm', true);
      fixture.componentRef.setInput('refresh', true);
      fixture.componentRef.setInput('copyNumber', true);

      // check
      expect(component.buttons().map(({ id }) => id)).toEqual(['refresh', 'copy-number', 'copy-ogm']);
    });

    it('should give only the copy buttons the clipboard text of the ogm', () => {
      // prepare
      fixture.componentRef.setInput('refresh', true);
      fixture.componentRef.setInput('copyNumber', true);
      fixture.componentRef.setInput('copyOgm', true);
      fixture.componentRef.setInput('ogm', { number: '123456789002', numberFormat: '+++123/4567/89002+++' });

      // check
      expect(component.buttons().map(({ copy, clipboardText }) => ({ copy, clipboardText }))).toEqual([
        { copy: false, clipboardText: null },
        { copy: true, clipboardText: '123456789002' },
        { copy: true, clipboardText: '+++123/4567/89002+++' },
      ]);
    });

    it('should call the matching handler when a button is clicked', () => {
      // prepare
      fixture.componentRef.setInput('refresh', true);
      fixture.componentRef.setInput('copyNumber', true);
      fixture.componentRef.setInput('copyOgm', true);
      const refreshEmit = vi.spyOn(component.refreshClick, 'emit');
      const copyNumberEmit = vi.spyOn(component.copyNumberClick, 'emit');
      const copyOgmEmit = vi.spyOn(component.copyOgmClick, 'emit');

      // act
      component.buttons().forEach((button) => {
        button.click();
      });

      // check
      expect(refreshEmit).toHaveBeenCalledOnce();
      expect(copyNumberEmit).toHaveBeenCalledWith('Nummer gekopieerd naar klembord');
      expect(copyOgmEmit).toHaveBeenCalledWith('Mededeling gekopieerd naar klembord');
    });
  });

  describe('ngOnDestroy', () => {
    it('should call destroy method', () => {
      // prepare
      const destroy = vi.spyOn(component.clipboard, 'destroy');

      // act
      component.ngOnDestroy();

      // check
      expect(destroy).toHaveBeenCalled();
    });
  });

  describe('refreshClickHandler', () => {
    it('should emit refreshClick', () => {
      // prepare
      const emit = vi.spyOn(component.refreshClick, 'emit');

      // act
      component.refreshClickHandler();

      // check
      expect(emit).toHaveBeenCalled();
    });
  });

  describe('copyNumberClickHandler', () => {
    it('should emit refreshClick', () => {
      // prepare
      const message: string = 'Nummer gekopieerd naar klembord';
      const emit = vi.spyOn(component.copyNumberClick, 'emit');

      // act
      component.copyNumberClickHandler();

      // check
      expect(emit).toHaveBeenCalledWith(message);
    });
  });

  describe('copyOgmClickHandler', () => {
    it('should emit refreshClick', () => {
      // prepare
      const message: string = 'Mededeling gekopieerd naar klembord';
      const emit = vi.spyOn(component.copyOgmClick, 'emit');

      // act
      component.copyOgmClickHandler();

      // check
      expect(emit).toHaveBeenCalledWith(message);
    });
  });
});

async function setup(): Promise<
  RenderResult<ControlsComponent> & { component: ControlsComponent; titleService: Title }
> {
  const renderResult = await render(ControlsComponent, {
    importOverrides: [{ replace: FontAwesomeModule, with: MockFaIconComponent }],
    providers: [
      { provide: ScreenService, useValue: { observerBreakpoints: (): unknown => ({ pipe: vi.fn() }) } },
      { provide: FaIconLibrary, useValue: { addIcons: vi.fn() } },
    ],
  });

  const titleService = TestBed.inject(Title);

  return {
    ...renderResult,
    component: renderResult.fixture.componentInstance,
    titleService,
  };
}
