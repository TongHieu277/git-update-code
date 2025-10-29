import { Button, DatePicker, Form, Input, Tooltip as TooltipAntd } from 'antd';
import { FC, useMemo } from 'react';

import { authSelector } from '@/api/auth';
import { PUBLIC_ROUTERS } from '@/config/routers';
import { useAppDispatch, useAppSelector, useEffectOnce } from '@/hooks';
import { copyToClipboard, formatNumber } from '@/utils';
import cssModuleClasses from './Overview.module.scss';

import { getOverviewOrder, getOverviewUser, getRevenueProfit, overviewSelector } from '@/api/overview';
import { OverviewOrderRes, OverviewUserRes } from '@/types/api/overview';
import { faCopy } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from 'chart.js';
import dayjs from 'dayjs';
import { Line } from 'react-chartjs-2';
import { useDebounceCallback } from 'usehooks-ts';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const generateOptions = (title: string) => {
  return {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: title,
      },
    },
  };
};

const Overview: FC = () => {
  const [formTimeOverview] = Form.useForm();
  const dispatch = useAppDispatch();
  const { responseMyProfile } = useAppSelector(authSelector);
  const { resOverviewOrder, resOverviewUser, resRevenueProfit } = useAppSelector(overviewSelector);

  const debounceGetOverview = useDebounceCallback((): void => {
    getStatistical();
  });

  const getStatistical = (): void => {
    if (
      formTimeOverview.getFieldValue('date') &&
      Array.isArray(formTimeOverview.getFieldValue('date')) &&
      formTimeOverview.getFieldValue('date').length >= 2
    ) {
      const payload = {
        startTime: dayjs(formTimeOverview.getFieldValue('date')[0]).format('YYYY-MM-DD 00:00:00'),
        endTime: dayjs(formTimeOverview.getFieldValue('date')[1]).format('YYYY-MM-DD 23:59:59'),
      };

      dispatch(getOverviewUser(payload));
      dispatch(getOverviewOrder(payload));
      dispatch(getRevenueProfit(payload));
    }
  };

  const handleValuesChange = () => {
    debounceGetOverview();
  };

  const generateOverviewUser = (data?: OverviewUserRes[]) => {
    return {
      labels: data?.map(({ month }) => month),
      datasets: [
        {
          label: 'Số lượng người dùng',
          data: data?.map(({ count }) => count),
          borderColor: '#3B82F6',
          backgroundColor: 'rgba(59, 130, 246, 0.5)',
          tension: 0.4,
        },
      ],
    };
  };

  const generateOverviewOrder = (data?: OverviewOrderRes[]) => {
    return {
      labels: data?.map(({ month }) => month),
      datasets: [
        {
          label: 'Số lượng đơn hàng',
          data: data?.map(({ count }) => count),
          borderColor: '#33FF33',
          backgroundColor: '#33FF33',
          tension: 0.4,
        },
        {
          label: 'Doanh thu',
          data: data?.map(({ total }) => total),
          borderColor: '#FFCC33',
          backgroundColor: '#FFCC33',
          tension: 0.4,
        },
      ],
    };
  };

  const handleCopyURL = (): void => {
    if (prototypeURLReferralsForUser) {
      copyToClipboard(prototypeURLReferralsForUser);
    }
  };

  const prototypeURLReferralsForUser = useMemo((): string | undefined => {
    return responseMyProfile && responseMyProfile.code?.trim()
      ? window.location.origin + PUBLIC_ROUTERS.LOGIN.INDEX + `?agentCode=${responseMyProfile.code}`
      : undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responseMyProfile]);

  useEffectOnce(() => {
    getStatistical();
  });

  return (
    <div className="flex flex-col h-full overflow-auto">
      <div>
        <div className="font-semibold text-lg mb-2">Link giới thiệu</div>
        <div className={`flex justify-between gap-x-2 ${cssModuleClasses['link-group__input-group']}`}>
          <div className={`flex-1 ${cssModuleClasses['input-group__input']}`}>
            <Input readOnly value={prototypeURLReferralsForUser} />
          </div>
          <TooltipAntd title="URL Copied" trigger="click">
            <Button type="default" className={cssModuleClasses['input-group__btn']} onClick={handleCopyURL}>
              <FontAwesomeIcon icon={faCopy} />
            </Button>
          </TooltipAntd>
        </div>
      </div>

      <div className="flex-1 w-full mt-3 flex flex-col">
        <Form
          form={formTimeOverview}
          onValuesChange={handleValuesChange}
          initialValues={{
            date: [dayjs().subtract(1, 'months'), dayjs()],
          }}
        >
          <Form.Item name="date">
            <DatePicker.RangePicker format={'DD-MM-YYYY'} />
          </Form.Item>
        </Form>

        <div className="mb-4 flex text-white gap-3">
          <div className="bg-green-500 rounded-lg p-2 w-full md:w-1/3">
            <div className="text-base md:text-xl font-medium">Doanh thu</div>
            <div className="lg:text-xl font-medium">{formatNumber(resRevenueProfit?.revenue ?? 0)} VND</div>
          </div>

          <div className="bg-blue-500 rounded-lg p-2 w-full md:w-1/3">
            <div className="text-base md:text-xl font-medium">Lợi nhuận</div>
            <div className="lg:text-xl font-medium">{formatNumber(resRevenueProfit?.profit ?? 0)} VND</div>
          </div>

          <div className="bg-blue-500 rounded-lg p-2 w-full md:w-1/3">
            <div className="text-base md:text-xl font-medium">Thưởng thêm</div>
            <div className="lg:text-xl font-medium">{formatNumber(resRevenueProfit?.bonus ?? 0)} VND</div>
          </div>
        </div>

        <div className="flex gap-4 flex-1 flex-col lg:flex-row">
          <div className="w-full lg:w-1/2">
            <Line
              options={generateOptions('Số lượng người dùng theo tháng')}
              data={generateOverviewUser(resOverviewUser?.data)}
            />
          </div>
          <div className="w-full lg:w-1/2">
            <Line
              options={generateOptions('Số lượng đơn hàng,doanh thu theo tháng')}
              data={generateOverviewOrder(resOverviewOrder?.data)}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Overview;
