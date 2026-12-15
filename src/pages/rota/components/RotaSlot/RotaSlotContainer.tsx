import { lazy, Suspense, useEffect, useState } from "react";
// API
import { usePutRota } from "@/hooks/rotaHooks";
import RotaSlot, { type RotaSlotProps } from "./RotaSlot";

// Lazy Loading
const UserSearchContainer = lazy(
  () => import("@/components/UserSearch/UserSearchContainer")
);

interface SearchInfo {
  timeSlot: number;
}

interface RotaSlotContainerProps extends Omit<RotaSlotProps, "onOpenUserSearch"> {
  /** The date string (yyyy-MM-dd) for the currently displayed rota day */
  date: string;
}

export default function RotaSlotContainer({ date, ...props }: RotaSlotContainerProps) {
  const [searchInfo, setSearchInfo] = useState<SearchInfo | null>(null);
  const putRota = usePutRota();

  useEffect(() => {
    if (searchInfo) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
  }, [searchInfo]);

  return (
    <>
      <RotaSlot
        {...props}
        onOpenUserSearch={(timeSlot: number) => setSearchInfo({ timeSlot })}
      />

      {searchInfo && (
        <Suspense fallback={null}>
          <UserSearchContainer
            department={props.department}
            showAddUserButton={false}
            onSelectUser={userObj =>
              putRota.mutate(
                {
                  departmentId: props.department,
                  date,
                  timeSlot: searchInfo.timeSlot,
                  userId: userObj.id
                },
                {
                  onSuccess: () => {
                    window.Telegram.WebApp.HapticFeedback.impactOccurred("light");
                    setSearchInfo(null);
                  }
                }
              )
            }
            onClose={() => setSearchInfo(null)}
          />
        </Suspense>
      )}
    </>
  );
}
