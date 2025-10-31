import React, { useState, useMemo, useEffect } from 'react';
import type { NotaryEntry } from '../types';
import { NotarialActType } from '../types';
import { ChevronUpIcon, ChevronDownIcon, SearchIcon, BookOpenIcon, TrashIcon } from './Icons';
import ConfirmationModal from './ConfirmationModal';


interface RegisterTableProps {
  entries: NotaryEntry[];
  onDeleteEntry: (id: number) => void;
}

type SortKey = keyof NotaryEntry;
type SortOrder = 'asc' | 'desc';

const useSortableData = (items: NotaryEntry[], config = { key: 'dateOfNotarization' as SortKey, direction: 'desc' as SortOrder }) => {
  const [sortConfig, setSortConfig] = useState(config);

  const sortedItems = useMemo(() => {
    let sortableItems = [...items];
    if (sortConfig.key) {
      sortableItems.sort((a, b) => {
        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];
        
        if (sortConfig.key === 'parties') {
            aValue = (aValue as string[]).join(', ');
            bValue = (bValue as string[]).join(', ');
        }
        
        let comparison = 0;
        if (sortConfig.key === 'dateOfNotarization') {
            comparison = new Date(aValue as string).getTime() - new Date(bValue as string).getTime();
        } else {
            comparison = String(aValue).localeCompare(String(bValue), undefined, { numeric: true, sensitivity: 'base' });
        }
        
        return sortConfig.direction === 'asc' ? comparison : -comparison;
      });
    }
    return sortableItems;
  }, [items, sortConfig]);

  const requestSort = (key: SortKey) => {
    let direction: SortOrder = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  return { items: sortedItems, requestSort, sortConfig };
};

const SortableHeader: React.FC<{
    sortKey: SortKey;
    title: string;
    requestSort: (key: SortKey) => void;
    sortConfig: { key: SortKey; direction: SortOrder };
    className?: string;
}> = ({ sortKey, title, requestSort, sortConfig, className }) => {
    const isSorted = sortConfig.key === sortKey;
    return (
        <th
            scope="col"
            className={`px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider cursor-pointer hover:bg-slate-100 transition-colors ${className}`}
            onClick={() => requestSort(sortKey)}
        >
            <div className="flex items-center gap-1.5">
                <span>{title}</span>
                <span className="opacity-60">
                {isSorted ? (
                    sortConfig.direction === 'asc' ? <ChevronUpIcon /> : <ChevronDownIcon />
                ) : <div className="h-4 w-4"></div>}
                </span>
            </div>
        </th>
    );
};

const ActTypeBadge: React.FC<{ type: NotarialActType }> = ({ type }) => {
    const isNotary = type === NotarialActType.Notary;
    const bgColor = isNotary ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800';
    const dotColor = isNotary ? 'bg-blue-500' : 'bg-green-500';

    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${bgColor}`}>
            <span className={`w-2 h-2 mr-1.5 rounded-full ${dotColor}`}></span>
            {type}
        </span>
    );
};


const RegisterTable: React.FC<RegisterTableProps> = ({ entries, onDeleteEntry }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);
  const [entryToDelete, setEntryToDelete] = useState<NotaryEntry | null>(null);

  const { items: sortedEntries, requestSort, sortConfig } = useSortableData(entries);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, entries.length, pageSize]);

  const filteredEntries = useMemo(() => {
    return sortedEntries.filter(entry =>
      Object.values(entry).some(value =>
        String(value).toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }, [sortedEntries, searchTerm]);

  const totalPages = Math.ceil(filteredEntries.length / pageSize);
  const paginatedEntries = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredEntries.slice(startIndex, startIndex + pageSize);
  }, [filteredEntries, currentPage, pageSize]);

  const handleConfirmDelete = () => {
    if (entryToDelete) {
      onDeleteEntry(entryToDelete.id);
      setEntryToDelete(null);
      if (paginatedEntries.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      }
    }
  };
  
  const totalEntries = filteredEntries.length;
  const startIndex = totalEntries > 0 ? (currentPage - 1) * pageSize + 1 : 0;
  const endIndex = Math.min(currentPage * pageSize, totalEntries);

  const noEntriesView = (
    <div className="text-center py-20 text-slate-500 bg-white rounded-xl col-span-full">
        <div className="inline-flex items-center justify-center p-4 bg-slate-100 rounded-full mb-4">
            <BookOpenIcon className="h-8 w-8 text-slate-400" />
        </div>
        <h3 className="text-lg font-semibold text-slate-700">No Entries Found</h3>
        <p className="mt-1 text-sm">Try adjusting your search term, or add a new entry to get started.</p>
    </div>
  );

  return (
    <>
    <div className="bg-white rounded-xl shadow-sm border border-slate-200">
       <div className="p-4 border-b border-slate-200">
            <label htmlFor="search" className="sr-only">Search</label>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <SearchIcon />
                </div>
                <input
                    type="text"
                    name="search"
                    id="search"
                    className="block w-full max-w-sm pl-10 pr-3 py-2 border border-slate-300 rounded-lg leading-5 bg-white placeholder-slate-400 focus:outline-none focus:placeholder-slate-400 focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm transition uppercase"
                    placeholder="Search register..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value.toUpperCase())}
                />
            </div>
        </div>
      
      {/* Desktop Table View */}
      <div className="overflow-x-auto hidden lg:block">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <SortableHeader sortKey="bookNumber" title="Book" requestSort={requestSort} sortConfig={sortConfig} />
              <SortableHeader sortKey="pageNumber" title="Page" requestSort={requestSort} sortConfig={sortConfig} />
              <SortableHeader sortKey="documentNumber" title="Doc No." requestSort={requestSort} sortConfig={sortConfig} />
              <SortableHeader sortKey="dateOfNotarization" title="Date" requestSort={requestSort} sortConfig={sortConfig} />
              <SortableHeader sortKey="title" title="Title / Description" requestSort={requestSort} sortConfig={sortConfig} className="w-1/4" />
              <SortableHeader sortKey="parties" title="Parties" requestSort={requestSort} sortConfig={sortConfig} className="w-1/4" />
              <SortableHeader sortKey="witnesses" title="Witness" requestSort={requestSort} sortConfig={sortConfig} />
              <SortableHeader sortKey="actType" title="Act Type" requestSort={requestSort} sortConfig={sortConfig} />
              <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {paginatedEntries.length > 0 && paginatedEntries.map((entry, index) => (
              <tr key={entry.id} className={index % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{entry.bookNumber}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{entry.pageNumber}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{entry.documentNumber}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{new Date(entry.dateOfNotarization + 'T00:00:00').toLocaleDateString()}</td>
                <td className="px-6 py-4 whitespace-normal text-sm text-slate-600">{entry.title}</td>
                <td className="px-6 py-4 whitespace-normal text-sm text-slate-600">{entry.parties.join(', ')}</td>
                <td className="px-6 py-4 whitespace-normal text-sm text-slate-600">{entry.witnesses}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                    <ActTypeBadge type={entry.actType} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                    <button onClick={() => setEntryToDelete(entry)} className="text-slate-500 hover:text-red-600 p-1 rounded-full hover:bg-red-50 transition-colors" aria-label={`Delete entry ${entry.documentNumber}`}>
                        <TrashIcon />
                    </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {paginatedEntries.length === 0 && (
            <table>
                <tbody>
                    <tr><td colSpan={9}>{noEntriesView}</td></tr>
                </tbody>
            </table>
        )}
      </div>

      {/* Mobile Card View */}
      <div className="block lg:hidden p-4 space-y-4 bg-slate-50">
        {paginatedEntries.length > 0 ? paginatedEntries.map(entry => (
            <div key={entry.id} className="bg-white p-4 rounded-lg shadow border border-slate-200">
                <div className="flex justify-between items-start gap-3">
                    <div className="flex-1">
                        <p className="font-semibold text-slate-800 break-words">{entry.title}</p>
                        <p className="text-sm text-slate-500">{entry.documentNumber}</p>
                    </div>
                    <div className="flex-shrink-0">
                        <ActTypeBadge type={entry.actType} />
                    </div>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 space-y-2 text-sm">
                    <div><span className="font-medium text-slate-600 w-20 inline-block">Parties:</span> {entry.parties.join(', ')}</div>
                    <div><span className="font-medium text-slate-600 w-20 inline-block">Witness:</span> {entry.witnesses || 'N/A'}</div>
                    <div><span className="font-medium text-slate-600 w-20 inline-block">Date:</span> {new Date(entry.dateOfNotarization + 'T00:00:00').toLocaleDateString()}</div>
                </div>
                <div className="flex justify-between items-center pt-3 border-t border-slate-100 mt-3">
                    <p className="text-xs text-slate-500">Book: {entry.bookNumber} / Page: {entry.pageNumber}</p>
                    <button onClick={() => setEntryToDelete(entry)} className="text-slate-500 hover:text-red-600 p-1 rounded-full hover:bg-red-50 transition-colors" aria-label={`Delete entry ${entry.documentNumber}`}>
                        <TrashIcon />
                    </button>
                </div>
            </div>
        )) : noEntriesView}
      </div>

      {totalEntries > 0 && (
        <div className="p-4 border-t border-slate-200 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-sm text-slate-600">
                Showing <span className="font-semibold">{startIndex}</span> to <span className="font-semibold">{endIndex}</span> of <span className="font-semibold">{totalEntries}</span> entries
            </span>
             <div className="flex flex-col items-stretch gap-y-3 gap-x-4 sm:flex-row sm:items-center sm:justify-end w-full sm:w-auto">
                <div className="flex items-center gap-2">
                    <label htmlFor="pageSize" className="text-sm text-slate-600 whitespace-nowrap">Rows per page:</label>
                    <select
                        id="pageSize"
                        value={pageSize}
                        onChange={(e) => setPageSize(Number(e.target.value))}
                        className="bg-white border border-slate-300 rounded-md px-2 py-1 text-sm focus:ring-primary-500 focus:border-primary-500 w-full"
                    >
                        <option value={10}>10</option>
                        <option value={25}>25</option>
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                    </select>
                </div>
                <div className="flex items-center justify-between gap-4">
                    <span className="text-sm text-slate-600">
                        Page <span className="font-semibold">{currentPage}</span> of <span className="font-semibold">{totalPages}</span>
                    </span>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                            className="px-3 py-1.5 text-sm font-medium text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Previous
                        </button>
                        <button
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                            disabled={currentPage === totalPages}
                            className="px-3 py-1.5 text-sm font-medium text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>
        </div>
      )}
    </div>
    <ConfirmationModal
        isOpen={!!entryToDelete}
        onClose={() => setEntryToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Confirm Deletion"
    >
        <p>Are you sure you want to delete the entry for document "{entryToDelete?.documentNumber}"? This action cannot be undone.</p>
    </ConfirmationModal>
    </>
  );
};

export default RegisterTable;