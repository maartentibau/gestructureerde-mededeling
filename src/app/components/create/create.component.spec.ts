import { JsonPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Title } from '@angular/platform-browser';
import { render, type RenderResult } from '@testing-library/angular';
import { type MockInstance } from 'vitest';

import { ControlsComponent } from '../../core/components/controls/controls.component';
import { InputComponent, type Ogm } from '../../core/components/input/input.component';
import { NumberComponent } from '../../core/components/number/number.component';
import { DEFAULT_TITLE } from '../../core/core.constants';
import { type OgmData } from '../../core/ogm.model';
import { OGM_EMPTY } from '../../core/services/ogm.service';
import { CreateComponent } from './create.component';

@Component({
  selector: 'ogm-number',
  imports: [JsonPipe],
  template: `
    <div>{{ ogm() | json }}</div>
    <div>{{ isValid() | json }}</div>
  `,
})
class MockNumberComponent {
  readonly ogm = input<string | null>(null);
  readonly isValid = input<boolean | null>(null);
}

@Component({
  selector: 'ogm-input',
  imports: [JsonPipe],
  template: `
    <div>{{ validate() | json }}</div>
    <div>{{ placeholderMessage() | json }}</div>
  `,
})
class MockInputComponent {
  readonly validate = input<boolean>(false);
  readonly placeholderMessage = input<string>('');
}

@Component({
  selector: 'ogm-controls',
  imports: [JsonPipe],
  template: `
    <div>{{ refresh() | json }}</div>
    <div>{{ copyNumber() | json }}</div>
    <div>{{ copyOgm() | json }}</div>
    <div>{{ ogm() | json }}</div>
  `,
})
class MockControlsComponent {
  readonly refresh = input<boolean>(false);
  readonly copyNumber = input<boolean>(false);
  readonly copyOgm = input<boolean>(false);
  readonly ogm = input<OgmData | null>(null);
}

describe('CreateComponent', () => {
  let component: CreateComponent;
  let fixture: ComponentFixture<CreateComponent>;
  let titleService: Title;

  beforeEach(async () => {
    ({ fixture, component, titleService } = await setup());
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

  describe('constructor', () => {
    it('set the correct HTML title', () => {
      // prepare
      const title: string = `${DEFAULT_TITLE} - Zelf een gestructureerde mededeling maken`;
      const setTitle = vi.spyOn(titleService, 'setTitle');

      // act
      TestBed.createComponent(CreateComponent);

      // check
      expect(setTitle).toHaveBeenCalledWith(title);
    });
  });

  describe('ogmInputChangeHandler', () => {
    it('should set ogm value to undefined and call next on ogm$ stream with init numberFormat', () => {
      // prepare
      const setOgm = vi.spyOn(component.ogm, 'set');

      const ogmInputChange: Ogm = { ogm: OGM_EMPTY, isValid: null };

      // act
      component.handleOgmChange(ogmInputChange);

      // check
      expect(setOgm).toHaveBeenCalledWith({ number: null, numberFormat: OGM_EMPTY });
    });

    it('should set ogm with the correct data and call next on ogm$ stream with the numberFormat', () => {
      // prepare
      const ogm: OgmData = { number: '120000000002', numberFormat: '+++120/0000/00002+++' };
      const setOgm = vi.spyOn(component.ogm, 'set');

      const ogmInputChange: Ogm = { ogm: ogm.numberFormat, isValid: true };

      // act
      component.handleOgmChange(ogmInputChange);

      // check
      expect(setOgm).toHaveBeenCalledWith({
        number: '120000000002',
        numberFormat: '+++120/0000/00002+++',
      });
    });
  });

  describe('Copy number or OGM', () => {
    let showSnackbarMessage: MockInstance<CreateComponent['showSnackbarMessage']>;

    beforeEach(() => {
      showSnackbarMessage = vi.spyOn(component, 'showSnackbarMessage');
    });

    describe('copyNumberClickHandler', () => {
      it('should the correct copy message when called', () => {
        // prepare
        const message: string = 'Copy number!';

        // act
        component.copyNumberClickHandler(message);

        // check
        expect(showSnackbarMessage).toHaveBeenCalledWith(message);
      });
    });

    describe('copyOgmClickHandler', () => {
      it('should the correct copy message when called', () => {
        // prepare
        const message: string = 'Copy OGM!';

        // act
        component.copyOgmClickHandler(message);

        // check
        expect(showSnackbarMessage).toHaveBeenCalledWith(message);
      });
    });
  });
});

async function setup(): Promise<RenderResult<CreateComponent> & { component: CreateComponent; titleService: Title }> {
  const renderResult = await render(CreateComponent, {
    importOverrides: [
      { replace: NumberComponent, with: MockNumberComponent },
      { replace: InputComponent, with: MockInputComponent },
      { replace: ControlsComponent, with: MockControlsComponent },
      // The module provides a real MatSnackBar to the component; drop it so the mock below is used.
      { replace: MatSnackBarModule, with: [] },
    ],
    providers: [{ provide: MatSnackBar, useValue: { open: vi.fn() } }],
  });

  const titleService = TestBed.inject(Title);

  return {
    ...renderResult,
    component: renderResult.fixture.componentInstance,
    titleService,
  };
}
