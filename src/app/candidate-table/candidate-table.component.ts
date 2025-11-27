import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { CandidateService, Candidate } from '../candidate.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-candidate-table',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatCardModule],
  template: `
    <mat-card>
      <mat-card-header>
        <mat-card-title>Candidates</mat-card-title>
      </mat-card-header>
      <mat-card-content>
        <table mat-table [dataSource]="candidates" class="mat-elevation-z2">
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>Name</th>
            <td mat-cell *matCellDef="let candidate">{{ candidate.name }}</td>
          </ng-container>

          <ng-container matColumnDef="surname">
            <th mat-header-cell *matHeaderCellDef>Surname</th>
            <td mat-cell *matCellDef="let candidate">{{ candidate.surname }}</td>
          </ng-container>

          <ng-container matColumnDef="seniority">
            <th mat-header-cell *matHeaderCellDef>Seniority</th>
            <td mat-cell *matCellDef="let candidate">{{ candidate.seniority }}</td>
          </ng-container>

          <ng-container matColumnDef="years">
            <th mat-header-cell *matHeaderCellDef>Years</th>
            <td mat-cell *matCellDef="let candidate">{{ candidate.years }}</td>
          </ng-container>

          <ng-container matColumnDef="availability">
            <th mat-header-cell *matHeaderCellDef>Availability</th>
            <td mat-cell *matCellDef="let candidate">
              {{ candidate.availability ? 'Yes' : 'No' }}
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns"></tr>

          <tr class="mat-row" *matNoDataRow>
            <td class="mat-cell" [attr.colspan]="displayedColumns.length">
              No candidates loaded yet. Please add a candidate using the form above.
            </td>
          </tr>
        </table>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    table {
      width: 100%;
    }
    mat-card {
      margin-top: 2rem;
    }
    .mat-elevation-z2 {
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    th {
      font-weight: 500;
      background-color: #f5f5f5;
    }
    td, th {
      padding: 12px 16px;
    }
  `]
})
export class CandidateTableComponent implements OnInit, OnDestroy {
  displayedColumns: string[] = ['name', 'surname', 'seniority', 'years', 'availability'];
  candidates: Candidate[] = [];
  private subscription?: Subscription;

  constructor(private candidateService: CandidateService) {}

  ngOnInit(): void {
    this.subscription = this.candidateService.candidates$.subscribe(
      candidates => {
        this.candidates = candidates;
      }
    );
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }
}

