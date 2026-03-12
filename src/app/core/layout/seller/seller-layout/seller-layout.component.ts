import {
  Component,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  OnInit
} from '@angular/core';
import {
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
  NavigationEnd
} from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth.service';
import { LayoutService } from './layout.service';

@Component({
  selector: 'app-seller-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './seller-layout.component.html',
  styleUrls: ['./seller-layout.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SellerLayoutComponent implements OnInit {

  sidebarOpen = true;
  dropdownOpen = false;
  openMenu: string | null = null;

  /** 👤 USER */
  user: any;
  userName = '';
  userRole = '';

  /** 🏢 COMPANY */
  company: any;
  companyName = 'Entreprise';
  companyLogo?: string;

  constructor(
    private auth: AuthService,
    private layout: LayoutService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    // garder menu ouvert selon route
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        const url = event.urlAfterRedirects;

        if (url.startsWith('/admin/clients') || url.startsWith('/admin/suppliers')) {
          this.openMenu = 'partners';
        } else if (url.startsWith('/admin/products') || url.startsWith('/admin/product-prices') || url.startsWith('/admin/categories')) {
          this.openMenu = 'products';
        } else if (url.startsWith('/admin/depots') || url.startsWith('/admin/pos')) {
          this.openMenu = 'locations';
        } else if (url.startsWith('/admin/stock')) {
          this.openMenu = 'stock';
        } else if (url.startsWith('/admin/users') || url.startsWith('/admin/roles')) {
          this.openMenu = 'users';
        } else if (url.startsWith('/admin/company') || url.startsWith('/admin/currencies')) {
          this.openMenu = 'settings';
        } else {
          this.openMenu = null;
        }
      }
    });
  }

  ngOnInit(): void {
    this.loadCompany();
    this.loadUser();
  }

  /* ================= DATA ================= */

  loadCompany(): void {
    this.layout.getCompany().subscribe(res => {
      this.company = res;
      this.companyName = res?.name || 'Entreprise';
      console.log(this.company)

      if (res?.logo_url) {
        this.companyLogo = res?.logo_url;
      }

      this.cdr.markForCheck();
    });
  }

  loadUser(): void {
    this.layout.getMe().subscribe(res => {
      this.user = res?.user;
      this.userName = this.user?.name || 'Utilisateur';

      const roles = this.user?.roles?.map((r: any) => r.name) || [];
      if (roles.includes('SYSADMIN')) this.userRole = 'Administrateur système';
      else if (roles.includes('ADMIN')) this.userRole = 'Administrateur';
      else if (roles.includes('SELLER')) this.userRole = 'Vendeur';
      else this.userRole = 'Utilisateur';

      this.cdr.markForCheck();
    });
  }

  /* ================= UI ================= */

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }

  toggleMenu(key: string) {
    this.openMenu = this.openMenu === key ? null : key;
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/auth/login']);
  }
}
