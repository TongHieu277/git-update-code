const downloadFile = (payload: Blob) => {
  const blob = new Blob([payload], { type: 'application/zip' });

  const url = URL.createObjectURL(blob);

  // Tạo thẻ a để download
  const a = document.createElement('a');
  a.href = url;
  a.download = 'file.zip';
  document.body.appendChild(a);
  a.click();

  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export default downloadFile;
