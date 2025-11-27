import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CandidateFormComponent } from './candidate-form/candidate-form.component';
import { CandidateTableComponent } from './candidate-table/candidate-table.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, CandidateFormComponent, CandidateTableComponent],
  template: `
    <div class="app-container">
      <header class="app-header">
        <h1>Candidate Management Application</h1>
      </header>
      <main class="app-main">
        <app-candidate-form></app-candidate-form>
        <app-candidate-table></app-candidate-table>
      </main>
    </div>
  `,
  styles: [`
    .app-container {
      min-height: 100vh;
      background-color: #f5f5f5;
    }
    .app-header {
      background-color: #3f51b5;
      color: white;
      padding: 1rem 2rem;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .app-header h1 {
      margin: 0;
      font-size: 1.5rem;
      font-weight: 500;
    }
    .app-main {
      max-width: 1200px;
      margin: 2rem auto;
      padding: 0 1rem;
    }
  `]
})
export class AppComponent {
  title = 'Candidate Management';
}

