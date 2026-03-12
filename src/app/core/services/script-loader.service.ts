import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ScriptLoaderService {

  loadScript(src: string): Promise<void> {
    return new Promise((resolve, reject) => {

      // éviter de charger 2 fois
      if (document.querySelector(`script[src="${src}"]`)) {
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = src;
      script.async = false;

      script.onload = () => resolve();
      script.onerror = () => reject(`Erreur script: ${src}`);

      document.body.appendChild(script);
    });
  }

  async loadScriptsInOrder(scripts: string[]) {
    for (const s of scripts) {
      await this.loadScript(s);
    }
  }
}
