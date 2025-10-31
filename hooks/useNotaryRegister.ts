import { useState, useEffect, useCallback } from 'react';
import type { NotaryEntry } from '../types';
import { NotarialActType } from '../types';
import { INITIAL_TITLES, INITIAL_WITNESS_OPTIONS } from '../constants';

const STORAGE_KEY_ENTRIES = 'notaryRegisterEntries_v2';
const STORAGE_KEY_TITLES = 'notaryRegisterTitles_v1';
const STORAGE_KEY_WITNESSES = 'notaryRegisterWitnesses_v1';
const STORAGE_KEY_PARTIES = 'notaryRegisterParties_v1';

const getInitialData = <T,>(key: string, fallback: T): T => {
  try {
    const storedData = localStorage.getItem(key);
    if (storedData) {
      return JSON.parse(storedData);
    }
  } catch (error) {
    console.error(`Failed to load ${key} from localStorage`, error);
  }
  return fallback;
};

const fallbackEntries: NotaryEntry[] = [
    { id: 1, bookNumber: '101', pageNumber: '15', documentNumber: '2024-001', title: 'AFFIDAVIT OF CLAIMANT', parties: ['JOHN D. DOE', 'JANE R. SMITH'], witnesses: 'GDFI', dateOfNotarization: '2024-07-15', actType: NotarialActType.Notary },
    { id: 2, bookNumber: '101', pageNumber: '16', documentNumber: '2024-002', title: "SECRETARY'S CERTIFICATE", parties: ['ALICE JOHNSON'], witnesses: '', dateOfNotarization: '2024-07-16', actType: NotarialActType.Notary },
    { id: 3, bookNumber: '102', pageNumber: '1', documentNumber: '2024-003', title: 'PROMISSORY NOTE', parties: ['ROBERT BROWN'], witnesses: 'GCFI', dateOfNotarization: '2024-07-18', actType: NotarialActType.Notary },
    { id: 4, bookNumber: '101', pageNumber: '17', documentNumber: '2024-004', title: 'STATEMENT OF ACCOUNT', parties: ['GEORGE MILLER'], witnesses: 'CFC', dateOfNotarization: '2024-07-20', actType: NotarialActType.CertifiedTrueCopy },
    { id: 5, bookNumber: '101', pageNumber: '18', documentNumber: '2024-005', title: 'DEMAND LETTER', parties: ['MICHAEL CLARK'], witnesses: '', dateOfNotarization: '2024-07-21', actType: NotarialActType.Notary },
    { id: 6, bookNumber: '102', pageNumber: '2', documentNumber: '2024-006', title: 'AFFIDAVIT OF PROOF OF SERVICE', parties: ['SARAH DAVIS'], witnesses: 'GDFI', dateOfNotarization: '2024-07-22', actType: NotarialActType.Notary },
    { id: 7, bookNumber: '102', pageNumber: '3', documentNumber: '2024-007', title: 'PROMISSORY NOTE', parties: ['DAVID WILSON'], witnesses: 'CCFI', dateOfNotarization: '2024-07-25', actType: NotarialActType.CertifiedTrueCopy },
];
const INITIAL_PARTY_OPTIONS = Array.from(new Set(fallbackEntries.flatMap(e => e.parties)));

const getInitialEntries = (): NotaryEntry[] => {
  return getInitialData(STORAGE_KEY_ENTRIES, fallbackEntries);
};

export const useNotaryRegister = () => {
  const [entries, setEntries] = useState<NotaryEntry[]>([]);
  const [titles, setTitles] = useState<string[]>(() => getInitialData(STORAGE_KEY_TITLES, INITIAL_TITLES));
  const [witnessOptions, setWitnessOptions] = useState<string[]>(() => getInitialData(STORAGE_KEY_WITNESSES, INITIAL_WITNESS_OPTIONS));
  const [partyOptions, setPartyOptions] = useState<string[]>(() => getInitialData(STORAGE_KEY_PARTIES, INITIAL_PARTY_OPTIONS));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setEntries(getInitialEntries());
    setLoading(false);
  }, []);
  
  const saveData = useCallback(<T,>(key: string, data: T, setter: React.Dispatch<React.SetStateAction<T>>) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      setter(data);
    } catch (error) {
      console.error(`Failed to save ${key} to localStorage`, error);
    }
  }, []);

  const addEntry = useCallback((newEntryData: Omit<NotaryEntry, 'id'>) => {
    const newEntry: NotaryEntry = {
      ...newEntryData,
      id: entries.length > 0 ? Math.max(...entries.map(e => e.id)) + 1 : 1,
    };
    saveData(STORAGE_KEY_ENTRIES, [...entries, newEntry], setEntries);
  }, [entries, saveData]);

  const deleteEntry = useCallback((id: number) => {
    const updatedEntries = entries.filter(entry => entry.id !== id);
    saveData(STORAGE_KEY_ENTRIES, updatedEntries, setEntries);
  }, [entries, saveData]);

  const addTitle = useCallback((newTitle: string) => {
    const upperTitle = newTitle.toUpperCase();
    if (upperTitle && !titles.includes(upperTitle)) {
      const updatedTitles = [...titles, upperTitle];
      saveData(STORAGE_KEY_TITLES, updatedTitles, setTitles);
      return true;
    }
    return false;
  }, [titles, saveData]);

  const deleteTitle = useCallback((titleToDelete: string) => {
    const updatedTitles = titles.filter(t => t !== titleToDelete);
    saveData(STORAGE_KEY_TITLES, updatedTitles, setTitles);
  }, [titles, saveData]);

  const addWitnessOption = useCallback((newOption: string) => {
    const upperOption = newOption.toUpperCase();
    if (upperOption && !witnessOptions.includes(upperOption)) {
      const updatedOptions = [...witnessOptions, upperOption];
      saveData(STORAGE_KEY_WITNESSES, updatedOptions, setWitnessOptions);
      return true;
    }
    return false;
  }, [witnessOptions, saveData]);

  const deleteWitnessOption = useCallback((optionToDelete: string) => {
    const updatedOptions = witnessOptions.filter(o => o !== optionToDelete);
    saveData(STORAGE_KEY_WITNESSES, updatedOptions, setWitnessOptions);
  }, [witnessOptions, saveData]);

  const addPartyOption = useCallback((newOption: string) => {
    const upperOption = newOption.toUpperCase();
    if (upperOption && !partyOptions.includes(upperOption)) {
      const updatedOptions = [...partyOptions, upperOption];
      saveData(STORAGE_KEY_PARTIES, updatedOptions, setPartyOptions);
      return true;
    }
    return false;
  }, [partyOptions, saveData]);

  const deletePartyOption = useCallback((optionToDelete: string) => {
    const updatedOptions = partyOptions.filter(o => o !== optionToDelete);
    saveData(STORAGE_KEY_PARTIES, updatedOptions, setPartyOptions);
  }, [partyOptions, saveData]);

  return { 
    entries, 
    addEntry, 
    deleteEntry, 
    loading, 
    titles, 
    addTitle, 
    deleteTitle, 
    witnessOptions, 
    addWitnessOption,
    deleteWitnessOption,
    partyOptions,
    addPartyOption,
    deletePartyOption,
  };
};