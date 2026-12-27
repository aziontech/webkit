export const HEALTH_SCORE_COPY = {
  title: 'Experience score',
  description:
    'How people experience each application: the overall score, the score per application and location, each hour of the period and the incidents still open.',
  period: 'Period',
  lastHour: 'Last hour',
  last24Hours: 'Last 24 hours',
  last7Days: 'Last 7 days',
  last30Days: 'Last 30 days',
  lastHourPhrase: 'the last hour',
  last24HoursPhrase: 'the last 24 hours',
  last7DaysPhrase: 'the last 7 days',
  loadError: (error: string) => `Could not load the experience score. ${error}`,
  retry: 'Try again',

  overallScore: 'Overall score',
  overallScoreHint:
    'Average of every sample in the period, out of 100. Good is 80 or more, fair 50 to 79, poor under 50.',
  noScore: 'No score',
  topCause: (cause: string) => `Top cause: ${cause}`,
  noSamples: (phrase: string) => `No samples in ${phrase}`,
  noSamplesDescription:
    'Scores appear once devices report their first samples. Select a longer period.',

  scorePerApplication: 'Score per application',
  scorePerLocation: 'Score per location',
  lowestFirstHint: 'Lowest first, with the cause of most poor samples.',
  noApplicationSamples: (phrase: string) => `No application samples in ${phrase}`,
  noLocationSamples: (phrase: string) => `No location samples in ${phrase}`,

  hourlyScore: 'Hourly score',
  hourlyScoreHint: 'One block per hour for each application, colored by its band.',
  scorePerHour: (name: string) => `${name}, score per hour`,
  hourlyEmptyDescription:
    'Each application gets a row once its first sample arrives. Select a longer period.',

  openIncidents: 'Open incidents',
  incidentImpact: (devices: number, share: number) => `${devices} devices, ${share}% of samples`,
  opened: 'Opened',
  noOpenIncidents: (phrase: string) => `No open incidents in ${phrase}`,
  noOpenIncidentsDescription:
    'An incident opens when an application or a location stays poor for several samples in a row.',

  realUserTitle: 'Real-user monitoring',
  realUserDescription: 'Real-user timings collected in the browser, for the selected period.',
  realUserTimings: (window: string) => `Real-user timings, ${window}`,
  ratingGood: 'Good',
  ratingNeedsImprovement: 'Needs improvement',
  ratingPoor: 'Poor',
  perHour: (label: string) => `${label} per hour`,
  hourlyMedian: (label: string) => `${label}, hourly median`,
  latestWindow: 'Last hour'
}

export type HealthScoreCopy = typeof HEALTH_SCORE_COPY
