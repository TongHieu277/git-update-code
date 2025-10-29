/* eslint-disable @typescript-eslint/no-explicit-any */
import type { AsyncThunk, AsyncThunkPayloadCreator, Dispatch } from '@reduxjs/toolkit';

import type { ErrorRes } from '@/types/api';
import type { RootState } from '@/types/store';

import { createAsyncThunk, createSelector } from '@reduxjs/toolkit';

declare type AsyncThunkConfig = {
  state?: unknown;
  dispatch?: Dispatch;
  extra?: unknown;
  rejectValue: ErrorRes;
  serializedErrorType?: unknown;
  pendingMeta?: unknown;
  fulfilledMeta?: unknown;
  rejectedMeta?: unknown;
};

export const createMyOwnAsyncThunk = <Returned, ThunkArg = any>(
  typePrefix: string,
  thunk: AsyncThunkPayloadCreator<Promise<Returned>, ThunkArg>, // <-- very unsure of this - have tried many things here
): AsyncThunk<Returned, ThunkArg, AsyncThunkConfig | { rejectValue: ErrorRes }> => {
  return createAsyncThunk<Returned, ThunkArg, AsyncThunkConfig>(typePrefix, async (arg, thunkAPI) => {
    try {
      // do some stuff here that happens on every action
      return await thunk(arg, thunkAPI);
    } catch (err: any) {
      // do some stuff here that happens on every error
      return thunkAPI.rejectWithValue ? thunkAPI.rejectWithValue(err.response) : err;
    }
  });
};

export const createMyOwnSelector = <K extends keyof RootState>(key: K) => {
  return createSelector(
    (state: RootState) => state[key],
    (state) => state as RootState[K],
  );
};
