import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SummaryReportPage } from './summary-report.page';

describe('SummaryReportPage', () => {
  let component: SummaryReportPage;
  let fixture: ComponentFixture<SummaryReportPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(SummaryReportPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
