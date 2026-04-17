import { GridApi } from 'ag-grid-community';
import { ImportResult } from './types';

export const buildApiUrl = (
  baseUrl: string,
  params: {
    page?: number;
    pageSize?: number;
    search?: string;
    sortField?: string;
    sortOrder?: 'asc' | 'desc';
    [key: string]: any;
  }
): string => {
  const url = new URL(baseUrl);
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.append(key, String(value));
    }
  });

  return url.toString();
};

export const calculateTotalPages = (totalItems: number, pageSize: number): number => {
  return Math.ceil(totalItems / pageSize);
};

export const getCurrentPageStart = (currentPage: number, pageSize: number): number => {
  return currentPage * pageSize + 1;
};

export const getCurrentPageEnd = (currentPage: number, pageSize: number, totalItems: number): number => {
  return Math.min((currentPage + 1) * pageSize, totalItems);
};

export const parseCSV = (csvText: string): { headers: string[]; data: Record<string, string>[] } => {
  const lines = csvText.trim().split('\n');
  
  if (lines.length < 2) {
    return { headers: [], data: [] };
  }

  const headers = parseCSVLine(lines[0]);
  const data: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    if (values.length === headers.length) {
      const row: Record<string, string> = {};
      headers.forEach((header, index) => {
        row[header.trim()] = values[index]?.trim() || '';
      });
      data.push(row);
    }
  }

  return { headers, data };
};

export const parseCSVLine = (line: string): string[] => {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  
  result.push(current);
  return result;
};

export const validateJSON = <T>(jsonString: string): ImportResult<T> => {
  try {
    const parsed = JSON.parse(jsonString);
    
    if (!Array.isArray(parsed)) {
      return {
        success: false,
        error: 'JSON must be an array of objects',
      };
    }

    if (parsed.length === 0) {
      return {
        success: false,
        error: 'JSON array is empty',
      };
    }

    return {
      success: true,
      data: parsed as T[],
    };
  } catch (error) {
    return {
      success: false,
      error: 'Invalid JSON format',
    };
  }
};

export const exportToCSV = (gridApi: GridApi, fileName: string = 'export.csv'): void => {
  gridApi.exportDataAsCsv({
    fileName,
    skipColumnHeaders: false,
    columnKeys: gridApi
      .getColumns()
      ?.filter((col) => !col.getColDef().checkboxSelection)
      .map((col) => col.getColId()),
  });
};

export const exportToExcel = (gridApi: GridApi, fileName: string = 'export.xlsx'): void => {
  gridApi.exportDataAsExcel({
    fileName,
    sheetName: 'Sheet 1',
    skipColumnHeaders: false,
  });
};

export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeoutId: NodeJS.Timeout | null = null;

  return (...args: Parameters<T>) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    
    timeoutId = setTimeout(() => {
      func(...args);
    }, wait);
  };
};

export const generateRandomId = (): string => {
  return Math.random().toString(36).substring(2, 15);
};

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatCurrency = (amount: number, currency: string = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
};
