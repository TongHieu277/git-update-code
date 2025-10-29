
export const getAgentCode = (websiteUrl?: string): string|null => {
  if (websiteUrl) {
    if (websiteUrl.includes('tqmai.vn')) {
      return 'QbAk7s';
    }
  }
  return null;
};
export const getLogoUrl = (websiteUrl?: string): string => {
  if (websiteUrl) {
    if (websiteUrl.includes('tqmai.vn')) {
      return '/TQMAILOGO.png';
    }
    return '/logo.svg';
  }
  return '';
};

export const getTitleMetaTag = (websiteUrl?: string): string => {
  if (websiteUrl && websiteUrl.includes('tqmai.vn')) {
    return 'text_title_tqmai';
  }
  return 'text_title';
};

export const getSitenameMetaTag = (websiteUrl?: string): string => {
  if (websiteUrl && websiteUrl.includes('tqmai.vn')) {
    return 'text_sitename_tqmai';
  }
  return 'text_sitename';
};

export const getFavicon = (websiteUrl?: string): string => {
  if (websiteUrl && websiteUrl.includes('tqmai.vn')) {
    return 'https://app.cakeai.vn/favicon-tqmai.ico';
  }
  return 'https://app.cakeai.vn/logo.ico';
};
