import React, { useState, useMemo, useEffect } from 'react';
import Header from './components/Header';
import RegisterTable from './components/RegisterTable';
import Modal from './components/Modal';
import AddEntryForm from './components/AddEntryForm';
import Dashboard from './components/Dashboard';
import { useNotaryRegister } from './hooks/useNotaryRegister';
import { BookOpenIcon } from './components/Icons';
import type { NotaryEntry, View } from './types';

const RegisterView: React.FC<{ entries: NotaryEntry[], onDeleteEntry: (id: number) => void }> = ({ entries, onDeleteEntry }) => {
    const bookNumbers = useMemo(() => {
        const uniqueBooks = [...new Set(entries.map(e => e.bookNumber))];
        return uniqueBooks.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    }, [entries]);

    const [activeBook, setActiveBook] = useState<string | null>(null);

    useEffect(() => {
        if (bookNumbers.length > 0 && (!activeBook || !bookNumbers.includes(activeBook))) {
            setActiveBook(bookNumbers[0]);
        } else if (bookNumbers.length === 0) {
            setActiveBook(null);
        }
    }, [bookNumbers, activeBook]);

    const filteredEntries = useMemo(() => {
        if (!activeBook) return [];
        return entries.filter(entry => entry.bookNumber === activeBook);
    }, [entries, activeBook]);

    if (entries.length === 0) {
        return (
            <div className="text-center py-20 text-slate-500 bg-white rounded-xl shadow-sm border border-slate-200">
                <div className="inline-flex items-center justify-center p-4 bg-slate-100 rounded-full mb-4">
                    <BookOpenIcon className="h-8 w-8 text-slate-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-700">Register is Empty</h3>
                <p className="mt-1 text-sm">Add a new entry to get started.</p>
            </div>
        );
    }
    
    return (
        <div className="space-y-6">
            <div className="bg-white p-3 rounded-xl shadow-sm border border-slate-200">
                <div className="flex items-center gap-2">
                    <label htmlFor="book-select" className="text-sm font-medium text-slate-600">Book Number:</label>
                    <select
                        id="book-select"
                        value={activeBook || ''}
                        onChange={(e) => setActiveBook(e.target.value)}
                        className="block w-auto rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm transition-all"
                    >
                        {bookNumbers.map(book => (
                            <option key={book} value={book}>
                                {book}
                            </option>
                        ))}
                    </select>
                </div>
            </div>
            <RegisterTable entries={filteredEntries} onDeleteEntry={onDeleteEntry} />
        </div>
    );
};

const App: React.FC = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [view, setView] = useState<View>('dashboard');
    const { 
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
    } = useNotaryRegister();
    
    const downloadAsCSV = () => {
        if (entries.length === 0) {
            alert("No data to export.");
            return;
        }

        const headers = ["ID", "Book Number", "Page Number", "Document Number", "Date of Notarization", "Title/Description", "Parties", "Witness", "Act Type"];
        
        const csvContent = [
            headers.join(','),
            ...entries.map(entry => [
                entry.id,
                `"${entry.bookNumber}"`,
                `"${entry.pageNumber}"`,
                `"${entry.documentNumber}"`,
                new Date(entry.dateOfNotarization).toLocaleDateString(),
                `"${entry.title.replace(/"/g, '""')}"`,
                `"${entry.parties.join('; ').replace(/"/g, '""')}"`,
                `"${entry.witnesses.replace(/"/g, '""')}"`,
                `"${entry.actType}"`
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute("href", url);
            link.setAttribute("download", `notary_register_${new Date().toISOString().split('T')[0]}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };
    
    const renderRegisterView = () => {
        if (loading) {
            return <div className="text-center p-10 text-slate-500">Loading register...</div>;
        }

        return <RegisterView entries={entries} onDeleteEntry={deleteEntry} />;
    };

    const renderContent = () => {
        if (loading) {
             return <div className="flex-1 flex justify-center items-center"><p className="text-slate-500">Loading...</p></div>;
        }
        switch(view) {
            case 'dashboard':
                return <Dashboard entries={entries} />;
            case 'register':
                return renderRegisterView();
            default:
                return <div>Select a view</div>;
        }
    };
    
    return (
        <div className="min-h-screen bg-slate-50 font-sans flex text-slate-800">
            <div className="flex-1 flex flex-col h-screen">
                <Header 
                    currentView={view}
                    setView={setView}
                    onAddEntry={() => setIsModalOpen(true)} 
                    onDownload={downloadAsCSV} 
                />
                <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
                    {renderContent()}
                </main>
            </div>
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New Notarial Entry">
                <AddEntryForm 
                    entries={entries}
                    onAddEntry={addEntry} 
                    onClose={() => setIsModalOpen(false)}
                    titles={titles}
                    addTitle={addTitle}
                    deleteTitle={deleteTitle}
                    witnessOptions={witnessOptions}
                    addWitnessOption={addWitnessOption}
                    deleteWitnessOption={deleteWitnessOption}
                    partyOptions={partyOptions}
                    addPartyOption={addPartyOption}
                    deletePartyOption={deletePartyOption}
                />
            </Modal>
        </div>
    );
};

export default App;