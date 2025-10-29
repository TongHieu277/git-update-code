'use client';
import { Button, Spin } from 'antd';
import Image from 'next/image';
import React, { useEffect } from 'react';

import txt from '@/assets/images/image-txt.svg';
import form from '@/assets/images/image-form.svg';
import ppt from '@/assets/images/image-ppt.svg';
import docx from '@/assets/images/image-docx.svg';
import xlsx from '@/assets/images/image-xlsx.svg';
import onenote from '@/assets/images/image-onenote.svg';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { getWorkspaceFileList, workspaceSelector } from '@/api/work-space';

export default function ResourceManagement() {
  const dispatch = useAppDispatch();
  const { responseGetWorkspaceMyself, responseGetWorkspaceFileList, pendingGetWorkspaceFileList } =
    useAppSelector(workspaceSelector);

  useEffect(() => {
    if (responseGetWorkspaceMyself?.data?.id) {
      dispatch(getWorkspaceFileList({ page: 0, id: responseGetWorkspaceMyself.data.id }));
    }
  }, [dispatch, responseGetWorkspaceMyself?.data?.id]);

  const getFileIcon = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'txt':
      case 'text':
        return txt;
      case 'pdf':
        return form;
      case 'ppt':
      case 'pptx':
        return ppt;
      case 'doc':
      case 'docx':
        return docx;
      case 'xls':
      case 'xlsx':
        return xlsx;
      case 'one':
        return onenote;
      default:
        return txt;
    }
  };

  const getFileType = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'pdf':
        return 'F';
      case 'ppt':
      case 'pptx':
        return 'P';
      case 'doc':
      case 'docx':
        return 'D';
      case 'xls':
      case 'xlsx':
        return 'X';
      case 'one':
        return 'N';
      default:
        return '';
    }
  };

  const files =
    responseGetWorkspaceFileList?.data?.map((file) => ({
      type: getFileType(file.file?.nameFile),
      name: file.file?.nameFile,
      image: getFileIcon(file.file?.nameFile),
    })) || [];

  const sources = [
    { name: 'Facebook', icon: '' },
    { name: 'Google driver', icon: '' },
    { name: 'CRM', icon: '' },
    { name: 'ERP', icon: '' },
  ];

  return (
    <div className="p-4">
      <h3 className="font-bold mb-4">Quản lý tài liệu</h3>
      {pendingGetWorkspaceFileList ? (
        <div className="flex items-center justify-center h-32 mb-6">
          <Spin size="large" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 mb-6">
          {files.length > 0 ? (
            files.map((file, index) => (
              <div key={index} className="flex items-center p-2">
                <Image src={file.image} alt={file.name} width={20} height={20} />
                <span className="ml-2 text-gray-700">{file.name}</span>
              </div>
            ))
          ) : (
            <p className="font-bold w-full text-gray-500 text-center">Chưa có dữ liệu</p>
          )}
        </div>
      )}
      <h3 className="font-bold mb-4">Quản lý kết nối</h3>
      <div className="grid grid-cols-2 gap-2 w-1/2">
        {sources.map((source, index) => (
          <Button
            key={index}
            type={`${source.name === 'CRM' || source.name === 'Google driver' ? 'primary' : 'default'}`}
            className={`${
              source.name === 'Facebook'
                ? 'bg-blue-600'
                : source.name === 'Google driver'
                ? 'bg-gray-600'
                : source.name === 'CRM'
                ? 'bg-gray-400'
                : 'bg-teal-600'
            } text-white`}
          >
            {source.icon}
            <span className="font-semibold">{source.name}</span>
          </Button>
        ))}
      </div>
    </div>
  );
}
