import api from "@/lib/api";
import type { ApiResponse } from "@/types/api.types";

export interface ContactInput {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  message: string;
}

export const contactService = {
  async send(input: ContactInput) {
    const { data } = await api.post<ApiResponse<null>>("/contact", input);
    return data;
  },
};
