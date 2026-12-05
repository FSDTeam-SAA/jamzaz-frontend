"use client";

import { useMutation } from "@tanstack/react-query";

import { contactService, type ContactInput } from "@/services/contact.service";

/** Sends the Contact page form. */
export function useSendContactMessage() {
  return useMutation({ mutationFn: (input: ContactInput) => contactService.send(input), retry: false });
}
