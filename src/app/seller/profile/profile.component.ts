import {
  Component,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  OnInit
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProfileService } from './profile.service';

@Component({
  selector: 'app-seller-profile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProfileComponent implements OnInit {

  loading = false;
  error?: string;

  user: any;
  isAdmin = false;
  isSeller = false;

  constructor(
    private profile: ProfileService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.loading = true;
    this.error = undefined;
    this.cdr.markForCheck();

    this.profile.me().subscribe({
      next: res => {
        this.user = res?.user;
        this.detectRole();
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: err => {
        this.loading = false;
        this.error = err?.error?.message || 'Erreur chargement profil';
        this.cdr.markForCheck();
      }
    });
  }

  private detectRole(): void {
    const roles = this.user?.roles?.map((r: any) => r.name) || [];
    this.isAdmin = roles.includes('ADMIN') || roles.includes('SYSADMIN');
    this.isSeller = roles.includes('SELLER');
  }

  get roleLabel(): string {
    if (this.isAdmin) return 'Administrateur';
    if (this.isSeller) return 'Vendeur';
    return 'Utilisateur';
  }
}
