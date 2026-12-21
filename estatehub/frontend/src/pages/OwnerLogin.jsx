// Configures the shared sign-in page to authenticate owner accounts by default.
import Login from "./Login";

function OwnerLogin() {
  return <Login defaultRole="owner" />;
}

export default OwnerLogin;
