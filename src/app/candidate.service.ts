import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError } from 'rxjs/operators';

export interface Candidate {
  name: string;
  surname: string;
  seniority: string;
  years: number;
  availability: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class CandidateService {
  private apiUrl = 'http://localhost:3000/api/candidates';
  private candidates: Candidate[] = [];
  private candidatesSubject = new BehaviorSubject<Candidate[]>([]);
  public candidates$ = this.candidatesSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadFromStorage();
  }

  uploadCandidate(formData: FormData): Observable<Candidate> {
    return this.http.post<Candidate>(`${this.apiUrl}/upload`, formData).pipe(
      catchError((error: HttpErrorResponse) => {
        let errorMessage = 'An error occurred';
        if (error.error?.message) {
          errorMessage = error.error.message;
        } else if (error.message) {
          errorMessage = error.message;
        }
        return throwError(() => new Error(errorMessage));
      })
    );
  }

  addCandidate(candidate: Candidate): void {
    this.candidates.push(candidate);
    this.saveToStorage();
    this.candidatesSubject.next([...this.candidates]);
  }

  getCandidates(): Candidate[] {
    return [...this.candidates];
  }

  private saveToStorage(): void {
    try {
      localStorage.setItem('candidates', JSON.stringify(this.candidates));
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  }

  private loadFromStorage(): void {
    try {
      const stored = localStorage.getItem('candidates');
      if (stored) {
        this.candidates = JSON.parse(stored);
        this.candidatesSubject.next([...this.candidates]);
      }
    } catch (error) {
      console.error('Error loading from localStorage:', error);
      this.candidates = [];
    }
  }
}

