import settings from "../../../content/applications/settings.json";

export interface ApplicationSettings {
  enabled: boolean;
  provider: "none" | "google-forms" | "external";
  formUrl: string;
  closedMessage: string;
}

export const applicationSettings = settings as ApplicationSettings;
