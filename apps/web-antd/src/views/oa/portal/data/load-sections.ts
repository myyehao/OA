/** Load independent portal sections without letting one failure hide the others. */
export async function loadSections(
  sections: { label: string; run: () => Promise<void> }[],
): Promise<string[]> {
  const results = await Promise.allSettled(
    sections.map(async (section) => section.run()),
  );
  return sections
    .filter((_, index) => results[index]?.status === 'rejected')
    .map((section) => section.label);
}
