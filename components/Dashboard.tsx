import React, { useMemo } from 'react';
import type { NotaryEntry } from '../types';
import { NotarialActType } from '../types';
import { BookOpenIcon, UsersIcon, FileTextIcon, CollectionIcon } from './Icons';

interface DashboardProps {
  entries: NotaryEntry[];
}

interface MonthlyReportData {
    total: number;
    notary: number;
    ctc: number;
}

interface BookStats {
    bookNumber: string;
    totalEntries: number;
    notaryCount: number;
    ctcCount: number;
    monthlyReport: Record<string, MonthlyReportData>;
}

const StatCard: React.FC<{ icon: React.ReactNode; title: string; value: number | string, color: string }> = ({ icon, title, value, color }) => (
    <div className="bg-slate-50/70 p-4 rounded-lg flex items-center gap-4 border border-slate-200">
        <div className={`flex-shrink-0 h-10 w-10 flex items-center justify-center rounded-full ${color}`}>
            {icon}
        </div>
        <div>
            <p className="text-sm font-medium text-slate-500">{title}</p>
            <p className="text-2xl font-bold text-slate-800">{value}</p>
        </div>
    </div>
);


const Dashboard: React.FC<DashboardProps> = ({ entries }) => {
    const statsByBook = useMemo(() => {
        const booksData: Record<string, {
            totalEntries: number;
            notaryCount: number;
            ctcCount: number;
            monthlyReport: Record<string, MonthlyReportData>;
        }> = {};

        for (const entry of entries) {
            const { bookNumber, actType, dateOfNotarization } = entry;
            
            if (!booksData[bookNumber]) {
                booksData[bookNumber] = {
                    totalEntries: 0,
                    notaryCount: 0,
                    ctcCount: 0,
                    monthlyReport: {},
                };
            }
            
            const book = booksData[bookNumber];
            book.totalEntries++;

            if (actType === NotarialActType.Notary) {
                book.notaryCount++;
            } else if (actType === NotarialActType.CertifiedTrueCopy) {
                book.ctcCount++;
            }

            const monthKey = new Date(dateOfNotarization + 'T00:00:00').toLocaleString('default', { month: 'long', year: 'numeric' });
            
            if (!book.monthlyReport[monthKey]) {
                book.monthlyReport[monthKey] = { total: 0, notary: 0, ctc: 0 };
            }
            book.monthlyReport[monthKey].total++;
            if (actType === NotarialActType.Notary) {
                book.monthlyReport[monthKey].notary++;
            } else if (actType === NotarialActType.CertifiedTrueCopy) {
                book.monthlyReport[monthKey].ctc++;
            }
        }

        return Object.entries(booksData)
            .map(([bookNumber, data]): BookStats => ({ bookNumber, ...data }))
            .sort((a, b) => a.bookNumber.localeCompare(b.bookNumber, undefined, { numeric: true }));

    }, [entries]);

    if (entries.length === 0) {
        return (
            <div className="text-center py-20 text-slate-500 bg-white rounded-xl shadow-sm border border-slate-200">
                <div className="inline-flex items-center justify-center p-4 bg-slate-100 rounded-full mb-4">
                    <BookOpenIcon className="h-8 w-8 text-slate-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-700">No Entries Available</h3>
                <p className="mt-1 text-sm">Add a new entry to see statistics on the dashboard.</p>
            </div>
        );
    }
    
    return (
        <div className="grid grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3 gap-6">
            {statsByBook.map(book => {
                const sortedMonths = Object.entries(book.monthlyReport).sort(([monthA], [monthB]) => {
                    return new Date(monthB).getTime() - new Date(monthA).getTime();
                });
                return (
                    <div key={book.bookNumber} className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col">
                        <header className="flex items-center gap-3 p-4 bg-slate-50 border-b border-slate-200">
                            <BookOpenIcon className="h-6 w-6 text-slate-500" />
                            <h2 className="text-lg font-bold text-slate-800">Book {book.bookNumber}</h2>
                        </header>
                        <div className="p-5 space-y-5 flex-1">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                               <StatCard icon={<CollectionIcon className="h-5 w-5 text-indigo-600" />} title="Total Entries" value={book.totalEntries} color="bg-indigo-100" />
                               <StatCard icon={<UsersIcon className="h-5 w-5 text-sky-600" />} title="Notary" value={book.notaryCount} color="bg-sky-100" />
                               <StatCard icon={<FileTextIcon className="h-5 w-5 text-emerald-600" />} title="CTC" value={book.ctcCount} color="bg-emerald-100" />
                            </div>
                            <div>
                                <h3 className="text-base font-semibold text-slate-700 mb-3">Monthly Report</h3>
                                <div className="border border-slate-200 rounded-lg overflow-hidden">
                                    <table className="min-w-full divide-y divide-slate-200 text-sm">
                                        <thead className="bg-slate-50">
                                            <tr>
                                                <th scope="col" className="px-4 py-2 text-left font-semibold text-slate-600">Month</th>
                                                <th scope="col" className="px-4 py-2 text-right font-semibold text-slate-600">Notary</th>
                                                <th scope="col" className="px-4 py-2 text-right font-semibold text-slate-600">CTC</th>
                                                <th scope="col" className="px-4 py-2 text-right font-semibold text-slate-600">Total</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-slate-200">
                                            {sortedMonths.map(([month, stats]) => (
                                                <tr key={month}>
                                                    <td className="px-4 py-2 font-medium text-slate-800">{month}</td>
                                                    <td className="px-4 py-2 text-right text-slate-600">{stats.notary}</td>
                                                    <td className="px-4 py-2 text-right text-slate-600">{stats.ctc}</td>
                                                    <td className="px-4 py-2 text-right text-slate-800 font-semibold">{stats.total}</td>
                                                </tr>
                                            ))}
                                            {sortedMonths.length === 0 && (
                                                <tr>
                                                    <td colSpan={4} className="text-center py-4 text-slate-500">No entries for this book yet.</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default Dashboard;