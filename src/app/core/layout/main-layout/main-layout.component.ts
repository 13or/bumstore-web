import { Component, AfterViewInit } from '@angular/core';
import { ScriptLoaderService } from '../../services/script-loader.service';
import { RouterOutlet } from '@angular/router';
import { FooterComponent } from '../footer/footer.component';
import {HeaderComponent} from '../header/header.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  templateUrl: './main-layout.component.html',
  styleUrls: ['./main-layout.component.scss'],
  imports: [
    HeaderComponent,
    RouterOutlet,
    FooterComponent
  ]
})
export class MainLayoutComponent implements AfterViewInit {

  constructor(private loader: ScriptLoaderService) {}

  async ngAfterViewInit() {
    queueMicrotask(async () => {
      try {
        await this.loader.loadScriptsInOrder([
          '/assets/template/js/jquery.min.js',
          '/assets/template/js/bootstrap.min.js',
          '/assets/template/js/lazysize.min.js',
          '/assets/template/js/wow.min.js',
          '/assets/template/js/magnific-popup.min.js',
          '/assets/template/js/swiper-bundle.min.js',
          '/assets/template/js/swiper.js',
          '/assets/template/js/odometer.min.js',
          '/assets/template/js/counter.js',
          '/assets/template/js/count-down.js',
          '/assets/template/js/jquery-validate.js',
          '/assets/template/js/gsap.min.js',
          '/assets/template/js/ScrollTrigger.min.js',
          '/assets/template/js/Splitetext.js',

          // IMPORTANT : charger main.js EN DERNIER
          '/assets/template/js/main.js'
        ]);

        console.log("Template JS loaded safely.");

      } catch (e) {
        console.warn("Erreur au chargement des scripts :", e);
      }
    });
  }

}
