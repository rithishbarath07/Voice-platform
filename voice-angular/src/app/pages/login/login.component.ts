import { Component, inject, ElementRef, ViewChild, AfterViewInit, OnDestroy, OnInit, NgZone } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly ngZone = inject(NgZone);

  @ViewChild('leftSection') leftSection!: ElementRef<HTMLDivElement>;
  @ViewChild('leftCanvas') leftCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('logoBox') logoBox!: ElementRef<SVGElement>;
  @ViewChild('concentricRings') concentricRings!: ElementRef<HTMLDivElement>;
  @ViewChild('cursorOrb') cursorOrb!: ElementRef<HTMLDivElement>;

  readonly loginForm: FormGroup = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  showPassword = false;
  rememberMe = false;

  // Custom Toast state
  toasts: { message: string; type: 'success' | 'error' | 'info'; id: number }[] = [];
  private toastIdCounter = 0;

  // Animation frame handles
  private animationFrameId?: number;
  private orbAnimationFrameId?: number;
  private barAnimationFrameId?: number;
  private _resizeCanvasHandler?: () => void;

  ngOnInit(): void {
    // Restore remember-me email on load
    const stored = localStorage.getItem('voice_remember_email');
    const remember = localStorage.getItem('voice_remember_me');

    if (stored && remember === '1') {
      this.loginForm.patchValue({
        email: stored
      });
      this.rememberMe = true;
    }
  }

  ngAfterViewInit(): void {
    // Run animations outside Angular zone to optimize performance
    this.ngZone.runOutsideAngular(() => {
      this.initCanvasAndAnimations();
    });
  }

  ngOnDestroy(): void {
    // Clean up animation frames and global event listeners
    if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
    if (this.orbAnimationFrameId) cancelAnimationFrame(this.orbAnimationFrameId);
    if (this.barAnimationFrameId) cancelAnimationFrame(this.barAnimationFrameId);

    if (this._resizeCanvasHandler) {
      window.removeEventListener('resize', this._resizeCanvasHandler);
    }
  }

  showToast(message: string, type: 'success' | 'error' | 'info' = 'info', life = 3200): void {
    const id = this.toastIdCounter++;
    const toast = { message, type, id };

    this.ngZone.run(() => {
      this.toasts.push(toast);
    });

    setTimeout(() => {
      this.ngZone.run(() => {
        this.toasts = this.toasts.filter((t) => t.id !== id);
      });
    }, life);
  }

  isEmailValid(): boolean {
    const emailControl = this.loginForm.get('email');
    if (!emailControl || !emailControl.value) return false;
    return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(emailControl.value.trim());
  }

  toggleShowPassword(): void {
    this.showPassword = !this.showPassword;
  }

  onForgotPassword(event: Event): void {
    event.preventDefault();
    this.showToast('Password reset link dispatched!', 'info');
  }

  onContactSupport(event: Event): void {
    event.preventDefault();
    this.showToast('Support system loaded.', 'info');
  }

  signInWithGoogle(): void {
    this.showToast('Redirecting securely to Google authentication...', 'info');
    setTimeout(() => {
      this.showToast('Google credentials verified!', 'success');
      
      // Perform simulated sign-in through authService so route guards allow navigation
      this.authService.login('google-user@voice.com', 'google-sso-bypass').subscribe((response) => {
        if (response.success) {
          setTimeout(() => {
            this.ngZone.run(() => {
              this.router.navigate(['/dashboard']);
            });
          }, 700);
        }
      });
    }, 900);
  }

  onSubmit(): void {
    const emailControl = this.loginForm.get('email');
    const passwordControl = this.loginForm.get('password');
    const email = emailControl?.value ? emailControl.value.trim() : '';
    const password = passwordControl?.value ? passwordControl.value : '';

    if (!email || !password) {
      this.showToast('Please enter both email and password.', 'error');
      return;
    }

    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      this.showToast('Please enter a valid email address.', 'error');
      return;
    }

    // Save remember-me persistence
    if (this.rememberMe) {
      localStorage.setItem('voice_remember_email', email);
      localStorage.setItem('voice_remember_me', '1');
    } else {
      localStorage.removeItem('voice_remember_email');
      localStorage.removeItem('voice_remember_me');
    }

    this.showToast('Verifying connection safety...', 'info', 1800);

    this.authService.login(email, password).subscribe((response) => {
      if (!response.success) {
        this.showToast(response.message, 'error');
        return;
      }

      setTimeout(() => {
        this.showToast('Authorization Granted. Welcome Back!', 'success', 1000);
        setTimeout(() => {
          this.ngZone.run(() => {
            this.router.navigate(['/dashboard']);
          });
        }, 900);
      }, 1100);
    });
  }

  private initCanvasAndAnimations(): void {
    const left = this.leftSection?.nativeElement;
    const canvas = this.leftCanvas?.nativeElement;
    const logo = this.logoBox?.nativeElement;
    const rings = this.concentricRings?.nativeElement;
    const orb = this.cursorOrb?.nativeElement;

    if (!left) return;

    // --- Particle canvas system ---
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        let particles: any[] = [];

        const resizeCanvas = () => {
          canvas.width = Math.floor(left.clientWidth * 1.12);
          canvas.height = Math.floor(left.clientHeight + 60);
        };
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
        this._resizeCanvasHandler = resizeCanvas;

        const rand = (min: number, max: number) => Math.random() * (max - min) + min;

        const createParticles = (count: number) => {
          particles = [];
          for (let i = 0; i < count; i++) {
            particles.push({
              x: rand(0, canvas.width),
              y: rand(canvas.height * 0.2, canvas.height),
              r: rand(0.8, 4.5),
              vx: rand(-0.25, 0.25),
              vy: rand(-0.15, -0.6),
              alpha: rand(0.08, 0.7)
            });
          }
        };

        createParticles(Math.max(28, Math.floor((canvas.width * canvas.height) / 90000)));

        let last = performance.now();
        const renderParticles = (now: number) => {
          const dt = Math.min(40, now - last) / 16.666;
          last = now;
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          for (const p of particles) {
            p.x += p.vx * dt * 0.9;
            p.y += p.vy * dt * 1.1;
            p.alpha -= 0.0008 * dt;
            if (p.y < -40 || p.alpha <= 0) {
              p.x = rand(0, canvas.width);
              p.y = canvas.height + rand(10, 80);
              p.r = rand(0.8, 4.2);
              p.vx = rand(-0.3, 0.3);
              p.vy = rand(-0.15, -0.6);
              p.alpha = rand(0.12, 0.7);
            }

            const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4.5);
            g.addColorStop(0, `rgba(255,255,255,${Math.min(0.95, p.alpha * 1.2)})`);
            g.addColorStop(0.45, `rgba(28,140,210,${p.alpha * 0.6})`);
            g.addColorStop(1, `rgba(236,180,69,${p.alpha * 0.08})`);

            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          }

          this.animationFrameId = requestAnimationFrame(renderParticles);
        };
        this.animationFrameId = requestAnimationFrame(renderParticles);

        left.addEventListener('mousemove', (ev: MouseEvent) => {
          const rect = left.getBoundingClientRect();
          const mx = ev.clientX - rect.left;
          const my = ev.clientY - rect.top;
          for (let i = 0; i < 4; i++) {
            const p = particles[Math.floor(Math.random() * particles.length)];
            if (p) {
              p.vx += (mx - p.x) * 0.00016;
              p.vy += (my - p.y) * -0.00028;
              p.alpha = Math.min(1, p.alpha + 0.06);
            }
          }
        });
      }
    }

    // --- Animate VOICE logo bars ---
    if (logo) {
      const rectNodes = Array.from(logo.querySelectorAll('rect'));
      const bars = rectNodes.map((r) => ({
        node: r,
        baseH: parseFloat(r.getAttribute('height') || '0'),
        baseY: parseFloat(r.getAttribute('y') || '0'),
      }));

      let startT: number | null = null;
      const animateBars = (ts: number) => {
        if (startT === null) startT = ts;
        const t = (ts - startT) / 1000;
        bars.forEach((b, i) => {
          const freq = 1.2 + i * 0.08;
          const amp = Math.min(18, b.baseH * 0.45);
          const newH = b.baseH + Math.sin(t * freq + i * 0.6) * amp;
          const newY = b.baseY + (b.baseH - newH);
          b.node.setAttribute('height', Math.max(2, newH).toString());
          b.node.setAttribute('y', newY.toString());
        });
        this.barAnimationFrameId = requestAnimationFrame(animateBars);
      };
      this.barAnimationFrameId = requestAnimationFrame(animateBars);
    }

    // --- Parallax & cursor-orb follow ---
    if (logo && rings) {
      let lastX = 0, lastY = 0;
      left.addEventListener('mousemove', (e: MouseEvent) => {
        const rect = left.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        lastX = x; lastY = y;
        window.requestAnimationFrame(() => {
          logo.style.transform = `translate(${lastX * 6}px, ${lastY * 6}px) scale(1.02)`;
          rings.style.transform = `translate(${lastX * -10}px, ${lastY * -8}px)`;
        });
      });
    }

    if (orb) {
      let tx = 0, ty = 0, ox = 0, oy = 0;
      left.addEventListener('mousemove', (e: MouseEvent) => {
        const rect = left.getBoundingClientRect();
        tx = e.clientX - rect.left;
        ty = e.clientY - rect.top;
        orb.style.opacity = '1';
      });
      left.addEventListener('mouseleave', () => { orb.style.opacity = '0'; });

      const animateOrb = () => {
        ox += (tx - ox) * 0.14;
        oy += (ty - oy) * 0.14;
        orb.style.transform = `translate(${ox}px, ${oy}px) translate(-50%,-50%) scale(1)`;
        this.orbAnimationFrameId = requestAnimationFrame(animateOrb);
      };
      this.orbAnimationFrameId = requestAnimationFrame(animateOrb);
    }
  }
}
