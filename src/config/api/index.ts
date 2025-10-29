import type { AxiosError, AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios';

import axios from 'axios';
import Cookies from 'js-cookie';

import { KEY_ACCESS_TOKEN, KEY_AUTH_INFOMATION, KEY_LANGUAGE } from '@/config/constants';
import { PRIVATE_ROUTERS, PUBLIC_ROUTERS } from '../routers';

const axiosInstance: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BASE_API_URL,
  headers: {
    Accept: 'application/json',
  },
  timeout: 300000,
  withCredentials: false,
});

axiosInstance.interceptors.request.use((config): InternalAxiosRequestConfig => {
  if (config.headers) {
    if (Cookies.get(KEY_ACCESS_TOKEN)) {
      config.headers.Authorization = `Bearer ${Cookies.get(KEY_ACCESS_TOKEN)}`;
    }

    if (typeof window !== 'undefined' && window.localStorage.getItem(KEY_LANGUAGE)) {
      config.headers.set('Accept-Language', window.localStorage.getItem(KEY_LANGUAGE));
    }
  }

  return config;
});

axiosInstance.interceptors.response.use(
  (res): AxiosResponse => res,
  (err: AxiosError) => {
    if (err.response) {
      if (+err.response.status === 401) {
        const currentPath = window.location.pathname;
        const isDiscoverPage = currentPath === PRIVATE_ROUTERS.HOME.INDEX;
        if (Cookies.get(KEY_ACCESS_TOKEN)) {
          Cookies.remove(KEY_ACCESS_TOKEN);
        }

        if (typeof window !== 'undefined') {
          if (window.localStorage.getItem(KEY_AUTH_INFOMATION)) {
            window.localStorage.removeItem(KEY_AUTH_INFOMATION);
          }

          if (!isDiscoverPage && !err.response.config?.url?.includes('v1/auth/login')) {
            window.location.replace(PUBLIC_ROUTERS.LOGIN.INDEX);
          }
        }
      }
    }

    return Promise.reject(err);
  },
);

export default axiosInstance;

export const axiosInstanceBookTicket: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BASE_API_URL_BOOK_TICKET,
  timeout: 240000,
  headers: {
    Accept: 'application/json',
    'Accept-Language': Cookies.get('NEXT_LOCALE'),
  },
  withCredentials: false,
});

// export const handleError = (err?: ErrorRes) => {
//   if (err) {
//     if (err.data.message) {
//       notification.warning({
//         message: getLanguage() === LANGUAGE_VI ? 'Thông báo' : 'Notification',
//         description: err.data.message,
//         duration: 9,
//         placement: 'topRight',
//       });
//     } else if (err.status) {
//       switch (+err.status) {
//         case 500:
//           message.warning(
//             getLanguage() === LANGUAGE_VI
//               ? 'Hệ thống đang cập nhật vui lòng đợi ít phút!'
//               : 'The system is updating, please wait a few minutes!',
//             9,
//           );
//           break;

//         case 400:
//           message.warning(
//             getLanguage() === LANGUAGE_VI
//               ? 'Vui lòng kiểm tra lại thao tác của bạn!'
//               : 'Please check your operation again!',
//             9,
//           );
//           break;

//         default:
//           message.warning(
//             getLanguage() === LANGUAGE_VI ? 'Vui lòng kiểm tra hệ thống của bạn!' : 'Please check your system!',
//             9,
//           );
//           break;
//       }
//     } else {
//       message.warning(
//         getLanguage() === LANGUAGE_VI
//           ? 'Hệ thống đang cập nhật vui lòng đợi ít phút!'
//           : 'The system is updating, please wait a few minutes!',
//         9,
//       );
//     }
//   } else {
//     message.warning(
//       getLanguage() === LANGUAGE_VI
//         ? 'Hệ thống đang cập nhật vui lòng đợi ít phút!'
//         : 'The system is updating, please wait a few minutes!',
//       9,
//     );
//   }
// };
