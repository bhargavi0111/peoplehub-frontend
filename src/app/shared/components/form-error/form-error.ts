
import { Component, input, effect, signal } from '@angular/core';
import { AbstractControl } from '@angular/forms';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-form-error',
  imports: [],
  templateUrl: './form-error.html',
  styleUrl: './form-error.css',
})
export class FormError {
  control = input.required<AbstractControl>();

  private controlState = signal(0);

  constructor() {
    effect((onCleanup) => {
      const control = this.control();

      const subscription: Subscription = control.events.subscribe(() => {
        this.controlState.update(value => value + 1);
      });

      onCleanup(() => subscription.unsubscribe());
    });
  }

  get errorMessage(): string {
    this.controlState();

    const control = this.control();

    if (!control.touched || !control.errors) return '';

    if (control.hasError('required')) return 'This field is required.';
    if (control.hasError('email')) return 'Please enter a valid email address.';
    if (control.hasError('min')) return 'Value must be greater than zero.';
    if (control.hasError('minlength')) return 'Minimum length requirement not met.';
if (control.hasError('pattern')) {
  return 'Enter a valid 10-digit mobile number.';
}
    return 'Invalid value.';
  }
}
