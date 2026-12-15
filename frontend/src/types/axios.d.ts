import "axios";

declare module "axios" {
  export interface AxiosRequestConfig {
    skipErrorToast?: boolean;
  }

  export interface InternalAxiosRequestConfig {
    skipErrorToast?: boolean;
  }

  export interface AxiosError {
    globalMessage?: string;
  }
}
