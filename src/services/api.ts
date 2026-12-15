import axios from "axios";
import type { Department, DepartmentId, JwtResponse, UserDetail } from "@/types/auth";
import { getAccessToken, persistToken } from "./tokenStorage";

const apiUrl = import.meta.env.VITE_PROXY_URL;

const api = axios.create({
  baseURL: apiUrl
});

/**
 * Request interceptor: attaches the JWT from the in-memory token store to
 * every outgoing request. The header is only added when a token is present,
 * so the unauthenticated `/auth/telegram-webapp` call works without it.
 */
api.interceptors.request.use(config => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Shared primitive types (kept only for internal use)
type UserId = number;
type ISODate = `${number}-${number}-${number}`;
type DateRange = ISODate[];

// //// //
// AUTH //
// //// //
export const exchangeToken = async (initDataUnsafe: object): Promise<string> => {
  const response = await api.post<JwtResponse>("/api/auth/telegram-webapp", {
    initDataUnsafe
  });
  return persistToken(response.data);
};

// //// //
// ROTA //
// //// //
export const fetchRota = async ({
  departmentId,
  date
}: {
  departmentId: DepartmentId;
  date: ISODate;
}) => {
  const response = await api.get(`/api/departments/${departmentId}/rota/${date}`);
  return response.data;
};

export const fetchUserDuties = async ({
  departmentId,
  userId,
  startDate,
  endDate
}: {
  departmentId: DepartmentId;
  userId: UserId;
  startDate: ISODate;
  endDate: ISODate;
}) => {
  const response = await api.get(
    `/api/departments/${departmentId}/users/${userId}/rota`,
    {
      params: {
        startDate,
        endDate
      }
    }
  );
  return response.data;
};

export const putRota = async ({
  departmentId,
  date,
  timeSlot,
  userId
}: {
  departmentId: DepartmentId;
  date: ISODate;
  timeSlot: number;
  userId: UserId;
}) => {
  const response = await api.put(
    `/api/departments/${departmentId}/rota/${date}/${timeSlot}/${userId}`
  );
  return response.data;
};

export const deleteRota = async ({
  departmentId,
  date,
  timeSlot,
  userId
}: {
  departmentId: DepartmentId;
  date: ISODate;
  timeSlot: number;
  userId: UserId;
}) => {
  const response = await api.delete(
    `/api/departments/${departmentId}/rota/${date}/${timeSlot}/${userId}`
  );
  return response.data;
};

export const bulkAssign = async ({
  departmentId,
  startDate,
  endDate,
  timeRanges,
  daysOfWeek,
  userId,
  allowOccupiedSlots = true
}: {
  departmentId: DepartmentId;
  startDate: ISODate;
  endDate: ISODate;
  timeRanges: string[];
  daysOfWeek: number[];
  userId: UserId;
  allowOccupiedSlots?: boolean;
}) => {
  const response = await api.post(`/api/departments/${departmentId}/rota/bulk/assign`, {
    startDate,
    endDate,
    timeRanges,
    daysOfWeek,
    userId,
    allowOccupiedSlots
  });
  return response.data;
};

export const bulkUnassign = async ({
  departmentId,
  startDate,
  endDate,
  timeRanges,
  daysOfWeek,
  userId
}: {
  departmentId: DepartmentId;
  startDate: ISODate;
  endDate: ISODate;
  timeRanges: string[];
  daysOfWeek: number[];
  userId: UserId;
}) => {
  const response = await api.post(`/api/departments/${departmentId}/rota/bulk/unassign`, {
    startDate,
    endDate,
    timeRanges,
    daysOfWeek,
    userId
  });
  return response.data;
};

// ///// //
// USERS //
// ///// //
export const fetchUserDetail = async (userId: UserId): Promise<UserDetail> => {
  const response = await api.get<UserDetail>(`/api/users/${userId}`);
  return response.data;
};

export const fetchUsers = async ({ departmentId }: { departmentId: DepartmentId }) => {
  const response = await api.get(`/api/departments/${departmentId}/users`);
  return response.data;
};

export const postUser = async ({
  departmentId,
  body
}: {
  departmentId: DepartmentId;
  body: object;
}) => {
  const response = await api.post(`/api/departments/${departmentId}/users`, body);
  return response.data;
};

export const patchUser = async ({
  departmentId,
  userId,
  body
}: {
  departmentId: DepartmentId;
  userId: UserId;
  body: object;
}) => {
  const response = await api.patch(
    `/api/departments/${departmentId}/users/${userId}`,
    body
  );
  return response.data;
};

export const deleteUser = async ({
  departmentId,
  userId
}: {
  departmentId: DepartmentId;
  userId: UserId;
}) => {
  const response = await api.delete(`/api/departments/${departmentId}/users/${userId}`);
  return response.data;
};

// /////////// //
// DEPARTMENTS //
// /////////// //
export const fetchDepartments = async (): Promise<Department[]> => {
  const response = await api.get<Department[]>("/api/departments");
  return response.data;
};

export const fetchDepartment = async (
  departmentId: DepartmentId
): Promise<Department> => {
  const response = await api.get<Department>(`/api/departments/${departmentId}`);
  return response.data;
};

// ///// //
// STATS //
// ///// //
export const fetchTimeSeriesStats = async ({
  departmentId,
  userIds,
  dateRanges
}: {
  departmentId: DepartmentId;
  userIds: UserId[];
  dateRanges: DateRange[];
}) => {
  const response = await api.post(
    `/api/departments/${departmentId}/statistics/time-series`,
    { userIds, dateRanges }
  );
  return response.data;
};

export const fetchCumulativeStats = async ({
  departmentId,
  userId,
  dateRanges
}: {
  departmentId: DepartmentId;
  userId: UserId;
  dateRanges: DateRange[];
}) => {
  const response = await api.post(
    `/api/departments/${departmentId}/statistics/cumulative`,
    { userId, dateRanges }
  );
  return response.data;
};

export default api;
