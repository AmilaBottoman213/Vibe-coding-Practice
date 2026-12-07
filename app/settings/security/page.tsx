import { SecurityDashboard } from '@/app/components/settings/security/SecurityDashboard';
import { PasswordManagement } from '@/app/components/settings/security/PasswordManagement';
import { TwoFactorAuth } from '@/app/components/settings/security/TwoFactorAuth';
import { LoginActivity } from '@/app/components/settings/security/LoginActivity';
import { ActiveDevices } from '@/app/components/settings/security/ActiveDevices';
import { EmailVerification } from '@/app/components/settings/security/EmailVerification';
import { RecoveryOptions } from '@/app/components/settings/security/RecoveryOptions';
import { SecurityNotifications } from '@/app/components/settings/security/SecurityNotifications';
import { SessionControls } from '@/app/components/settings/security/SessionControls';
import { ConnectedApps } from '@/app/components/settings/security/ConnectedApps';
import { SecurityLog } from '@/app/components/settings/security/SecurityLog';

export default function SecuritySettingsPage() {
  return (
    <div className="space-y-8 pb-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
          Security
        </h1>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Manage your account’s security settings and monitor recent activity.
        </p>
      </div>
      
      <SecurityDashboard />

      <PasswordManagement />

      <TwoFactorAuth />

      <LoginActivity />

      <ActiveDevices />

      <EmailVerification />

      <RecoveryOptions />

      <SecurityNotifications />

      <SessionControls />

      <ConnectedApps />

      <SecurityLog />

    </div>
  );
}
