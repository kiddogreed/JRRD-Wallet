import { ProfileView } from "../ProfileView";
import type { User } from "../../App";

type TellerProfileProps = {
  user: User;
  onUpdateUser: (updates: Partial<User>) => void;
};

export function TellerProfile({ user, onUpdateUser }: TellerProfileProps) {
  return <ProfileView user={user} onUpdateUser={onUpdateUser} />;
}