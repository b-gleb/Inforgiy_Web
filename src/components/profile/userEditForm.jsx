import { Trash2 } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field.jsx";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { useDeleteUser, usePatchUser, usePostUser } from "@/hooks/userHooks.js";
import { userColors } from "@/utils/userColors.js";

export default function UserEditForm({ branch, User }) {
  const navigate = useNavigate();
  const [editingUser, setEditingUser] = useState(User);

  const isEditing = editingUser.id !== null;
  const departmentId = branch;

  const { mutate: postUser } = usePostUser({ departmentId });
  const { mutate: patchUser } = usePatchUser({ departmentId, userId: editingUser.id });
  const { mutate: deleteUser } = useDeleteUser({ departmentId, userId: editingUser.id });

  const goToUserManagement = () =>
    navigate("/Inforgiy_Web/", { state: { showUserManagement: true } });

  const handleChange = e => {
    const { name, value } = e.target;

    if (name === "color") {
      window.Telegram.WebApp.HapticFeedback.selectionChanged();
    }

    setEditingUser(prevUser => ({
      ...prevUser,
      [name]: value
    }));
  };

  const handleSubmit = e => {
    e.preventDefault();

    if (isEditing) {
      // PATCH: only nick and/or color, and only what actually changed
      const body = {};
      if (editingUser.nick !== User.nick) body.nick = editingUser.nick;
      if (String(editingUser.color) !== String(User.color))
        body.color = editingUser.color;

      // Nothing changed, so skip the request
      if (Object.keys(body).length === 0) {
        goToUserManagement();
        return;
      }

      patchUser(body, { onSuccess: goToUserManagement });
    } else {
      // POST: username, nick and color are all required
      const { username, nick, color } = editingUser;
      postUser({ username, nick, color }, { onSuccess: goToUserManagement });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field>
        <FieldLabel htmlFor="username">Telegram</FieldLabel>
        <Input
          id="username"
          name="username"
          value={editingUser.username}
          onChange={handleChange}
          required
          readOnly={isEditing}
          autoComplete="off"
        />
      </Field>

      <Field>
        <FieldLabel htmlFor="nick">Ник</FieldLabel>
        <Input
          id="nick"
          name="nick"
          value={editingUser.nick}
          onChange={handleChange}
          required
          autoComplete="off"
        />
      </Field>

      <Field>
        <FieldLabel htmlFor="color">Цвет</FieldLabel>
        <Select
          id="color"
          name="color"
          value={String(editingUser.color)}
          onValueChange={val => handleChange({ target: { name: "color", value: val } })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>

          <SelectContent>
            {Object.entries(userColors).map(([color_value, color_display]) => (
              <SelectItem key={color_value} value={String(color_value)}>
                {color_display}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      <div className="flex space-x-2">
        {isEditing && (
          <Button
            type="button"
            variant="outline"
            size="icon-lg"
            className="flex-none"
            onClick={() => deleteUser(undefined, { onSuccess: goToUserManagement })}
          >
            <Trash2 color="red" className="size-6" />
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="flex-1"
          onClick={() => {
            window.Telegram.WebApp.HapticFeedback.impactOccurred("light");
            goToUserManagement();
          }}
        >
          Отменить
        </Button>

        <Button type="submit" size="lg" className="flex-1 font-semibold">
          Сохранить
        </Button>
      </div>
    </form>
  );
}
