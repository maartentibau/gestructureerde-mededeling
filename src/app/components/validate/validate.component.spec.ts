import { JsonPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Title } from '@angular/platform-browser';
import { render, type RenderResult } from '@testing-library/angular';

import { InputComponent, type Ogm } from '../../core/components/input/input.component';
import { NumberComponent } from '../../core/components/number/number.component';
import { DEFAULT_TITLE } from '../../core/core.constants';
import { ValidateComponent } from './validate.component';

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

describe('ValidateComponent', () => {
  let component: ValidateComponent;
  let fixture: ComponentFixture<ValidateComponent>;
  let titleService: Title;

  beforeEach(async () => {
    ({ component, fixture, titleService } = await setup());
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('set the correct HTML title', () => {
      // prepare
      const title: string = `${DEFAULT_TITLE} - Controleer een gestructureerde mededeling`;
      const setTitle = vi.spyOn(titleService, 'setTitle');

      // act
      TestBed.createComponent(ValidateComponent);

      // check
      expect(setTitle).toHaveBeenCalledWith(title);
    });
  });

  describe.skip('rendering component', () => {
    it('should match snapshot', () => {
      // act
      fixture.detectChanges();

      // check
      expect(fixture.nativeElement).toMatchSnapshot();
    });
  });

  describe('ogmInputChangeHandler', () => {
    it('should call next on ogm$ and isValid$ stream', () => {
      // prepare
      const setOgm = vi.spyOn(component.ogm, 'set');
      const setIsValid = vi.spyOn(component.isValid, 'set');

      const ogmInputChange: Ogm = { ogm: '12345', isValid: false };

      // act
      component.handleOgmChange(ogmInputChange);

      // check
      expect(setOgm).toHaveBeenCalledWith('12345');
      expect(setIsValid).toHaveBeenCalledWith(false);
    });
  });
});

async function setup(): Promise<
  RenderResult<ValidateComponent> & { component: ValidateComponent; titleService: Title }
> {
  const renderResult = await render(ValidateComponent, {
    importOverrides: [
      { replace: NumberComponent, with: MockNumberComponent },
      { replace: InputComponent, with: MockInputComponent },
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
