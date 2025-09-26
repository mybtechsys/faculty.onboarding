import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import api from "@/lib/api";

interface PublicSettingsState {
  // Logo URL and institution
  leftLogoUrl: string;
  institutionName: string;
  institutionAddress: string;
  institutionEmail: string;
  institutionPhone: string;
  institutionWebsite: string;

  // Loading states
  isLoading: boolean;
  isLoaded: boolean;

  // Actions
  loadSettings: () => Promise<void>;
}

const DEFAULT_SETTINGS = {
  leftLogoUrl: "/brand/print-logo.png",
  institutionName: "Dalubhasaang Politekniko ng Lungsod ng Baliwag",
  institutionAddress: "2nd Floor BMG Building Barrera Street, Poblacion, Baliwag, Bulacan",
  institutionEmail: "baliwagpolytechnic@btech.edu.ph",
  institutionPhone: "044 802 6795",
  institutionWebsite: "www.btech.edu.ph",
};

export const usePublicSettingsStore = create<PublicSettingsState>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial state with defaults
        ...DEFAULT_SETTINGS,
        isLoading: false,
        isLoaded: false,

        // Load settings from backend (only public branding settings)
        loadSettings: async () => {
          const state = get();
          if (state.isLoaded || state.isLoading) return;

          set({ isLoading: true });
          try {
            // Fetch branding settings from backend (these are public)
            const response = await api.get("/system-settings/branding");
            const settings = response.data?.data || {};

            set({
              leftLogoUrl: settings["portal.logo.left"] || DEFAULT_SETTINGS.leftLogoUrl,
              institutionName: settings["portal.institution.name"] || DEFAULT_SETTINGS.institutionName,
              institutionAddress: settings["portal.institution.address"] || DEFAULT_SETTINGS.institutionAddress,
              institutionEmail: settings["portal.institution.email"] || DEFAULT_SETTINGS.institutionEmail,
              institutionPhone: settings["portal.institution.phone"] || DEFAULT_SETTINGS.institutionPhone,
              institutionWebsite: settings["portal.institution.website"] || DEFAULT_SETTINGS.institutionWebsite,
              isLoaded: true,
            });
          } catch (error) {
            console.error("Failed to load public settings:", error);
            // Keep defaults on error
            set({ isLoaded: true });
          } finally {
            set({ isLoading: false });
          }
        },
      }),
      {
        name: "public-portal-settings",
        partialize: (state) => ({
          leftLogoUrl: state.leftLogoUrl,
          institutionName: state.institutionName,
          institutionAddress: state.institutionAddress,
          institutionEmail: state.institutionEmail,
          institutionPhone: state.institutionPhone,
          institutionWebsite: state.institutionWebsite,
        }),
      }
    ),
    { name: "public-settings-store" }
  )
);