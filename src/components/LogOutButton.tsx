import { useNavigate } from "react-router-dom";
import { inviteCode } from "../inviteCode";
import { turnOffPush } from "../push";

export const LogOutButton = () => {
  const navigate = useNavigate();

  const logOut = async () => {
    await turnOffPush().catch(console.warn);
    localStorage.removeItem('authToken');
    inviteCode.clear();
    navigate('/login');
  }

  return <button className="log-out" onClick={logOut}>Log out</button>;
}
