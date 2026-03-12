import { Component, AfterViewInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {GlobalLoaderComponent} from './shared/components/global-loader/global-loader.component';
import {RouteLoaderComponent} from './shared/components/route-loader/route-loader.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, GlobalLoaderComponent, RouteLoaderComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements AfterViewInit {

  ngAfterViewInit(): void {
    this.loadScript('/assets/template/js/jquery.min.js');
    this.loadScript('/assets/template/js/bootstrap.min.js');
    this.loadScript('/assets/template/js/lazysize.min.js');
    this.loadScript('/assets/template/js/wow.min.js');
    this.loadScript('/assets/template/js/magnific-popup.min.js');
    this.loadScript('/assets/template/js/swiper-bundle.min.js');
    this.loadScript('/assets/template/js/swiper.js');
    this.loadScript('/assets/template/js/odometer.min.js');
    this.loadScript('/assets/template/js/counter.js');
    this.loadScript('/assets/template/js/count-down.js');
    this.loadScript('/assets/template/js/jquery-validate.js');
    this.loadScript('/assets/template/js/gsap-animation.js');
    this.loadScript('/assets/template/js/gsap.min.js');
    this.loadScript('/assets/template/js/ScrollTrigger.min.js');
    this.loadScript('/assets/template/js/Splitetext.js');
    this.loadScript('/assets/template/js/main.js');
  }

  loadScript(src: string) {
    const script = document.createElement('script');
    script.src = src;
    script.async = false;
    document.body.appendChild(script);
  }
}
