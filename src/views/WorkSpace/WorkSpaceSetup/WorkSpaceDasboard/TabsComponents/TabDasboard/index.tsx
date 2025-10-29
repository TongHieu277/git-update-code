'use client';

import { workspaceSelector } from '@/api/work-space';
import {
  getWorkspaceGroupsPopular,
  getWorkspaceLineChart,
  getWorkspaceMemberList,
  getWorkspaceOrders,
  getWorkspacePieChart,
  workspaceDashboardSelector,
} from '@/api/work-space-dashboard';
import imageDepartment from '@/assets/images/Leonardo_Phoenix_10_A_futuristic_darkthemed_interface_showing_0.jpg';

import imageMember1 from '@/assets/images/member1.png';
import imageMember2 from '@/assets/images/member2.png';
import imageMember3 from '@/assets/images/member3.png';
import imageMember4 from '@/assets/images/member4.png';
import imageMember5 from '@/assets/images/member5.png';
import imageMember6 from '@/assets/images/member6.png';
import imageMember7 from '@/assets/images/member7.png';

import { useAppDispatch, useAppSelector } from '@/hooks';
import { GetWorkspaceMemberListRes } from '@/types/api/work-space-dashboard';
import { CheckCircleOutlined, ClockCircleOutlined, CloseCircleOutlined, EllipsisOutlined } from '@ant-design/icons';
import { Avatar, Button, Image, Progress, Select, Spin, Tooltip as AntdTooltip } from 'antd';
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from 'chart.js';
import dayjs from 'dayjs';
import { StaticImageData } from 'next/image';
import { useEffect, useMemo } from 'react';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'top' as const,
    },
    title: {
      display: false,
    },
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: {
        color: '#666',
      },
      grid: {
        borderColor: '#eee',
        color: '#eee',
        borderWidth: 1,
        drawBorder: false,
        drawTicks: false,
      },
    },
    x: {
      title: {
        // display: true,
        text: 'Tháng',
        color: '#666',
      },
      ticks: {
        color: '#666',
      },
      grid: {
        display: false,
      },
    },
  },
};

const userColors = ['#FEE4CB', '#E9E7FD', '#DBF6FD', '#FFD3E2', '#C8F7DC', '#D5DEFF', '#DBF6FD'];
const fallbackImages = [
  imageMember1?.src,
  imageMember2?.src,
  imageMember3?.src,
  imageMember4?.src,
  imageMember5?.src,
  imageMember6?.src,
  imageMember7?.src,
];

interface TeamMember {
  name: string;
  groupName: string;
  color: string;
  image: string | StaticImageData;
}

export default function TabDashboard() {
  const dispatch = useAppDispatch();
  const {
    responseGetWorkspacePieChart,
    responseGetWorkspaceLineChart,
    responseGetWorkspaceOrders,
    responseGetWorkspaceGroupsPopular,
    responseGetWorkspaceMemberList,
    pendingGetWorkspaceGroupsPopular,
    pendingGetWorkspaceLineChart,
    pendingGetWorkspaceOrders,
    pendingGetWorkspacePieChart,
  } = useAppSelector(workspaceDashboardSelector);
  const { responseGetWorkspaceMyself } = useAppSelector(workspaceSelector);

  const workspaceId = useMemo(() => responseGetWorkspaceMyself?.data?.id, [responseGetWorkspaceMyself?.data?.id]);

  const isLoading = useMemo(
    () =>
      !responseGetWorkspacePieChart &&
      !responseGetWorkspaceLineChart &&
      !responseGetWorkspaceOrders &&
      !responseGetWorkspaceGroupsPopular &&
      (pendingGetWorkspaceGroupsPopular ||
        pendingGetWorkspaceLineChart ||
        pendingGetWorkspaceOrders ||
        pendingGetWorkspacePieChart),
    [
      pendingGetWorkspaceGroupsPopular,
      pendingGetWorkspaceLineChart,
      pendingGetWorkspaceOrders,
      pendingGetWorkspacePieChart,
      responseGetWorkspacePieChart,
      responseGetWorkspaceLineChart,
      responseGetWorkspaceOrders,
      responseGetWorkspaceGroupsPopular,
    ],
  );

  useEffect(() => {
    if (workspaceId) {
      dispatch(getWorkspacePieChart({ workspaceId }));
      dispatch(getWorkspaceLineChart({ type: 'MONTHLY', workspaceId }));
      dispatch(getWorkspaceOrders({ page: 0, workspaceId }));
      dispatch(getWorkspaceGroupsPopular({ workspaceId }));
      dispatch(getWorkspaceMemberList({ workspaceId }));
    }
  }, [workspaceId, dispatch]);

  const teamMembers: TeamMember[] =
    responseGetWorkspaceMemberList?.data?.slice(0, 7).map((member: GetWorkspaceMemberListRes, index: number) => ({
      name: member.user.name,
      groupName: member.groupName,
      color: userColors[index % userColors.length],
      image: member.user.avatar?.originUrl
        ? member.user.avatar.originUrl
        : fallbackImages[index % fallbackImages.length],
    })) || [];

  const progressData = [
    { name: 'Web Designing', percent: 60 },
    { name: 'UI Development', percent: 50 },
    { name: 'Data Analysis', percent: 87 },
  ];

  const percentages = useMemo(() => {
    const tokenInfos = responseGetWorkspacePieChart?.data?.tokenInfos;
    const totalTokens = responseGetWorkspacePieChart?.data?.totalTokens ?? 0;
    if (!tokenInfos || totalTokens === 0) {
      return [];
    }
    return tokenInfos.map((info) => (info.usedTokens / totalTokens) * 100);
  }, [responseGetWorkspacePieChart]);

  const colors = ['#09b200', '#13c2c2'];

  const chartData = useMemo(() => {
    const tokenInfos = responseGetWorkspaceLineChart?.data || [];
    const fileData = tokenInfos.find((info) => info.name === 'File')?.usedTokens || [];
    const tokenData = tokenInfos.find((info) => info.name === 'Token')?.usedTokens || [];

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const labels = fileData.length
      ? fileData
          .filter((item) => item.month >= 1 && item.month <= 12)
          .map((item) => `${monthNames[item.month - 1]} ${item.year}`)
      : ['Jan 2025', 'Feb 2025', 'Mar 2025', 'Apr 2025', 'May 2025', 'Jun 2025', 'Jul 2025'];

    const fileValues = fileData.length
      ? fileData.filter((item) => item.month >= 1 && item.month <= 12).map((item) => Number(item.usedToken.toFixed(2)))
      : [50, 80, 120, 150, 200, 180, 220];
    const tokenValues = tokenData.length
      ? tokenData.filter((item) => item.month >= 1 && item.month <= 12).map((item) => Number(item.usedToken.toFixed(2)))
      : [100, 150, 180, 250, 300, 270, 320];

    return {
      labels,
      datasets: [
        {
          label: 'File',
          data: fileValues,
          borderColor: '#09b200',
          backgroundColor: 'rgba(9, 178, 0, 0.2)',
          borderWidth: 2,
          fill: true,
          tension: 0.4,
        },
        {
          label: 'Token',
          data: tokenValues,
          borderColor: '#13c2c2',
          backgroundColor: 'rgba(19, 194, 194, 0.2)',
          borderWidth: 2,
          fill: true,
          tension: 0.4,
        },
      ],
    };
  }, [responseGetWorkspaceLineChart]);

  const getStatusDisplay = (status: number) => {
    switch (status) {
      case 0:
        return { text: 'Chờ thanh toán', color: 'blue', icon: <ClockCircleOutlined /> };
      case 1:
        return { text: 'Đã thanh toán', color: 'green', icon: <CheckCircleOutlined /> };
      default:
        return { text: 'Đã hủy', color: 'red', icon: <CloseCircleOutlined /> };
    }
  };

  const getPaymentMethod = (paymentGateway: number) => {
    switch (paymentGateway) {
      case 0:
        return 'Chuyển khoản';
      case 1:
        return 'Cổng Paypal';
      case 2:
        return 'Cổng MBank';
      case 3:
        return 'MiniApp Mbank';
      default:
        return 'Không xác định';
    }
  };

  return isLoading ? (
    <div className="text-center mt-7">
      <Spin />
    </div>
  ) : (
    <div
      className="max-h-[80vh] overflow-y-auto overflow-x-hidden"
      style={{
        scrollbarWidth: 'none',
        msOverflowStyle: 'none',
      }}
    >
      <div className="flex flex-col lg:flex-row gap-6">
        <div className="w-full lg:w-4/5 flex flex-col space-y-6">
          {/* user section */}
          <div className="order-3 lg:order-1 bg-white">
            <div className="pb-4">
              <h3>Người dùng</h3>
              <span>Apr 2025</span>
            </div>
            <div className="grid grid-cols-7 gap-3">
              {teamMembers ? (
                teamMembers.map((member, index) => (
                  <div key={index} className="text-center">
                    <div
                      className="p-2 rounded-xl h-[100px] mb-1 flex items-center justify-center"
                      style={{
                        backgroundColor: member.color,
                      }}
                    >
                      <Image
                        width={90}
                        height={90}
                        className={`!h-[90px] rounded-xl`}
                        preview={false}
                        src={typeof member.image === 'string' ? member.image : member.image.src}
                        alt="Member"
                      />
                    </div>
                    <div className="relative inline-block">
                      <AntdTooltip title={member.name}>
                        <span className="group-hover:hidden truncate whitespace-nowrap overflow-hidden font-bold max-w-[120px] inline-block">
                          {member.name}
                        </span>
                      </AntdTooltip>
                    </div>

                    <p className="text-xs text-gray-500">{member.groupName}</p>
                  </div>
                ))
              ) : (
                <p className="text-center font-semibold">Chưa có người dùng nào</p>
              )}
            </div>
          </div>

          {/* department section */}
          <div className="order-1 lg:order-2 flex flex-col md:flex-row gap-6">
            <div className="w-full md:w-3/5">
              <div className="flex items-center justify-between p-2">
                <h3>Phòng tiêu biểu</h3>
                <EllipsisOutlined className="text-3xl" />
              </div>
              <hr className="mb-2" color="#DEDEDE" />
              <div className=" bg-white">
                {responseGetWorkspaceGroupsPopular?.data?.length ? (
                  responseGetWorkspaceGroupsPopular?.data?.slice(0, 2).map((item, index) => (
                    <div key={index} className="text-center flex items-center justify-between p-1">
                      <div className="flex items-center gap-4">
                        <Image
                          preview={false}
                          width={50}
                          className="rounded-full"
                          src={imageDepartment?.src}
                          alt="picture"
                        />
                        <div>
                          <p className="text-lg font-semibold text-left text-gray-700">{item.name}</p>
                          <span className="flex font-semibold text-xs text-[#7C828B] items-center gap-2">
                            {item?.memberCount ? `${item.memberCount} thành viên` : ''}
                          </span>
                        </div>
                      </div>
                      <p className="text-md font-semibold ">{item.usedToken.toLocaleString()} tokens</p>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-gray-500">Không có dữ liệu phòng tiêu biểu.</p>
                )}
              </div>
            </div>
            <div className="w-full md:w-2/5">
              <div className="flex items-center justify-between p-2">
                <h3>Tài nguyên</h3>
                <EllipsisOutlined className="text-3xl " />
              </div>
              <hr className="mb-2" color="#DEDEDE" />
              <div className="bg-white flex items-center justify-between">
                <div className="flex flex-col gap-2">
                  {responseGetWorkspacePieChart?.data?.tokenInfos.map((info, index) => (
                    <span key={info.name} className="flex items-center font-semibold gap-4 text-md">
                      <Avatar
                        size={12}
                        style={{ backgroundColor: colors[index % colors.length], color: colors[index % colors.length] }}
                      />
                      {info.name} ({info.usedTokens.toLocaleString()})
                    </span>
                  ))}
                </div>
                <Progress
                  type="circle"
                  strokeWidth={15}
                  percent={percentages[1] || 0}
                  strokeColor={colors[1]}
                  success={{ percent: percentages[0] || 0, strokeColor: colors[0] }}
                  size={120}
                  format={() => `${(responseGetWorkspacePieChart?.data?.totalTokens ?? 0).toLocaleString()}`}
                />
              </div>
            </div>
          </div>

          {/* chart section */}
          <div className="order-1 lg:order-3 my-6 h-[50vh] lg:h-[30vh] bg-white">
            <div className="flex items-center flex-col lg:flex-row gap-5 lg:gap-0 lg:justify-between p-2">
              <h3>Biểu đồ sử dụng tài nguyên</h3>
              <div>
                <span className="mr-2 text-xs text-gray-400">Sort by:</span>
                <Select
                  className="w-40"
                  defaultValue="MONTHLY"
                  options={[
                    { label: 'Day', value: 'DAY' },
                    { label: 'Monthly', value: 'MONTHLY' },
                    { label: 'Year', value: 'YEAR' },
                  ]}
                  onChange={(value) => {
                    if (responseGetWorkspaceMyself?.data?.id) {
                      dispatch(
                        getWorkspaceLineChart({
                          type: value,
                          workspaceId: responseGetWorkspaceMyself.data.id,
                        }),
                      );
                    }
                  }}
                />
              </div>
            </div>
            <div className="w-full h-[30vh] lg:h-full">
              <Line data={chartData} options={chartOptions} />
            </div>
          </div>
        </div>

        {/* assistant section */}
        <div className="w-full lg:w-1/5 flex flex-col space-y-12">
          <div className="w-full bg-white px-4">
            <h3 className="pb-4">Trợ lý</h3>
            {progressData.map((item, index) => (
              <div key={index}>
                <div className="flex justify-between">
                  <span>{item.name}</span>
                  <span>{item.percent}%</span>
                </div>
                <Progress
                  percent={item.percent}
                  showInfo={false}
                  strokeColor={{
                    '0%': '#1890ff',
                    '100%': '#52c41a',
                  }}
                  className="mb-4"
                  trailColor="#e6f7ff"
                />
              </div>
            ))}
          </div>
          <div className="w-full bg-white px-4">
            <h3>Lịch sử thanh toán</h3>
            <div className="mt-2 h-[388px] overflow-auto">
              {responseGetWorkspaceOrders?.data?.length === 0 ? (
                <p className="text-center text-gray-500">Không có lịch sử thanh toán.</p>
              ) : (
                responseGetWorkspaceOrders?.data?.map((item) => (
                  <div key={item.id} className="text-left py-1">
                    <p className="text-md">
                      <span className="font-bold">{item.packageName}</span>:{' '}
                      {item.price.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}
                    </p>
                    <p className="text-md">
                      Trạng thái:{' '}
                      <span style={{ color: getStatusDisplay(item.status).color }}>
                        {getStatusDisplay(item.status).text} {getStatusDisplay(item.status).icon}
                      </span>
                    </p>
                    <p className="text-md">Hình thức: {getPaymentMethod(item.paymentGateway)}</p>
                    <p className="text-md">Ngày: {dayjs(item.createdAt).format('DD-MM-YYYY')}</p>
                  </div>
                ))
              )}
            </div>
            <Button
              block
              type="primary"
              size="large"
              className="!bg-gradient-to-r from-[#029597] mt-2 flex !font-bold !text-sm to-[#067AC6] !text-gray-200 hover:opacity-[.80]"
            >
              Chi tiết giao dịch
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
