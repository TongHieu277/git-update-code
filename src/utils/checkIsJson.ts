const checkIsJson = (str: string): boolean => {
  try {
    if (typeof str !== 'string') {
      return false;
    }

    JSON.parse(str);

    return true;
  } catch (e) {
    if (process.env.NODE_ENV === 'development') {
      console.error(e);
    }

    return false;
  }
};

export default checkIsJson;
