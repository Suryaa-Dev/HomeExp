import { NavLink } from "react-router-dom";

function BottomNav() {
  const baseStyle =
    "flex flex-col items-center justify-center text-sm flex-1 py-2";

  const activeStyle = "text-black font-semibold";
  const inactiveStyle = "text-gray-400";

  return (
    <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto border-t border-gray-200 bg-white flex">

      <NavLink
        to="/"
        className={({ isActive }) =>
          `${baseStyle} ${isActive ? activeStyle : inactiveStyle}`
        }
      >
        🏠
        <span>Home</span>
      </NavLink>

      <NavLink to="/dashboard"
        className={({ isActive }) =>
          `${baseStyle} ${isActive ? activeStyle : inactiveStyle}`
        }>📊<span>Dashboard</span></NavLink>

      <NavLink
        to="/add"
        className={({ isActive }) =>
          `${baseStyle} ${isActive ? activeStyle : inactiveStyle}`
        }
      >
        ➕
        <span>Add</span>
      </NavLink>

      <NavLink
        to="/expenses"
        className={({ isActive }) =>
          `${baseStyle} ${isActive ? activeStyle : inactiveStyle}`
        }
      >
        📋
        <span>Expenses</span>
      </NavLink>


    </div>
  );
}

export default BottomNav;