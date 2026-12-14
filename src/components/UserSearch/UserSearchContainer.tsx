import { useFetchUsers } from "@/hooks/userHooks";
import UserSearch, { type UserSearchProps } from "./UserSearch";

interface UserSearchContainerProps extends Omit<UserSearchProps, "status" | "users"> {
  department: string;
}

export default function UserSearchContainer({
  department,
  showAddUserButton,
  onSelectUser,
  onAddUser,
  onClose
}: UserSearchContainerProps) {
  const { status, data } = useFetchUsers({ departmentId: department });
  return (
    <div className="popup">
      <UserSearch
        status={status}
        users={data ?? []}
        showAddUserButton={showAddUserButton}
        onSelectUser={onSelectUser}
        onAddUser={onAddUser}
        onClose={onClose}
      />
    </div>
  );
}
