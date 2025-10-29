export enum StatusOrder {
  UNPAID,
  PAID,
  ORDERS_CANCELED,
}

export enum VerifyAccount {
  Not_yet_authenticated,
  Authenticated,
}

export enum BlockStatusOrder {
  PENDING,
  ALLOW,
  REJECT,
}

export const convertStatusOrderFromValueToText = (key: StatusOrder): string => {
  switch (key) {
    case StatusOrder.PAID:
      return 'Đã thanh toán';

    case StatusOrder.UNPAID:
      return 'Chưa thanh toán';

    case StatusOrder.ORDERS_CANCELED:
      return 'Đã hơn bị huỷ';

    default:
      return '';
  }
};

export const convertBlockStatusOrder = (key: number): string => {
  switch (key) {
    case BlockStatusOrder.PENDING:
      return 'Chưa duyệt';

    case BlockStatusOrder.ALLOW:
      return 'Đã duyệt';

    case BlockStatusOrder.REJECT:
      return 'Đã bị huỷ';

    default:
      return '';
  }
};

export const convertVerifyAccountFromValueToText = (key: number) => {
  switch (key) {
    case VerifyAccount.Authenticated:
      return 'Đã xác thực';
    case VerifyAccount.Not_yet_authenticated:
      return 'Chưa xác thực';
    default:
      return null;
  }
};
