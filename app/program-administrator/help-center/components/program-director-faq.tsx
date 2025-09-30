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
import { Search, HelpCircle, Users, Calendar, AlertTriangle, Key, Mail, Phone } from "lucide-react";

const faqData = [
  {
    category: "Section Management",
    icon: Users,
    color: "text-green-600",
    questions: [
      {
        q: "How many sections can I create for a course?",
        a: "There's no limit to the number of sections you can create. Typically, programs create 2-5 sections per course based on enrollment. Each section should have a unique code (e.g., CS101-A, CS101-B)."
      },
      {
        q: "Can I assign multiple faculty to one section?",
        a: "Yes, you can assign co-instructors to a section. The primary instructor should be assigned first, then add co-instructors using the 'Add Co-Instructor' option. Both will have access to the section."
      },
      {
        q: "What happens if I need to change the faculty mid-semester?",
        a: "You can change faculty assignments at any time. Go to the section, click 'Change Faculty', select the new instructor, and save. The previous faculty loses access, and the new faculty gains immediate access. Students are notified of the change."
      },
      {
        q: "How do I handle sections with variable schedules (labs, tutorials)?",
        a: "Create the main lecture section first, then create separate sections for labs/tutorials with their own codes (e.g., CS101-L1 for Lab 1). Link them to the main section in the 'Related Sections' field."
      },
      {
        q: "Can I copy sections from previous semesters?",
        a: "Yes! Go to a previous semester's section, click 'Duplicate', then update the semester, dates, and faculty as needed. This saves time and maintains consistency."
      },
      {
        q: "What's the difference between 'Cancel' and 'Delete' for sections?",
        a: "Cancel: Marks the section as cancelled but keeps the record (use when students were enrolled). Delete: Completely removes the section (only use before any enrollments). Cancelled sections can be reactivated if needed."
      },
      {
        q: "How do I see faculty workload across all sections?",
        a: "Go to the Faculty tab, click on any faculty member's name. You'll see their 'Current Load' showing all assigned sections and total credit hours. The system warns if someone exceeds normal load (12-15 hours)."
      },
      {
        q: "Can faculty see sections before they're activated?",
        a: "No, faculty only see sections once you change the status from 'Planning' to 'Active'. Use Planning status to prepare everything, then activate when ready."
      }
    ]
  },
  {
    category: "Schedule Management",
    icon: Calendar,
    color: "text-blue-600",
    questions: [
      {
        q: "How far in advance should I create schedules?",
        a: "Best practice is to create training schedules at least 2 weeks before the event. This gives faculty time to plan. For mandatory orientations, aim for 3-4 weeks notice."
      },
      {
        q: "Can I make a schedule mandatory?",
        a: "Yes, when creating a schedule, select 'Mandatory' in the Type field. Faculty will see it marked as required, and you can track who hasn't attended in reports."
      },
      {
        q: "What if only some faculty need to attend a training?",
        a: "Create the schedule as normal, but only assign the specific faculty who need to attend. Use the search and filter features when assigning to quickly find the right people."
      },
      {
        q: "How do I handle virtual/online schedules?",
        a: "In the Location field, enter 'Virtual' or 'Online'. Add the meeting link in the Description field. The system will include the link in notification emails to faculty."
      },
      {
        q: "Can faculty see schedules from other programs?",
        a: "No, faculty only see schedules from their assigned program. However, if a faculty member teaches in multiple programs, they'll see schedules from all their programs."
      },
      {
        q: "What happens if I delete an active schedule?",
        a: "You cannot delete active schedules. You must first change status to 'Cancelled', which notifies all assigned faculty. After 24 hours, you can then delete it if needed."
      },
      {
        q: "How do I send reminders for upcoming schedules?",
        a: "Reminders are sent automatically 24 hours before the schedule starts. You can send additional reminders by clicking 'Send Reminder' on the schedule page."
      },
      {
        q: "Can I attach materials or documents to a schedule?",
        a: "Yes, when creating or editing a schedule, use the 'Attachments' section to upload PDFs, presentations, or documents. Faculty can download these from their dashboard."
      },
      {
        q: "How do I track who hasn't completed mandatory training?",
        a: "Go to the schedule, click 'View Attendance'. Faculty marked absent or not marked at all haven't completed it. You can export this list for follow-up."
      }
    ]
  },
  {
    category: "Common Issues",
    icon: AlertTriangle,
    color: "text-orange-600",
    questions: [
      {
        q: "Faculty says they didn't receive schedule notification?",
        a: "Check: 1) Is their email correct in the system? 2) Is the schedule status 'Active'? 3) Are they assigned to the schedule? 4) Ask them to check spam/junk folder. You can resend notifications from the schedule page."
      },
      {
        q: "I can't find a faculty member to assign to a section?",
        a: "Faculty must be: 1) Active in the system, 2) Assigned to your program, 3) Have completed onboarding. If they meet these criteria but don't appear, contact system admin to check their account."
      },
      {
        q: "The system won't let me create a section with a specific code?",
        a: "Section codes must be unique within your program. The code might already exist (even if cancelled). Try adding a suffix like -NEW or check existing sections for that code."
      },
      {
        q: "How do I fix a scheduling conflict (two sections at same time/room)?",
        a: "The system should warn you about conflicts when saving. To fix: Edit one section's schedule, change the time or room. The conflict checker runs when you save changes."
      },
      {
        q: "I accidentally assigned wrong faculty to multiple sections?",
        a: "Go to each section and click 'Change Faculty'. For bulk changes, contact system admin - they can update multiple sections at once to save you time."
      },
      {
        q: "Export is missing some data?",
        a: "Make sure: 1) No filters are applied (clear all filters first), 2) Date range includes all data you need, 3) You have permission to view all the data. Try exporting without any filters first."
      },
      {
        q: "Can't edit a section that should be editable?",
        a: "Check the section status - only 'Planning' and 'Active' sections can be edited. 'Completed' sections are locked. Also verify you're logged in as Program Director for that program."
      }
    ]
  },
  {
    category: "Best Practices",
    icon: HelpCircle,
    color: "text-purple-600",
    questions: [
      {
        q: "What's the best way to organize sections?",
        a: "Use consistent naming: CourseCode-Section (CS101-A). Group by: morning (A,B,C), afternoon (D,E,F), evening (G,H). This makes scheduling and faculty assignment much easier."
      },
      {
        q: "How should I handle faculty who teach multiple sections?",
        a: "Assign them to all sections at once to maintain consistency. Check their total workload doesn't exceed limits. Consider scheduling their sections back-to-back to minimize campus time."
      },
      {
        q: "When should I create next semester's sections?",
        a: "Start 6-8 weeks before the current semester ends. This gives time for: faculty preferences, room scheduling, conflict resolution, and early student registration planning."
      },
      {
        q: "What's the recommended schedule notification timeline?",
        a: "Orientation: 3-4 weeks notice. Mandatory training: 2-3 weeks. Optional workshops: 1-2 weeks. Department meetings: 1 week. Emergency meetings: 24-48 hours with follow-up call."
      },
      {
        q: "How do I ensure good attendance at optional trainings?",
        a: "Schedule during low-conflict times (avoid Monday mornings, Friday afternoons). Provide food/refreshments (mention in description). Keep sessions under 2 hours. Send personal invitations to key faculty."
      },
      {
        q: "Should I group similar sections together?",
        a: "Yes, grouping helps with: coordinated assessments, shared resources, substitute arrangements, and consistent course delivery. Use the 'Section Group' feature to link related sections."
      }
    ]
  },
  {
    category: "Quick Solutions",
    icon: Key,
    color: "text-indigo-600",
    questions: [
      {
        q: "Keyboard shortcuts I should know?",
        a: "Ctrl+K: Quick search anything. Ctrl+N: New section/schedule. Ctrl+S: Save current form. Ctrl+E: Export current view. Esc: Close dialogs. These work throughout the system."
      },
      {
        q: "How to quickly find all unassigned sections?",
        a: "Go to Sections page → Filter → Select 'Unassigned' → Apply. You'll see all sections without faculty. Export this list for planning meetings."
      },
      {
        q: "Fastest way to contact all faculty in my program?",
        a: "Create a schedule → Assign all faculty → In description add 'Information Only - No Attendance Required' → Activate. Everyone gets notified immediately. Delete after 24 hours."
      },
      {
        q: "How to duplicate an entire semester's sections?",
        a: "Currently must be done section by section using Duplicate feature. For bulk duplication (20+ sections), contact system admin - they can clone entire semesters."
      },
      {
        q: "Quick way to see program statistics?",
        a: "Dashboard shows key metrics. For detailed stats: Go to Sections → Click 'Analytics' button → View graphs for enrollment, faculty load, and section distribution."
      },
      {
        q: "How to print section/schedule information?",
        a: "Click the Print icon on any page, or export to PDF for better formatting. Schedule details can be printed as handouts for faculty meetings."
      }
    ]
  }
];

export function ProgramDirectorFAQ() {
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
          <CardTitle className="text-2xl">Frequently Asked Questions for Program Administrators</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search FAQ... (e.g., 'section', 'faculty', 'schedule')"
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
                <CardTitle className="text-base">Still Have Questions?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  If you can't find the answer you're looking for, please reach out to us.
                </p>
                <div className="flex flex-col gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-indigo-600" />
                    <span>Program Administrator Support: pd-support@university.edu</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-indigo-600" />
                    <span>Help Desk: Extension 2345 (Mon-Fri, 8 AM - 5 PM)</span>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-3">
                  Response time: Usually within 2 hours during business hours
                </p>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  );
}