'use client';

import type { FC } from 'react';

import { Col, DatePicker, Form, Row } from 'antd';
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  TimeScale,
  Title,
  Tooltip,
} from 'chart.js';
import dayjs from 'dayjs';
import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { Bar } from 'react-chartjs-2';
import { useDebounceCallback } from 'usehooks-ts';

import { botSelector, getOverview, overviewChatBot } from '@/api/bot';
import { useAppDispatch, useAppSelector, useEffectOnce, useResize } from '@/hooks';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, TimeScale, Title, Tooltip, Legend);

const generateOptionsLineChart = (text: string) => {
  return {
    responsive: true,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text,
      },
    },
  };
};

const Statistical: FC = () => {
  const dispatch = useAppDispatch();
  const { responseOverviewChatbot, responseOverview } = useAppSelector(botSelector);
  const t = useTranslations('TrainBot');
  const param = useParams();

  const [formTime] = Form.useForm();
  const { screenWidth } = useResize();

  const debounceGetStatistical = useDebounceCallback((): void => {
    getStatistical();
  });

  const getStatistical = (): void => {
    if (
      formTime.getFieldValue('date') &&
      Array.isArray(formTime.getFieldValue('date')) &&
      formTime.getFieldValue('date').length >= 2
    ) {
      const payload = {
        code: param.botCode,
        startTime: dayjs(formTime.getFieldValue('date')[0]).format('YYYY-MM-DD'),
        endTime: dayjs(formTime.getFieldValue('date')[1]).format('YYYY-MM-DD'),
      };
      dispatch(getOverview(payload));
      dispatch(overviewChatBot(payload));
    }
  };

  const handleValuesChange = () => {
    debounceGetStatistical();
  };

  useEffectOnce((): void => {
    debounceGetStatistical();
  });

  return (
    <div className="h-full w-full p-5 overflow-y-auto">
      <Form
        form={formTime}
        onValuesChange={handleValuesChange}
        initialValues={{
          date: [dayjs().subtract(1, 'months'), dayjs()],
        }}
      >
        <Form.Item name="date">
          <DatePicker.RangePicker format={'DD-MM-YYYY'} />
        </Form.Item>
      </Form>
      <div className="pb-10 flex flex-col md:flex-row justify-between text-white gap-3">
        <div className="bg-green-500 rounded-lg p-2 w-full md:w-1/3">
          <div className="text-base md:text-xl font-medium">{t('train_bot_statistical_name_conversations')}</div>
          <div className="text-xl font-medium">{responseOverview?.conversationsCount ?? 0}</div>
        </div>

        <div className="bg-blue-500 rounded-lg p-2 w-full md:w-1/3">
          <div className="text-base md:text-xl font-medium">{t('train_bot_statistical_label_total_messages')}</div>
          <div className="text-xl font-medium">{responseOverview?.messageCount ?? 0}</div>
        </div>

        <div className="bg-yellow-500 rounded-lg p-2 w-full md:w-1/3">
          <div className="text-base md:text-xl font-medium">
            {t('train_bot_statistical_name_pending_conversations')}
          </div>
          <div className="text-xl font-medium">{responseOverview?.pendingConversationsCount ?? 0}</div>
        </div>
      </div>

      <Row gutter={24} justify="center">
        <Col span={screenWidth > 767 ? 20 : 24}>
          <Bar
            options={generateOptionsLineChart(t('train_bot_statistical_name_chart'))}
            data={{
              labels:
                responseOverviewChatbot &&
                responseOverviewChatbot.data &&
                responseOverviewChatbot.data.map(({ month }) => month),
              datasets: [
                {
                  label: t('train_bot_statistical_name_conversations'),
                  data:
                    responseOverviewChatbot &&
                    responseOverviewChatbot.data &&
                    responseOverviewChatbot &&
                    responseOverviewChatbot.data.map(({ totalChats }) => totalChats),
                  backgroundColor: '#22C55E',
                },
                {
                  label: t('train_bot_statistical_label_total_messages'),
                  data:
                    responseOverviewChatbot &&
                    responseOverviewChatbot.data &&
                    responseOverviewChatbot &&
                    responseOverviewChatbot.data.map(({ totalMessages }) => totalMessages),
                  backgroundColor: '#3B82F6',
                },
              ],
            }}
          />
        </Col>
      </Row>
    </div>
  );
};

export default Statistical;
