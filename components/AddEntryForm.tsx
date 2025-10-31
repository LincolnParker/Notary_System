import React, { useState, useRef, useEffect } from 'react';
import type { NotaryEntry } from '../types';
import { NotarialActType } from '../types';
import { NOTARIAL_ACT_TYPES } from '../constants';
import { CheckIcon, CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from './Icons';
import Combobox from './Combobox';
import ConfirmationModal from './ConfirmationModal';
import MultiCombobox from './MultiCombobox';


interface DatePickerProps {
  id: string;
  value: string; // Expects 'YYYY-MM-DD'
  onChange: (date: string) => void;
}

const DatePicker: React.FC<DatePickerProps> = ({ id, value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  // Correctly handle UTC date to prevent timezone-related date shifts.
  const selectedDate = new Date(value + 'T00:00:00'); 
  const [viewDate, setViewDate] = useState(selectedDate);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const changeMonth = (amount: number) => {
    setViewDate(prev => {
        const newDate = new Date(prev);
        newDate.setMonth(newDate.getMonth() + amount);
        return newDate;
    });
  };

  const handleDateSelect = (day: number) => {
    const newDate = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
    // Format to 'YYYY-MM-DD' for consistency
    onChange(newDate.toISOString().split('T')[0]);
    setIsOpen(false);
  };
  
  const calendarDays = () => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const numDays = daysInMonth(year, month);
    const firstDay = firstDayOfMonth(year, month);
    const blanks = Array(firstDay).fill(null);
    const days = Array.from({ length: numDays }, (_, i) => i + 1);

    return [...blanks, ...days].map((day, index) => {
        if (!day) return <div key={`blank-${index}`} />;
        const date = new Date(year, month, day);
        const isSelected = date.toDateString() === selectedDate.toDateString();
        const isToday = date.toDateString() === new Date().toDateString();

        return (
            <button
                key={day}
                type="button"
                onClick={() => handleDateSelect(day)}
                className={`w-9 h-9 flex items-center justify-center rounded-full text-sm transition-colors ${
                    isSelected ? 'bg-primary-600 text-white font-semibold' :
                    isToday ? 'bg-primary-100 text-primary-700' :
                    'text-slate-700 hover:bg-slate-100'
                }`}
            >
                {day}
            </button>
        );
    });
  };
  
  return (
    <div className="relative" ref={containerRef}>
      <div className="relative">
        <input
            id={id}
            type="text"
            readOnly
            value={selectedDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
            onClick={() => setIsOpen(!isOpen)}
            className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-xs sm:text-sm transition-all cursor-pointer pr-10"
        />
        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400">
            <CalendarIcon className="h-5 w-5" />
        </div>
      </div>
      {isOpen && (
        <div className="absolute z-10 mt-2 w-72 rounded-lg bg-white shadow-lg border border-slate-200 p-3">
          <div className="flex justify-between items-center mb-2">
            <button type="button" onClick={() => changeMonth(-1)} className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500"><ChevronLeftIcon /></button>
            <span className="font-semibold text-sm text-slate-800">{viewDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</span>
            <button type="button" onClick={() => changeMonth(1)} className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500"><ChevronRightIcon /></button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs text-slate-500 mb-2">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(day => <div key={day}>{day}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {calendarDays()}
          </div>
        </div>
      )}
    </div>
  );
};

interface AddEntryFormProps {
  entries: NotaryEntry[];
  onAddEntry: (entry: Omit<NotaryEntry, 'id'>) => void;
  onClose: () => void;
  titles: string[];
  addTitle: (title: string) => boolean;
  deleteTitle: (title: string) => void;
  witnessOptions: string[];
  addWitnessOption: (option: string) => boolean;
  deleteWitnessOption: (option: string) => void;
  partyOptions: string[];
  addPartyOption: (option: string) => boolean;
  deletePartyOption: (option: string) => void;
}

const AddEntryForm: React.FC<AddEntryFormProps> = ({ 
    entries,
    onAddEntry, 
    onClose, 
    titles, 
    addTitle, 
    deleteTitle,
    witnessOptions, 
    addWitnessOption,
    deleteWitnessOption,
    partyOptions,
    addPartyOption,
    deletePartyOption,
}) => {
  const [formData, setFormData] = useState({
    actType: NotarialActType.Notary,
    title: titles[0] || '',
    documentNumber: '',
    pageNumber: '',
    bookNumber: '',
    dateOfNotarization: new Date().toISOString().split('T')[0],
  });
  const [parties, setParties] = useState<string[]>([]);
  const [witness, setWitness] = useState<string>('');
  const [itemToDelete, setItemToDelete] = useState<{type: 'title' | 'witness' | 'party', value: string} | null>(null);
  const [submissionState, setSubmissionState] = useState<'idle' | 'saving' | 'success'>('idle');


  const inputStyles = "block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm transition-all";
  const labelStyles = "block text-sm font-medium text-slate-700 mb-1.5";
  const legendStyles = "text-base font-semibold text-slate-800 pb-2 mb-4 border-b border-slate-200 w-full";
  
  const resetForm = () => {
    setFormData({
      actType: NotarialActType.Notary,
      title: titles[0] || '',
      documentNumber: '',
      pageNumber: '',
      bookNumber: '',
      dateOfNotarization: new Date().toISOString().split('T')[0],
    });
    setParties([]);
    setWitness('');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const processedValue = name !== 'actType' ? value.toUpperCase() : value;
    setFormData(prev => ({ ...prev, [name]: processedValue }));
  };
  
  const handleConfirmDelete = () => {
    if (!itemToDelete) return;
    switch (itemToDelete.type) {
        case 'title':
            deleteTitle(itemToDelete.value);
            if (formData.title === itemToDelete.value) {
                setFormData(prev => ({...prev, title: ''}));
            }
            break;
        case 'witness':
            deleteWitnessOption(itemToDelete.value);
            if (witness === itemToDelete.value) {
                setWitness('');
            }
            break;
        case 'party':
            deletePartyOption(itemToDelete.value);
            setParties(prev => prev.filter(p => p !== itemToDelete.value));
            break;
    }
    setItemToDelete(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmissionState('saving');
    
    const newEntry = {
        ...formData,
        parties: parties.filter(p => p.trim() !== ''),
        witnesses: witness,
    };

    // Add new options to global lists if they don't exist
    if (witness.trim()) addWitnessOption(witness.trim());
    if (formData.title.trim()) addTitle(formData.title.trim());

    onAddEntry(newEntry);
    
    setTimeout(() => {
        setSubmissionState('success');
        setTimeout(() => {
            setSubmissionState('idle');
        }, 1500);
    }, 500);
    resetForm();
  };

  return (
    <>
    <form onSubmit={handleSubmit} className="space-y-6">
      <fieldset>
        <legend className={legendStyles}>Register Information</legend>
        <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-3">
            <div>
              <label htmlFor="documentNumber" className={labelStyles}>Document No.</label>
              <input type="text" name="documentNumber" id="documentNumber" value={formData.documentNumber} onChange={handleChange} className={`${inputStyles} uppercase`} placeholder="2024-001" required />
            </div>
            <div>
              <label htmlFor="pageNumber" className={labelStyles}>Page No.</label>
              <input type="text" name="pageNumber" id="pageNumber" value={formData.pageNumber} onChange={handleChange} className={`${inputStyles} uppercase`} placeholder="15" required />
            </div>
            <div>
              <label htmlFor="bookNumber" className={labelStyles}>Book No.</label>
              <input type="text" name="bookNumber" id="bookNumber" value={formData.bookNumber} onChange={handleChange} className={`${inputStyles} uppercase`} placeholder="101" required />
            </div>
        </div>
      </fieldset>

      <fieldset>
        <legend className={legendStyles}>Notarial Act Details</legend>
        <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
                <label htmlFor="title" className={labelStyles}>Title / Description</label>
                <Combobox
                    id="title"
                    options={titles}
                    value={formData.title}
                    onChange={(newValue) => setFormData(prev => ({...prev, title: newValue}))}
                    onAddNew={addTitle}
                    onDelete={(option) => setItemToDelete({ type: 'title', value: option })}
                    placeholder="e.g., Affidavit of Loss"
                />
            </div>
            <div>
              <label htmlFor="actType" className={labelStyles}>Type of Act</label>
              <select id="actType" name="actType" value={formData.actType} onChange={handleChange} className={inputStyles}>
                {NOTARIAL_ACT_TYPES.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div>
                <label htmlFor="dateOfNotarization" className={labelStyles}>Date of Notarization</label>
                <DatePicker
                    id="dateOfNotarization"
                    value={formData.dateOfNotarization}
                    onChange={(date) => setFormData(prev => ({...prev, dateOfNotarization: date}))}
                />
            </div>
        </div>
      </fieldset>

        <fieldset className="col-span-2">
            <label htmlFor="parties" className={labelStyles}>Parties Involved</label>
            <MultiCombobox
                id="parties"
                options={partyOptions}
                selectedOptions={parties}
                onChange={setParties}
                onAddNew={addPartyOption}
                onDeleteOption={(option) => setItemToDelete({ type: 'party', value: option })}
                placeholder="Select or add parties..."
            />
        </fieldset>
      
        <fieldset>
            <label htmlFor="witness" className={labelStyles}>Witness</label>
            <Combobox
                id="witness"
                options={witnessOptions}
                value={witness}
                onChange={setWitness}
                onAddNew={addWitnessOption}
                onDelete={(option) => setItemToDelete({ type: 'witness', value: option })}
                placeholder="Select or add witness..."
            />
        </fieldset>

      <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg shadow-sm hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary-500 transition-colors">
          Cancel
        </button>
        <button
            type="submit"
            disabled={submissionState !== 'idle'}
            className="inline-flex justify-center items-center px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-lg shadow-sm hover:bg-primary-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary-500 transition-all duration-150 disabled:opacity-60 disabled:cursor-not-allowed"
        >
            {submissionState === 'idle' && 'Save Entry'}
            {submissionState === 'saving' && 'Saving...'}
            {submissionState === 'success' && <><CheckIcon className="mr-1.5" /> Saved!</>}
        </button>
      </div>
    </form>
    <ConfirmationModal
        isOpen={!!itemToDelete}
        onClose={() => setItemToDelete(null)}
        onConfirm={handleConfirmDelete}
        title={`Confirm Deletion`}
    >
        <p>Are you sure you want to permanently delete "{itemToDelete?.value}" from the options? This cannot be undone.</p>
    </ConfirmationModal>
    </>
  );
};

export default AddEntryForm;