import { NotificationCategory } from '@/app/components/settings/notifications/NotificationCategory';
import { NotificationToggle } from '@/app/components/settings/notifications/NotificationToggle';

const accountNotifications = [
  { title: 'New device login', description: 'When a login occurs on a device we don\'t recognize.' },
  { title: 'Password changed', description: 'When your password has been successfully changed.' },
  { title: 'Email changed', description: 'When your email address has been updated.' },
  { title: 'Security alerts', description: 'Critical alerts about your account security.' },
];

const creativeNotifications = [
  { title: 'Image analysis completed', description: 'When your image has been processed.' },
  { title: 'Preset imported', description: 'When a new preset has been added to your library.' },
  { title: 'Export finished', description: 'When a file export is successfully completed.' },
];

const activityNotifications = [
  { title: 'Comments on your work', description: 'When someone comments on your shared content.' },
  { title: 'Likes on your work', description: 'When someone likes your shared content.' },
  { title: 'New followers', description: 'When a new user follows your profile.' },
];

const systemNotifications = [
    { title: 'New features', description: 'Learn about new features and improvements.' },
    { title: 'Scheduled maintenance', description: 'Be notified about upcoming maintenance windows.' },
];

const marketingNotifications = [
    { title: 'Product announcements', description: 'Stay up to date with our latest features and products.', initiallyEnabled: false },
    { title: 'Featured creators', description: 'Get inspired by our weekly creator spotlights.', initiallyEnabled: false },
    { title: 'Newsletters', description: 'Receive our monthly newsletter with tips and tricks.', initiallyEnabled: false },
];

export default function NotificationSettingsPage() {
  return (
    <div className="space-y-8 pb-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
          Notifications
        </h1>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Control how you receive notifications from us.
        </p>
      </div>

      <NotificationCategory
        title="Account Notifications"
        description="Receive alerts about important activity on your account."
      >
        {accountNotifications.map(notification => (
          <NotificationToggle 
            key={notification.title}
            title={notification.title}
            description={notification.description}
          />
        ))}
      </NotificationCategory>

      <NotificationCategory
        title="Creative & Editing"
        description="Notifications about your creative workflow, like exports and imports."
      >
        {creativeNotifications.map(notification => (
          <NotificationToggle 
            key={notification.title}
            title={notification.title}
            description={notification.description}
          />
        ))}
      </NotificationCategory>

       <NotificationCategory
        title="Activity"
        description="Notifications about engagement with your content."
      >
        {activityNotifications.map(notification => (
          <NotificationToggle 
            key={notification.title}
            title={notification.title}
            description={notification.description}
          />
        ))}
      </NotificationCategory>

        <NotificationCategory
        title="System"
        description="Updates about the platform, including new features and maintenance."
      >
        {systemNotifications.map(notification => (
          <NotificationToggle 
            key={notification.title}
            title={notification.title}
            description={notification.description}
          />
        ))}
      </NotificationCategory>

      <NotificationCategory
        title="Marketing & Community"
        description="Opt-in to receive updates about our products and community."
      >
        {marketingNotifications.map(notification => (
          <NotificationToggle 
            key={notification.title}
            title={notification.title}
            description={notification.description}
            initiallyEnabled={notification.initiallyEnabled}
          />
        ))}
      </NotificationCategory>

    </div>
  );
}
