function formatFileSize(sizeInBytes: number): string {
  const units = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  let size = sizeInBytes;
  let unitIndex = 0;

  // Chuyển đổi đơn vị khi kích thước vượt quá 1024
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;

    if (unitIndex > units.length) {
      break;
    }
  }

  return `${size.toFixed(2)} ${units[unitIndex]}`;
}

export default formatFileSize;
