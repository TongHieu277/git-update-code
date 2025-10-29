'use client';

import type { ChangeEvent, FC } from 'react';

import { MinusCircleOutlined } from '@ant-design/icons';
import { Button, Form, Input, Select, Switch } from 'antd';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useEffect, useState } from 'react';

import { chatSelector, resetImageUpload, updateSettingBot, updateSettingBotAutoRep } from '@/api/chat';
import { TypeChangeValueAddUpload } from '@/config/enum';
import { useAppDispatch, useAppSelector, useEffectOnce } from '@/hooks';

import LANGUAGE_LIST from '@/assets/json/language.json';

import iconBot from '@/assets/icons/bot_02.png';

const dataImage = [
  {
    image: '/icons/icon_mess.svg',
  },
  {
    image: '/icons/icon_question.svg',
  },
  {
    image: '/icons/icon_user.svg',
  },
  {
    image: '/icons/icon_headphone.svg',
  },
];

import { createImageSelector, uploadImageBot } from '@/api/create-image';
import { NEXT_PUBLIC_URL_IMAGE } from '@/config/constants';
import { BotType } from '@/config/enum/chatbot-ai';
import styles from './styles.module.scss';

const SettingChatbot: FC = () => {
  const [nameBot, setNameBotLength] = useState<number>(0);
  const [boxLength, setBoxLength] = useState<number>(0);
  const [subLength, setSubLength] = useState<number>(0);
  const [nameCompany, setNameCompany] = useState<number>(0);
  const [logoCompany, setLogoCompany] = useState<string>('');
  const [imageBot, setImageBot] = useState<string>('');
  const [form] = Form.useForm();
  const [isShowModal, setIsShowModal] = useState<boolean>(false);
  const { responseDetailBot, responseUpdateBot, responseUpdateAutoReply } = useAppSelector(chatSelector);
  const { responseUploadLogoCompany, responseUploadImageBot } = useAppSelector(createImageSelector);
  const [autoReply, setAutoReply] = useState<boolean>(true);
  const [outContext, setOutContext] = useState<boolean>(false);
  const [indexImage, setIndexImage] = useState<number | null>(null);
  const [hostname, setHostname] = useState<string | undefined>(undefined);
  const dispatch = useAppDispatch();

  const translation = useTranslations('TrainBot');
  const [color, setColor] = useState('#EB2F96');

  const handleChangeName = (e: ChangeEvent<HTMLInputElement>, type: string) => {
    switch (type) {
      case TypeChangeValueAddUpload.NAME_BOT:
        setNameBotLength(e.target.value.length);
        break;
      case TypeChangeValueAddUpload.NAME_COMPANY:
        setNameCompany(e.target.value.length);
        break;
      case TypeChangeValueAddUpload.SUB:
        setSubLength(e.target.value.length);
        break;
      case TypeChangeValueAddUpload.TITLE_BOX:
        setBoxLength(e.target.value.length);
        break;
      default:
        return '';
    }
  };

  const handleSelectFile = (e: ChangeEvent<HTMLInputElement>, type: string) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const maxFileSize = 5 * 576 * 576; //5MB

      if (file.size < maxFileSize) {
        if (type === TypeChangeValueAddUpload.NAME_COMPANY) {
          dispatch(uploadImageBot({ type: TypeChangeValueAddUpload.NAME_COMPANY, payload: file }));
        } else {
          dispatch(uploadImageBot({ type: TypeChangeValueAddUpload.IMAGE_BOT, payload: file }));
        }
      }
    }
  };

  const handleSave = () => {
    if (responseDetailBot) {
      dispatch(
        updateSettingBot({
          id: responseDetailBot.id,
          name: String(form.getFieldValue('name')),
          description: form.getFieldValue('description'),
          note: JSON.stringify({ ...form.getFieldsValue(), prompt: '' }),
          prompt: form.getFieldValue('prompt'),
        }),
      );
    }
  };

  const handleCancelData = () => {
    const dataDetail = JSON.parse(responseDetailBot?.note) || responseDetailBot;
    dispatch(resetImageUpload());
    if (responseDetailBot) {
      setAutoReply(responseDetailBot.autoReply);
    }

    form.resetFields();
    if (dataDetail) {
      form.setFieldsValue({
        ...dataDetail,
        colorCode: dataDetail.colorCode ?? '#10a37f',
        codeTextColor: dataDetail.codeTextColor ?? '#ffffff',
      });
      setNameBotLength(dataDetail.name.length);
      setSubLength(dataDetail.description.length);
      setNameCompany(dataDetail.nameCompany?.length ?? 0);
      setBoxLength(dataDetail.title?.length ?? 0);
      setLogoCompany(dataDetail.logoCompany);
      setImageBot(dataDetail.imageBot);
      setOutContext(dataDetail.outContext);
    }
    setIsShowModal(false);
    setIndexImage(null);
  };

  const handleColor = (hex: string, key?: string) => {
    setColor.bind(null);
    if (key === 'BACKGROUND') {
      form.setFieldValue('colorCode', hex);
    } else {
      form.setFieldValue('colorCodeText', hex);
    }
  };

  const changeIndexImage = (value: { image: string }, index: number) => {
    form.setFieldValue('urlIcon', `${NEXT_PUBLIC_URL_IMAGE}${value.image}`);
    setIndexImage(index);
    setIsShowModal(true);
  };

  const handleChangeLanguage = (valueCode: string) => {
    if (valueCode) {
      setIsShowModal(true);
      form.setFieldValue('language', valueCode);
    } else {
      setIsShowModal(false);
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleValue = (_: any, values: any) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const detailBot: any = JSON.parse(responseDetailBot?.note);
    if (responseDetailBot) {
      for (const item in values) {
        if (responseDetailBot[item as keyof typeof responseDetailBot]) {
          if (values[item] !== responseDetailBot[item as keyof typeof responseDetailBot]) {
            setIsShowModal(true);
            break;
          } else {
            setIsShowModal(false);
          }
        } else if (detailBot && detailBot[item as keyof typeof responseDetailBot]) {
          if (values[item] !== detailBot[item as keyof typeof responseDetailBot]) {
            setIsShowModal(true);
            break;
          } else {
            setIsShowModal(false);
          }
        } else {
          if (values[item] && values[item] !== '') {
            if (values[item] || values[item].length > 0) {
              setIsShowModal(true);
              break;
            }
          } else {
            setIsShowModal(false);
          }
        }
      }
    }
  };

  const handleChangeAutoReply = (checked: boolean) => {
    if (responseDetailBot) {
      setAutoReply(checked);
      dispatch(updateSettingBotAutoRep({ id: responseDetailBot?.id, autoReply: checked }));
    }
  };

  const handleChangeOutContext = (checked: boolean) => {
    form.setFieldValue('outContext', checked);
    setOutContext(checked);
  };

  useEffect(() => {
    if (responseUpdateBot) {
      window.location.reload();
    }
  }, [responseUpdateBot]);

  useEffect(() => {
    if (responseUploadLogoCompany) {
      form.setFieldValue('logoCompany', responseUploadLogoCompany.thumbUrl);
      setIsShowModal(true);
      setLogoCompany(responseUploadLogoCompany.thumbUrl);
    }
    if (responseUploadImageBot) {
      form.setFieldValue('imageBot', responseUploadImageBot.thumbUrl);
      setIsShowModal(true);
      setImageBot(responseUploadImageBot.thumbUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responseUploadLogoCompany, responseUploadImageBot]);

  useEffect(() => {
    if (responseDetailBot) {
      setAutoReply(responseDetailBot.autoReply);
      const dataDetail = JSON.parse(responseDetailBot?.note) || responseDetailBot;

      if (dataDetail) {
        form.setFieldsValue({
          ...dataDetail,
          colorCode: dataDetail.colorCode ?? '#10a37f',
          codeTextColor: dataDetail.codeTextColor ?? '#ffffff',
          prompt: responseDetailBot.prompt,
        });
        setNameBotLength(dataDetail.name?.length);
        setSubLength(dataDetail.description?.length);
        setNameCompany(dataDetail.nameCompany?.length ?? 0);
        setBoxLength(dataDetail.titleBox?.length ?? 0);
        setLogoCompany(dataDetail.logoCompany);
        setImageBot(dataDetail.imageBot);
        setOutContext(dataDetail.outContext);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responseDetailBot]);

  useEffect(() => {
    if (responseUpdateAutoReply) {
      setAutoReply(responseUpdateAutoReply.autoReply);
      // setColor(dataDetail.colorCode ?? '#10a37f');
    }
  }, [responseUpdateAutoReply]);

  useEffectOnce(() => {
    setHostname(window.location.origin);
  });

  return (
    <div className={`${styles.content_border} px-5 pt-4 pb-[20px] h-full bg-white overflow-y-auto`}>
      <div className={`${isShowModal ? 'pb-2' : undefined} pe-4`}>
        <div className="flex flex-col w-full gap-10">
          <div className="space-y-1">
            <h3 className="font-bold text-base text-gray-900">{translation('setting_text_1')}</h3>
            {/* <p className="text-sm text-gray-6 font-medium">{translation('setting_text_2')}</p> */}
          </div>
          <Form form={form} onValuesChange={handleValue}>
            <div className="flex flex-col w-full gap-6">

              <div className="flex flex-col xl:flex-row align-center gap-10">
                <div className="flex flex-col gap-10 w-full xl:w-1/2 px-2">
                
                  <div className="max-w-xl md:flex md:flex-row gap-4 items-center">
                    <div className="w-full">
                      <div className="flex justify-between items-center relative w-full">
                        <label className="text-xs my-2 font-bold text-gray-600 w-auto width-content whitespace-nowrap">
                          {translation('setting_text_3')}
                        </label>

                        <p className="text-xxs font-medium text-gray-400 mb-0 whitespace-nowrap">{nameBot} / 50</p>
                      </div>
                      <div className="flex items-center">
                        <div className="relative w-full h-10">
                          <Form.Item name="name" rules={[{ required: true, message: translation('setting_text_4') }]}>
                            <Input
                              maxLength={30}
                              onChange={(e) => handleChangeName(e, TypeChangeValueAddUpload.NAME_BOT)}
                              className="appearance-none block w-full px-3 py-2.5 border placeholder-gray-400 focus:outline-none text-sm rounded-lg max-w-96 font-medium text-black-3 border-gray-200 focus:ring-1 focus:border-transparent focus:ring-purple-1"
                              value="Test Bot"
                            />
                          </Form.Item>
                        </div>
                      </div>
                    </div>
                    <div className="w-full">
                      <div className="flex justify-between items-center relative w-full">
                        <label className="text-xs my-2 font-bold text-gray-600 w-auto width-content whitespace-nowrap">
                          {translation('setting_text_5')}
                        </label>

                        <p className="text-xxs font-medium text-gray-400 mb-0 whitespace-nowrap">{nameCompany} / 50</p>
                      </div>
                      <div className="flex items-center">
                        <div className="relative w-full h-10">
                          <Form.Item name="nameCompany">
                            <Input
                              className="appearance-none block w-full px-3 py-2.5 border placeholder-gray-400 focus:outline-none text-sm rounded-lg max-w-96 font-medium text-black-3 border-gray-200 focus:ring-1 focus:border-transparent focus:ring-purple-1"
                              maxLength={50}
                              onChange={(e) => handleChangeName(e, TypeChangeValueAddUpload.NAME_COMPANY)}
                            />
                          </Form.Item>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-row gap-8 md:gap-28">
                    <div>
                      <div className="flex mb-1.5">
                        <label className="block mb-1 text-gray-600 text-xs font-bold flex-auto whitespace-nowrap">
                          {translation('setting_text_6')}
                        </label>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl flex justify-center items-center overflow-hidden">
                          <Image unoptimized src={logoCompany ? logoCompany : iconBot} alt="" width={45} height={45} />
                        </div>
                        <Form.Item name="logoCompany" className="mb-0">
                          <div>
                            <div className="flex flex-col items-start">
                              <label
                                htmlFor="companyLogo"
                                className="text-sm font-bold cursor-pointer text-purple-1 ml-2 underline flex-auto whitespace-nowrap"
                              >
                                {logoCompany ? translation('setting_text_7') : translation('setting_text_8')}
                              </label>
                              <div className="ml-2 text-xs font-medium text-gray-400 ">
                                {translation('setting_text_9')}
                              </div>
                            </div>
                            <input
                              // disabled
                              id="companyLogo"
                              className="hidden"
                              type="file"
                              name="Company Logo"
                              accept=".png,.jpeg,.jpg,.webp"
                              onChange={(e) => handleSelectFile(e, TypeChangeValueAddUpload.NAME_COMPANY)}
                              style={{ display: 'none' }}
                            />
                          </div>
                        </Form.Item>
                      </div>
                    </div>

                    <div>
                      <div className="flex mb-1.5">
                        <label className="block mb-1 text-gray-600 text-xs font-bold flex-auto">
                          {translation('setting_text_10')}
                        </label>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl flex justify-center items-center overflow-hidden">
                          <Image unoptimized src={imageBot ? imageBot : iconBot} alt="" width={45} height={45} />
                        </div>
                        <Form.Item name="imageBot" className="mb-0">
                          <div>
                            <div className="flex flex-col items-start">
                              <label
                                htmlFor="botLogo"
                                className="text-sm font-bold cursor-pointer text-purple-1 ml-2 underline flex-auto whitespace-nowrap"
                              >
                                {imageBot ? translation('setting_text_7') : translation('setting_text_8')}
                              </label>
                              <div className="ml-2 text-xs font-medium text-gray-400 ">
                                {translation('setting_text_9')}
                              </div>
                            </div>
                            <input
                              id="botLogo"
                              className="hidden"
                              type="file"
                              name="Bot Avatar"
                              accept=".png,.jpeg,.jpg,.webp"
                              onChange={(e) => handleSelectFile(e, TypeChangeValueAddUpload.IMAGE_BOT)}
                              style={{ display: 'none' }}
                            />
                          </div>
                        </Form.Item>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-row gap-8 md:gap-40">
                    <div>
                      <div className="flex mb-1.5">
                        <label className="text-gray-600 text-xs font-bold flex-auto whitespace-nowrap">
                          {translation('setting_text_22')}
                        </label>
                      </div>
                      <div className={`flex items-center ${styles['automatic_reply']}`}>
                        <div className="relative w-full h-10">
                          <div className="mb-[24px]">
                            <Switch onChange={handleChangeAutoReply} checked={autoReply} />
                          </div>
                        </div>
                      </div>
                    </div>
                    <div>
                      <div className="flex mb-1.5">
                        <label className="text-gray-600 text-xs font-bold flex-auto whitespace-nowrap">
                          {translation('setting_text_23')}
                        </label>
                      </div>
                      <div className={`flex items-center ${styles['automatic_reply']}`}>
                        <div className="relative w-full h-10">
                          <div className="mb-[24px]">
                            <Form.Item name="outContext">
                              <Switch onChange={handleChangeOutContext} checked={outContext} />
                            </Form.Item>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2 w-1/2 px-2">
                  <div className="min-w-fit flex flex-col md:flex-row gap-0 md:gap-12">
                    <div>
                      <div className="flex">
                        <label className="text-gray-600 text-xs font-bold text-left flex-auto whitespace-nowrap my-1">
                          {translation('setting_text_11')}
                        </label>
                        {/* <Image src={iconInfoText} className="ml-1" alt="" width={14} height={14} /> */}
                      </div>
                      <Form.Item name="urlIcon" className="mb-0">
                        <div className="flex items-center space-x-2 rounded-b-md py-1.5">
                          {dataImage.map((valueImg, index) => (
                            <div
                              key={index}
                              onClick={() => changeIndexImage(valueImg, index)}
                              className={`${
                                index === indexImage
                                  ? styles.border_selected
                                  : form.getFieldValue('urlIcon')?.includes(valueImg.image)
                                  ? styles.border_selected
                                  : undefined
                              } rounded-xl w-12 h-12 flex justify-center items-center cursor-pointer border border-solid border-gray-300 relative`}
                            >
                              <Image src={valueImg.image} alt="" width={24} height={24} />
                            </div>
                          ))}
                        </div>
                      </Form.Item>
                    </div>
                    <div className="w-[200px]">
                      <div className="flex mb-2">
                        <label className="text-gray-600 text-xs font-bold text-left flex-auto whitespace-nowrap my-1">
                          {translation('select_language')}
                        </label>
                      </div>
                      <Form.Item name="language" className="mb-0">
                        <Select
                          placeholder={translation('select_language')}
                          onChange={handleChangeLanguage}
                          showSearch
                          filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input)}
                          filterSort={(optionA, optionB) =>
                            (optionA?.label ?? '').toLowerCase().localeCompare((optionB?.label ?? '').toLowerCase())
                          }
                          options={
                            LANGUAGE_LIST &&
                            LANGUAGE_LIST.map((valueLanguage) => ({
                              value: valueLanguage.code,
                              label: valueLanguage.name,
                            }))
                          }
                        />
                      </Form.Item>
                    </div>
                  </div>

                  <div className="flex flex-row gap-8 md:gap-28">
                    <div>
                      <label className="text-gray-600 text-xs font-bold text-left mb-2 flex-auto whitespace-nowrap">
                        {translation('setting_text_12')}
                      </label>
                      <Form.Item name="colorCode" className={`mb-[0px] ${styles['color_picker']}`}>
                        <input
                          type="color"
                          id="favcolor"
                          name="favcolor"
                          value={color || '#EB2F96'}
                          onChange={(e) => handleColor(e.target.value, 'BACKGROUND')}
                        />
                      </Form.Item>
                    </div>
                    <div>
                      <label className="text-gray-600 text-xs font-bold text-left mb-2 flex-auto whitespace-nowrap">
                        {translation('setting_text_21')}
                      </label>
                      <Form.Item name="codeTextColor" className={`mb-[0px] ${styles['color_picker']}`}>
                        <input
                          type="color"
                          id="favcolor"
                          name="favcolor"
                          value={'#fff'}
                          onChange={(e) => handleColor(e.target.value, 'TEXT')}
                        />
                      </Form.Item>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-0 border-solid border-gray-400"></div>
              
              <div className='flex flex-col xl:flex-row align-center gap-10'>
                <div className='flex flex-col gap-10 w-full xl:w-1/2 px-2'>
                  <div className="w-full md:flex gap-4 items-center">
                <div className="w-full">
                  <div className="flex justify-between items-center relative w-full ">
                    <div className="flex flex-wrap mb-1 items-center ">
                      <label className="text-gray-600 text-xs font-bold flex-auto whitespace-nowrap">
                        {translation('setting_text_13')}
                      </label>
                    </div>
                    <p className="text-xxs font-medium text-gray-400">{subLength} / 100</p>
                  </div>
                  <div className="flex items-center">
                    <div className="relative w-full h-10">
                      <Form.Item name="description">
                        <Input
                          maxLength={100}
                          className="appearance-none block px-3 py-2.5 border placeholder-gray-400text-sm rounded-lg w-full font-medium text-black-3 border-gray-200"
                          onChange={(e) => handleChangeName(e, TypeChangeValueAddUpload.SUB)}
                          placeholder={translation('setting_text_14')}
                        />
                      </Form.Item>
                    </div>
                  </div>
                </div>
                  </div>
                  <div className="w-full md:flex gap-4 items-center">
                <div className="w-full">
                  <div className="flex justify-between items-center relative w-full ">
                    <div className="flex flex-wrap mb-1 items-center ">
                      <label className="text-gray-600 text-xs font-bold flex-auto whitespace-nowrap">
                        {translation('setting_text_15')}
                      </label>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <div className="relative w-full">
                      <Form.Item name="message" className="mb-[0px]">
                        <Input.TextArea
                          rows={2}
                          className="appearance-none block px-3 py-2.5 border placeholder-gray-400 rounded-lg w-full font-medium text-sm text-black-3 border-gray-200"
                          placeholder={
                            hostname === 'https://tqmai.vn'
                              ? 'Chào bạn! Chào mừng bạn đến với TQMAI - AI Chatbot số 1 trên thế giới. Bạn muốn tìm hiểu thêm?'
                              : translation('setting_text_16')
                          }
                        />
                      </Form.Item>
                    </div>
                  </div>
                </div>
                  </div>
                </div>

                <div className='flex flex-col gap-10 w-full xl:w-1/2 px-2'>
                  <div className="w-full md:flex gap-4 items-center">
                <div className="w-full">
                  <div className="flex justify-between items-center relative w-full">
                    <div className="flex flex-wrap mb-1 items-center ">
                      <label className="text-gray-600 text-xs font-bold flex-auto whitespace-nowrap">
                        {translation('setting_text_17')}
                      </label>
                    </div>
                    <p className="text-xxs font-medium text-gray-400 whitespace-nowrap">{boxLength} / 128</p>
                  </div>
                  <div className="flex items-center">
                    <div className="relative w-full h-10">
                      <Form.Item name="titleBox">
                        <Input
                          maxLength={128}
                          className="appearance-none block px-3 py-2.5 border placeholder-gray-400 focus:outline-none rounded-lg w-full font-medium text-sm text-black-3 border-gray-200 focus:ring-1 focus:border-transparent focus:ring-purple-1"
                          onChange={(e) => handleChangeName(e, TypeChangeValueAddUpload.TITLE_BOX)}
                          placeholder={translation('setting_text_18')}
                        />
                      </Form.Item>
                    </div>
                  </div>
                </div>
                  </div>
                  <div className="w-full md:flex gap-4 items-center">
                <div className="w-full">
                  <div className="flex justify-between items-center relative w-full ">
                    <div className="flex flex-wrap mb-1 items-center ">
                      <label className="text-gray-600 text-xs font-bold flex-auto whitespace-nowrap">
                        {translation('frequently_asked_questions')}
                      </label>
                    </div>
                  </div>
                  <Form.List name="frequentlyQuestion">
                    {(fields, { add, remove }) => (
                      <>
                        {fields.map(({ key, name, ...restField }) => (
                          <div className="flex items-center mb-2 w-100 gap-1" key={key}>
                            <Form.Item
                              {...restField}
                              name={[name, 'name']}
                              className="w-full mb-0"
                              rules={[{ required: true, message: translation('detail_bot_text_7') }]}
                            >
                              <Input
                                placeholder={translation('enter_question')}
                                className="px-3 py-2 rounded-lg me-2 w-full"
                              />
                            </Form.Item>
                            <MinusCircleOutlined
                              onClick={() => {
                                remove(name);
                              }}
                            />
                          </div>
                        ))}
                        {form.getFieldValue('frequentlyQuestion')?.length !== 3 && (
                          <Button
                            type="dashed"
                            onClick={() => {
                              add();
                            }}
                            block
                            className="justify-center"
                            style={{ display: 'flex' }}
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                              strokeWidth="1.5"
                              stroke="currentColor"
                              aria-hidden="true"
                              className="h-5 w-5"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15"></path>
                            </svg>
                          </Button>
                        )}
                      </>
                    )}
                  </Form.List>
                </div>
                  </div>
                </div>
              </div>
              {responseDetailBot && responseDetailBot.type == BotType.GPT_ASSITANT && (
                <div className="w-full md:flex gap-4 items-center mb-32 px-2">
                  <div className="w-full">
                    <div className="flex justify-between items-center relative w-full ">
                      <div className="flex flex-wrap mb-1 items-center ">
                        <label className="text-gray-600 text-xs font-bold flex-auto whitespace-nowrap">
                          {translation('text_prompt')}
                        </label>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <div className="relative w-full">
                        <Form.Item name="prompt" className="mb-[0px]">
                          <Input.TextArea
                            rows={7}
                            maxLength={250000}
                            className="appearance-none block px-3 py-2.5 border placeholder-gray-400 rounded-lg w-full font-medium text-sm text-black-3 border-gray-200"
                            placeholder={translation('text_prompt')}
                            showCount
                          />
                        </Form.Item>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </Form>
        </div>
      </div>

      {isShowModal && (
        <div className={`h-14 bottom-[0px] sm bg-white z-20 mt-auto ${styles.modal_save}`}>
          <div className={`py-2 px-5 flex justify-between ${styles.event_button}`}>
            <button
              onClick={handleCancelData}
              className={`bg-white transition font-bold rounded-xb-large px-4 flex justify-center items-center ${styles.button_cancel}`}
            >
              {translation('setting_text_19')}
            </button>
            <button
              className={`transition text-white font-bold rounded-xb-large px-4 flex justify-center items-center py-2 active:bg-navy-1 w-24 h-10 text-sm ${styles.button_save}`}
              type="button"
              onClick={handleSave}
            >
              <div className="flex justify-center items-center">{translation('setting_text_20')}</div>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingChatbot;
