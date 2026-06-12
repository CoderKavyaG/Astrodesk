export const ZODIAC_SIGNS = [
  { name: 'Aries', symbol: '♈', element: 'Fire' },
  { name: 'Taurus', symbol: '♉', element: 'Earth' },
  { name: 'Gemini', symbol: '♊', element: 'Air' },
  { name: 'Cancer', symbol: '♋', element: 'Water' },
  { name: 'Leo', symbol: '♌', element: 'Fire' },
  { name: 'Virgo', symbol: '♍', element: 'Earth' },
  { name: 'Libra', symbol: '♎', element: 'Air' },
  { name: 'Scorpio', symbol: '♏', element: 'Water' },
  { name: 'Sagittarius', symbol: '♐', element: 'Fire' },
  { name: 'Capricorn', symbol: '♑', element: 'Earth' },
  { name: 'Aquarius', symbol: '♒', element: 'Air' },
  { name: 'Pisces', symbol: '♓', element: 'Water' },
];

export const CONSULTATION_TYPES = [
  { value: 'birth-chart', label: 'Birth Chart' },
  { value: 'yearly', label: 'Yearly Reading' },
  { value: 'muhurta', label: 'Muhurta' },
  { value: 'prashna', label: 'Prashna' },
  { value: 'remedial', label: 'Remedial Session' },
];

export const STATUS_COLORS = {
  scheduled: { bg: 'bg-[rgba(139,111,245,0.12)]', text: 'text-[#8B6FF5]' },
  completed: { bg: 'bg-[rgba(76,175,125,0.12)]', text: 'text-[#4CAF7D]' },
  cancelled: { bg: 'bg-[rgba(224,85,85,0.12)]', text: 'text-[#E05555]' },
};
export type StatusType = 'scheduled' | 'completed' | 'cancelled';
