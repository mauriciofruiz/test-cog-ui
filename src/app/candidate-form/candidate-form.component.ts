import { Component, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormControl, FormGroupDirective, NgForm } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ErrorStateMatcher } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CandidateService } from '../candidate.service';

class CustomErrorStateMatcher implements ErrorStateMatcher {
  isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
    const isSubmitted = form && form.submitted;
    return !!(control && control.invalid && (control.touched || isSubmitted) && !control.pristine);
  }
}

@Component({
  selector: 'app-candidate-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  template: `
    <mat-card class="form-card">
      <mat-card-header>
        <mat-card-title>Add New Candidate</mat-card-title>
      </mat-card-header>
      <mat-card-content>
        <form [formGroup]="candidateForm" (ngSubmit)="onSubmit()">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Name</mat-label>
            <input matInput formControlName="name" placeholder="Enter candidate name" [errorStateMatcher]="errorMatcher">
            <mat-error *ngIf="candidateForm.get('name')?.hasError('required')">
              Name is required
            </mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Surname</mat-label>
            <input matInput formControlName="surname" placeholder="Enter candidate surname" [errorStateMatcher]="errorMatcher">
            <mat-error *ngIf="candidateForm.get('surname')?.hasError('required')">
              Surname is required
            </mat-error>
          </mat-form-field>

          <div class="file-input-container">
            <label class="file-label">Excel File *</label>
            <input
              type="file"
              class="file-input"
              (change)="onFileSelected($event)"
              accept=".xlsx,.xls"
              #fileInput
            >
            <div class="file-info" *ngIf="selectedFile">
              Selected: {{ selectedFile.name }}
            </div>
            <div class="error-message" *ngIf="candidateForm.get('file')?.hasError('required') && candidateForm.get('file')?.touched">
              Excel file is required
            </div>
            <div class="hint">Upload Excel file with Seniority, Years of Experience, and Availability</div>
          </div>

          <div class="button-container">
            <button
              mat-raised-button
              color="primary"
              type="submit"
              [disabled]="candidateForm.invalid || isSubmitting"
            >
              <mat-spinner *ngIf="isSubmitting" diameter="20" class="spinner"></mat-spinner>
              <span *ngIf="!isSubmitting">Submit</span>
            </button>
            <button
              mat-button
              type="button"
              (click)="resetForm()"
              [disabled]="isSubmitting"
            >
              Reset
            </button>
          </div>
        </form>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .form-card {
      margin-bottom: 2rem;
    }
    .full-width {
      width: 100%;
      margin-bottom: 1rem;
    }
    .file-input-container {
      margin-bottom: 1rem;
    }
    .file-label {
      display: block;
      font-size: 12px;
      color: rgba(0, 0, 0, 0.6);
      margin-bottom: 4px;
    }
    .file-input {
      width: 100%;
      padding: 8px;
      border: 1px solid rgba(0, 0, 0, 0.38);
      border-radius: 4px;
      font-size: 14px;
    }
    .file-info {
      margin-top: 4px;
      font-size: 12px;
      color: rgba(0, 0, 0, 0.6);
    }
    .error-message {
      color: #f44336;
      font-size: 12px;
      margin-top: 4px;
    }
    .hint {
      font-size: 12px;
      color: rgba(0, 0, 0, 0.6);
      margin-top: 4px;
    }
    .button-container {
      display: flex;
      gap: 1rem;
      margin-top: 1rem;
    }
    .spinner {
      display: inline-block;
      margin-right: 8px;
    }
    mat-card-content {
      padding-top: 1rem;
    }
  `]
})
export class CandidateFormComponent {
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  candidateForm: FormGroup;
  selectedFile: File | null = null;
  isSubmitting = false;
  errorMatcher = new CustomErrorStateMatcher();

  constructor(
    private fb: FormBuilder,
    private candidateService: CandidateService,
    private snackBar: MatSnackBar
  ) {
    this.candidateForm = this.fb.group({
      name: ['', Validators.required],
      surname: ['', Validators.required],
      file: [null, Validators.required]
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
      this.candidateForm.patchValue({ file: this.selectedFile });
      this.candidateForm.get('file')?.updateValueAndValidity();
    }
  }

  onSubmit(): void {
    if (this.candidateForm.valid && this.selectedFile) {
      this.isSubmitting = true;
      
      const formData = new FormData();
      formData.append('name', this.candidateForm.get('name')?.value);
      formData.append('surname', this.candidateForm.get('surname')?.value);
      formData.append('file', this.selectedFile);

      this.candidateService.uploadCandidate(formData).subscribe({
        next: (candidate) => {
          this.candidateService.addCandidate(candidate);
          this.snackBar.open('Candidate added successfully!', 'Close', {
            duration: 3000,
            horizontalPosition: 'end',
            verticalPosition: 'top'
          });
          this.resetForm();
          this.isSubmitting = false;
        },
        error: (error) => {
          this.snackBar.open(
            `Error: ${error.message || 'Failed to upload candidate'}`,
            'Close',
            {
              duration: 5000,
              horizontalPosition: 'end',
              verticalPosition: 'top',
              panelClass: ['error-snackbar']
            }
          );
          this.isSubmitting = false;
        }
      });
    }
  }

  resetForm(): void {
    this.selectedFile = null;
    
    if (this.fileInput?.nativeElement) {
      this.fileInput.nativeElement.value = '';
    }
    
    this.candidateForm.reset({
      name: '',
      surname: '',
      file: null
    });
    
    this.candidateForm.markAsPristine();
    this.candidateForm.markAsUntouched();
    
    const nameControl = this.candidateForm.get('name');
    const surnameControl = this.candidateForm.get('surname');
    const fileControl = this.candidateForm.get('file');
    
    nameControl?.markAsPristine();
    nameControl?.markAsUntouched();
    
    surnameControl?.markAsPristine();
    surnameControl?.markAsUntouched();
    
    fileControl?.markAsPristine();
    fileControl?.markAsUntouched();
  }
}

