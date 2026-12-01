import settings from "../../../content/applications/settings.json";

export interface ApplicationSettings {
  enabled: boolean;
  provider: "apps-script";
  recruitmentCycle: string;
  closedMessage: string;
}

export const applicationSettings = settings as ApplicationSettings;
export const applicationEndpoint = process.env.NEXT_PUBLIC_APPLICATION_ENDPOINT ?? "";
