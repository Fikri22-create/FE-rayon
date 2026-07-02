import React, { useState, useMemo } from 'react';
import { ChevronDown, ChevronUp, ChevronsUpDown, Download, Search, SlidersHorizontal } from 'lucide-react';
import * as XLSX from 'xlsx';

const Table = ({ columns, data, searchPlaceholder = "Cari data...", filterOptions = [], exportFilename = "export" }) => {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState('');
  const [sortOrder, setSortOrder] = useState('asc'); 
  const [filterValue, setFilterValue] = useState('');
  const [filterColumn, setFilterColumn] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('asc');
    }
  };

  const processedData = useMemo(() => {
    let result = [...data];

    if (search.trim() !== '') {
      result = result.filter((row) =>
        columns.some((col) => {
          const val = col.accessor(row);
          return val && String(val).toLowerCase().includes(search.toLowerCase());
        })
      );
    }

    if (filterColumn && filterValue) {
      result = result.filter((row) => {
        const col = columns.find(c => c.header === filterColumn);
        if (!col) return true;
        const val = col.accessor(row);
        return val && String(val) === filterValue;
      });
    }

    if (sortKey) {
      result.sort((a, b) => {
        const col = columns.find(c => c.header === sortKey);
        const valA = col ? col.accessor(a) : '';
        const valB = col ? col.accessor(b) : '';
        if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
        if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [data, search, sortKey, sortOrder, filterColumn, filterValue, columns]);

  const paginatedData = useMemo(() => {
    const start = (page - 1) * pageSize;
    return processedData.slice(start, start + pageSize);
  }, [processedData, page, pageSize]);

  const totalPages = Math.ceil(processedData.length / pageSize) || 1;

  const exportToExcel = () => {
    const exportData = processedData.map((row) => {
      const obj = {};
      columns.forEach((col) => {
        obj[col.header] = col.accessor(row);
      });
      return obj;
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Data');
    XLSX.writeFile(workbook, `${exportFilename}.xlsx`);
  };

  return (
    <div className="space-y-4">
      {}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full rounded-xl border border-borderLight bg-white py-2 pl-10 pr-4 text-sm focus:border-primary focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {filterOptions.length > 0 && (
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-slate-400" />
              <select
                value={filterColumn}
                onChange={(e) => { setFilterColumn(e.target.value); setFilterValue(''); setPage(1); }}
                className="rounded-xl border border-borderLight bg-white px-3 py-2 text-sm focus:outline-none"
              >
                <option value="">Pilih Filter...</option>
                {filterOptions.map(opt => (
                  <option key={opt.columnHeader} value={opt.columnHeader}>{opt.columnHeader}</option>
                ))}
              </select>

              {filterColumn && (
                <select
                  value={filterValue}
                  onChange={(e) => { setFilterValue(e.target.value); setPage(1); }}
                  className="rounded-xl border border-borderLight bg-white px-3 py-2 text-sm focus:outline-none"
                >
                  <option value="">Semua</option>
                  {filterOptions.find(o => o.columnHeader === filterColumn)?.options.map(v => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </select>
              )}
            </div>
          )}

          <button
            onClick={exportToExcel}
            className="flex items-center gap-2 rounded-xl bg-white border border-borderLight px-4 py-2 text-sm font-medium text-secondary hover:bg-slate-50 transition"
          >
            <Download className="h-4 w-4" />
            Export Excel
          </button>
        </div>
      </div>

      {}
      <div className="overflow-x-auto rounded-2xl border border-borderLight bg-white shadow-sm">
        <table className="w-full border-collapse text-left text-sm text-slate-600">
          <thead className="bg-slate-50 text-slate-700">
            <tr>
              {columns.map((col, index) => (
                <th
                  key={index}
                  onClick={() => col.sortable && handleSort(col.header)}
                  className={`px-6 py-4 font-semibold ${col.sortable ? 'cursor-pointer select-none hover:bg-slate-100' : ''}`}
                >
                  <div className="flex items-center gap-1.5">
                    {col.header}
                    {col.sortable && (
                      sortKey === col.header ? (
                        sortOrder === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />
                      ) : <ChevronsUpDown className="h-3.5 w-3.5 text-slate-400" />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-borderLight">
            {paginatedData.length > 0 ? (
              paginatedData.map((row, rowIndex) => (
                <tr key={rowIndex} className="hover:bg-slate-50/50 transition">
                  {columns.map((col, colIndex) => (
                    <td key={colIndex} className="px-6 py-4">
                      {col.render ? col.render(row) : col.accessor(row)}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="px-6 py-12 text-center text-slate-400 font-medium">
                  Tidak ada data yang ditemukan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {}
      <div className="flex items-center justify-between border-t border-borderLight pt-4">
        <div className="text-sm text-slate-500">
          Menampilkan <span className="font-semibold text-secondary">{Math.min(processedData.length, (page - 1) * pageSize + 1)}-{Math.min(processedData.length, page * pageSize)}</span> dari <span className="font-semibold text-secondary">{processedData.length}</span> entri
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="rounded-xl border border-borderLight bg-white px-3 py-1.5 text-sm font-medium hover:bg-slate-50 disabled:opacity-50 disabled:hover:bg-white"
          >
            Sebelumnya
          </button>
          <div className="text-sm font-semibold text-secondary">
            Halaman {page} dari {totalPages}
          </div>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="rounded-xl border border-borderLight bg-white px-3 py-1.5 text-sm font-medium hover:bg-slate-50 disabled:opacity-50 disabled:hover:bg-white"
          >
            Berikutnya
          </button>
        </div>
      </div>
    </div>
  );
};

export default Table;
