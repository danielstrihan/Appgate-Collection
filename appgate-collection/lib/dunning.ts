// AUTO-GENERATED canonical dunning configuration. Edit lib/dunning.ts directly.
export type DunningPhase = 'Pre-Due' | 'Early Overdue' | 'Mid Overdue' | 'Late Overdue' | 'Terminal';

export type DunningStage = {
  key: string;
  order: number;
  label: string;
  dayOffset: number;
  phase: DunningPhase;
  owner: string;
  channel: string;
  tone: string;
  serviceImpact: string;
  ccCustomer: string;
  internalEscalation: string;
  pauseConditions: string;
  attachments: string;
  template: string;
};

export const DUNNING_STAGES: DunningStage[] = [
  {
    "key": "reminder-1",
    "order": 1,
    "label": "Reminder 1",
    "dayOffset": -14,
    "phase": "Pre-Due",
    "owner": "AR (Auto)",
    "channel": "Email",
    "tone": "Friendly / proactive",
    "serviceImpact": "None",
    "ccCustomer": "AP contact",
    "internalEscalation": "None",
    "pauseConditions": "N/A",
    "attachments": "Latest invoice",
    "template": "Hi [Name],\n\nAttached is invoice [#] for [amount], due on [date] (PO reference: [PO#]).\n\nWe're sharing this in advance to support timely processing. If anything needs to be addressed ahead of the due date — such as PO matching, approvals, or billing queries — please let us know so we can resolve it proactively.\n\nPlease remit payment to the following account:\nBank: [Bank Name]\nAccount Name: [Company Legal Name]\nAccount Number: [Account #]\nRouting / Sort Code: [Routing #]\nSWIFT / BIC: [SWIFT Code]\nReference: Invoice [#]\n\nAccount ID: [ID] | Invoice: [#] | Amount: [amount] | Due: [date]"
  },
  {
    "key": "reminder-2",
    "order": 2,
    "label": "Reminder 2",
    "dayOffset": -3,
    "phase": "Pre-Due",
    "owner": "AR (Auto)",
    "channel": "Email",
    "tone": "Friendly / confirm readiness",
    "serviceImpact": "None",
    "ccCustomer": "AP contact",
    "internalEscalation": "None",
    "pauseConditions": "N/A",
    "attachments": "Latest invoice",
    "template": "Hi [Name],\n\nFriendly reminder that invoice [#] for [amount] is due on [date] (PO: [PO#]).\n\nPlease confirm that payment is on track. If there's anything that could delay processing — PO issues, approval holds, or questions on the invoice — please let us know now so we can help resolve it before the due date.\n\nBanking details for payment:\nBank: [Bank Name]\nAccount Name: [Company Legal Name]\nAccount Number: [Account #]\nRouting / Sort Code: [Routing #]\nSWIFT / BIC: [SWIFT Code]\nReference: Invoice [#]\n\nAccount ID: [ID] | Invoice: [#] | Amount: [amount] | Due: [date]"
  },
  {
    "key": "reminder-3",
    "order": 3,
    "label": "Reminder 3",
    "dayOffset": 3,
    "phase": "Early Overdue",
    "owner": "AR (Auto)",
    "channel": "Email + AR phone call + CSM outreach",
    "tone": "Soft overdue",
    "serviceImpact": "None – grace period",
    "ccCustomer": "AP contact",
    "internalEscalation": "CSM notified (FYI)",
    "pauseConditions": "Pause if: active dispute filed, credit memo pending, or payment confirmed in transit",
    "attachments": "Invoice + statement + all outstanding invoices + credit notes",
    "template": "Hi [Name],\n\nOur records show that invoice [#] for [amount] (PO: [PO#]) is now past due as of [due date].\n\nFor convenience, we've attached your full account package including all invoices, your account statement, and any applicable credits.\n\nPlease confirm whether payment is already in process or share the expected payment date. If there is a billing dispute or question, please let us know so we can work to resolve it.\n\nBanking details for payment:\nBank: [Bank Name]\nAccount Name: [Company Legal Name]\nAccount Number: [Account #]\nRouting / Sort Code: [Routing #]\nSWIFT / BIC: [SWIFT Code]\nReference: Invoice [#]\n\nAccount ID: [ID] | Total outstanding: [amount]"
  },
  {
    "key": "reminder-4",
    "order": 4,
    "label": "Reminder 4",
    "dayOffset": 10,
    "phase": "Early Overdue",
    "owner": "AR (Auto) + CSM",
    "channel": "Email + AR phone call + CSM check-in call",
    "tone": "Slightly firm",
    "serviceImpact": "None – internal review initiated",
    "ccCustomer": "AP contact + escalation contact in finance department (if any)",
    "internalEscalation": "CSM engaged, Account Executive notified",
    "pauseConditions": "Pause if: active dispute, payment plan under discussion, credit memo pending",
    "attachments": "Invoice + statement + all outstanding invoices + credit notes",
    "template": "Hi [Name],\n\nFollowing up on the outstanding balance of [amount] (invoice [#], PO: [PO#]), which is now [X] days past due.\n\nWe've attached your full account package for review. Please confirm the expected payment date or advise if anything needs to be addressed — we're happy to work through any billing questions.\n\nYour Customer Success Manager, [CSM Name], is also available to assist if needed.\n\nBanking details for payment:\nBank: [Bank Name]\nAccount Name: [Company Legal Name]\nAccount Number: [Account #]\nRouting / Sort Code: [Routing #]\nSWIFT / BIC: [SWIFT Code]\nReference: Invoice [#]\n\nAccount ID: [ID] | Total outstanding: [amount] | Days past due: [X]"
  },
  {
    "key": "reminder-5",
    "order": 5,
    "label": "Reminder 5",
    "dayOffset": 25,
    "phase": "Mid Overdue",
    "owner": "AR + CSM + Sales management",
    "channel": "Email + AR phone call + CSM check-in call + AE reachout",
    "tone": "Firm / escalation warning",
    "serviceImpact": "Renewal processing paused; no upsells or expansions until balance resolved",
    "ccCustomer": "AP contact + escalation contact in finance department (if any)",
    "internalEscalation": "CSM + AE active; Sales management notified; VP finance involved",
    "pauseConditions": "Pause if: active dispute with SLA, signed payment plan, M&A / restructuring hold",
    "attachments": "Invoice + statement + all outstanding invoices + credit notes",
    "template": "Hi [Name],\n\nThe balance of [amount] (invoice [#], PO: [PO#]) remains outstanding, now [X] days past due despite prior reminders.\n\nPer our payment terms ([Net 30/as per contract Section X]), this balance is significantly overdue. We've attached your full account package for reference.\n\nPlease confirm a firm payment date by [specific date].\n\nBanking details for payment:\nBank: [Bank Name]\nAccount Name: [Company Legal Name]\nAccount Number: [Account #]\nRouting / Sort Code: [Routing #]\nSWIFT / BIC: [SWIFT Code]\nReference: Invoice [#]\n\nAccount ID: [ID] | Total outstanding: [amount] | Days past due: [X]\n\nIf you believe there is an error, please reply directly and we will prioritize resolution."
  },
  {
    "key": "final-notice",
    "order": 6,
    "label": "Final Notice",
    "dayOffset": 45,
    "phase": "Late Overdue",
    "owner": "AR + CSM management + Sales management",
    "channel": "Email + phone call by Sales management, AR and CSM management",
    "tone": "Direct / formal",
    "serviceImpact": "Formal suspension warning issued; no new features / modules; support limited to critical security issues only",
    "ccCustomer": "AP + escalation contact in finance department, customer buying tower",
    "internalEscalation": "Sales leadership notified; Finance management owns resolution; Legal on standby",
    "pauseConditions": "Pause if: active dispute with SLA, signed payment plan with first installment received",
    "attachments": "Invoice + statement + all outstanding invoices + credit notes",
    "template": "Hi [Name],\n\nThis is a formal final notice regarding the outstanding balance of [amount] (invoice [#], PO: [PO#]), now [X] days past due.\n\nPer our agreement (Section [X] – Payment Terms), payment was due on [date]. Despite multiple reminders, we have not received payment or a confirmed payment date.\n\nPlease be advised:\n• Renewal and expansion processing remains suspended\n• If payment is not received or a committed payment plan agreed by [specific date], we will proceed with formal service suspension in accordance with our contractual terms\n\nIf a lump-sum payment is not feasible, we are open to discussing a structured payment arrangement. Please contact [AR contact name] at [phone/email] or your CSM [CSM name] to arrange this.\n\nBanking details for payment:\nBank: [Bank Name]\nAccount Name: [Company Legal Name]\nAccount Number: [Account #]\nRouting / Sort Code: [Routing #]\nSWIFT / BIC: [SWIFT Code]\nReference: Invoice [#]\n\nAccount ID: [ID] | Total outstanding: [amount] | Days past due: [X]"
  },
  {
    "key": "formal-escalation",
    "order": 7,
    "label": "Formal Escalation",
    "dayOffset": 60,
    "phase": "Late Overdue",
    "owner": "AR + Legal",
    "channel": "Email (Legal letterhead) + registered mail (if >$100K)",
    "tone": "Formal / legal",
    "serviceImpact": "Service suspension initiated; 30-day written notice to terminate; data retention per contract (typically 60–90 days)",
    "ccCustomer": "AP, Customer buying tower and legal contact at customer",
    "internalEscalation": "Legal owns; Sales leadership + senior finance leadership informed",
    "pauseConditions": "Pause only if: signed payment plan with first installment received, or Legal hold",
    "attachments": "Invoice + statement + all invoices + credit notes + contract excerpts (payment terms, termination clause)",
    "template": "Dear [Name / Title],\n\nWe are writing to formally notify you that the outstanding balance of [amount] (invoice [#], PO: [PO#]) remains unresolved, now [X] days past due, despite multiple prior communications.\n\nIn accordance with our agreement dated [date] (specifically Section [X] – Payment Terms and Section [Y] – Termination), we are exercising our right to:\n\n1. Suspend access to [product/platform name] effective [date – 30 days from this notice]\n2. Discontinue all non-critical support services immediately\n3. Reserve all contractual and legal remedies, including the right to assess late payment interest at [rate, if applicable]\n\nTo avoid service disruption, please remit full payment or contact us to execute a binding payment arrangement by [specific date].\n\nBanking details for payment:\nBank: [Bank Name]\nAccount Name: [Company Legal Name]\nAccount Number: [Account #]\nRouting / Sort Code: [Routing #]\nSWIFT / BIC: [SWIFT Code]\nReference: Invoice [#]\n\nYour data will be retained for [60/90] days following suspension.\n\nPlease direct all correspondence regarding this matter to [Legal contact / AR Director] at [email/phone].\n\nAccount ID: [ID] | Total outstanding: [amount] | Days past due: [X]"
  },
  {
    "key": "legal-demand",
    "order": 8,
    "label": "Legal Demand",
    "dayOffset": 75,
    "phase": "Terminal",
    "owner": "Legal",
    "channel": "Formal demand letter (registered mail + email)",
    "tone": "Legal demand",
    "serviceImpact": "Service suspended; formal demand for payment; pre-litigation hold",
    "ccCustomer": "Legal contact / senior executive at customer",
    "internalEscalation": "Legal owns; senior finance leadership + executive team informed",
    "pauseConditions": "Pause only if: Legal hold or settlement negotiation in progress",
    "attachments": "Formal demand letter + full account summary + contract + all prior correspondence log",
    "template": "Dear [Name / Title],\n\nThis letter constitutes a formal demand for payment of the outstanding balance of [amount] owed to [Your Company] under our agreement dated [date].\n\nDespite repeated attempts to resolve this matter, payment remains [X] days overdue. Services have been suspended effective [date].\n\nWe demand full payment within fifteen (15) business days of receipt of this notice. Failure to remit payment will result in [Your Company] pursuing all available remedies, including but not limited to referral to a collections agency and/or initiation of legal proceedings to recover the full balance, plus applicable interest, costs, and fees.\n\nBanking details for payment:\nBank: [Bank Name]\nAccount Name: [Company Legal Name]\nAccount Number: [Account #]\nRouting / Sort Code: [Routing #]\nSWIFT / BIC: [SWIFT Code]\nReference: Invoice [#]\n\nPlease direct all responses to [Legal contact] at [email/phone].\n\nAccount ID: [ID] | Total outstanding: [amount] | Days past due: [X]"
  },
  {
    "key": "termination",
    "order": 9,
    "label": "Termination / Collections",
    "dayOffset": 90,
    "phase": "Terminal",
    "owner": "Legal + Finance",
    "channel": "Formal termination notice (registered mail)",
    "tone": "Contract termination",
    "serviceImpact": "Contract terminated; account closed; data retention countdown begins; referred to collections agency or legal action",
    "ccCustomer": "Senior executive / legal contact at customer",
    "internalEscalation": "Executive team approves termination; Board notified if material amount; bad debt reserve booked",
    "pauseConditions": "Only if: active settlement or Legal hold",
    "attachments": "Termination notice + final account summary + data retention notice",
    "template": "Dear [Name / Title],\n\nFurther to our formal demand dated [date], and in the absence of payment or an accepted payment arrangement, we hereby provide notice of termination of the agreement dated [date] between [Your Company] and [Customer], effective [date – per contract notice period].\n\nEffective upon termination:\n• All access to [product/platform] will be permanently revoked\n• Customer data will be retained for [X] days per our data retention policy, after which it will be securely deleted\n• The outstanding balance of [amount] has been referred to [collections agency / external legal counsel] for recovery\n\n[Your Company] reserves all contractual and legal rights to recover the full outstanding balance, including interest, collection costs, and legal fees as permitted under our agreement and applicable law.\n\nPlease direct all correspondence to [Legal contact] at [email/phone]."
  },
  {
    "key": "write-off-review",
    "order": 10,
    "label": "Write-Off Review",
    "dayOffset": 120,
    "phase": "Terminal",
    "owner": "Finance + senior finance leadership",
    "channel": "Internal only",
    "tone": "Internal review",
    "serviceImpact": "Bad debt write-off consideration; collections agency status review; final reserve adjustment",
    "ccCustomer": "N/A – internal process",
    "internalEscalation": "Small amounts: Finance management approves\\nLarge amounts: Board / CEO notified",
    "pauseConditions": "N/A",
    "attachments": "Full account file + collections status report + write-off memo for approval",
    "template": "Internal process:\n\n1. Review collections agency status and likelihood of recovery\n2. Assess whether continued pursuit is cost-effective\n3. Prepare write-off memo with full account history, dunning log, and collections correspondence\n4. Submit for approval per write-off policy thresholds\n5. Book bad debt expense and adjust AR aging\n6. Notify Sales/CS to update CRM and flag account for future credit risk\n7. Retain full documentation for audit trail"
  }
];

export const PAUSE_CONDITIONS = [
  {
    "condition": "Active billing dispute",
    "action": "Pause dunning; CS investigates",
    "maxDuration": "15 business days (extendable to 25 with Finance approval)",
    "approval": "Auto-pause; Finance approves extension"
  },
  {
    "condition": "Credit memo pending",
    "action": "Pause dunning; Finance processes credit",
    "maxDuration": "10 business days",
    "approval": "Auto-pause; Finance processes"
  },
  {
    "condition": "Payment plan agreed",
    "action": "Pause dunning; monitor installments",
    "maxDuration": "Duration of payment plan",
    "approval": "Pre-approved up to 3 installments; SVP Finance approval if beyond 3"
  },
  {
    "condition": "Payment confirmed in transit",
    "action": "Pause 10 business days; auto-resume if not received",
    "maxDuration": "10 business days",
    "approval": "AR management"
  },
  {
    "condition": "M&A / restructuring at customer",
    "action": "Pause dunning; Sales/CS monitors situation",
    "maxDuration": "30 days (review monthly)",
    "approval": "Sales management + VP finance"
  },
  {
    "condition": "Legal hold",
    "action": "Pause all communications; Legal directs",
    "maxDuration": "Indefinite (Legal controls)",
    "approval": "Legal leadership"
  }
];

export const SEGMENT_RULES = [
  {
    "rule": "Payment Plans",
    "details": "Payment plans up to 3 installments are pre-approved. Beyond 3 installments requires SVP Finance approval."
  },
  {
    "rule": "Government / Public Sector",
    "details": "To be discussed"
  },
  {
    "rule": "Channel / Partner",
    "details": "Dunning goes to partner, not end customer. Partner Manager owns escalation. Review partner agreement for specific payment terms."
  }
];

export const DISPUTE_SLA = {
  "trigger": "Customer raises billing dispute at any stage",
  "dunningImpact": "Dunning clock pauses immediately upon receipt of dispute. Dunning resumes upon resolution.",
  "sla": "15 business days to investigate and resolve. If credit memo required: +5 business days for approval.",
  "owner": "CS investigates dispute → Finance approves credit memo → AR resumes dunning or closes",
  "tracking": "Log dispute reason (PO mismatch, pricing error, service issue, duplicate, etc.) in AR system for root cause analysis"
};

/** Pick the appropriate dunning stage for an invoice given days past due (negative = before due). */
export function suggestStage(daysPastDue: number): DunningStage {
  // Find the latest stage whose dayOffset has been reached.
  const eligible = DUNNING_STAGES.filter((s) => daysPastDue >= s.dayOffset);
  if (eligible.length === 0) return DUNNING_STAGES[0];
  return eligible[eligible.length - 1];
}

export function phaseColor(phase: DunningPhase): string {
  switch (phase) {
    case 'Pre-Due': return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
    case 'Early Overdue': return 'bg-amber-50 text-amber-700 ring-amber-200';
    case 'Mid Overdue': return 'bg-orange-50 text-orange-700 ring-orange-200';
    case 'Late Overdue': return 'bg-red-50 text-red-700 ring-red-200';
    case 'Terminal': return 'bg-rose-100 text-rose-800 ring-rose-300';
  }
}
