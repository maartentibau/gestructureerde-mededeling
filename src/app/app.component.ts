import { NgStyle } from '@angular/common';
import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { RouterOutlet } from '@angular/router';
import { FaConfig, FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faGithub } from '@fortawesome/free-brands-svg-icons';
import { faHeart } from '@fortawesome/free-solid-svg-icons';

import { NavigationComponent } from './core/components/navigation/navigation.component';

@Component({
  selector: 'ogm-root',
  imports: [NavigationComponent, MatCardModule, FontAwesomeModule, NgStyle, RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class AppComponent {
  readonly #faConfig: FaConfig = inject(FaConfig);
  readonly #faIconLibrary: FaIconLibrary = inject(FaIconLibrary);

  constructor() {
    this.#faConfig.fixedWidth = true;
    this.#faIconLibrary.addIcons(faGithub, faHeart);
  }
}
