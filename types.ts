export enum NotarialActType {
  Notary = 'Notary',
  CertifiedTrueCopy = 'Certified True Copy',
}

export interface NotaryEntry {
  id: number;
  documentNumber: string;
  pageNumber: string;
  bookNumber: string;
  title: string;
  parties: string[];
  witnesses: string;
  dateOfNotarization: string;
  actType: NotarialActType;
}

export type View = 'dashboard' | 'register';
