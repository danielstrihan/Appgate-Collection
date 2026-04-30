"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { createContact, deleteContact, setPrimaryContact } from "@/app/accounts/[id]/actions";

type Contact = {
  id: string;
  name: string;
  role: string;
  email: string | null;
  phone: string | null;
  isPrimary: boolean;
};

export function ContactsCard({ accountId, contacts }: { accountId: string; contacts: Contact[] }) {
  const [showForm, setShowForm] = useState(false);

  const grouped = contacts.reduce<Record<string, Contact[]>>((acc, c) => {
    (acc[c.role] ??= []).push(c);
    return acc;
  }, {});
  const roles = Object.keys(grouped).sort();

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Contacts</CardTitle>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setShowForm((v) => !v)}
        >
          {showForm ? "Cancel" : "+ Add contact"}
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {showForm && (
          <form
            action={createContact}
            className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2"
          >
            <input type="hidden" name="accountId" value={accountId} />
            <div className="grid grid-cols-2 gap-2">
              <input
                name="name"
                required
                placeholder="Full name"
                className="rounded border border-slate-300 bg-white px-2 py-1 text-sm"
              />
              <input
                name="role"
                required
                placeholder="Role (e.g. AP, CFO, Procurement)"
                className="rounded border border-slate-300 bg-white px-2 py-1 text-sm"
              />
              <input
                name="email"
                type="email"
                placeholder="email@example.com"
                className="rounded border border-slate-300 bg-white px-2 py-1 text-sm"
              />
              <input
                name="phone"
                placeholder="+1 555 123 4567"
                className="rounded border border-slate-300 bg-white px-2 py-1 text-sm"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-600">
              <input type="checkbox" name="isPrimary" /> Mark as primary contact
            </label>
            <div className="flex justify-end">
              <Button type="submit" size="sm">Save contact</Button>
            </div>
          </form>
        )}
        {roles.length === 0 && !showForm && (
          <p className="text-sm text-slate-400 italic">No contacts yet. Add the AP, CFO, or procurement contacts you need to chase.</p>
        )}
        {roles.map((role) => (
          <div key={role} className="space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{role}</div>
            <ul className="space-y-2">
              {grouped[role].map((c) => (
                <li key={c.id} className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-900">
                      <span className="truncate">{c.name}</span>
                      {c.isPrimary && <Badge variant="info">Primary</Badge>}
                    </div>
                    <div className="text-xs text-slate-500 space-y-0.5 mt-0.5">
                      {c.email && <div className="truncate"><a href={`mailto:${c.email}`} className="hover:underline">{c.email}</a></div>}
                      {c.phone && <div className="truncate">{c.phone}</div>}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    {!c.isPrimary && (
                      <form action={setPrimaryContact}>
                        <input type="hidden" name="id" value={c.id} />
                        <input type="hidden" name="accountId" value={accountId} />
                        <button type="submit" className="text-[11px] text-indigo-600 hover:underline">Make primary</button>
                      </form>
                    )}
                    <form action={deleteContact}>
                      <input type="hidden" name="id" value={c.id} />
                      <input type="hidden" name="accountId" value={accountId} />
                      <button type="submit" className="text-[11px] text-slate-400 hover:text-red-600">Remove</button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
