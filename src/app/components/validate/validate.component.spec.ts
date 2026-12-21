import { AsyncPipe, JsonPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Title } from '@angular/platform-browser';
import { render } from '@testing-library/angular';

import { type Ogm } from '../../core/components/input/input.component';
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
      vi.spyOn(titleService, 'setTitle');

      // act
      TestBed.createComponent(ValidateComponent);

      // check
      expect(titleService.setTitle).toHaveBeenCalledWith(title);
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
      vi.spyOn(component.ogm, 'set');
      vi.spyOn(component.isValid, 'set');

      const ogmInputChange: Ogm = { ogm: '12345', isValid: false };

      // act
      component.handleOgmChange(ogmInputChange);

      // check
      expect(component.ogm.set).toHaveBeenCalledWith('12345');
      expect(component.isValid.set).toHaveBeenCalledWith(false);
    });
  });
});

const setup = async () => {
  const renderResult = await render(ValidateComponent, {
    componentImports: [MockNumberComponent, MockInputComponent, AsyncPipe],
    providers: [{ provide: MatSnackBar, useValue: { open: vi.fn() } }],
  });

  const titleService = TestBed.inject(Title);

  return {
    ...renderResult,
    component: renderResult.fixture.componentInstance,
    titleService,
  };
};
