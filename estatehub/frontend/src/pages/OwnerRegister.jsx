// Configures the shared registration page to create owner accounts by default.
import Register from "./Register";

function OwnerRegister() {
  return <Register defaultRole="owner" />;
}

export default OwnerRegister;
