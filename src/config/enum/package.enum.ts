export enum PackageEnumType {
  PACKAGE_FREE = 1,
  PACKAGE_ENTERPRISE,
  PACKAGE_LUXURY,
  PACKAGE_PRO,
  PACKAGE_PLUS,
}

export enum PackageEnumTypeLicense {
  EXPERIMENT,
  ONE_YEAR,
  ONE_MONTH,
  FIFTEEN_MONTH,
  THREE_MONTH,
  SIX_MONTH,
  ONE_WEEK,
  THREE_DAYS,
}

export enum PackageTypePrices {
  MONTH = 'months',
  YEARS = 'years',
}

// export const convertPackageTypeToName = (key?: number) => {
//   switch (key) {
//     case PackageType.PACKAGE_FREE:
//       return 'Gói miễn phí';
//     case PackageType.PACKAGE_ENTERPRISE:
//       return 'Gói CakeAi Enterprise';
//     case PackageType.PACKAGE_LUXURY:
//       return 'Gói CakeAi Luxury';
//     case PackageType.PACKAGE_PRO:
//       return 'Gói CakeAi Pro';
//     default:
//       return '';
//   }
// };

// export const convertOrderPackageTypeLicense = (key: number): string => {
//   switch (key) {
//     case PackageTypeLicense.EXPERIMENT:
//       return 'Gói thử nghiệm';

//     case PackageTypeLicense.ONE_MONTH:
//       return 'Gói 1 tháng';

//     case PackageTypeLicense.ONE_YEAR:
//       return 'Gói 1 năm';

//     case PackageTypeLicense.FIFTEEN_MONTH:
//       return 'Gói 15 tháng';

//     case PackageTypeLicense.THREE_MONTH:
//       return 'Gói 3 tháng';

//     case PackageTypeLicense.SIX_MONTH:
//       return 'Gói 6 tháng';
//     case PackageTypeLicense.ONE_WEEK:
//       return 'Gói 1 tuần';
//     case PackageTypeLicense.THREE_DAYS:
//       return 'Gói 3 ngày';

//     default:
//       return '';
//   }
// };
