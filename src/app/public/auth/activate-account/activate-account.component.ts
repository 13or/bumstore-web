import {
  Component,
  OnInit,
  AfterViewInit,
  ChangeDetectorRef,
  ViewChildren,
  QueryList,
  ElementRef
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-activate-account',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './activate-account.component.html',
  styleUrls: ['./activate-account.component.scss']
})
export class ActivateAccountComponent implements OnInit, AfterViewInit {

  otp: string[] = ['', '', '', '', '', ''];
  otpControls = Array(6).fill(0);

  mode!: string;
  contact!: string;

  loading = false;
  error?: string;

  timer = 240;
  interval: any;

  private viewReady = false;

  @ViewChildren('otpInput') otpInputs!: QueryList<ElementRef>;

  constructor(
    private route: ActivatedRoute,
    private auth: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.mode = this.route.snapshot.queryParamMap.get('mode') || '';
    this.contact = this.route.snapshot.queryParamMap.get('contact') || '';

    this.startTimer();
  }

  ngAfterViewInit() {
    this.viewReady = true;
    this.safeUpdate(() => this.focusBox(0));
  }

  /** Empêche NG0100 */
  private safeUpdate(fn: () => void) {
    if (this.viewReady) {
      fn();
      this.cdr.detectChanges();
    } else {
      setTimeout(() => {
        fn();
        this.cdr.detectChanges();
      });
    }
  }

  focusBox(index: number) {
    const el = this.otpInputs.toArray()[index];
    if (el) el.nativeElement.focus();
  }

  onOtpInput(event: any, index: number) {
    const value = event.target.value;

    this.safeUpdate(() => {
      if (/^[0-9]$/.test(value)) {
        this.otp[index] = value;
        if (index < 5) this.focusBox(index + 1);
      } else {
        this.otp[index] = '';
        event.target.value = '';
      }
    });
  }

  onOtpKeyDown(event: any, index: number) {
    if (event.key === 'Backspace' && index > 0 && !this.otp[index]) {
      this.safeUpdate(() => this.focusBox(index - 1));
    }
  }

  submit() {
    if (this.otp.join('').length !== 6) return;

    this.safeUpdate(() => {
      this.loading = true;
      this.error = undefined;
    });

    this.auth.activateByCode(this.contact, this.otp.join('')).subscribe({
      next: () => {
        this.safeUpdate(() => {
          this.loading = false;
          this.router.navigate(['/auth/login']);
        });
      },
      error: (err) => {
        this.safeUpdate(() => {
          this.loading = false;
          this.error = err.error?.message || "Code incorrect.";
        });
      }
    });
  }

  startTimer() {
    clearInterval(this.interval);
    this.safeUpdate(() => this.timer = 60);

    this.interval = setInterval(() => {
      this.safeUpdate(() => {
        this.timer--;
        if (this.timer <= 0) clearInterval(this.interval);
      });
    }, 1000);
  }

  resendCode() {
    this.startTimer();
  }
}
