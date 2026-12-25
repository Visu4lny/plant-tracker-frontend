import { Picture } from "./Picture";
import "./AuthPage.css";

/** The page around a card for visitors who can't see the shelf yet. */
export const AuthPage = ({ children }: { children: React.ReactNode }) => (
  <main className="auth-page">
    <Picture illustration="monstera" />
    <span className="board" />
    <div className="card">{children}</div>
  </main>
)
