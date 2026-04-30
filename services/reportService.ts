import type { TherapistReport } from '../types';

export const saveReports = async (reports: TherapistReport[]): Promise<void> => {
  localStorage.setItem('syllableAdventureTherapistReports', JSON.stringify(reports));
};

export const saveReport = async (report: TherapistReport): Promise<void> => {
  const existingReports = await loadReports();
  localStorage.setItem('syllableAdventureTherapistReports', JSON.stringify([...existingReports, report]));
};

export const loadReports = async (): Promise<TherapistReport[]> => {
  const reportsJson = localStorage.getItem('syllableAdventureTherapistReports');
  return reportsJson ? JSON.parse(reportsJson) : [];
};
