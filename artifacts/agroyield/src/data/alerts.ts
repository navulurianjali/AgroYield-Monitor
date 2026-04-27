export const alerts = [
  {
    id: "a1",
    crop: "Rice",
    region: "All",
    pest: "Stem Borer",
    severity: "high" as const,
    symptoms: "Dead heart in young plants, whiteheads in older plants.",
    organicAction: "Use Trichogramma egg parasitoids.",
    chemicalAction: "Apply Chlorantraniliprole or Cartap Hydrochloride."
  },
  {
    id: "a2",
    crop: "Wheat",
    region: "All",
    pest: "Aphids",
    severity: "medium" as const,
    symptoms: "Yellowing and curling of leaves.",
    organicAction: "Spray Neem oil.",
    chemicalAction: "Apply Imidacloprid."
  }
];
