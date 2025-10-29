import { ModalShowProps } from '@/types/components';
import { Modal } from 'antd';
import { FC, MouseEvent, useEffect } from 'react';

import cssModuleClasses from './ModalShowVideo.module.scss';

const ModalShowVideo: FC<ModalShowProps> = ({ url, ...props }) => {
  useEffect(() => {
    if (!props.open && props.onCancel) {
      props.onCancel(new Event('click') as unknown as MouseEvent<HTMLButtonElement>);
    }
  }, [props.open]);

  return (
    <Modal {...props} className={cssModuleClasses['modal-video']} footer={null}>
      <video key={url} controls className="w-full">
        <source src={url} type="video/mp4" />
      </video>
      {/* <video src={url} width={500} height={400} controls className="w-full" /> */}
    </Modal>
  );
};

export default ModalShowVideo;
