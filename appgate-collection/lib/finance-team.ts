// Finance team roster used as the recipient list for internal-only emails
// (e.g. Write-Off Review approval requests).
//
// Today this is a hard-coded list with placeholder emails generated from each
// person's name. When the user model gains a real `email` field (or once a
// dedicated FinanceUser table lands), swap the implementation below to read
// from there. The shape returned by `getFinanceTeam()` is the contract callers
// rely on, so keep it stable.

export type FinanceUser = {
  name: string;
  email: string;
  /** Short job title shown in the dropdown so a finance lead is easy to pick. */
  role?: string;
};

function placeholderEmail(name: string): string {
  return (
    name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s.-]/g, "")
      .trim()
      .replace(/\s+/g, ".") + "@appgate.com"
  );
}

const SEED: Array<{ name: string; role?: string }> = [
  { name: "Avery Chen",    role: "Finance Rep" },
  { name: "Brooke Patel",  role: "Finance Rep" },
  { name: "Carlos Mendez", role: "Finance Rep" },
  { name: "Dana Okafor",   role: "Finance Rep" },
  { name: "Elliot Park",   role: "Finance Rep" },
  { name: "Finance Approvals", role: "Distribution List" },
];

export const FINANCE_USERS: FinanceUser[] = SEED.map((p) => ({
  name: p.name,
  role: p.role,
  email: p.name === "Finance Approvals"
    ? "finance-approvals@appgate.com"
    : placeholderEmail(p.name),
}));

/** Return the email for a given finance-rep display name, or null if unknown. */
export function emailForFinanceRep(name?: string | null): string | null {
  if (!name) return null;
  const hit = FINANCE_USERS.find((u) => u.name === name);
  return hit ? hit.email : null;
}
