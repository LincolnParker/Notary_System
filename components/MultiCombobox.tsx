import React, { useState, useRef, useEffect, useMemo } from 'react';
import { CloseIcon, TrashIcon } from './Icons';

interface MultiComboboxProps {
  options: string[];
  selectedOptions: string[];
  onChange: (selected: string[]) => void;
  onAddNew: (value: string) => boolean;
  onDeleteOption?: (value: string) => void;
  placeholder?: string;
  id: string;
}

const MultiCombobox: React.FC<MultiComboboxProps> = ({
  options,
  selectedOptions,
  onChange,
  onAddNew,
  onDeleteOption,
  placeholder,
  id
}) => {
  const [inputValue, setInputValue] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        if (inputValue) {
          handleSelectOption(inputValue);
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [inputValue, options, selectedOptions]);

  const availableOptions = useMemo(() => {
    const lowercasedSelected = selectedOptions.map(s => s.toLowerCase());
    return options.filter(option => !lowercasedSelected.includes(option.toLowerCase()));
  }, [options, selectedOptions]);

  const filteredOptions = useMemo(() => {
    if (!inputValue) return availableOptions;
    return availableOptions.filter(option =>
      option.toLowerCase().includes(inputValue.toLowerCase())
    );
  }, [inputValue, availableOptions]);

  const handleSelectOption = (option: string) => {
    const trimmedOption = option.trim();
    if (trimmedOption && !selectedOptions.some(s => s.toLowerCase() === trimmedOption.toLowerCase())) {
        const isNewGlobalOption = !options.some(opt => opt.toLowerCase() === trimmedOption.toLowerCase());
        if (isNewGlobalOption) {
            onAddNew(trimmedOption);
        }
        const finalOption = isNewGlobalOption ? trimmedOption : options.find(o => o.toLowerCase() === trimmedOption.toLowerCase()) || trimmedOption;
        onChange([...selectedOptions, finalOption]);
    }
    setInputValue('');
    setIsOpen(false);
    setHighlightedIndex(-1);
    inputRef.current?.focus();
  };
  
  const handleRemoveOption = (optionToRemove: string) => {
    onChange(selectedOptions.filter(option => option !== optionToRemove));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !inputValue && selectedOptions.length > 0) {
      handleRemoveOption(selectedOptions[selectedOptions.length - 1]);
      return;
    }

    if (!isOpen) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter') {
            setIsOpen(true);
        }
        return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex(prev => (prev + 1) % (filteredOptions.length || 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex(prev => (prev - 1 + (filteredOptions.length || 1)) % (filteredOptions.length || 1));
        break;
      case 'Enter':
        e.preventDefault();
        if (highlightedIndex >= 0 && filteredOptions[highlightedIndex]) {
          handleSelectOption(filteredOptions[highlightedIndex]);
        } else if (inputValue) {
          handleSelectOption(inputValue);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        break;
    }
  };
  
  return (
    <div className="relative" ref={containerRef}>
      <div 
        className="block w-full rounded-lg border border-slate-300 bg-white focus-within:ring-2 focus-within:ring-primary-500 focus-within:border-primary-500 transition-all sm:text-sm flex flex-wrap items-center gap-1.5 p-1.5 min-h-[42px] cursor-text"
        onClick={() => inputRef.current?.focus()}
      >
        {selectedOptions.map(option => (
          <span key={option} className="flex items-center gap-1.5 bg-slate-100 text-slate-700 text-sm font-medium px-2 py-1 rounded-md">
            {option}
            <button type="button" onClick={() => handleRemoveOption(option)} className="text-slate-500 hover:text-slate-800 focus:outline-none" aria-label={`Remove ${option}`}>
              <CloseIcon className="h-3.5 w-3.5" />
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          type="text"
          id={id}
          value={inputValue}
          onChange={e => {
            setInputValue(e.target.value.toUpperCase());
            if (!isOpen) setIsOpen(true);
            setHighlightedIndex(-1);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={selectedOptions.length === 0 ? placeholder : ''}
          className="flex-grow bg-transparent outline-none p-1 text-slate-900 placeholder-slate-400 min-w-[120px] uppercase"
          autoComplete="off"
        />
      </div>
      {isOpen && (
        <ul className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option, index) => (
              <li
                key={option}
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelectOption(option);
                }}
                onMouseEnter={() => setHighlightedIndex(index)}
                className={`relative cursor-pointer select-none py-2 pl-4 pr-10 ${highlightedIndex === index ? 'bg-primary-50 text-primary-800' : 'text-slate-900'}`}
              >
                <span className="block truncate">{option}</span>
                {onDeleteOption && (
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.stopPropagation();
                      onDeleteOption(option);
                      setIsOpen(false);
                    }}
                    className="absolute inset-y-0 right-0 flex items-center px-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md m-1"
                    aria-label={`Delete ${option} from options`}
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                )}
              </li>
            ))
          ) : (
            <li className="relative cursor-default select-none py-2 px-4 text-slate-700">
              {inputValue ? `No results. Press Enter to add "${inputValue}".` : 'No available options.'}
            </li>
          )}
        </ul>
      )}
    </div>
  );
};

export default MultiCombobox;