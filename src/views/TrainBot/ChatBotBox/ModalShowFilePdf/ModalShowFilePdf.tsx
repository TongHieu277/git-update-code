// import { Highlight } from '@/types/api/chat';
// import { ModalShowFilePdfProps } from '@/types/components';
// import { findTextInPdf } from '@/utils/pdfUtils';
// import { Modal } from 'antd';
// import { FC, useEffect, useState } from 'react';

// import HighlightPdf from '@/components/HighlightPdf/HighlightPdf';

// const ModalShowFilePdf: FC<ModalShowFilePdfProps> = ({ isOpen, onCancel, dataItemPdf }) => {
//   console.log('dataItemPdf', dataItemPdf);

//   const [highlights, setHighlights] = useState<Highlight[]>([]);
//   const searchText = 'Xin chào'; // Văn bản cần highlight

//   useEffect(() => {
//     if (isOpen) {
//       const loadHighlights = async () => {
//         const highlights = await findTextInPdf(
//           `${process.env.NEXT_PUBLIC_BASE_API_URL}api/v1/public/${dataItemPdf?.file_path}`,
//           'Đóng',
//         );

//         // console.log(highlights);

//         // setHighlights(highlights);
//       };

//       loadHighlights();
//     }
//   }, [isOpen, dataItemPdf]);

//   //   console.log(highlights);

//   return (
//     <Modal open={isOpen} onCancel={onCancel}>
//       <HighlightPdf
//         pdfUrl={`${process.env.NEXT_PUBLIC_BASE_API_URL}api/v1/public/${dataItemPdf?.file_path}`}
//         highlights={highlights}
//       />
//     </Modal>
//   );
// };

// export default ModalShowFilePdf;
