"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  FormInput,
  FormSelect,
  FormTextarea,
  FormCheckbox,
} from "@/components/form";
import { toast } from "sonner";

// Define your form schema using Zod
const exampleFormSchema = z.object({
  // Text inputs
  username: z.string().min(2, "Username must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  
  // Select
  role: z.string({
    required_error: "Please select a role",
  }),
  
  // Textarea
  bio: z.string().max(500, "Bio must be less than 500 characters").optional(),
  
  // Checkbox
  acceptTerms: z.boolean().refine(val => val === true, {
    message: "You must accept the terms and conditions",
  }),
  
  // Optional fields
  phone: z.string().optional(),
  website: z.string().url("Invalid URL").optional().or(z.literal("")),
});

// Infer the form values type from the schema
type ExampleFormValues = z.infer<typeof exampleFormSchema>;

export function ExampleForm() {
  // Initialize the form with react-hook-form and zod
  const form = useForm<ExampleFormValues>({
    resolver: zodResolver(exampleFormSchema),
    defaultValues: {
      username: "",
      email: "",
      role: "",
      bio: "",
      acceptTerms: false,
      phone: "",
      website: "",
    },
  });

  // Handle form submission
  const onSubmit = async (data: ExampleFormValues) => {
    try {
      // Your API call here
      console.log("Form data:", data);
      
      // Show success message
      toast.success("Form submitted successfully!");
      
      // Reset form after successful submission
      form.reset();
    } catch (error) {
      toast.error("Something went wrong. Please try again.");
    }
  };

  // Role options for select
  const roleOptions = [
    { label: "Admin", value: "admin" },
    { label: "Faculty", value: "faculty" },
    { label: "Student", value: "student" },
    { label: "Staff", value: "staff" },
  ];

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Using the reusable FormInput component */}
        <FormInput
          control={form.control}
          name="username"
          label="Username"
          placeholder="johndoe"
          description="This is your public display name."
        />

        <FormInput
          control={form.control}
          name="email"
          label="Email"
          type="email"
          placeholder="john@example.com"
        />

        {/* Using the reusable FormSelect component */}
        <FormSelect
          control={form.control}
          name="role"
          label="Role"
          placeholder="Select a role"
          options={roleOptions}
        />

        {/* Using the reusable FormTextarea component */}
        <FormTextarea
          control={form.control}
          name="bio"
          label="Bio"
          placeholder="Tell us about yourself..."
          description="Brief description for your profile."
          rows={4}
        />

        {/* Optional fields */}
        <div className="grid grid-cols-2 gap-4">
          <FormInput
            control={form.control}
            name="phone"
            label="Phone (optional)"
            type="tel"
            placeholder="+1 (555) 000-0000"
          />

          <FormInput
            control={form.control}
            name="website"
            label="Website (optional)"
            type="url"
            placeholder="https://example.com"
          />
        </div>

        {/* Using the reusable FormCheckbox component */}
        <FormCheckbox
          control={form.control}
          name="acceptTerms"
          label="I accept the terms and conditions"
          description="By checking this, you agree to our Terms of Service and Privacy Policy."
        />

        {/* Custom field example with manual implementation */}
        <FormField
          control={form.control}
          name="customField"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Custom Field</FormLabel>
              <FormControl>
                {/* Your custom input component here */}
                <div className="flex items-center space-x-2">
                  {/* Custom implementation */}
                </div>
              </FormControl>
              <FormDescription>
                Example of a custom field implementation
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Form actions */}
        <div className="flex gap-2">
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Submitting..." : "Submit"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => form.reset()}
          >
            Reset
          </Button>
        </div>

        {/* Debug info (remove in production) */}
        {process.env.NODE_ENV === "development" && (
          <div className="p-4 rounded-lg bg-muted">
            <p className="text-sm font-medium">Form State:</p>
            <pre className="text-xs mt-2">
              {JSON.stringify(form.formState.errors, null, 2)}
            </pre>
          </div>
        )}
      </form>
    </Form>
  );
}

/* 
Usage in your page:

import { ExampleForm } from "@/components/examples/form-example";

export default function ExamplePage() {
  return (
    <div className="container mx-auto py-10">
      <h1 className="text-2xl font-bold mb-6">Form Example</h1>
      <ExampleForm />
    </div>
  );
}
*/