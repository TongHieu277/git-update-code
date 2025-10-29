/* eslint-disable @typescript-eslint/no-explicit-any */

import { botSelector, getDetailStore, updateStore } from '@/api/bot';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { StoreResponse } from '@/types/api/bot';
import { ModalEditFileProps } from '@/types/components';
import { Button, Input, Modal } from 'antd';
import { useParams } from 'next/navigation';
import { ChangeEvent, FC, useEffect, useState } from 'react';

import classes from '../DetailChatbot.module.scss';

const ModalEditFile: FC<ModalEditFileProps> = ({ isOpen, onCancel, idFile }) => {
  const param = useParams();
  const dispatch = useAppDispatch();
  const { responseDetailStore } = useAppSelector(botSelector);

  const [arrayStore, setArrayStore] = useState<StoreResponse[]>([]);

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>, id: string) => {
    const findIndex = arrayStore.findIndex((item) => item.__data__.id_ === id);

    if (findIndex >= 0) {
      arrayStore[findIndex] = {
        ...arrayStore[findIndex],
        __data__: {
          ...arrayStore[findIndex].__data__,
          text: e.target.value,
        },
      };

      setArrayStore([...arrayStore]);
    }
  };

  const handleUpdate = () => {
    const objStore = arrayStore.reduce((acc, item) => {
      acc[item.__data__.id_] = {
        __data__: { ...item.__data__, text: item.__data__.text.normalize('NFD') },
        __type__: item.__type__,
      };
      return acc;
    }, {} as any);

    if (idFile && objStore) {
      dispatch(updateStore({ id: idFile, code: param.botCode, data: objStore }));
    }
  };

  useEffect(() => {
    if (isOpen && idFile && param.botCode) {
      dispatch(getDetailStore({ code: param.botCode, id: idFile }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, idFile, param.botCode]);

  useEffect(() => {
    if (responseDetailStore && responseDetailStore.data) {
      const originalObject = JSON.parse(JSON.stringify(responseDetailStore.data));

      const transformedArray = Object.values(originalObject) as StoreResponse[];

      setArrayStore(transformedArray);
    }
  }, [responseDetailStore]);

  return (
    <Modal
      open={isOpen}
      onCancel={onCancel}
      title="Cập nhật chi tiết file"
      width="60%"
      className={classes['modal_edit']}
      footer={
        <div>
          <Button onClick={onCancel}>Huỷ</Button>
          <Button onClick={handleUpdate}>Cập nhật</Button>
        </div>
      }
    >
      {arrayStore.map((value) => (
        <div className="mt-5" key={`${value.__data__.id_}`}>
          <Input.TextArea autoSize value={value.__data__.text} onChange={(e) => handleChange(e, value.__data__.id_)} />
        </div>
      ))}
    </Modal>
  );
};

export default ModalEditFile;
