import { PageHeader } from "@/components/shell/page-header";
import { EmailLogTable, type EmailLogRow } from "@/components/email-log/email-log-table";

const rows: EmailLogRow[] = [
  { id: 1, sentAt: "Today 09:14", sentSort: 4, subject: "Reminder \u2014 Invoice INV-1042 (30d overdue)", to: "ap@northwind.io", account: "Northwind Logistics", kind: "Reminder", status: "Sent" },
  { id: 2, sentAt: "Today 08:02", sentSort: 4, subject: "Statement of Account \u2014 March", to: "finance@atlas.com", account: "Atlas Freight", kind: "Statement", status: "Sent" },
  { id: 3, sentAt: "Yesterday 17:30", sentSort: 3, subject: "Re: Invoice dispute INV-998", to: "billing@helios.co", account: "Helios Manufacturing", kind: "Reply", status: "Received" },
  { id: 4, sentAt: "Yesterday 14:12", sentSort: 3, subject: "Final Notice \u2014 INV-877", to: "cfo@stellarfoods.com", account: "Stellar Foods Co", kind: "Reminder", status: "Sent" },
  { id: 5, sentAt: "2d ago", sentSort: 2, subject: "Promise to pay confirmation", to: "ap@bluepeak.health", account: "BluePeak Health", kind: "Note", status: "Sent" },
];

export default function Page() {
  return (
    <div>
      <PageHeader title="Email Log" subtitle="All reminders, statements, and customer correspondence" />
      <div className="p-8">
        <EmailLogTable rows={rows} />
      </div>
    </div>
  );
}
