import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RunLogs } from './run-logs';

describe('RunLogs', () => {
  let component: RunLogs;
  let fixture: ComponentFixture<RunLogs>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RunLogs],
    }).compileComponents();

    fixture = TestBed.createComponent(RunLogs);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
