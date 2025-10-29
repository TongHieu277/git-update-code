function convertBlobToFile(blob: Blob, fileName: string): File {
  // Tạo một đối tượng File mới từ Blob
  return new File([blob], fileName, { type: blob.type });
}

export default convertBlobToFile;
