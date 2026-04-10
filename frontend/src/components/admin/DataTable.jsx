import React, { useState, useMemo } from 'react';
import { Search, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

const PAGE_SIZE_OPTIONS = [10, 20, 50];

/**
 * DataTable — generic reusable admin table
 *
 * columns: Array<{
 *   header: string,
 *   accessor: string,        // key in row data (for sort/search)
 *   render?: (value, row) => ReactNode,
 *   sortable?: boolean,
 *   width?: string,          // tailwind width class e.g. 'w-32'
 *   align?: 'left'|'center'|'right',
 * }>
 * data: Array<object>
 * loading?: boolean
 * searchPlaceholder?: string
 * actions?: (row) => ReactNode   // last column
 * title?: string
 * subtitle?: string
 * toolbar?: ReactNode            // extra toolbar elements (filters, buttons)
 */
const DataTable = ({
  columns = [],
  data = [],
  loading = false,
  searchPlaceholder = 'Tìm kiếm...',
  actions,
  title,
  subtitle,
  toolbar,
  rowKey = 'id',
}) => {
  const [search, setSearch] = useState('');
  const [sortCol, setSortCol] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Reset page when data changes (external filtering)
  React.useEffect(() => {
    setPage(1);
  }, [data]);

  // Derived columns (add actions column if provided)
  const allColumns = useMemo(() => {
    if (!actions) return columns;
    return [...columns, { header: 'Hành động', accessor: '__actions', align: 'right' }];
  }, [columns, actions]);

  // Search: match any string column value
  const searched = useMemo(() => {
    if (!search.trim()) return data;
    const q = search.toLowerCase();
    return data.filter(row =>
      columns.some(col => {
        const val = row[col.accessor];
        return val !== null && val !== undefined && String(val).toLowerCase().includes(q);
      })
    );
  }, [data, search, columns]);

  // Sort
  const sorted = useMemo(() => {
    if (!sortCol) return searched;
    return [...searched].sort((a, b) => {
      const va = a[sortCol] ?? '';
      const vb = b[sortCol] ?? '';
      const cmp = String(va).localeCompare(String(vb), undefined, { numeric: true });
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [searched, sortCol, sortDir]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const paginated = sorted.slice((page - 1) * pageSize, page * pageSize);

  const handleSort = (accessor) => {
    if (sortCol === accessor) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortCol(accessor);
      setSortDir('asc');
    }
    setPage(1);
  };

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const alignClass = (a) =>
    a === 'right' ? 'text-right' : a === 'center' ? 'text-center' : 'text-left';

  return (
    <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
      {/* Header */}
      {(title || toolbar) && (
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 px-6 py-5 border-b border-slate-800/60">
          {title && (
            <div>
              <h2 className="text-lg font-black text-slate-50">{title}</h2>
              {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
            </div>
          )}
          <div className="flex items-center gap-3 sm:ml-auto flex-wrap">
            {toolbar}
            {/* Search */}
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder={searchPlaceholder}
                value={search}
                onChange={handleSearch}
                className="pl-9 pr-4 py-2 text-sm bg-slate-950 border border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-blue-600 transition-all w-56 text-slate-200"
              />
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-800/30 border-b border-slate-800">
              {allColumns.map((col) => (
                <th
                  key={col.accessor}
                  className={`
                    px-5 py-3.5 font-bold text-xs text-slate-400 uppercase tracking-wider whitespace-nowrap
                    ${alignClass(col.align)}
                    ${col.sortable !== false && col.accessor !== '__actions' ? 'cursor-pointer select-none hover:text-slate-100 transition-colors' : ''}
                    ${col.width ?? ''}
                  `}
                  onClick={() => col.sortable !== false && col.accessor !== '__actions' && handleSort(col.accessor)}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.header}
                    {sortCol === col.accessor && (
                      sortDir === 'asc'
                        ? <ChevronUp size={13} className="text-blue-500" />
                        : <ChevronDown size={13} className="text-blue-500" />
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {loading ? (
              Array(pageSize).fill(0).map((_, i) => (
                <tr key={i}>
                  {allColumns.map((col) => (
                    <td key={col.accessor} className="px-5 py-4">
                      <div className="h-4 bg-slate-800/50 animate-pulse rounded-full" />
                    </td>
                  ))}
                </tr>
              ))
            ) : paginated.length === 0 ? (
              <tr>
                <td colSpan={allColumns.length} className="py-20 text-center text-slate-500 text-sm">
                  Không có dữ liệu phù hợp
                </td>
              </tr>
            ) : (
              paginated.map((row, ri) => (
                <tr key={row[rowKey] ?? ri} className="hover:bg-slate-800/30 transition-colors">
                  {allColumns.map((col) => (
                    <td
                      key={col.accessor}
                      className={`px-5 py-4 text-slate-300 whitespace-nowrap ${alignClass(col.align)}`}
                    >
                      {col.accessor === '__actions'
                        ? actions(row)
                        : col.render
                          ? col.render(row[col.accessor], row)
                          : (row[col.accessor] ?? '—')}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-4 border-t border-slate-800 bg-slate-900/80">
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span>
            {sorted.length === 0 ? '0' : `${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, sorted.length)}`} / {sorted.length} bản ghi
          </span>
          <select
            value={pageSize}
            onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}
            className="border border-slate-800 rounded-lg px-2 py-1 text-xs bg-slate-950 text-slate-400"
          >
            {PAGE_SIZE_OPTIONS.map(s => <option key={s} value={s}>{s} / trang</option>)}
          </select>
        </div>
        <div className="flex items-center gap-1">
          {[
            { icon: ChevronsLeft,  action: () => setPage(1),            disabled: page === 1 },
            { icon: ChevronLeft,   action: () => setPage(p => p - 1),   disabled: page === 1 },
            { icon: ChevronRight,  action: () => setPage(p => p + 1),   disabled: page === totalPages },
            { icon: ChevronsRight, action: () => setPage(totalPages),   disabled: page === totalPages },
          ].map(({ icon: Icon, action, disabled }, i) => (
            <button
              key={i}
              onClick={action}
              disabled={disabled}
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-800 bg-slate-950 text-slate-500 hover:border-blue-600 hover:text-blue-500 disabled:opacity-20 disabled:cursor-not-allowed transition-all"
            >
              <Icon size={14} />
            </button>
          ))}
          <span className="ml-2 text-xs text-slate-500">Trang {page}/{totalPages}</span>
        </div>
      </div>
    </div>
  );
};

export default DataTable;
