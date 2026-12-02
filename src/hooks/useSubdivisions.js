import { useQuery } from '@tanstack/react-query'

// Only the state module is loaded (in its own chunk), so city data never reaches the bundle.
const loadSubdivisions = async (country) => {
  const { getStatesOfCountry } = await import('country-state-city/lib/state')
  return getStatesOfCountry(country).map((s) => ({ value: s.name, label: s.name }))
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
