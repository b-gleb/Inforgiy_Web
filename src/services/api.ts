import axios from "axios";
import type { User } from "@/types/user";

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
type InitDataUnsafe = object;

// /////// //
// DEFAULT //
// /////// //
export const getAuth = async (params: { initDataUnsafe: InitDataUnsafe }) => {
  const response = await api.post("/api/auth", params);
  return response;
};

// //// //
// ROTA //
// //// //
export const getRota = async (params: { branch: Department; date: ISODate }) => {
  const response = await api.get("/api/rota", { params });
  return response.data;
};

export const getUserDuties = async (params: {
  branch: Department;
  userId: UserId;
  startDate: ISODate;
  endDate: ISODate;
}) => {
  const response = await api.get("/api/userDuties", { params });
  return response.data;
};

export const updateRota = async (params: {
  type: string;
  branch: Department;
  date: ISODate;
  timeRange: string;
  userId: UserId;
  initDataUnsafe: InitDataUnsafe;
}) => {
  const response = await api.post("/api/updateRota", params);
  return response.data;
};

export const addRotaMulti = async (params: {
  branch: Department;
  startDate: ISODate;
  endDate: ISODate;
  timeRanges: string[];
  daysOfWeek: number[];
  userId: UserId;
  allowOccupiedSlots?: boolean;
  initDataUnsafe: InitDataUnsafe;
}) => {
  const response = await api.post("/api/addRotaMulti", params);
  return response.data;
};

export const removeRotaMulti = async (params: {
  branch: Department;
  startDate: ISODate;
  endDate: ISODate;
  timeRanges: string[];
  daysOfWeek: number[];
  userId: UserId;
  initDataUnsafe: InitDataUnsafe;
}) => {
  const response = await api.post("/api/removeRotaMulti", params);
  return response.data;
};

// ///// //
// USERS //
// ///// //
export const getUsers = async (params: {
  branch: Department;
  initDataUnsafe: InitDataUnsafe;
}) => {
  const response = await api.post("/api/users", params);
  return response.data;
};

export const updateUser = async (params: {
  branch: Department;
  userObj: User;
  initDataUnsafe: InitDataUnsafe;
}) => {
  const response = await api.post("/api/updateUser", params);
  return response.data;
};

export const removeUser = async (params: {
  branch: Department;
  userId: UserId;
  initDataUnsafe: InitDataUnsafe;
}) => {
  const response = await api.post("/api/removeUser", params);
  return response.data;
};

// ///// //
// STATS //
// ///// //
export const getStats = async (params: {
  branch: Department;
  userIds: UserId[];
  dateRanges: DateRange[];
}) => {
  const response = await api.post("/api/stats", params);
  return response.data;
};

export const getStatsCumulative = async (params: {
  branch: Department;
  userId: UserId;
  dateRanges: DateRange[];
}) => {
  const response = await api.post("/api/stats/cumulative", params);
  return response.data;
};

export default api;
