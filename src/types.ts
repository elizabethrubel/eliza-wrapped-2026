export interface GoalItem {
  goal: string;
  status: 'Yes' | 'No' | 'WIP' | string;
  progress: string;
  linkedTab: string;
  storyAngle: string;
}

export interface LifeShift {
  date: string;
  milestone: string;
  category: string;
  note: string;
  dataConnection: string;
}

export interface BookItem {
  title: string;
  author: string;
  myRating: number | null;
  avgRating: number;
  dateRead: string;
  pages: number;
  type: string;
  genre: string;
  series: boolean;
  publishedYear: number;
}

export interface MentorshipReview {
  date: string;
  author: string;
  flag: string;
  role: string;
  quote: string;
  badges: string[];
}

export interface ProjectPhotoStep {
  step: number;
  src: string;
  origName?: string;
  takenAt: string;
  dateShort: string;
  dateLabel: string;
  width?: number;
  height?: number;
  isFinal: boolean;
}

export interface ProjectGallery {
  slug: string;
  cover: string;
  coverJpg: string;
  photoCount: number;
  startDate: string;
  endDate: string;
  dateRangeLabel: string;
  photos: ProjectPhotoStep[];
}

export interface ProjectItem {
  name: string;
  slug?: string;
  category: string;
  date: string;
  skills: string;
  sharedWith: string;
  status: string;
  link: string;
  notes: string;
  image?: string;
  gallery?: ProjectGallery | null;
}

export interface TripItem {
  country: string;
  cityOccasion: string;
  dateLeft: string;
  dateBack: string;
  daysOut: number;
}

export interface EventItem {
  date: string;
  name: string;
  category: string;
  location: string;
  highlight: string;
  source: string;
}

export interface MuseumVisit {
  museum: string;
  location: string;
  city: string;
  country: string;
  dateRaw: string;
  dateIso: string;
  monthIndex: number;
  exhibit: string;
  hasExhibit: boolean;
  link: string;
  image?: string;
}

export interface PhotoMonth {
  month: string;
  monthIndex: number;
  total: number;
  phone: number;
  sony?: number;
  digicam: number;
  note?: string;
}

export interface Wrapped2026Data {
  meta: {
    year: number;
    theme: string;
    subtitle: string;
    lastSynced: string;
    isYearEndFinal: boolean;
    sheetUrl: string;
  };
  goals: GoalItem[];
  lifeShifts: LifeShift[];
  books: {
    goal: number;
    ytdCount: number;
    csvLoaded: boolean;
    totalPages: number;
    yearlyComparison: { year: number; books: number; pages: number; inProgress?: boolean }[];
    carelessPeopleBridge: {
      title: string;
      author: string;
      dateRead: string;
      note: string;
    };
    items: BookItem[];
  };
  mentorship: {
    ytd: {
      minutes: number | null;
      sessions: number | null;
      uniqueDesigners: number | null;
      countriesCount: number | null;
      notes: Record<string, string>;
    };
    baseline2025: {
      minutes: number;
      sessions: number;
      uniqueDesigners: number;
      countriesCount: number;
    };
    topics: { topic: string; frequency: string; takeaway: string }[];
    topBadges: { badge: string; count: number }[];
    reviews: MentorshipReview[];
  };
  projects: ProjectItem[];
  travel: {
    countriesCount: number;
    countries: string[];
    daysOutOfUk: number;
    weddingsAttended: number;
    baseline2025: {
      countriesCount: number;
      daysOutOfUk: number;
      weddingsAttended: number;
    };
    trips: TripItem[];
  };
  events: EventItem[];
  museums?: {
    total: number;
    specialExhibitsCount: number;
    cities: { city: string; country: string; count: number }[];
    monthly: number[];
    items: MuseumVisit[];
  };
  photos: {
    ready: boolean;
    year: number;
    summary: {
      totalMedia: number;
      phonePhotos: number;
      sonyPhotos?: number;
      digicamPhotos: number;
      digicamSharePct?: number;
      dedicatedSharePct?: number;
      busiestMonth: string;
      busiestMonthCount?: number;
      uniqueGpsClusters: number;
      dogPhotos: number;
      dogSharePct: number | null;
    };
    monthly: PhotoMonth[];
    topCameras: { camera: string; count: number }[];
    gpsClusters: { lat: number; lon: number; count: number }[];
  };
  health?: {
    ready: boolean;
    year: number;
    generatedAt?: string;
    summary?: {
      totalSteps: number;
      avgDailySteps: number;
      daysTracked: number;
      totalDistanceKm: number;
      totalDistanceMiles: number;
      days10kPlus: number;
      peakStepDay: string;
      peakSteps: number;
      avgSleepHrs: number | null;
      sleepNightsTracked: number;
      avgSleepScore: number | null;
      avgRestingHr: number | null;
      totalWorkouts: number;
      totalWorkoutHours?: number;
    };
    baseline2025?: {
      totalSteps: number;
      avgDailySteps: number;
      totalDistanceKm: number;
      avgSleepHrs: number | null;
      avgRestingHr: number | null;
    };
    odinEffect?: {
      cutoffDate: string;
      beforeAvgSteps: number;
      beforeDays: number;
      afterAvgSteps: number;
      afterDays: number;
      deltaSteps: number;
      deltaPct: number;
    };
    topDays?: { date: string; steps: number; distanceKm: number }[];
    weekly?: { weekStart: string; days: number; avgSteps: number; totalSteps: number; isPostOdin: boolean }[];
    monthly?: {
      month: string;
      monthIndex: number;
      daysTracked: number;
      totalSteps: number;
      avgSteps: number;
      distanceKm: number;
      days10k: number;
      avgSleepHrs: number | null;
      avgSleepScore: number | null;
      avgRhr: number | null;
    }[];
    topWorkouts?: { activity: string; count: number; totalMins: number }[];
  };
  media: {
    spotify: {
      ready: boolean;
      rows: { category: string; value2026: string; baseline2025: string; link: string }[];
      baseline2025: {
        minutes: number;
        genres: number;
        listeningAge: number;
        songs: number;
        albums: number;
        artists: number;
        topArtist: string;
        topGenres: string[];
      };
    };
    youtube: {
      ready: boolean;
      rows: { category: string; value2026: string; baseline2025: string; link: string }[];
      takeout?: {
        year: number;
        summary: {
          totalVideosWatched: number;
          rapidShortsCount: number;
          intentionalCount: number;
          rapidSharePct: number;
          uniqueChannels: number;
          intentionalChannels: number;
          subscriptionsCount: number;
          searches2026: number;
          activeDays: number;
          longestStreakDays: number;
          yoyTotalDeltaPct: number;
          yoyIntentionalDeltaPct: number;
          peakDayAll: string;
          peakDayAllCount: number;
          peakDayIntentional: string;
          peakDayIntentionalCount: number;
          baseline2025UniqueChannels: number;
        };
        yearlyArc: {
          year: number;
          total: number;
          rapid: number;
          intentional: number;
          rapidPct: number;
          uniqueChannels: number;
          intentionalChannels: number;
          inProgress?: boolean;
        }[];
        monthly: {
          month: string;
          monthIndex: number;
          count: number;
          rapid: number;
          intentional: number;
          prev2025: number;
        }[];
        hourly: { hour: number; count: number; intentional: number }[];
        heatmap: {
          days: string[];
          all: number[][];
          intentional: number[][];
        };
        topics: {
          id: string;
          label: string;
          short: string;
          milestone: string;
          totalAll: number;
          totalIntentional: number;
          peakMonth: string;
          peakMonthCount: number;
          monthlyAll: number[];
          monthlyIntentional: number[];
          topChannels: { channel: string; count: number }[];
        }[];
        creatorQuadrant: {
          channel: string;
          total: number;
          intentional: number;
          rapid: number;
          shortsSharePct: number;
          topic: string;
        }[];
        loyaltySpectrum: { tier: string; channels: number; plays: number }[];
        topChannels: { channel: string; videos: number }[];
        topIntentionalChannels: { channel: string; intentional: number; rapid: number }[];
        mostRewatched: {
          videos: { title: string; channel: string; count: number }[];
          music: { title: string; artist: string; count: number }[];
        };
        searchThemes: { id: string; label: string; count: number; examples: string[] }[];
      } | null;
      baseline2025: {
        uniqueChannels: number;
        topChannels: string[];
        topInterests: string[];
      };
    };
    games: {
      totalHours: number;
      gamesCount: number;
      baseline2025: {
        totalHours: number;
        gamesCount: number;
        xboxHours: number;
        switchHours: number;
      };
      games: { name: string; console: string; rawTime: string; hours: number }[];
    };
  };
  quizSheetPrompts: {
    question: string;
    audience: string;
    dataTab: string;
    answer: string;
    revealNote: string;
  }[];
}

export type ViewId =
  | 'overview'
  | 'goals'
  | 'projects'
  | 'travel'
  | 'mentorship'
  | 'books'
  | 'health'
  | 'photos'
  | 'youtube'
  | 'media';
