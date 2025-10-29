'use client';
import React from 'react';
import { Button } from 'antd';
import { PRIVATE_ROUTERS } from '@/config/routers';
import { useRouter } from 'next/navigation';

export default function WorkspaceManagement() {
  const nextRouter = useRouter();
  const cards = [
    {
      icon: 'target',
      title: 'Tạo lịch công việc khóa học, theo ngày',
      content:
        'Workspace giúp người dùng tạo khóa học thông minh, với nhiều tính năng như tạo khóa học, quản lý khóa học theo từng ngày, phân công công việc, hỗ trợ AI và nhiều tính năng khác.',
    },
    {
      icon: 'hand',
      title: 'Làm việc nhóm dễ dàng',
      content:
        'Cho phép mọi người, với vai trò công việc, chia sẻ công việc của họ với các thành viên trong nhóm, quản lý công việc theo từng ngày, theo dự án.',
    },
    {
      icon: 'calendar',
      title: 'Ghi nhận công việc lịch sự kiện',
      content:
        'Workspace có chức năng ghi nhận các sự kiện trong ngày, quản lý công việc theo dự án, với các công cụ hỗ trợ AI giúp tối ưu hóa công việc.',
    },
    {
      icon: 'gear',
      title: 'Tùy chỉnh công cụ AI theo nhu cầu',
      content:
        'Tạo công việc workspace, bản có thể chọn các công cụ AI phù hợp, với nhiều tính năng như tạo nội dung, video, dịch thuật, thêm tài liệu, hỗ trợ AI, và nhiều hơn nữa.',
    },
    {
      icon: 'folder',
      title: 'Quản lý file với nhiều công cụ',
      content:
        'Tìm kiếm tài liệu, lưu trữ, và phân loại tài liệu, với nhiều công cụ hỗ trợ AI, quản lý tài liệu nhanh chóng và dễ dàng.',
    },
    {
      icon: 'lock',
      title: 'Bảo mật với phân quyền rõ ràng',
      content:
        'Workspace có các chức năng phân quyền với các nhóm dùng (admin, viewer, editor) và kiểm soát truy cập, đảm bảo an toàn cho dữ liệu.',
    },
  ];

  return (
    <div className="container mx-auto p-4 overflow-y-auto h-[80vh]">
      <h3 className="text-center">Các lợi ích khi dùng Worksapce AI</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cards.map((card, index) => (
          <div key={index} className="bg-white shadow-md p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-center w-12 h-12 bg-teal-100 rounded-full mb-4">
              <span className="text-2xl text-teal-600">
                {card.icon === 'target' && '🎯'}
                {card.icon === 'hand' && '🤝'}
                {card.icon === 'calendar' && '📅'}
                {card.icon === 'gear' && '⚙️'}
                {card.icon === 'folder' && '📂'}
                {card.icon === 'lock' && '🔒'}
              </span>
            </div>
            <h3 className="text-lg font-semibold mb-2">{card.title}</h3>
            <p className="text-gray-600 text-sm">{card.content}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 text-center">
        <Button
          onClick={() =>
            nextRouter.push(`${PRIVATE_ROUTERS.WORK_SPACE.INDEX}${PRIVATE_ROUTERS.WORK_SPACE.WORK_SPACE_DASHBOARD}`)
          }
          size="large"
          className="!bg-gradient-to-r from-[#029597] !font-bold !text-sm mx-auto to-[#067AC6] !text-gray-200 hover:opacity-[.80]"
          type="primary"
        >
          Hoàn thành
        </Button>
      </div>
    </div>
  );
}
