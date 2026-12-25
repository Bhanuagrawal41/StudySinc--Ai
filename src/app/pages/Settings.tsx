import { User, Bell, Shield, Database } from "lucide-react";

export function Settings() {
  return (
    <div className="space-y-8 max-w-4xl pb-10">
      <div>
        <h1 className="font-display text-3xl font-semibold text-on-background tracking-tight">
          Settings
        </h1>
        <p className="text-on-surface-variant mt-1 text-sm md:text-base">
          Manage your desk preferences and application settings.
        </p>
      </div>

      <div className="bg-surface rounded-3xl border border-paper-beige shadow-2xs overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-4 min-h-[400px]">
          {/* Settings Navigation */}
          <div className="border-b md:border-b-0 md:border-r border-paper-beige p-4 space-y-1.5 bg-surface-container-low">
            <button
              type="button"
              className="w-full flex items-center px-3.5 py-2.5 text-sm font-label font-semibold bg-soft-peach text-on-surface rounded-full"
            >
              <User className="w-4 h-4 mr-3 text-coral-deep" />
              Profile
            </button>
            <button
              type="button"
              className="w-full flex items-center px-3.5 py-2.5 text-sm font-label font-medium text-on-surface-variant hover:bg-surface-container rounded-full transition-colors"
            >
              <Bell className="w-4 h-4 mr-3" />
              Notifications
            </button>
            <button
              type="button"
              className="w-full flex items-center px-3.5 py-2.5 text-sm font-label font-medium text-on-surface-variant hover:bg-surface-container rounded-full transition-colors"
            >
              <Database className="w-4 h-4 mr-3" />
              Data &amp; AI
            </button>
            <button
              type="button"
              className="w-full flex items-center px-3.5 py-2.5 text-sm font-label font-medium text-on-surface-variant hover:bg-surface-container rounded-full transition-colors"
            >
              <Shield className="w-4 h-4 mr-3" />
              Security
            </button>
          </div>

          {/* Settings Content */}
          <div className="md:col-span-3 p-6 md:p-8 space-y-6">
            <div>
              <h3 className="font-headline text-lg font-semibold text-on-surface border-b border-paper-beige pb-2.5 mb-4">
                Profile Information
              </h3>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="name" className="block text-sm font-label font-semibold text-on-surface">
                    Full Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    defaultValue="Scholar Desk"
                    className="w-full max-w-md px-3.5 py-2 rounded-xl bg-surface-container-low border border-paper-beige text-on-surface focus:ring-2 focus:ring-warm-coral focus:border-warm-coral outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="email" className="block text-sm font-label font-semibold text-on-surface">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    defaultValue="scholar@studysync.ai"
                    className="w-full max-w-md px-3.5 py-2 rounded-xl bg-surface-container-low border border-paper-beige text-on-surface focus:ring-2 focus:ring-warm-coral focus:border-warm-coral outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="major" className="block text-sm font-label font-semibold text-on-surface">
                    Major / Discipline
                  </label>
                  <input
                    type="text"
                    id="major"
                    defaultValue="Computer Science"
                    className="w-full max-w-md px-3.5 py-2 rounded-xl bg-surface-container-low border border-paper-beige text-on-surface focus:ring-2 focus:ring-warm-coral focus:border-warm-coral outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 flex">
              <button
                type="button"
                className="px-5 py-2.5 rounded-full bg-warm-coral text-on-background font-label text-sm font-semibold hover:bg-soft-peach transition-colors"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
