'use client';

import { AgGridReact } from 'ag-grid-react';
import { ColDef, GridReadyEvent, ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
import { ExcelExportModule } from 'ag-grid-enterprise';
import { useRef, useCallback, useState, useEffect } from 'react';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';
import { TableProps } from './types';
import { parseCSV, validateJSON } from './helpers';

ModuleRegistry.registerModules([AllCommunityModule, ExcelExportModule]);

export function ReusableTable<T extends { id: number }>({
  columnDefs,
  apiUrl,
  pageSize = 5,
  height,
  enableExport = true,
  enableImport = true,
  enableSorting = true,
  enableFiltering = true,
  enableRowSelection = false,
  enableRowDrag = false,
  onRowSelected,
  onRowReorder,
  onSearchChange,
  loadingMessage = 'Loading...',
}: TableProps<T> & { onSearchChange?: (query: string) => void }) {
  const gridRef = useRef<AgGridReact>(null);
  const gridApiRef = useRef<any>(null);
  const [selectedRows, setSelectedRows] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [totalRows, setTotalRows] = useState(0);
  const [quickFilterText, setQuickFilterText] = useState('');
  const [tableData, setTableData] = useState<T[]>([]);

  const csvInputRef = useRef<HTMLInputElement>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch(apiUrl)
      .then((res) => res.json())
      .then((data) => {
        const result = Array.isArray(data) ? data : [];
        setTotalRows(result.length);
        setTableData(result);
        setIsLoading(false);
      })
      .catch(() => {
        setIsLoading(false);
      });
  }, [apiUrl]);

  useEffect(() => {
    if (gridApiRef.current && tableData.length > 0) {
      gridApiRef.current.setGridOption('rowData', tableData);
    }
  }, [tableData]);

  const onGridReady = useCallback((params: GridReadyEvent) => {
    gridApiRef.current = params.api;
    if (tableData.length > 0) {
      params.api.setGridOption('rowData', tableData);
    }
  }, [tableData]);

  const onDragEnd = useCallback(() => {
    if (!gridApiRef.current || !enableRowDrag) return;
    
    const updatedData: T[] = [];
    gridApiRef.current.forEachNode((node: any, index: number) => {
      if (node.data) {
        updatedData.push({ ...node.data, id: index + 1 });
      }
    });
    setTableData(updatedData);
    setTotalRows(updatedData.length);
    gridApiRef.current.setGridOption('rowData', updatedData);
    onRowReorder?.(updatedData);
  }, [enableRowDrag, onRowReorder]);

  const handleExportCSV = useCallback(() => {
    gridApiRef.current?.exportDataAsCsv({ fileName: `export-${Date.now()}.csv` });
  }, []);

  const handleExportExcel = useCallback(() => {
    gridApiRef.current?.exportDataAsExcel({ fileName: `export-${Date.now()}.xlsx` });
  }, []);

  const handleImportCSV = useCallback(() => csvInputRef.current?.click(), []);
  const handleImportJSON = useCallback(() => jsonInputRef.current?.click(), []);

  const processCSVFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !gridApiRef.current) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const { data } = parseCSV(ev.target?.result as string);
      if (data.length === 0) return;
      const newData = data as unknown as T[];
      setTableData(newData);
      setTotalRows(data.length);
      gridApiRef.current.setGridOption('rowData', newData);
    };
    reader.readAsText(file);
    e.target.value = '';
  }, []);

  const processJSONFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !gridApiRef.current) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = validateJSON(ev.target?.result as string);
      if (!result.success || !result.data) return;
      const newData = result.data as unknown as T[];
      setTableData(newData);
      setTotalRows(result.data.length);
      gridApiRef.current.setGridOption('rowData', newData);
    };
    reader.readAsText(file);
    e.target.value = '';
  }, []);

  const onSelectionChanged = useCallback(() => {
    if (!gridApiRef.current || !enableRowSelection) return;
    const selected = gridApiRef.current.getSelectedRows();
    setSelectedRows(selected);
    onRowSelected?.(selected);
  }, [enableRowSelection, onRowSelected]);

  const onQuickFilterChanged = useCallback((value: string) => {
    setQuickFilterText(value);
    onSearchChange?.(value);
    
    setIsLoading(true);
    let url = apiUrl;
    if (value) {
      url = `${apiUrl}?q=${encodeURIComponent(value)}`;
    }
    
    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        const result = Array.isArray(data) ? data : [];
        setTableData(result);
        setTotalRows(result.length);
        setIsLoading(false);
      })
      .catch(() => {
        setIsLoading(false);
      });
  }, [apiUrl, onSearchChange]);

  const defaultColDef: ColDef = {
    sortable: enableSorting,
    filter: enableFiltering,
    resizable: true,
    minWidth: 100,
  };

  const dragColumn: ColDef = {
    headerName: '',
    width: 50,
    sortable: false,
    filter: false,
    resizable: false,
    suppressMovable: true,
    rowDrag: enableRowDrag,
    cellRenderer: () => (
      <div className="flex items-center justify-center cursor-grab">
        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
        </svg>
      </div>
    ),
  };

  const finalColumnDefs = enableRowDrag ? [dragColumn, ...columnDefs] : columnDefs;

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-slate-50 to-white">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search..."
              value={quickFilterText}
              onChange={(e) => onQuickFilterChanged(e.target.value)}
              className="block w-full sm:w-72 pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {enableExport && (
              <>
                <button onClick={handleExportCSV} className="px-4 py-2 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 text-sm font-medium">
                  Export CSV
                </button>
                <button onClick={handleExportExcel} className="px-4 py-2 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 text-sm font-medium">
                  Export Excel
                </button>
              </>
            )}
            {enableImport && (
              <>
                <input type="file" ref={csvInputRef} accept=".csv" onChange={processCSVFile} className="hidden" />
                <button onClick={handleImportCSV} className="px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 text-sm font-medium">
                  Import CSV
                </button>
                <input type="file" ref={jsonInputRef} accept=".json" onChange={processJSONFile} className="hidden" />
                <button onClick={handleImportJSON} className="px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 text-sm font-medium">
                  Import JSON
                </button>
              </>
            )}
          </div>
        </div>

        {enableRowSelection && selectedRows.length > 0 && (
          <div className="mt-4 flex items-center gap-3 p-3 bg-blue-50 rounded-xl border border-blue-100">
            <span className="px-2 py-1 bg-blue-500 text-white rounded-full text-sm font-bold">{selectedRows.length}</span>
            <span className="text-sm text-gray-700">rows selected</span>
            <button onClick={() => gridApiRef.current?.deselectAll()} className="ml-auto px-3 py-1 text-sm bg-white border rounded-lg hover:bg-gray-50">
              Clear
            </button>
          </div>
        )}
      </div>

      <div className="ag-theme-alpine" style={{ height: height || '500px' }}>
        <AgGridReact
          ref={gridRef}
          columnDefs={finalColumnDefs}
          defaultColDef={defaultColDef}
          onGridReady={onGridReady}
          onSelectionChanged={onSelectionChanged}
          onRowDragEnd={enableRowDrag ? onDragEnd : undefined}
          rowDragManaged={true}
          rowDragEntireRow={enableRowDrag}
          pagination={true}
          paginationPageSize={pageSize}
          rowSelection={enableRowSelection ? { mode: 'multiRow' } : undefined}
        />
      </div>

      <div className="px-6 py-4 bg-slate-50 border-t border-gray-100 flex items-center justify-between text-sm text-gray-600">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${isLoading ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'}`}></span>
          <span>{isLoading ? loadingMessage : `${totalRows} entries`}</span>
        </div>
      </div>
    </div>
  );
}
