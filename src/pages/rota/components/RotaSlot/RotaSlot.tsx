import { AnimatePresence } from "framer-motion";
import { Plus, User } from "lucide-react";
import UserBox from "@/pages/rota/components/UserBox/UserBox";
import type { User as UserType } from "@/types/user";

export interface RotaSlotProps {
  /** Department id, used to add users to rota and determine the background of an empty slot */
  department: string;
  /** Label for the time slot */
  label: string;
  /** Zero-based index of the time slot within the day */
  timeSlot: number;
  /** Array of user objects for the time slot */
  users: UserType[];
  /** Array of user objects for the time slot in another department.
   * Allows to display limited information about duties from another department.
   */
  secondaryUsers?: UserType[] | null;
  /** Based on date and user's permissions. Determines if an add button will be shown */
  canAddSelf?: boolean;
  /** Based on user's permissions. Determines if an add others button will be shown */
  canAddOthers?: boolean;
  /** Based on user's permissions. Determines if a remove button will be shown in the `UserBox` */
  canRemove?: boolean;
  /** Function to be called when pressing the cross icon. Passed to the `UserBox` */
  onRemove: (userId: number, timeSlot: number) => void;
  /** Function to be called when pressing the plus icon */
  onAddSelf: (timeSlot: number) => void;
  /** Function to be called when pressing the user icon */
  onOpenUserSearch: (timeSlot: number) => void;
}

/** Component representing a single time slot in the rota */
export default function RotaSlot({
  department,
  label,
  timeSlot,
  users,
  secondaryUsers = null,
  canAddSelf = false,
  canAddOthers = false,
  canRemove = false,
  onRemove,
  onAddSelf,
  onOpenUserSearch
}: RotaSlotProps) {
  const containerClass =
    users.length === 0 ? `hour-container empty ${department}` : "hour-container";

  return (
    <div className={containerClass}>
      <div className="flex flex-col">
        <span className="shrink-0 text-[0.6rem] font-semibold mr-1 text-[#393939] dark:text-muted-foreground">
          {label}
        </span>

        {secondaryUsers && secondaryUsers.length > 0 && (
          <div className="flex gap-1">
            {secondaryUsers.map(user => (
              <div key={user.id} className={`user-box color-${user.color}`} />
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-nowrap overflow-x-auto gap-1">
        <AnimatePresence>
          {users.map(user => (
            <UserBox
              key={user.id}
              userObj={user}
              canRemove={canRemove}
              onRemove={() => onRemove(user.id, timeSlot)}
            />
          ))}
        </AnimatePresence>
      </div>

      <div className="ml-auto shrink-0">
        {canAddOthers && onOpenUserSearch && (
          <button
            type="button"
            className="p-1"
            onClick={() => onOpenUserSearch(timeSlot)}
            aria-label="Assign user"
          >
            <User size={15} className="icon-text" />
          </button>
        )}

        {canAddSelf && (
          <button
            type="button"
            className="p-1"
            onClick={() => onAddSelf(timeSlot)}
            aria-label="Add yourself"
          >
            <Plus size={15} className="icon-text" />
          </button>
        )}
      </div>
    </div>
  );
}
