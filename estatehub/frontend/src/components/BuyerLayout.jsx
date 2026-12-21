// Wraps public and buyer pages with the buyer-facing navigation shell.
import { Outlet } from "react-router-dom";
import BuyerNavbar from "./BuyerNavbar";

function BuyerLayout() {
  return (
    <div className="min-h-screen bg-[#f1f4f8] flex flex-col">
      <BuyerNavbar />
      <div className="flex-1 w-full">
        <Outlet />
      </div>
    </div>
  );
}

export default BuyerLayout;
