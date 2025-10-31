import { NotarialActType } from './types';

export const NOTARIAL_ACT_TYPES: NotarialActType[] = [
  NotarialActType.Notary,
  NotarialActType.CertifiedTrueCopy,
];

export const INITIAL_TITLES: string[] = [
  'AFFIDAVIT OF CLAIMANT',
  "SECRETARY'S CERTIFICATE",
  'PROMISSORY NOTE',
  'DISCLOSURE STATEMENT ON LOAN',
  'STATEMENT OF ACCOUNT',
  'DEMAND LETTER',
  'AFFIDAVIT OF PROOF OF SERVICE',
];

export const INITIAL_WITNESS_OPTIONS: string[] = [
  'GDFI',
  'GSLI',
  'GCFI',
  'CCFI',
  'CFC',
  'SAFC',
];