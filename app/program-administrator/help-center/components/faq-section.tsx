"use client";

import { useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, HelpCircle, User, Calendar, Download, Settings, AlertTriangle, Key, Mail, Phone } from "lucide-react";

const faqData = [
  {
    category: "Getting Started",
    icon: HelpCircle,
    color: "text-blue-600",
    questions: [
      {
        q: "I forgot my password. How do I reset it?",
        a: "Click 'Forgot Password' on the login page. Enter your email address and you'll receive a password reset link. The link expires in 24 hours. If you don't receive it, check your spam folder or contact support."
      },
      {
        q: "Why can't I log in even with the correct password?",
        a: "Several reasons: 1) Your account may be inactive - contact admin. 2) You may be using the wrong email format. 3) Your temporary password may have expired. 4) Caps Lock might be on. 5) Clear your browser cache and try again."
      },
      {
        q: "What browsers work best with this system?",
        a: "Chrome (recommended), Firefox, Safari, and Edge all work well. Make sure your browser is updated to the latest version. Internet Explorer is not supported."
      },
      {
        q: "Can I access the system from home?",
        a: "Yes, the system is cloud-based and accessible from anywhere with internet. Just use the same URL and login credentials. For security, always log out when using shared computers."
      }
    ]
  },
  {
    category: "Faculty Management",
    icon: User,
    color: "text-green-600",
    questions: [
      {
        q: "How do I add multiple faculty members at once?",
        a: "Go to Faculty page → Click 'Import' button → Download the Excel template → Fill in faculty details → Save the file → Upload it back. The system will validate and import all records. Maximum 500 records per import."
      },
      {
        q: "How do I change a faculty member's department?",
        a: "Find the faculty member → Click Edit (pencil icon) → Change the Department dropdown → Save. Note: This won't affect past schedule assignments, only future ones."
      },
      {
        q: "What does 'Pending' status mean for faculty?",
        a: "Pending means the faculty member has been added to the system but hasn't completed their profile or initial login. They'll receive an email to complete setup. After 7 days, you can resend the invitation."
      },
      {
        q: "Can I delete a faculty member?",
        a: "You can only delete faculty with 'Pending' status. For active faculty, use 'Deactivate' instead to preserve historical records. Deactivated faculty can be reactivated later if needed."
      },
      {
        q: "How do I see which schedules a faculty member is assigned to?",
        a: "Click on the faculty member's name to open their profile → Scroll to 'Schedule Assignments' section. You'll see current, upcoming, and completed schedules."
      }
    ]
  },
  {
    category: "Schedule Management",
    icon: Calendar,
    color: "text-purple-600",
    questions: [
      {
        q: "Can I edit a schedule after it's activated?",
        a: "Limited edits are allowed: You can change time, location, and description. You cannot change dates once faculty are notified. To make major changes, duplicate the schedule and create a new one."
      },
      {
        q: "How do faculty get notified about schedules?",
        a: "Automatic emails are sent when: 1) Schedule is activated with assignments. 2) 24 hours before schedule starts. 3) Any changes to time/location. Faculty also see schedules in their dashboard."
      },
      {
        q: "What's the difference between 'Workshop' and 'Training' types?",
        a: "Training: Multi-day structured program with assessments. Workshop: Single-day hands-on session. Orientation: Initial onboarding program. Seminar: Presentation/lecture format. The type affects reporting and certificates."
      },
      {
        q: "Can I schedule recurring sessions?",
        a: "Not directly, but you can: 1) Create one schedule. 2) Use the 'Duplicate' feature. 3) Adjust dates for each copy. 4) This maintains all settings and faculty assignments."
      },
      {
        q: "How do I mark attendance?",
        a: "Go to Schedules → Click on schedule → 'Attendance' tab → Check boxes for present faculty → Save. You can also bulk mark all as present or use the mobile check-in feature during the session."
      },
      {
        q: "What happens when I complete a schedule?",
        a: "The schedule moves to 'Completed' status. Attendance is locked. Completion certificates become available. Faculty receive completion emails. The schedule appears in their training history."
      }
    ]
  },
  {
    category: "Data & Reports",
    icon: Download,
    color: "text-orange-600",
    questions: [
      {
        q: "Why is some data missing from my export?",
        a: "Check: 1) Your filters - remove them and try again. 2) Date range - expand it. 3) Your permissions - you may not have access to all data. 4) The data might not exist yet (e.g., future schedules)."
      },
      {
        q: "Can I schedule automatic reports?",
        a: "Yes, go to Reports → Scheduled Reports → Create New → Choose frequency (daily/weekly/monthly) → Select report type → Add email recipients. Reports are sent at 8 AM on scheduled days."
      },
      {
        q: "How do I export data with custom columns?",
        a: "On any data page → Click Export → Choose 'Custom Export' → Check/uncheck columns you want → Apply filters if needed → Export. Save this as a template for future use."
      },
      {
        q: "What's the maximum export size?",
        a: "Excel: 50,000 rows per sheet. CSV: 100,000 rows. PDF reports: 500 pages. For larger exports, use date ranges to split the data or contact support for a database extract."
      },
      {
        q: "Can I get charts and graphs in exports?",
        a: "Excel exports include a 'Charts' sheet with pre-built visualizations. For PDF reports, charts are embedded. For custom charts, export to Excel and create them manually."
      }
    ]
  },
  {
    category: "Troubleshooting",
    icon: AlertTriangle,
    color: "text-red-600",
    questions: [
      {
        q: "The system is running slowly. What can I do?",
        a: "Try: 1) Clear browser cache (Ctrl+Shift+Delete). 2) Close other browser tabs. 3) Check your internet speed. 4) Try a different browser. 5) Reduce page size (show 10 instead of 50 items). If issue persists, contact IT support."
      },
      {
        q: "I'm getting 'Session Expired' errors frequently.",
        a: "For security, sessions expire after 30 minutes of inactivity. To avoid this: 1) Save work frequently. 2) Don't use multiple tabs with the same account. 3) Check 'Remember Me' when logging in for longer sessions."
      },
      {
        q: "Email notifications aren't being received.",
        a: "Check: 1) Spam/junk folder. 2) Email address is correct in profile. 3) Notification preferences are enabled. 4) Ask IT to whitelist noreply@facultyonboarding.edu. 5) Check with other users if they're receiving emails."
      },
      {
        q: "I see 'Permission Denied' when trying to access certain features.",
        a: "Your user role may not have access to that feature. Program Administrators have full access. Contact your system administrator to review your permissions. You can see your role in Profile → Account Info."
      },
      {
        q: "Data I entered isn't saving.",
        a: "Common causes: 1) Required fields are missing (marked with red *). 2) Internet connection dropped - check connection. 3) Session expired - log in again. 4) Validation errors - check for error messages. Always wait for 'Success' confirmation."
      }
    ]
  },
  {
    category: "Account & Security",
    icon: Key,
    color: "text-indigo-600",
    questions: [
      {
        q: "How often should I change my password?",
        a: "System requires password changes every 90 days. You'll get reminders starting 7 days before expiration. Passwords must be 8+ characters with uppercase, lowercase, number, and special character."
      },
      {
        q: "Can I use the same password as before?",
        a: "No, the system remembers your last 5 passwords and won't allow reuse. This is for security. Use a password manager to generate and store strong, unique passwords."
      },
      {
        q: "Is my data secure?",
        a: "Yes. We use: 256-bit encryption for data transmission, encrypted database storage, regular security audits, automatic backups every 6 hours, and role-based access control. Only authorized personnel can view sensitive information."
      },
      {
        q: "Can I have multiple user accounts?",
        a: "No, each person should have only one account tied to their official email. If you need different access levels for different tasks, contact admin to adjust your role permissions."
      },
      {
        q: "What happens to my account if I leave the institution?",
        a: "Your account will be deactivated but not deleted, preserving historical records. Your successor can be granted access to relevant data. You'll lose access immediately upon deactivation."
      }
    ]
  }
];

export function FAQSection() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredFAQ = faqData.map(category => ({
    ...category,
    questions: category.questions.filter(
      item =>
        item.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.a.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(category => category.questions.length > 0);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Frequently Asked Questions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search FAQ... (e.g., 'password', 'export', 'schedule')"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {searchQuery && filteredFAQ.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <HelpCircle className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>No results found for "{searchQuery}"</p>
              <p className="text-sm mt-1">Try different keywords or contact support</p>
            </div>
          )}

          {filteredFAQ.map((category, categoryIndex) => {
            const Icon = category.icon;
            return (
              <div key={categoryIndex} className="space-y-3">
                <div className="flex items-center gap-2">
                  <Icon className={`h-5 w-5 ${category.color}`} />
                  <h3 className="text-lg font-semibold">{category.category}</h3>
                  <Badge variant="secondary" className="ml-2">
                    {category.questions.length} {category.questions.length === 1 ? 'question' : 'questions'}
                  </Badge>
                </div>

                <Accordion type="single" collapsible className="space-y-2">
                  {category.questions.map((item, index) => (
                    <AccordionItem
                      key={index}
                      value={`${categoryIndex}-${index}`}
                      className="border rounded-lg px-3"
                    >
                      <AccordionTrigger className="text-left hover:no-underline">
                        <span className="pr-4 text-sm">{item.q}</span>
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="text-sm text-muted-foreground whitespace-pre-line pl-1">
                          {item.a}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            );
          })}

          {!searchQuery && (
            <Card className="bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200 mt-8">
              <CardHeader>
                <CardTitle className="text-base">Still need help?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Can't find what you're looking for? Our support team is ready to assist you.
                </p>
                <div className="flex flex-col gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-indigo-600" />
                    <span>Email: support@facultyonboarding.edu</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-indigo-600" />
                    <span>Phone: 1-800-HELP (Mon-Fri, 9 AM - 5 PM)</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  );
}