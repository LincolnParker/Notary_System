import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDownIcon, TrashIcon } from './Icons';

interface ComboboxProps {
  options: string[];
  value: string;
  onChange: (value: string) => void;
  onAddNew: (value: string) => boolean;
  onDelete?: (value: string) => void;
  placeholder?: string;
  id: string;
}

const Combobox: React.FC<ComboboxProps> = ({ options, value, onChange, onAddNew, onDelete, placeholder, id }) => {
  const [inputValue, setInputValue] = useState(value);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        handleBlur();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [inputValue, options]);

  const filteredOptions = useMemo(() => {
    if (!inputValue) return options;
    return options.filter(option =>
      option.toLowerCase().includes(inputValue.toLowerCase())
    );
  }, [inputValue, options]);

  const handleBlur = () => {
    const trimmedValue = inputValue.trim();
    if (trimmedValue && !options.some(opt => opt.toLowerCase() === trimmedValue.toLowerCase())) {
      onAddNew(trimmedValue);
      onChange(trimmedValue);
    } else if (options.some(opt => opt.toLowerCase() === trimmedValue.toLowerCase())) {
        const existingOption = options.find(opt => opt.toLowerCase() === trimmedValue.toLowerCase()) || trimmedValue;
        onChange(existingOption);
        setInputValue(existingOption);
    } else {
        onChange(trimmedValue);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex(prev => (prev + 1) % filteredOptions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex(prev => (prev - 1 + filteredOptions.length) % filteredOptions.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (highlightedIndex >= 0) {
        onChange(filteredOptions[highlightedIndex]);
        setInputValue(filteredOptions[highlightedIndex]);
      } else {
        handleBlur();
      }
      setIsOpen(false);
      inputRef.current?.blur();
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };
  
  return (
    <div className="relative" ref={containerRef}>
      <div className="relative">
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
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm transition-all pr-10 uppercase"
          autoComplete="off"
        />
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="absolute inset-y-0 right-0 flex items-center px-2 text-slate-500 hover:text-slate-700"
          aria-label="Toggle options"
        >
          <ChevronDownIcon className={`h-5 w-5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>
      {isOpen && (
        <ul className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option, index) => (
              <li
                key={option}
                onMouseDown={(e) => {
                  e.preventDefault();
                  onChange(option);
                  setInputValue(option);
                  setIsOpen(false);
                }}
                onMouseEnter={() => setHighlightedIndex(index)}
                className={`relative cursor-pointer select-none py-2 pl-4 pr-10 ${highlightedIndex === index ? 'bg-primary-50 text-primary-800' : 'text-slate-900'}`}
              >
                <span className="block truncate">{option}</span>
                {onDelete && (
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.stopPropagation();
                      onDelete(option);
                      setIsOpen(false);
                    }}
                    className="absolute inset-y-0 right-0 flex items-center px-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md m-1"
                    aria-label={`Delete ${option}`}
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                )}
              </li>
            ))
          ) : (
            <li className="relative cursor-default select-none py-2 px-4 text-slate-700">
              No options found. Type to add a new one.
            </li>
          )}
        </ul>
      )}
    </div>
  );
};

export default Combobox;