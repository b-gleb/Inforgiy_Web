import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addDays, format, subDays } from "date-fns";
import {
  bulkAssign,
  bulkUnassign,
  deleteRota,
  fetchRota,
  fetchUserDuties,
  putRota
} from "@/services/api.ts";
import catchResponseError from "@/utils/responseError";

export function useFetchRota({ departmentId, date }, options = {}) {
  return useQuery({
    queryKey: ["rota", departmentId, date],
    queryFn: () =>
      fetchRota({
        departmentId,
        date
      }),
    retry: false,
    enabled: !!departmentId,
    staleTime: 2 * 60 * 1000,
    ...options
  });
}

export function useUserDuties(
  { departmentId, userId, prevDays = 0, nextDays = 14 },
  options = {}
) {
  const today = new Date();
  const startDate = format(subDays(today, prevDays), "yyyy-MM-dd");
  const endDate = format(addDays(today, nextDays), "yyyy-MM-dd");

  return useQuery({
    queryKey: ["userDuties", departmentId, userId, prevDays, nextDays],
    queryFn: () =>
      fetchUserDuties({
        departmentId,
        userId,
        startDate,
        endDate
      }),
    enabled: !!departmentId && !!userId,
    staleTime: 2 * 60 * 1000,
    ...options
  });
}

export const usePutRota = (options = {}, rotaRefetchType = "active") => {
  const queryClient = useQueryClient();
  const { onSuccess, onError, ...restOptions } = options;

  return useMutation({
    mutationFn: putRota,
    ...restOptions,

    onSuccess: (data, variables, context) => {
      if (rotaRefetchType === "active") {
        queryClient.setQueryData(["rota", variables.departmentId, variables.date], data);
      } else {
        queryClient.invalidateQueries({
          queryKey: ["rota", variables.departmentId, variables.date],
          refetchType: rotaRefetchType
        });
      }

      queryClient.invalidateQueries({
        queryKey: ["userDuties", variables.departmentId, variables.userId]
      });

      onSuccess?.(data, variables, context);
    },

    onError: (error, variables, context) => {
      catchResponseError(error);
      onError?.(error, variables, context);
    }
  });
};

export const useDeleteRota = (options = {}, rotaRefetchType = "active") => {
  const queryClient = useQueryClient();
  const { onSuccess, onError, ...restOptions } = options;

  return useMutation({
    mutationFn: deleteRota,
    ...restOptions,

    onSuccess: (data, variables, context) => {
      if (rotaRefetchType === "active") {
        queryClient.invalidateQueries({
          queryKey: ["rota", variables.departmentId, variables.date]
        });
      } else {
        queryClient.invalidateQueries({
          queryKey: ["rota", variables.departmentId, variables.date],
          refetchType: rotaRefetchType
        });
      }

      queryClient.invalidateQueries({
        queryKey: ["userDuties", variables.departmentId, variables.userId]
      });

      onSuccess?.(data, variables, context);
    },

    onError: (error, variables, context) => {
      catchResponseError(error);
      onError?.(error, variables, context);
    }
  });
};

export const useBulkAssign = (options = {}) => {
  const queryClient = useQueryClient();
  const { onSuccess, onError, ...restOptions } = options;

  return useMutation({
    mutationFn: bulkAssign,
    ...restOptions,

    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({
        queryKey: ["rota", variables.departmentId]
      });

      onSuccess?.(data, variables, context);
    },

    onError: (error, variables, context) => {
      window.Telegram.WebApp.HapticFeedback.notificationOccurred("error");
      onError?.(error, variables, context);
    }
  });
};

export const useBulkUnassign = (options = {}) => {
  const queryClient = useQueryClient();
  const { onSuccess, onError, ...restOptions } = options;

  return useMutation({
    mutationFn: bulkUnassign,
    ...restOptions,

    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({
        queryKey: ["rota", variables.departmentId]
      });

      onSuccess?.(data, variables, context);
    },

    onError: (error, variables, context) => {
      window.Telegram.WebApp.HapticFeedback.notificationOccurred("error");
      onError?.(error, variables, context);
    }
  });
};
