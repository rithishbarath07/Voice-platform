import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { delay, map } from 'rxjs/operators';

export interface AppUser {
  email: string;
  name: string;
  role: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  user: AppUser;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly storageKey = 'voice-auth-user';
  private readonly userSubject = new BehaviorSubject<AppUser | null>(this.restoreUser());

  readonly user$ = this.userSubject.asObservable();

  login(email: string, password: string): Observable<LoginResponse> {
    const normalizedEmail = email.trim().toLowerCase();
    const isValid = normalizedEmail.length > 0 && password.length >= 6;

    return of(isValid).pipe(
      delay(300),
      map((valid) => {
        if (!valid) {
          return {
            success: false,
            message: 'Please enter a valid email and a password with at least 6 characters.',
            user: { email: '', name: '', role: '' },
          };
        }

        const user: AppUser = {
          email: normalizedEmail,
          name: 'Rithish Barath',
          role: 'Admin',
        };

        this.userSubject.next(user);
        localStorage.setItem(this.storageKey, JSON.stringify(user));

        return {
          success: true,
          message: 'Secure sign-in successful.',
          user,
        };
      })
    );
  }

  logout(): void {
    localStorage.removeItem(this.storageKey);
    this.userSubject.next(null);
  }

  isAuthenticated(): boolean {
    return this.userSubject.value !== null;
  }

  private restoreUser(): AppUser | null {
    const stored = localStorage.getItem(this.storageKey);
    if (!stored) {
      return null;
    }

    try {
      return JSON.parse(stored) as AppUser;
    } catch {
      localStorage.removeItem(this.storageKey);
      return null;
    }
  }
}
