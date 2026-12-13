
import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  Cpu,
  Activity,
  Bell,
  ClipboardCheck,
  Settings,
} from "lucide-react";

function Sidebar() {
  // Get Logged-in User
  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }

  const userRole = user?.role || "Viewer";

  // All Menu Items
  const menuItems = [
    {
      name: "Dashboard",
      path: "/",
      icon: LayoutDashboard,
      roles: ["Admin", "Inspector", "Viewer"],
    },
    {
      name: "Machines",
      path: "/machines",
      icon: Cpu,
      roles: ["Admin", "Inspector", "Viewer"],
    },
    {
      name: "Sensors",
      path: "/sensors",
      icon: Activity,
      roles: ["Admin", "Viewer"],
    },
    {
      name: "Alerts",
      path: "/alerts",
      icon: Bell,
      roles: ["Admin", "Viewer"],
    },
    {
      name: "Inspections",
      path: "/inspections",
      icon: ClipboardCheck,
      roles: ["Admin", "Inspector"],
    },
    {
      name: "Settings",
      path: "/settings",
      icon: Settings,
      roles: ["Admin"],
    },
  ];

  // Filter Menu Based on Role
  const filteredMenuItems = menuItems.filter((item) =>
    item.roles.includes(userRole)
  );

  return (
    <aside className="sidebar">
      <div className="sidebar-title">
        <h2>SmartMonitor</h2>
      </div>

      <div className="sidebar-menu">
        {filteredMenuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                isActive ? "sidebar-link active" : "sidebar-link"
              }
            >
              <Icon size={20} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </div>

      <div className="sidebar-footer">
        <p>Smart Monitoring System</p>
        <small>Role: {userRole}</small>
        <small>Version 1.0.0</small>
      </div>
    </aside>
  );
}

export default Sidebar;
