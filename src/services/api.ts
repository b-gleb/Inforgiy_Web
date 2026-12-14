import axios from "axios";
import type { Department, DepartmentId, JwtResponse, UserDetail } from "@/types/auth";
import type { User } from "@/types/user";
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
export const getRota = async (params: { branch: DepartmentId; date: ISODate }) => {
  const response = await api.get("/api/rota", { params });
  return response.data;
};

export const getUserDuties = async (params: {
  branch: DepartmentId;
  userId: UserId;
  startDate: ISODate;
  endDate: ISODate;
}) => {
  const response = await api.get("/api/userDuties", { params });
  return response.data;
};

export const updateRota = async (params: {
  type: string;
  branch: DepartmentId;
  date: ISODate;
  timeRange: string;
  userId: UserId;
}) => {
  const response = await api.post("/api/updateRota", params);
  return response.data;
};

export const addRotaMulti = async (params: {
  branch: DepartmentId;
  startDate: ISODate;
  endDate: ISODate;
  timeRanges: string[];
  daysOfWeek: number[];
  userId: UserId;
  allowOccupiedSlots?: boolean;
}) => {
  const response = await api.post("/api/addRotaMulti", params);
  return response.data;
};

export const removeRotaMulti = async (params: {
  branch: DepartmentId;
  startDate: ISODate;
  endDate: ISODate;
  timeRanges: string[];
  daysOfWeek: number[];
  userId: UserId;
}) => {
  const response = await api.post("/api/removeRotaMulti", params);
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

export const updateUser = async (params: { branch: DepartmentId; userObj: User }) => {
  const response = await api.post("/api/updateUser", params);
  return response.data;
};

export const removeUser = async (params: { branch: DepartmentId; userId: UserId }) => {
  const response = await api.post("/api/removeUser", params);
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
