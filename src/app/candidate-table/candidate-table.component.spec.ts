import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { CandidateTableComponent } from './candidate-table.component';
import { CandidateService, Candidate } from '../candidate.service';
import { BehaviorSubject } from 'rxjs';

describe('CandidateTableComponent', () => {
  let component: CandidateTableComponent;
  let fixture: ComponentFixture<CandidateTableComponent>;
  let candidateService: CandidateService;
  let candidatesSubject: BehaviorSubject<Candidate[]>;

  beforeEach(async () => {
    candidatesSubject = new BehaviorSubject<Candidate[]>([]);

    await TestBed.configureTestingModule({
      imports: [
        CandidateTableComponent,
        NoopAnimationsModule,
        MatTableModule,
        MatCardModule,
      ],
      providers: [
        {
          provide: CandidateService,
          useValue: {
            candidates$: candidatesSubject.asObservable(),
            getCandidates: jest.fn().mockReturnValue([]),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CandidateTableComponent);
    component = fixture.componentInstance;
    candidateService = TestBed.inject(CandidateService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have correct displayed columns', () => {
    expect(component.displayedColumns).toEqual([
      'name',
      'surname',
      'seniority',
      'years',
      'availability',
    ]);
  });

  it('should initialize with empty candidates array', () => {
    expect(component.candidates).toEqual([]);
  });

  it('should update candidates when service emits new data', () => {
    const mockCandidates: Candidate[] = [
      {
        name: 'John',
        surname: 'Doe',
        seniority: 'junior',
        years: 5,
        availability: true,
      },
      {
        name: 'Jane',
        surname: 'Smith',
        seniority: 'senior',
        years: 10,
        availability: false,
      },
    ];

    candidatesSubject.next(mockCandidates);
    fixture.detectChanges();

    expect(component.candidates).toEqual(mockCandidates);
  });

  it('should display candidates in table', () => {
    const mockCandidates: Candidate[] = [
      {
        name: 'John',
        surname: 'Doe',
        seniority: 'junior',
        years: 5,
        availability: true,
      },
    ];

    candidatesSubject.next(mockCandidates);
    fixture.detectChanges();

    const tableRows = fixture.nativeElement.querySelectorAll('tr');
    expect(tableRows.length).toBeGreaterThan(1);
  });

  it('should display availability as Yes/No', () => {
    const mockCandidates: Candidate[] = [
      {
        name: 'John',
        surname: 'Doe',
        seniority: 'junior',
        years: 5,
        availability: true,
      },
      {
        name: 'Jane',
        surname: 'Smith',
        seniority: 'senior',
        years: 10,
        availability: false,
      },
    ];

    candidatesSubject.next(mockCandidates);
    fixture.detectChanges();

    const tableContent = fixture.nativeElement.textContent;
    expect(tableContent).toContain('Yes');
    expect(tableContent).toContain('No');
  });

  it('should unsubscribe on destroy', () => {
    const subscription = (component as any).subscription;
    if (subscription) {
      jest.spyOn(subscription, 'unsubscribe');
      component.ngOnDestroy();
      expect(subscription.unsubscribe).toHaveBeenCalled();
    } else {
      expect(() => component.ngOnDestroy()).not.toThrow();
    }
  });
});

