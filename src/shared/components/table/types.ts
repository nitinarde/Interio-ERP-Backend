import { ColDef, GridReadyEvent, GridApi } from 'ag-grid-community';

export interface TableProps<TData = any> {
  columnDefs: ColDef[];
  apiUrl: string;
  pageSize?: number;
  height?: string;
  enableExport?: boolean;
  enableImport?: boolean;
  enableSorting?: boolean;
  enableFiltering?: boolean;
  enableRowSelection?: boolean;
  enableRowDrag?: boolean;
  onRowSelected?: (selectedRows: TData[]) => void;
  onRowReorder?: (data: TData[]) => void;
  customParams?: Record<string, string>;
  loadingMessage?: string;
}

export interface FetchParams {
  page: number;
  pageSize: number;
  sortModel?: { colId: string; sort: 'asc' | 'desc' }[];
  filterModel?: Record<string, any>;
  searchQuery?: string;
}

export interface FetchResponse<T> {
  data: T[];
  total: number;
}

export interface ColumnConfig {
  field: string;
  headerName: string;
  width?: number;
  minWidth?: number;
  maxWidth?: number;
  sortable?: boolean;
  filter?: boolean | string;
  resizable?: boolean;
  cellRenderer?: (value: any, data: any) => React.ReactNode;
  valueFormatter?: (value: any) => string;
  checkboxSelection?: boolean;
  headerCheckboxSelection?: boolean;
}

export interface ExportOptions {
  fileName?: string;
  sheetName?: string;
  includeHeaders?: boolean;
}

export interface ImportResult<T> {
  success: boolean;
  data?: T[];
  error?: string;
}

export type User = {
  id: number;
  name: string;
  username: string;
  email: string;
  address: {
    street: string;
    suite: string;
    city: string;
    zipcode: string;
    geo: { lat: string; lng: string };
  };
  phone: string;
  website: string;
  company: {
    name: string;
    catchPhrase: string;
    bs: string;
  };
};
