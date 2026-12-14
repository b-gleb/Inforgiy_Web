import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { deleteUser, fetchUsers, patchUser, postUser } from "@/services/api.ts";
import catchResponseError from "@/utils/responseError";

export function useFetchUsers({ departmentId }, options = {}) {
  return useQuery({
    queryKey: ["users", departmentId],
    queryFn: () => fetchUsers({ departmentId }),
    staleTime: 5 * 60 * 1000,
    ...options
  });
}

export function usePostUser({ departmentId }, options = {}) {
  const queryClient = useQueryClient();
  const { onSuccess, onError, ...restOptions } = options;

  return useMutation({
    mutationFn: body => postUser({ departmentId, body }),
    ...restOptions,

    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["users", departmentId] });
      queryClient.invalidateQueries({ queryKey: ["rota", departmentId] });
      toast.success("Пользователь создан!");
      window.Telegram.WebApp.HapticFeedback.notificationOccurred("success");
      onSuccess?.(data, variables, context);
    },

    onError: (error, variables, context) => {
      if (error.response?.status === 404) {
        toast.error("Пользователь не найден!");
        window.Telegram.WebApp.HapticFeedback.notificationOccurred("error");
      } else {
        catchResponseError(error);
      }
      onError?.(error, variables, context);
    }
  });
}

export function usePatchUser({ departmentId, userId }, options = {}) {
  const queryClient = useQueryClient();
  const { onSuccess, onError, ...restOptions } = options;

  return useMutation({
    mutationFn: body => patchUser({ departmentId, userId, body }),
    ...restOptions,

    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["users", departmentId] });
      queryClient.invalidateQueries({ queryKey: ["rota", departmentId] });
      toast.success("Пользователь обновлен!");
      window.Telegram.WebApp.HapticFeedback.notificationOccurred("success");
      onSuccess?.(data, variables, context);
    },

    onError: (error, variables, context) => {
      if (error.response?.status === 404) {
        toast.error("Пользователь не найден!");
        window.Telegram.WebApp.HapticFeedback.notificationOccurred("error");
      } else {
        catchResponseError(error);
      }
      onError?.(error, variables, context);
    }
  });
}

export function useDeleteUser({ departmentId, userId }, options = {}) {
  const queryClient = useQueryClient();
  const { onSuccess, onError, ...restOptions } = options;

  return useMutation({
    mutationFn: () => deleteUser({ departmentId, userId }),
    ...restOptions,

    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["users", departmentId] });
      queryClient.invalidateQueries({ queryKey: ["rota", departmentId] });
      toast.success("Пользователь удален!");
      window.Telegram.WebApp.HapticFeedback.notificationOccurred("success");
      onSuccess?.(data, variables, context);
    },

    onError: (error, variables, context) => {
      catchResponseError(error);
      onError?.(error, variables, context);
    }
  });
}
