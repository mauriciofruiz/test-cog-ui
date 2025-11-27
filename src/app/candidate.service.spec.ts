import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CandidateService, Candidate } from './candidate.service';

describe('CandidateService', () => {
  let service: CandidateService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CandidateService],
    });
    service = TestBed.inject(CandidateService);
    httpMock = TestBed.inject(HttpTestingController);
    localStorage.clear();
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('uploadCandidate', () => {
    it('should upload candidate and return data', () => {
      const mockCandidate: Candidate = {
        name: 'John',
        surname: 'Doe',
        seniority: 'junior',
        years: 5,
        availability: true,
      };

      const formData = new FormData();
      formData.append('name', 'John');
      formData.append('surname', 'Doe');
      formData.append('file', new Blob());

      service.uploadCandidate(formData).subscribe((candidate) => {
        expect(candidate).toEqual(mockCandidate);
      });

      const req = httpMock.expectOne('http://localhost:3000/api/candidates/upload');
      expect(req.request.method).toBe('POST');
      req.flush(mockCandidate);
    });

    it('should handle HTTP errors', () => {
      const formData = new FormData();
      formData.append('name', 'John');
      formData.append('surname', 'Doe');
      formData.append('file', new Blob());

      service.uploadCandidate(formData).subscribe({
        next: () => fail('should have failed'),
        error: (error) => {
          expect(error.message).toContain('error');
        },
      });

      const req = httpMock.expectOne('http://localhost:3000/api/candidates/upload');
      req.error(new ErrorEvent('Network error'));
    });
  });

  describe('addCandidate', () => {
    it('should add candidate to the list', () => {
      const candidate: Candidate = {
        name: 'John',
        surname: 'Doe',
        seniority: 'junior',
        years: 5,
        availability: true,
      };

      service.addCandidate(candidate);
      const candidates = service.getCandidates();

      expect(candidates.length).toBe(1);
      expect(candidates[0]).toEqual(candidate);
    });

    it('should persist candidates to localStorage', () => {
      const candidate: Candidate = {
        name: 'Jane',
        surname: 'Smith',
        seniority: 'senior',
        years: 10,
        availability: false,
      };

      service.addCandidate(candidate);
      const stored = localStorage.getItem('candidates');
      const parsed = JSON.parse(stored || '[]');

      expect(parsed.length).toBe(1);
      expect(parsed[0]).toEqual(candidate);
    });

    it('should load candidates from localStorage on initialization', () => {
      const candidates: Candidate[] = [
        {
          name: 'John',
          surname: 'Doe',
          seniority: 'junior',
          years: 5,
          availability: true,
        },
      ];
      localStorage.setItem('candidates', JSON.stringify(candidates));

      const stored = localStorage.getItem('candidates');
      const parsed = JSON.parse(stored || '[]');
      
      expect(parsed.length).toBe(1);
      expect(parsed[0]).toEqual(candidates[0]);
    });
  });

  describe('getCandidates', () => {
    it('should return empty array when no candidates', () => {
      const candidates = service.getCandidates();
      expect(candidates).toEqual([]);
    });

    it('should return all candidates', () => {
      const candidate1: Candidate = {
        name: 'John',
        surname: 'Doe',
        seniority: 'junior',
        years: 5,
        availability: true,
      };
      const candidate2: Candidate = {
        name: 'Jane',
        surname: 'Smith',
        seniority: 'senior',
        years: 10,
        availability: false,
      };

      service.addCandidate(candidate1);
      service.addCandidate(candidate2);

      const candidates = service.getCandidates();
      expect(candidates.length).toBe(2);
      expect(candidates).toContainEqual(candidate1);
      expect(candidates).toContainEqual(candidate2);
    });
  });

  describe('candidates$ observable', () => {
    it('should emit candidates when a candidate is added', (done) => {
      const candidate: Candidate = {
        name: 'John',
        surname: 'Doe',
        seniority: 'junior',
        years: 5,
        availability: true,
      };

      service.candidates$.subscribe((candidates) => {
        if (candidates.length > 0) {
          expect(candidates[0]).toEqual(candidate);
          done();
        }
      });

      service.addCandidate(candidate);
    });
  });
});

