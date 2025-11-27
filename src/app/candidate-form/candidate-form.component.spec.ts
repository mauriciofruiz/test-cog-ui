import { ComponentFixture, TestBed, fakeAsync, tick, flush, waitForAsync } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CandidateFormComponent } from './candidate-form.component';
import { CandidateService } from '../candidate.service';
import { of, throwError } from 'rxjs';

describe('CandidateFormComponent', () => {
  let component: CandidateFormComponent;
  let fixture: ComponentFixture<CandidateFormComponent>;
  let candidateService: CandidateService;
  let snackBar: MatSnackBar;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CandidateFormComponent,
        ReactiveFormsModule,
        NoopAnimationsModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatCardModule,
        MatProgressSpinnerModule,
        MatSnackBarModule,
        HttpClientTestingModule,
      ],
      providers: [CandidateService],
    }).compileComponents();

    fixture = TestBed.createComponent(CandidateFormComponent);
    component = fixture.componentInstance;
    candidateService = TestBed.inject(CandidateService);
    snackBar = TestBed.inject(MatSnackBar);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with empty values', () => {
    expect(component.candidateForm.get('name')?.value).toBe('');
    expect(component.candidateForm.get('surname')?.value).toBe('');
    expect(component.candidateForm.get('file')?.value).toBeNull();
  });

  it('should have required validators on all fields', () => {
    const nameControl = component.candidateForm.get('name');
    const surnameControl = component.candidateForm.get('surname');
    const fileControl = component.candidateForm.get('file');

    expect(nameControl?.hasError('required')).toBeTruthy();
    expect(surnameControl?.hasError('required')).toBeTruthy();
    expect(fileControl?.hasError('required')).toBeTruthy();
  });

  it('should validate form as invalid when fields are empty', () => {
    expect(component.candidateForm.valid).toBeFalsy();
  });

  it('should validate form as valid when all fields are filled', () => {
    component.candidateForm.patchValue({
      name: 'John',
      surname: 'Doe',
    });

    const file = new File([''], 'test.xlsx', { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const event = {
      target: {
        files: [file],
      },
    } as any;

    component.onFileSelected(event);

    expect(component.candidateForm.valid).toBeTruthy();
  });

  it('should handle file selection', () => {
    const file = new File([''], 'test.xlsx', { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const event = {
      target: {
        files: [file],
      },
    } as any;

    component.onFileSelected(event);

    expect(component.selectedFile).toBe(file);
    expect(component.candidateForm.get('file')?.value).toBe(file);
  });

  it('should submit form and call uploadCandidate when valid', () => {
    const mockCandidate = {
      name: 'John',
      surname: 'Doe',
      seniority: 'junior',
      years: 5,
      availability: true,
    };

    jest.spyOn(candidateService, 'uploadCandidate').mockReturnValue(of(mockCandidate));

    component.candidateForm.patchValue({
      name: 'John',
      surname: 'Doe',
    });

    const file = new File([''], 'test.xlsx', { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    component.selectedFile = file;
    component.candidateForm.patchValue({ file: file });
    component.candidateForm.get('file')?.updateValueAndValidity();

    component.onSubmit();

    expect(candidateService.uploadCandidate).toHaveBeenCalled();
    const formDataCall = (candidateService.uploadCandidate as jest.Mock).mock.calls[0][0];
    expect(formDataCall).toBeInstanceOf(FormData);
  });

  it('should call uploadCandidate even when it returns an error', () => {
    const error = new Error('Upload failed');
    jest.spyOn(candidateService, 'uploadCandidate').mockReturnValue(throwError(() => error));

    component.candidateForm.patchValue({
      name: 'John',
      surname: 'Doe',
    });

    const file = new File([''], 'test.xlsx', { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    component.selectedFile = file;
    component.candidateForm.patchValue({ file: file });
    component.candidateForm.get('file')?.updateValueAndValidity();

    component.onSubmit();

    expect(candidateService.uploadCandidate).toHaveBeenCalled();
  });

  it('should reset form', () => {
    component.candidateForm.patchValue({
      name: 'John',
      surname: 'Doe',
    });
    component.selectedFile = new File([''], 'test.xlsx');

    component.resetForm();

    expect(component.candidateForm.get('name')?.value).toBe('');
    expect(component.candidateForm.get('surname')?.value).toBe('');
    expect(component.selectedFile).toBeNull();
  });

  it('should reset form and mark fields as untouched and pristine', () => {
    component.candidateForm.patchValue({
      name: 'John',
      surname: 'Doe',
    });
    component.candidateForm.get('name')?.markAsTouched();
    component.candidateForm.get('surname')?.markAsTouched();
    component.candidateForm.get('file')?.markAsTouched();
    component.candidateForm.get('name')?.markAsDirty();
    component.candidateForm.get('surname')?.markAsDirty();
    component.candidateForm.markAsDirty();
    component.selectedFile = new File([''], 'test.xlsx');

    expect(component.candidateForm.get('name')?.touched).toBeTruthy();
    expect(component.candidateForm.get('surname')?.touched).toBeTruthy();
    expect(component.candidateForm.get('file')?.touched).toBeTruthy();
    expect(component.candidateForm.get('name')?.pristine).toBeFalsy();
    expect(component.candidateForm.get('surname')?.pristine).toBeFalsy();
    expect(component.candidateForm.pristine).toBeFalsy();

    component.resetForm();

    expect(component.candidateForm.get('name')?.value).toBe('');
    expect(component.candidateForm.get('surname')?.value).toBe('');
    expect(component.selectedFile).toBeNull();

    expect(component.candidateForm.get('name')?.touched).toBeFalsy();
    expect(component.candidateForm.get('surname')?.touched).toBeFalsy();
    expect(component.candidateForm.get('file')?.touched).toBeFalsy();

    expect(component.candidateForm.get('name')?.pristine).toBeTruthy();
    expect(component.candidateForm.get('surname')?.pristine).toBeTruthy();
    expect(component.candidateForm.get('file')?.pristine).toBeTruthy();

    expect(component.candidateForm.pristine).toBeTruthy();
    expect(component.candidateForm.untouched).toBeTruthy();
  });

  it('should reset form after successful submission', (done) => {
    const mockCandidate = {
      name: 'John',
      surname: 'Doe',
      seniority: 'junior',
      years: 5,
      availability: true,
    };

    jest.spyOn(candidateService, 'uploadCandidate').mockReturnValue(of(mockCandidate));
    jest.spyOn(candidateService, 'addCandidate');
    jest.spyOn(snackBar, 'open');

    component.candidateForm.patchValue({
      name: 'John',
      surname: 'Doe',
    });
    const file = new File([''], 'test.xlsx', { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    component.selectedFile = file;
    component.candidateForm.patchValue({ file: file });
    component.candidateForm.get('file')?.updateValueAndValidity();

    component.candidateForm.get('name')?.markAsTouched();
    component.candidateForm.get('surname')?.markAsTouched();
    component.candidateForm.get('name')?.markAsDirty();
    component.candidateForm.get('surname')?.markAsDirty();
    component.candidateForm.markAsDirty();

    component.onSubmit();

    setTimeout(() => {
      expect(component.candidateForm.get('name')?.value).toBe('');
      expect(component.candidateForm.get('surname')?.value).toBe('');
      expect(component.selectedFile).toBeNull();

      expect(component.candidateForm.get('name')?.touched).toBeFalsy();
      expect(component.candidateForm.get('surname')?.touched).toBeFalsy();
      expect(component.candidateForm.get('file')?.touched).toBeFalsy();

      expect(component.candidateForm.get('name')?.pristine).toBeTruthy();
      expect(component.candidateForm.get('surname')?.pristine).toBeTruthy();
      expect(component.candidateForm.get('file')?.pristine).toBeTruthy();

      expect(component.candidateForm.pristine).toBeTruthy();
      expect(component.candidateForm.untouched).toBeTruthy();
      done();
    }, 10);
  });

  it('should not submit if form is invalid', () => {
    jest.spyOn(candidateService, 'uploadCandidate');

    component.onSubmit();

    expect(candidateService.uploadCandidate).not.toHaveBeenCalled();
  });

  it('should use ErrorStateMatcher to prevent red borders when form is pristine after reset', () => {
    component.candidateForm.patchValue({
      name: 'John',
      surname: 'Doe',
    });
    const file = new File([''], 'test.xlsx', { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    component.selectedFile = file;
    component.candidateForm.patchValue({ file: file });
    component.candidateForm.get('file')?.updateValueAndValidity();
    
    component.candidateForm.get('name')?.markAsTouched();
    component.candidateForm.get('surname')?.markAsTouched();
    component.candidateForm.get('name')?.markAsDirty();
    component.candidateForm.get('surname')?.markAsDirty();

    component.resetForm();

    const nameControl = component.candidateForm.get('name');
    const surnameControl = component.candidateForm.get('surname');
    
    expect(nameControl?.pristine).toBeTruthy();
    expect(surnameControl?.pristine).toBeTruthy();
    expect(nameControl?.touched).toBeFalsy();
    expect(surnameControl?.touched).toBeFalsy();
    
    expect(component.errorMatcher).toBeDefined();
  });

  it('should clear file input when resetForm is called', () => {
    const file = new File([''], 'test.xlsx', { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    component.selectedFile = file;
    
    const mockFileInput = document.createElement('input');
    mockFileInput.type = 'file';
    mockFileInput.value = 'test.xlsx';
    component.fileInput = { nativeElement: mockFileInput } as any;
    
    component.resetForm();
    
    expect(component.selectedFile).toBeNull();
    expect(mockFileInput.value).toBe('');
  });
});

