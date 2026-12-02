import { useQuery } from '@tanstack/react-query'

// Countries whose data mixes levels: keep only the top level (Sri Lanka lists districts beside its 9 provinces).
const TOP_LEVEL_ONLY = {
  LK: (name) => name.endsWith(' Province'),
}

// Only the state module is loaded (in its own chunk), so city data never reaches the bundle.
const loadSubdivisions = async (country) => {
  const { getStatesOfCountry } = await import('country-state-city/lib/state')
  const keep = TOP_LEVEL_ONLY[country] ?? (() => true)
  return getStatesOfCountry(country)
    .filter((s) => keep(s.name))
    .map((s) => ({ value: s.name, label: s.name }))
}

export function useSubdivisions(country) {
  return useQuery({
    queryKey: ['subdivisions', country],
    queryFn: () => loadSubdivisions(country),
    enabled: Boolean(country),
    staleTime: Infinity,
    gcTime: Infinity,
  })
}
