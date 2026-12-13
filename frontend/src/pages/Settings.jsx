
import { Settings as SettingsIcon, User, Shield, Database } from "lucide-react";

function Settings() {
  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <p>Manage your Smart Monitoring application settings.</p>
        </div>
      </div>

      <div className="settings-grid">
        <div className="settings-card">
          <User size={25} />
          <h3>User Profile</h3>
          <p>Manage your account information.</p>
          <span>Admin</span>
        </div>

        <div className="settings-card">
          <Shield size={25} />
          <h3>Security</h3>
          <p>Authentication and access control.</p>
          <span>JWT Authentication</span>
        </div>

        <div className="settings-card">
          <Database size={25} />
          <h3>Database</h3>
          <p>Application database connection.</p>
          <span>MongoDB Atlas</span>
        </div>

        <div className="settings-card">
          <SettingsIcon size={25} />
          <h3>Application</h3>
          <p>Smart Monitoring System configuration.</p>
          <span>Version 1.0.0</span>
        </div>
      </div>
    </div>
  );
}

export default Settings;
