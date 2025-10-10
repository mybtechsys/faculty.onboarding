import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import api from "@/lib/api";

interface SettingsState {
  // Logo URL and institution
  leftLogoUrl: string;
  institutionName: string;
  institutionAddress: string;
  institutionEmail: string;
  institutionPhone: string;
  institutionWebsite: string;

  // VP signature settings
  vpName: string;
  vpTitle: string;

  // System settings
  maintenanceMode: boolean;

  // Loading states
  isLoading: boolean;
  isLoaded: boolean;

  // Actions
  setLeftLogoUrl: (url: string) => void;
  setInstitutionName: (name: string) => void;
  setInstitutionAddress: (address: string) => void;
  setInstitutionEmail: (email: string) => void;
  setInstitutionPhone: (phone: string) => void;
  setInstitutionWebsite: (website: string) => void;
  setVpName: (name: string) => void;
  setVpTitle: (title: string) => void;
  setMaintenanceMode: (enabled: boolean) => void;
  loadSettings: () => Promise<void>;
  saveSettings: () => Promise<void>;
  resetToDefaults: () => void;
}

const DEFAULT_SETTINGS = {
  leftLogoUrl: "/brand/print-logo.png",
  institutionName: "Dalubhasaang Politekniko ng Lungsod ng Baliwag",
  institutionAddress: "2nd Floor BMG Building Barrera Street, Poblacion, Baliwag, Bulacan",
  institutionEmail: "baliwagpolytechnic@btech.edu.ph",
  institutionPhone: "044 802 6795",
  institutionWebsite: "www.btech.edu.ph",
  vpName: "DR. AIDA S. RAMOS",
  vpTitle: "VP for Academic Affairs and Research",
  maintenanceMode: false,
};

export const useSettingsStore = create<SettingsState>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial state with defaults
        ...DEFAULT_SETTINGS,
        isLoading: false,
        isLoaded: false,

        // Setters
        setLeftLogoUrl: (url) => set({ leftLogoUrl: url }),
        setInstitutionName: (name) => set({ institutionName: name }),
        setInstitutionAddress: (address) => set({ institutionAddress: address }),
        setInstitutionEmail: (email) => set({ institutionEmail: email }),
        setInstitutionPhone: (phone) => set({ institutionPhone: phone }),
        setInstitutionWebsite: (website) => set({ institutionWebsite: website }),
        setVpName: (name) => set({ vpName: name }),
        setVpTitle: (title) => set({ vpTitle: title }),
        setMaintenanceMode: (enabled) => set({ maintenanceMode: enabled }),

        // Load settings from backend
        loadSettings: async () => {
          const state = get();
          if (state.isLoaded || state.isLoading) return;

          set({ isLoading: true });
          try {
            // Fetch branding settings from backend
            const response = await api.get("/system-settings/branding");
            const settings = response.data?.data || {};

            // Skip maintenance mode for non-admin users to avoid 403 errors
            const maintenanceEnabled = false;

            set({
              leftLogoUrl: settings["portal.logo.left"] || DEFAULT_SETTINGS.leftLogoUrl,
              institutionName: settings["portal.institution.name"] || DEFAULT_SETTINGS.institutionName,
              institutionAddress: settings["portal.institution.address"] || DEFAULT_SETTINGS.institutionAddress,
              institutionEmail: settings["portal.institution.email"] || DEFAULT_SETTINGS.institutionEmail,
              institutionPhone: settings["portal.institution.phone"] || DEFAULT_SETTINGS.institutionPhone,
              institutionWebsite: settings["portal.institution.website"] || DEFAULT_SETTINGS.institutionWebsite,
              vpName: settings["portal.vp.name"] || DEFAULT_SETTINGS.vpName,
              vpTitle: settings["portal.vp.title"] || DEFAULT_SETTINGS.vpTitle,
              maintenanceMode: maintenanceEnabled,
              isLoaded: true,
            });
          } catch (error) {
            console.error("Failed to load settings:", error);
            // Keep defaults on error
          } finally {
            set({ isLoading: false });
          }
        },

        // Save settings to backend
        saveSettings: async () => {
          const state = get();
          set({ isLoading: true });

          try {
            // Save each setting
            const updates = [
              {
                key: "portal.logo.left",
                value: state.leftLogoUrl,
              },
              {
                key: "portal.institution.name",
                value: state.institutionName,
              },
              {
                key: "portal.institution.address",
                value: state.institutionAddress,
              },
              {
                key: "portal.institution.email",
                value: state.institutionEmail,
              },
              {
                key: "portal.institution.phone",
                value: state.institutionPhone,
              },
              {
                key: "portal.institution.website",
                value: state.institutionWebsite,
              },
              {
                key: "portal.vp.name",
                value: state.vpName,
              },
              {
                key: "portal.vp.title",
                value: state.vpTitle,
              },
            ];

            // Update settings via API
            await Promise.all(
              updates.map((setting) =>
                api.put(`/system-settings/key/${setting.key}`, {
                  settingValue: setting.value,
                })
              )
            );

            set({ isLoaded: true });
            return { success: true };
          } catch (error) {
            console.error("Failed to save settings:", error);
            throw error;
          } finally {
            set({ isLoading: false });
          }
        },

        // Reset to defaults
        resetToDefaults: () => {
          set({
            ...DEFAULT_SETTINGS,
            isLoaded: true,
          });
        },
      }),
      {
        name: "portal-settings",
        partialize: (state) => ({
          leftLogoUrl: state.leftLogoUrl,
          institutionName: state.institutionName,
          institutionAddress: state.institutionAddress,
          institutionEmail: state.institutionEmail,
          institutionPhone: state.institutionPhone,
          institutionWebsite: state.institutionWebsite,
          vpName: state.vpName,
          vpTitle: state.vpTitle,
        }),
      }
    ),
    { name: "settings-store" }
  )
);