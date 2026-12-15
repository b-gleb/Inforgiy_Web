import { useUserDuties } from "@/hooks/rotaHooks";
import UserDuties from "./UserDuties";

export interface UserDutiesContainerProps {
  departmentId: string;
  userId: number;
  prevDays: number;
  nextDays: number;
}

export default function UserDutiesContainer({
  departmentId,
  userId,
  prevDays,
  nextDays
}: UserDutiesContainerProps) {
  const { status, data } = useUserDuties({ departmentId, userId, prevDays, nextDays });
  return <UserDuties status={status} data={data} />;
}
