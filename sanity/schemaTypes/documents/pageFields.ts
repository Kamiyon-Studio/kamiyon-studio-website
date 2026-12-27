import { defineField } from "sanity";
import { editorLink } from "@/lib/cms/editor-link";

export function pageLinkField(name: string, title: string, initialValue: string) {
  return defineField({
    name, title, type: "string", initialValue,
    description: "Use an HTTPS link, a site path, a section anchor or a mailto link.",
    validation: (r) => r.required().custom((value) => Boolean(editorLink(value)) || "Enter a valid link."),
  });
}

export function pageTextField(name: string, title: string, initialValue: string) {
  return defineField({
    name, title, type: "string", initialValue,
    validation: (r) => r.required().custom((value) => Boolean(value?.trim()) || "Enter text."),
  });
}
