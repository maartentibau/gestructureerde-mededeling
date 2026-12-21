import { JsonPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { MatSnackBar, type MatSnackBarConfig, MatSnackBarModule } from '@angular/material/snack-bar';
import { Title } from '@angular/platform-browser';
import { render, type RenderResult } from '@testing-library/angular';
import { type MockInstance } from 'vitest';

import { ControlsComponent } from '../../core/components/controls/controls.component';
import { NumberComponent } from '../../core/components/number/number.component';
import { DEFAULT_TITLE } from '../../core/core.constants';
import { type OgmData } from '../../core/ogm.model';
import { OgmService } from '../../core/services/ogm.service';
import { GenerateComponent } from './generate.component';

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

describe('GenerateComponent', () => {
  let component: GenerateComponent;
  let fixture: ComponentFixture<GenerateComponent>;
  let snackBar: MatSnackBar;
  let ogmService: OgmService;
  let titleService: Title;

  let generate: MockInstance<OgmService['generate']>;
  let format: MockInstance<OgmService['format']>;
  let open: MockInstance<MatSnackBar['open']>;

  const number: string = '123456789012';
  const numberFormat: string = '+++123/4567/89012+++';

  beforeEach(async () => {
    ({ component, fixture, snackBar, ogmService, titleService } = await setup());
  });

  beforeEach(() => {
    generate = vi.spyOn(ogmService, 'generate').mockReturnValueOnce(number);
    format = vi.spyOn(ogmService, 'format').mockReturnValueOnce(numberFormat);
    open = vi.spyOn(snackBar, 'open');
  });

  afterEach(() => {
    vi.resetAllMocks();
    vi.restoreAllMocks();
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
      const title: string = `${DEFAULT_TITLE} - Genereer een willekeurig gestructureerde mededeling`;
      const setTitle = vi.spyOn(titleService, 'setTitle');

      // act
      TestBed.createComponent(GenerateComponent);

      // check
      expect(setTitle).toHaveBeenCalledWith(title);
    });
  });

  describe('ngOnInit', () => {
    it('should call refresh method', () => {
      // prepare
      const refreshClickHandler = vi.spyOn(component, 'refreshClickHandler');

      // act
      component.ngOnInit();

      // check
      expect(refreshClickHandler).toHaveBeenCalled();
    });
  });

  describe('refreshClickHandler', () => {
    it('should refresh the current OGM number', () => {
      // prepare
      const expectedResult = {
        number,
        numberFormat,
      };

      // act
      component.refreshClickHandler();

      // check
      expect(generate).toHaveBeenCalled();
      expect(format).toHaveBeenCalled();
      expect(component.ogm()).toStrictEqual(expectedResult);
    });
  });

  describe('Copy number or OGM', () => {
    let showSnackbarMessage: MockInstance<GenerateComponent['showSnackbarMessage']>;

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

  describe('showSnackbarMessage', () => {
    const snackBarConfig = {
      panelClass: 'center-clipboard-text',
      verticalPosition: 'top',
      duration: 750,
    } satisfies Partial<MatSnackBarConfig>;

    it('should call open when a message is provided', () => {
      // prepare
      const message: string = 'Hello World!';

      // act
      component.showSnackbarMessage(message);

      // check
      expect(open).toHaveBeenCalledWith(message, '', snackBarConfig);
    });

    it('should NOT call open when no message is provided', () => {
      // prepare
      const message: string = '';

      // act
      component.showSnackbarMessage(message);

      // check
      expect(open).not.toHaveBeenCalled();
    });
  });
});

async function setup(): Promise<
  RenderResult<GenerateComponent> & {
    component: GenerateComponent;
    snackBar: MatSnackBar;
    ogmService: OgmService;
    titleService: Title;
  }
> {
  const renderResult = await render(GenerateComponent, {
    importOverrides: [
      { replace: NumberComponent, with: MockNumberComponent },
      { replace: ControlsComponent, with: MockControlsComponent },
      // The module provides a real MatSnackBar to the component; drop it so the mock below is used.
      { replace: MatSnackBarModule, with: [] },
    ],
    providers: [{ provide: MatSnackBar, useValue: { open: vi.fn() } }],
  });

  const snackBar = TestBed.inject(MatSnackBar);
  const ogmService = TestBed.inject(OgmService);
  const titleService = TestBed.inject(Title);

  return {
    ...renderResult,
    component: renderResult.fixture.componentInstance,
    snackBar,
    ogmService,
    titleService,
  };
}
