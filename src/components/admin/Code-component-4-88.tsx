import { ProfileView } from "../ProfileView";
import type { User } from "../../App";

type AdminProfileProps = {
  user: User;
  onUpdateUser: (updates: Partial<User>) => void;
};

export function AdminProfile({ user, onUpdateUser }: AdminProfileProps) {
  return <ProfileView user={user} onUpdateUser={onUpdateUser} />;
}