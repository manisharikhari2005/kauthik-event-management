export const REGISTRATION_FIELD_TYPES = [
  "text",
  "long_text",
  "email",
  "phone",
  "number",
  "dropdown",
  "radio",
  "checkbox",
  "date",
] as const;

export type RegistrationFieldType =
  (typeof REGISTRATION_FIELD_TYPES)[number];

export type RegistrationFormField = {
  id: string;
  label: string;
  type: RegistrationFieldType;
  required: boolean;
  options: string[];
};

export type RegistrationAnswer = {
  fieldId: string;
  label: string;
  value: string | number | boolean;
};

export type RegistrationFormConfig = {
  fields: RegistrationFormField[];
};

export const LANDING_SECTION_TYPES = [
  "about",
  "schedule",
  "speakers",
  "sponsors",
  "venue",
  "faqs",
  "contact",
] as const;

export type LandingSectionType = (typeof LANDING_SECTION_TYPES)[number];

export type LandingSection = {
  id: string;
  type: LandingSectionType;
  title: string;
  content: string;
};

export type LandingPageConfig = {
  heading: string;
  description: string;
  highlights: string[];
  theme: {
    primary: string;
    background: string;
    accent: string;
    text: string;
  };
  sections: LandingSection[];
};
