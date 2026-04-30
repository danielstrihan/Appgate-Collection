// Temporary stub until NextAuth is wired in.
// Returns the "currently logged in" finance rep so we can build UI today.
// Swap the body of this function for a real session lookup later.
export async function getCurrentRep(): Promise<{ name: string; email: string } | null> {
  // Hardcoded to a rep that exists in the seed data.
  // TODO: replace with: const session = await getServerSession(authOptions); ...
  return { name: "Daniel Strihan", email: "daniel.strihan@appgate.com" };
}
