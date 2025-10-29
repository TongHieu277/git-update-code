export type ActiveAccountRequest = {
  license: string;
  deviceKey: string;
  userId?: number;
};

export type ActiveAccountResponse = {
  message: string;
};

export type ActiveAccountInitialState = {
  pending?: boolean;
  error?: boolean;
  responseActiveAccount?: ActiveAccountResponse;
};
