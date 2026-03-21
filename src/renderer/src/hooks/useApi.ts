// import { useState, useCallback } from 'react';

import React, { useCallback, useRef, useState } from "react";

interface UseApiOptions<T> {
  onSuccess?: (data: T) => void;
  onError?: (error: string) => void;
}


export function useApi<T, Args extends any[]>(
  apiMethod: (...args: Args) => Promise<ApiResponse<T>>,
  initialData: T,
  options?: UseApiOptions<T>
): { data: T; loading: boolean; error: string | null; execute: (...args: Args) => Promise<T | null>; setData: React.Dispatch<React.SetStateAction<T>> };

// Overload 2: If no initialData, data is T | null
export function useApi<T, Args extends any[]>(
  apiMethod: (...args: Args) => Promise<ApiResponse<T>>,
  initialData?: T | null,
  options?: UseApiOptions<T>
): { data: T | null; loading: boolean; error: string | null; execute: (...args: Args) => Promise<T | null>; setData: React.Dispatch<React.SetStateAction<T | null>> };

// Implementation
export function useApi<T, Args extends any[]>(
  apiMethod: (...args: Args) => Promise<ApiResponse<T>>,
  initialData: any = null,
  options?: UseApiOptions<T>
) {
  const [data, setData] = useState<T>(initialData);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const optionsRef = useRef(options);
  optionsRef.current = options;

  const execute = useCallback(
    async (...args: Args) => {
      setLoading(true);
      setError(null);
      try {
        const response = await apiMethod(...args);
        if (response.success && response.data !== undefined) {
          setData(response.data);
          optionsRef.current?.onSuccess?.(response.data);
          return response.data;
        } else {
          const errMsg = response.error || 'An unknown error occurred';
          setError(errMsg);
          optionsRef.current?.onError?.(errMsg);
          return null;
        }
      } catch (err: any) {
        const errMsg = err.message || 'Failed to execute API call';
        setError(errMsg);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [apiMethod]
  );

  return { data, loading, error, execute, setData };
}